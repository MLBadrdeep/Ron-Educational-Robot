from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class SourceReference(BaseModel):
    chunk_id: str
    lesson_id: str
    source_title: str
    page_number: int
    excerpt: str
    score: float


class ChatAskRequest(BaseModel):
    learner_id: str = Field(default="learner-youssef")
    grade_id: str
    subject_id: str
    lesson_id: str
    message: str = Field(min_length=1, max_length=600)
    input_mode: Literal["text", "voice_ptt"] = "text"


class ChatAskResponse(BaseModel):
    answer_text: str
    evidence_status: Literal["grounded", "abstained", "safety_blocked"]
    source_references: list[SourceReference]
    grade_level: str
    ai_provider: str
    safety_note: str | None = None
    stars_earned: int = 0


class LessonOut(BaseModel):
    id: str
    unit_title_ar: str
    title_ar: str
    summary_ar: str
    starter_questions: list[str]
    chunk_count: int


class SubjectOut(BaseModel):
    id: str
    code: str
    name_ar: str
    icon: str
    lessons: list[LessonOut]


class GradeOut(BaseModel):
    id: str
    grade_number: int
    name_ar: str
    subjects: list[SubjectOut]


class CurriculumTreeResponse(BaseModel):
    curriculum_id: str
    name_ar: str
    academic_year: str
    version_tag: str
    grades: list[GradeOut]


class AddChunkRequest(BaseModel):
    lesson_id: str
    source_title: str = Field(min_length=2, max_length=200)
    page_number: int = Field(default=1, ge=1, le=999)
    content_ar: str = Field(min_length=15, max_length=3000)


class UploadedDocumentOut(BaseModel):
    id: str
    lesson_id: str
    lesson_title_ar: str
    filename: str
    file_type: str
    source_title: str
    pages_processed: int
    chunks_created: int
    created_at: datetime


class UploadCurriculumResponse(BaseModel):
    document_id: str
    filename: str
    file_type: str
    lesson_id: str
    lesson_title_ar: str
    source_title: str
    pages_processed: int
    chunks_created: int
    preview_chunks: list[str]


class QuizQuestion(BaseModel):
    id: str
    question_ar: str
    options: list[str]
    correct_index: int
    explanation_ar: str
    source_title: str


class QuizGenerateRequest(BaseModel):
    lesson_id: str
    count: int = Field(default=3, ge=1, le=5)


class QuizGenerateResponse(BaseModel):
    lesson_id: str
    lesson_title_ar: str
    questions: list[QuizQuestion]


class QuizSubmitRequest(BaseModel):
    learner_id: str = Field(default="learner-youssef")
    lesson_id: str
    correct_count: int = Field(ge=0, le=10)
    total_count: int = Field(ge=1, le=10)


class QuizSubmitResponse(BaseModel):
    stars_added: int
    total_stars: int
    encouragement_ar: str


class TurnHistoryItem(BaseModel):
    id: int
    lesson_id: str
    user_message: str
    assistant_answer: str
    evidence_status: str
    ai_provider: str
    input_mode: str
    created_at: datetime


class SafetyEventItem(BaseModel):
    id: int
    category: str
    action_taken: str
    note_ar: str
    created_at: datetime


class GuardianOverviewResponse(BaseModel):
    learner_id: str
    display_name: str
    grade_name_ar: str
    age: int
    stars_earned: int
    voice_enabled: bool
    total_questions: int
    grounded_count: int
    abstained_count: int
    safety_blocked_count: int
    recent_turns: list[TurnHistoryItem]
    safety_events: list[SafetyEventItem]


class HealthResponse(BaseModel):
    status: str
    app_version: str
    database_backend: str
    pgvector_enabled: bool
    ai_mode_configured: str
    ai_provider_active: str
    ollama_available: bool
    ollama_model: str


class VoiceConfigResponse(BaseModel):
    live_voice_enabled: bool
    key_format_ok: bool = True
    voice_name: str
    language_code: str
    model: str
    input_sample_rate: int
    output_sample_rate: int


class LiveVoiceSessionRequest(BaseModel):
    lesson_id: str
    learner_id: str = Field(default="learner-youssef")


class LiveVoiceSessionResponse(BaseModel):
    token: str
    model: str
    api_version: str
    expires_at: str
    voice_name: str
    language_code: str
    input_sample_rate: int
    output_sample_rate: int
    lesson_title_ar: str
