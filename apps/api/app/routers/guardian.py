from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import ConversationTurn, Grade, LearnerProfile, SafetyEvent
from app.schemas import GuardianOverviewResponse, SafetyEventItem, TurnHistoryItem

router = APIRouter(prefix="/api/v1/guardian", tags=["guardian"])


@router.get("/overview/{learner_id}", response_model=GuardianOverviewResponse)
def get_guardian_overview(learner_id: str, db: Session = Depends(get_db)) -> GuardianOverviewResponse:
    learner = db.scalar(select(LearnerProfile).where(LearnerProfile.id == learner_id))
    if not learner:
        raise HTTPException(status_code=404, detail="Learner not found")

    grade = db.scalar(select(Grade).where(Grade.id == learner.grade_id))
    turns = list(
        db.scalars(
            select(ConversationTurn)
            .where(ConversationTurn.learner_id == learner_id)
            .order_by(desc(ConversationTurn.created_at))
            .limit(20)
        ).all()
    )
    events = list(
        db.scalars(
            select(SafetyEvent)
            .where(SafetyEvent.learner_id == learner_id)
            .order_by(desc(SafetyEvent.created_at))
            .limit(15)
        ).all()
    )

    grounded = sum(1 for t in turns if t.evidence_status == "grounded")
    abstained = sum(1 for t in turns if t.evidence_status == "abstained")
    blocked = sum(1 for t in turns if t.evidence_status == "safety_blocked")

    return GuardianOverviewResponse(
        learner_id=learner.id,
        display_name=learner.display_name,
        grade_name_ar=grade.name_ar if grade else "",
        age=learner.age,
        stars_earned=learner.stars_earned,
        voice_enabled=learner.voice_enabled,
        total_questions=len(turns),
        grounded_count=grounded,
        abstained_count=abstained,
        safety_blocked_count=blocked,
        recent_turns=[
            TurnHistoryItem(
                id=t.id,
                lesson_id=t.lesson_id,
                user_message=t.user_message,
                assistant_answer=t.assistant_answer,
                evidence_status=t.evidence_status,
                ai_provider=t.ai_provider,
                input_mode=t.input_mode,
                created_at=t.created_at,
            )
            for t in turns
        ],
        safety_events=[
            SafetyEventItem(
                id=e.id,
                category=e.category,
                action_taken=e.action_taken,
                note_ar=e.note_ar,
                created_at=e.created_at,
            )
            for e in events
        ],
    )


@router.delete("/history/{learner_id}")
def clear_learner_history(learner_id: str, db: Session = Depends(get_db)) -> dict:
    """Guardian data-deletion control (ADR-0005)."""
    turns = list(
        db.scalars(select(ConversationTurn).where(ConversationTurn.learner_id == learner_id)).all()
    )
    for t in turns:
        db.delete(t)
    db.commit()
    return {"deleted_turns": len(turns), "learner_id": learner_id}
