from pathlib import Path
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import desc, select
from sqlalchemy.orm import Session, selectinload

from app.db import get_db
from app.ingestion import IngestionError, extract_curriculum_file
from app.models import ContentChunk, Curriculum, Grade, Lesson, Subject, UploadedDocument
from app.rag import compute_local_embedding, tokenize_arabic
from app.schemas import (
    AddChunkRequest,
    CurriculumTreeResponse,
    GradeOut,
    LessonOut,
    SubjectOut,
    UploadCurriculumResponse,
    UploadedDocumentOut,
)

router = APIRouter(prefix="/api/v1/curriculum", tags=["curriculum"])


@router.get("/tree", response_model=CurriculumTreeResponse)
def get_curriculum_tree(db: Session = Depends(get_db)) -> CurriculumTreeResponse:
    stmt = (
        select(Curriculum)
        .options(
            selectinload(Curriculum.grades)
            .selectinload(Grade.subjects)
            .selectinload(Subject.lessons)
            .selectinload(Lesson.chunks)
        )
        .limit(1)
    )
    curriculum = db.scalar(stmt)
    if not curriculum:
        raise HTTPException(status_code=404, detail="Curriculum not initialized")

    grades_out: list[GradeOut] = []
    for g in sorted(curriculum.grades, key=lambda x: x.grade_number):
        subjects_out: list[SubjectOut] = []
        for s in g.subjects:
            lessons_out = [
                LessonOut(
                    id=les.id,
                    unit_title_ar=les.unit_title_ar,
                    title_ar=les.title_ar,
                    summary_ar=les.summary_ar,
                    starter_questions=les.starter_questions or [],
                    chunk_count=len(les.chunks),
                )
                for les in s.lessons
            ]
            subjects_out.append(
                SubjectOut(
                    id=s.id,
                    code=s.code,
                    name_ar=s.name_ar,
                    icon=s.icon,
                    lessons=lessons_out,
                )
            )
        grades_out.append(
            GradeOut(
                id=g.id,
                grade_number=g.grade_number,
                name_ar=g.name_ar,
                subjects=subjects_out,
            )
        )

    return CurriculumTreeResponse(
        curriculum_id=curriculum.id,
        name_ar=curriculum.name_ar,
        academic_year=curriculum.academic_year,
        version_tag=curriculum.version_tag,
        grades=grades_out,
    )


