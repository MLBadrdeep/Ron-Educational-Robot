from datetime import datetime, timezone
from typing import Any
from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    JSON,
    TypeDecorator,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
try:
    from pgvector.sqlalchemy import Vector
except ImportError:  # pragma: no cover
    Vector = None  # type: ignore[assignment]

from app.config import settings
from app.db import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class EmbeddingVector(TypeDecorator):
    """Uses native pgvector Vector(dim) on PostgreSQL and JSON float list on SQLite."""

    impl = JSON
    cache_ok = True

    def __init__(self, dim: int = 64):
        super().__init__()
        self.dim = dim

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql" and Vector is not None:
            return dialect.type_descriptor(Vector(self.dim))
        return dialect.type_descriptor(JSON())

    def process_bind_param(self, value: Any, dialect):
        if value is None:
            return None
        if dialect.name == "postgresql":
            return [float(x) for x in value]
        return [float(x) for x in value]

    def process_result_value(self, value: Any, dialect):
        if value is None:
            return None
        return [float(x) for x in value]


class Curriculum(Base):
    __tablename__ = "curricula"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    country_code: Mapped[str] = mapped_column(String(8), index=True)
    name_ar: Mapped[str] = mapped_column(String(200))
    name_en: Mapped[str] = mapped_column(String(200))
    academic_year: Mapped[str] = mapped_column(String(32))
    version_tag: Mapped[str] = mapped_column(String(32), default="2025-2026.v1")

    grades: Mapped[list["Grade"]] = relationship(back_populates="curriculum", cascade="all, delete-orphan")


class Grade(Base):
    __tablename__ = "grades"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    curriculum_id: Mapped[str] = mapped_column(ForeignKey("curricula.id"), index=True)
    grade_number: Mapped[int] = mapped_column(Integer)
    name_ar: Mapped[str] = mapped_column(String(120))
    age_min: Mapped[int] = mapped_column(Integer, default=8)
    age_max: Mapped[int] = mapped_column(Integer, default=11)

    curriculum: Mapped["Curriculum"] = relationship(back_populates="grades")
    subjects: Mapped[list["Subject"]] = relationship(back_populates="grade", cascade="all, delete-orphan")


class Subject(Base):
    __tablename__ = "subjects"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    grade_id: Mapped[str] = mapped_column(ForeignKey("grades.id"), index=True)
    code: Mapped[str] = mapped_column(String(32))
    name_ar: Mapped[str] = mapped_column(String(120))
    icon: Mapped[str] = mapped_column(String(32), default="book")

    grade: Mapped["Grade"] = relationship(back_populates="subjects")
    lessons: Mapped[list["Lesson"]] = relationship(back_populates="subject", cascade="all, delete-orphan")


class Lesson(Base):
    __tablename__ = "lessons"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    subject_id: Mapped[str] = mapped_column(ForeignKey("subjects.id"), index=True)
    unit_title_ar: Mapped[str] = mapped_column(String(200))
    title_ar: Mapped[str] = mapped_column(String(200))
    summary_ar: Mapped[str] = mapped_column(Text)
    starter_questions: Mapped[list[str]] = mapped_column(JSON, default=list)

    subject: Mapped["Subject"] = relationship(back_populates="lessons")
    chunks: Mapped[list["ContentChunk"]] = relationship(back_populates="lesson", cascade="all, delete-orphan")


class UploadedDocument(Base):
    __tablename__ = "uploaded_documents"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    lesson_id: Mapped[str] = mapped_column(ForeignKey("lessons.id"), index=True)
    filename: Mapped[str] = mapped_column(String(255))
    file_type: Mapped[str] = mapped_column(String(16))
    source_title: Mapped[str] = mapped_column(String(200))
    pages_processed: Mapped[int] = mapped_column(Integer, default=1)
    chunks_created: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class ContentChunk(Base):
    __tablename__ = "content_chunks"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    lesson_id: Mapped[str] = mapped_column(ForeignKey("lessons.id"), index=True)
    document_id: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    grade_id: Mapped[str] = mapped_column(String(64), index=True)
    subject_id: Mapped[str] = mapped_column(String(64), index=True)
    source_title: Mapped[str] = mapped_column(String(200))
    page_number: Mapped[int] = mapped_column(Integer, default=1)
    content_ar: Mapped[str] = mapped_column(Text)
    keywords: Mapped[list[str]] = mapped_column(JSON, default=list)
    embedding: Mapped[list[float]] = mapped_column(EmbeddingVector(settings.embedding_dim))

    lesson: Mapped["Lesson"] = relationship(back_populates="chunks")


class LearnerProfile(Base):
    __tablename__ = "learner_profiles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    display_name: Mapped[str] = mapped_column(String(120))
    grade_id: Mapped[str] = mapped_column(ForeignKey("grades.id"))
    age: Mapped[int] = mapped_column(Integer)
    voice_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    guardian_consent_given: Mapped[bool] = mapped_column(Boolean, default=True)
    stars_earned: Mapped[int] = mapped_column(Integer, default=0)


class ConversationTurn(Base):
    __tablename__ = "conversation_turns"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    learner_id: Mapped[str] = mapped_column(ForeignKey("learner_profiles.id"), index=True)
    lesson_id: Mapped[str] = mapped_column(String(64), index=True)
    user_message: Mapped[str] = mapped_column(Text)
    assistant_answer: Mapped[str] = mapped_column(Text)
    evidence_status: Mapped[str] = mapped_column(String(32))  # grounded | abstained | safety_blocked
    source_references: Mapped[list[dict]] = mapped_column(JSON, default=list)
    ai_provider: Mapped[str] = mapped_column(String(64))
    input_mode: Mapped[str] = mapped_column(String(16), default="text")  # text | voice_ptt
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class SafetyEvent(Base):
    __tablename__ = "safety_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    learner_id: Mapped[str] = mapped_column(String(64), index=True)
    category: Mapped[str] = mapped_column(String(64))
    action_taken: Mapped[str] = mapped_column(String(64))
    note_ar: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
