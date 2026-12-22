from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.ai_adapter import ai_adapter
from app.db import get_db
from app.models import ContentChunk, ConversationTurn, Grade, LearnerProfile, Lesson, SafetyEvent
from app.rag import RetrievedChunk, retrieve_curriculum_chunks
from app.safety import evaluate_input_safety
from app.schemas import ChatAskRequest, ChatAskResponse, SourceReference

router = APIRouter(prefix="/api/v1/chat", tags=["chat"])


@router.post("/ask", response_model=ChatAskResponse)
def ask_ron(payload: ChatAskRequest, db: Session = Depends(get_db)) -> ChatAskResponse:
    learner = db.scalar(select(LearnerProfile).where(LearnerProfile.id == payload.learner_id))
    grade = db.scalar(select(Grade).where(Grade.id == payload.grade_id))
    lesson = db.scalar(select(Lesson).where(Lesson.id == payload.lesson_id))

    if not grade or not lesson:
        raise HTTPException(status_code=404, detail="Selected grade or lesson not found")

    # Layer 1: Input Child Safety Gate
    safety = evaluate_input_safety(payload.message)
    if not safety.allowed:
        db.add(
            SafetyEvent(
                learner_id=payload.learner_id,
                category=safety.category or "policy_block",
                action_taken="blocked_and_redirected",
                note_ar=safety.audit_note_ar or "تم حجب رسالة غير مناسبة.",
            )
        )
        db.add(
            ConversationTurn(
                learner_id=payload.learner_id,
                lesson_id=payload.lesson_id,
                user_message=payload.message,
                assistant_answer=safety.safe_reply_ar or "",
                evidence_status="safety_blocked",
                source_references=[],
                ai_provider="safety-policy-gate",
                input_mode=payload.input_mode,
            )
        )
        db.commit()
        return ChatAskResponse(
            answer_text=safety.safe_reply_ar or "",
            evidence_status="safety_blocked",
            source_references=[],
            grade_level=grade.name_ar,
            ai_provider="safety-policy-gate",
            safety_note=safety.audit_note_ar,
            stars_earned=learner.stars_earned if learner else 0,
        )

    # Load recent conversation turns for multi-turn voice/text continuity
    prev_turns = list(
        db.scalars(
            select(ConversationTurn)
            .where(
                ConversationTurn.learner_id == payload.learner_id,
                ConversationTurn.lesson_id == payload.lesson_id,
                ConversationTurn.evidence_status == "grounded",
            )
            .order_by(desc(ConversationTurn.created_at))
            .limit(4)
        ).all()
    )
    prev_turns.reverse()
    recent_history = [(t.user_message, t.assistant_answer) for t in prev_turns]

    # Layer 2: Curriculum-Isolated Hybrid RAG Retrieval
    retrieved = retrieve_curriculum_chunks(
        db=db,
        query=payload.message,
        grade_id=payload.grade_id,
        subject_id=payload.subject_id,
        lesson_id=payload.lesson_id,
        top_k=3,
    )

    # If user gave a short follow-up ("كمل" / "أبسط"), ensure active lesson chunks are available
    if not retrieved:
        lesson_chunks = list(
            db.scalars(
                select(ContentChunk)
                .where(ContentChunk.lesson_id == payload.lesson_id)
                .limit(3)
            ).all()
        )
        retrieved = [
            RetrievedChunk(chunk=c, score=0.2, lexical_overlap=0.0, vector_score=0.0)
            for c in lesson_chunks
        ]

    # Layer 3: Local AI Generation (Ollama auto-detect or Egyptian Arabic Conversational Tutor)
    result = ai_adapter.generate_answer(
        question=payload.message,
        grade_name_ar=grade.name_ar,
        lesson_title_ar=lesson.title_ar,
        retrieved=retrieved,
        recent_history=recent_history,
        learner_name=learner.display_name if learner else "يا بطل",
    )

    refs: list[SourceReference] = []
    if result.evidence_status == "grounded":
        for item in retrieved:
            if item.score >= 0.25:
                c = item.chunk
                refs.append(
                    SourceReference(
                        chunk_id=c.id,
                        lesson_id=c.lesson_id,
                        source_title=c.source_title,
                        page_number=c.page_number,
                        excerpt=c.content_ar[:180] + ("..." if len(c.content_ar) > 180 else ""),
                        score=item.score,
                    )
                )

    if learner and result.evidence_status == "grounded":
        learner.stars_earned += 1

    db.add(
        ConversationTurn(
            learner_id=payload.learner_id,
            lesson_id=payload.lesson_id,
            user_message=payload.message,
            assistant_answer=result.answer_text,
            evidence_status=result.evidence_status,
            source_references=[r.model_dump() for r in refs],
            ai_provider=result.provider_used,
            input_mode=payload.input_mode,
        )
    )
    db.commit()

    return ChatAskResponse(
        answer_text=result.answer_text,
        evidence_status=result.evidence_status,
        source_references=refs,
        grade_level=grade.name_ar,
        ai_provider=result.provider_used,
        stars_earned=learner.stars_earned if learner else 0,
    )