@router.post("/chunks", status_code=201)
def add_curriculum_chunk(payload: AddChunkRequest, db: Session = Depends(get_db)) -> dict:
    lesson = db.scalar(
        select(Lesson)
        .options(selectinload(Lesson.subject))
        .where(Lesson.id == payload.lesson_id)
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    chunk_id = f"chk-custom-{uuid.uuid4().hex[:8]}"
    keywords = list(dict.fromkeys(tokenize_arabic(payload.content_ar)))[:15]
    chunk = ContentChunk(
        id=chunk_id,
        lesson_id=lesson.id,
        grade_id=lesson.subject.grade_id,
        subject_id=lesson.subject_id,
        source_title=payload.source_title,
        page_number=payload.page_number,
        content_ar=payload.content_ar.strip(),
        keywords=keywords,
        embedding=compute_local_embedding(payload.content_ar),
    )
    db.add(chunk)
    db.commit()
    return {
        "id": chunk.id,
        "lesson_id": chunk.lesson_id,
        "source_title": chunk.source_title,
        "page_number": chunk.page_number,
        "indexed": True,
    }


@router.post("/upload", response_model=UploadCurriculumResponse, status_code=201)
async def upload_curriculum_file(
    file: UploadFile = File(...),
    lesson_id: str = Form(...),
    source_title: str = Form(default=""),
    subject_id: str = Form(default=""),
    new_lesson_title: str = Form(default=""),
    new_unit_title: str = Form(default="دروس مرفوعة"),
    db: Session = Depends(get_db),
) -> UploadCurriculumResponse:
    raw_bytes = await file.read()
    filename = file.filename or "document.txt"

    try:
        extracted = extract_curriculum_file(filename=filename, raw_bytes=raw_bytes)
    except IngestionError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    # Resolve target lesson (either existing or newly created under subject_id)
    if lesson_id == "__new__":
        if not subject_id or not new_lesson_title.strip():
            raise HTTPException(
                status_code=400,
                detail="لإنشاء درس جديد، يرجى اختيار المادة وكتابة عنوان الدرس.",
            )
        subject = db.scalar(select(Subject).where(Subject.id == subject_id))
        if not subject:
            raise HTTPException(status_code=404, detail="المادة المختارة غير موجودة.")

        new_les_id = f"les-upload-{uuid.uuid4().hex[:8]}"
        lesson = Lesson(
            id=new_les_id,
            subject_id=subject.id,
            unit_title_ar=new_unit_title.strip() or "دروس مرفوعة",
            title_ar=new_lesson_title.strip(),
            summary_ar=f"درس مرفوع من ملف: {filename}",
            starter_questions=[
                f"اشرحلي درس {new_lesson_title.strip()}",
                "إيه أهم النقاط في الدرس ده؟",
            ],
        )
        db.add(lesson)
        db.flush()
        grade_id = subject.grade_id
        resolved_subject_id = subject.id
    else:
        lesson = db.scalar(
            select(Lesson)
            .options(selectinload(Lesson.subject))
            .where(Lesson.id == lesson_id)
        )
        if not lesson:
            raise HTTPException(status_code=404, detail="الدرس المختار غير موجود.")
        grade_id = lesson.subject.grade_id
        resolved_subject_id = lesson.subject_id

    clean_source = source_title.strip() or Path(filename).stem
    doc_id = f"doc-{uuid.uuid4().hex[:8]}"

    doc_record = UploadedDocument(
        id=doc_id,
        lesson_id=lesson.id,
        filename=filename,
        file_type=extracted.file_type,
        source_title=clean_source,
        pages_processed=extracted.pages_processed,
        chunks_created=len(extracted.chunks),
    )
    db.add(doc_record)

    for idx, piece in enumerate(extracted.chunks, start=1):
        chunk_id = f"chk-{doc_id}-{idx}"
        keywords = list(dict.fromkeys(tokenize_arabic(piece.content)))[:18]
        db.add(
            ContentChunk(
                id=chunk_id,
                lesson_id=lesson.id,
                document_id=doc_id,
                grade_id=grade_id,
                subject_id=resolved_subject_id,
                source_title=clean_source,
                page_number=piece.page_number,
                content_ar=piece.content,
                keywords=keywords,
                embedding=compute_local_embedding(piece.content),
            )
        )

    db.commit()

    return UploadCurriculumResponse(
        document_id=doc_id,
        filename=filename,
        file_type=extracted.file_type,
        lesson_id=lesson.id,
        lesson_title_ar=lesson.title_ar,
        source_title=clean_source,
        pages_processed=extracted.pages_processed,
        chunks_created=len(extracted.chunks),
        preview_chunks=[c.content[:220] for c in extracted.chunks[:2]],
    )


@router.get("/documents", response_model=list[UploadedDocumentOut])
def list_uploaded_documents(db: Session = Depends(get_db)) -> list[UploadedDocumentOut]:
    docs = list(
        db.scalars(select(UploadedDocument).order_by(desc(UploadedDocument.created_at))).all()
    )
    lessons_by_id = {
        les.id: les.title_ar for les in db.scalars(select(Lesson)).all()
    }
    return [
        UploadedDocumentOut(
            id=d.id,
            lesson_id=d.lesson_id,
            lesson_title_ar=lessons_by_id.get(d.lesson_id, d.lesson_id),
            filename=d.filename,
            file_type=d.file_type,
            source_title=d.source_title,
            pages_processed=d.pages_processed,
            chunks_created=d.chunks_created,
            created_at=d.created_at,
        )
        for d in docs
    ]


@router.delete("/documents/{doc_id}")
def delete_uploaded_document(doc_id: str, db: Session = Depends(get_db)) -> dict:
    doc = db.scalar(select(UploadedDocument).where(UploadedDocument.id == doc_id))
    if not doc:
        raise HTTPException(status_code=404, detail="الملف غير موجود.")

    chunks = list(
        db.scalars(select(ContentChunk).where(ContentChunk.document_id == doc_id)).all()
    )
    for c in chunks:
        db.delete(c)
    db.delete(doc)
    db.commit()
    return {"deleted_document_id": doc_id, "deleted_chunks": len(chunks)}
