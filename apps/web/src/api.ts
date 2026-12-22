const API_BASE = import.meta.env.VITE_API_URL || "";

export interface SourceReference {
  chunk_id: string;
  lesson_id: string;
  source_title: string;
  page_number: number;
  excerpt: string;
  score: number;
}

export interface ChatAskResponse {
  answer_text: string;
  evidence_status: "grounded" | "abstained" | "safety_blocked";
  source_references: SourceReference[];
  grade_level: string;
  ai_provider: string;
  safety_note?: string | null;
  stars_earned: number;
}

export interface LessonOut {
  id: string;
  unit_title_ar: string;
  title_ar: string;
  summary_ar: string;
  starter_questions: string[];
  chunk_count: number;
}

export interface SubjectOut {
  id: string;
  code: string;
  name_ar: string;
  icon: string;
  lessons: LessonOut[];
}

export interface GradeOut {
  id: string;
  grade_number: number;
  name_ar: string;
  subjects: SubjectOut[];
}

export interface CurriculumTreeResponse {
  curriculum_id: string;
  name_ar: string;
  academic_year: string;
  version_tag: string;
  grades: GradeOut[];
}

export interface QuizQuestion {
  id: string;
  question_ar: string;
  options: string[];
  correct_index: number;
  explanation_ar: string;
  source_title: string;
}

export interface QuizGenerateResponse {
  lesson_id: string;
  lesson_title_ar: string;
  questions: QuizQuestion[];
}

export interface QuizSubmitResponse {
  stars_added: number;
  total_stars: number;
  encouragement_ar: string;
}

export interface HealthResponse {
  status: string;
  app_version: string;
  database_backend: string;
  pgvector_enabled: boolean;
  ai_mode_configured: string;
  ai_provider_active: string;
  ollama_available: boolean;
  ollama_model: string;
}

export interface VoiceConfigResponse {
  live_voice_enabled: boolean;
  voice_name: string;
  language_code: string;
  model: string;
  input_sample_rate: number;
  output_sample_rate: number;
}

export interface LiveVoiceSessionResponse {
  token: string;
  model: string;
  api_version: string;
  expires_at: string;
  voice_name: string;
  language_code: string;
  input_sample_rate: number;
  output_sample_rate: number;
  lesson_title_ar: string;
}

export interface GuardianOverviewResponse {
  learner_id: string;
  display_name: string;
  grade_name_ar: string;
  age: number;
  stars_earned: number;
  voice_enabled: boolean;
  total_questions: number;
  grounded_count: number;
  abstained_count: number;
  safety_blocked_count: number;
  recent_turns: {
    id: number;
    lesson_id: string;
    user_message: string;
    assistant_answer: string;
    evidence_status: string;
    ai_provider: string;
    input_mode: string;
    created_at: string;
  }[];
  safety_events: {
    id: number;
    category: string;
    action_taken: string;
    note_ar: string;
    created_at: string;
  }[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = (await res.json()) as { detail?: string };
      if (typeof err.detail === "string" && err.detail.trim()) {
        detail = err.detail;
      }
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export interface UploadedDocumentOut {
  id: string;
  lesson_id: string;
  lesson_title_ar: string;
  filename: string;
  file_type: string;
  source_title: string;
  pages_processed: number;
  chunks_created: number;
  created_at: string;
}

export interface UploadCurriculumResponse {
  document_id: string;
  filename: string;
  file_type: string;
  lesson_id: string;
  lesson_title_ar: string;
  source_title: string;
  pages_processed: number;
  chunks_created: number;
  preview_chunks: string[];
}

export const api = {
  getHealth: () => request<HealthResponse>("/api/v1/health"),
  getVoiceConfig: () => request<VoiceConfigResponse>("/api/v1/voice/config"),
  createLiveVoiceSession: (lesson_id: string, learner_id: string) =>
    request<LiveVoiceSessionResponse>("/api/v1/voice/live-session", {
      method: "POST",
      body: JSON.stringify({ lesson_id, learner_id }),
    }),
  getCurriculumTree: () => request<CurriculumTreeResponse>("/api/v1/curriculum/tree"),
  askRon: (payload: {
    learner_id: string;
    grade_id: string;
    subject_id: string;
    lesson_id: string;
    message: string;
    input_mode: "text" | "voice_ptt";
  }) =>
    request<ChatAskResponse>("/api/v1/chat/ask", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  generateQuiz: (lesson_id: string) =>
    request<QuizGenerateResponse>("/api/v1/quiz/generate", {
      method: "POST",
      body: JSON.stringify({ lesson_id, count: 3 }),
    }),
  submitQuiz: (payload: {
    learner_id: string;
    lesson_id: string;
    correct_count: number;
    total_count: number;
  }) =>
    request<QuizSubmitResponse>("/api/v1/quiz/submit", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getGuardianOverview: (learnerId: string) =>
    request<GuardianOverviewResponse>(`/api/v1/guardian/overview/${learnerId}`),
  clearHistory: (learnerId: string) =>
    request<{ deleted_turns: number }>(`/api/v1/guardian/history/${learnerId}`, {
      method: "DELETE",
    }),
  addChunk: (payload: {
    lesson_id: string;
    source_title: string;
    page_number: number;
    content_ar: string;
  }) =>
    request<{ id: string; indexed: boolean }>("/api/v1/curriculum/chunks", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getUploadedDocuments: () => request<UploadedDocumentOut[]>("/api/v1/curriculum/documents"),
  deleteUploadedDocument: (docId: string) =>
    request<{ deleted_document_id: string; deleted_chunks: number }>(
      `/api/v1/curriculum/documents/${docId}`,
      { method: "DELETE" }
    ),
  uploadCurriculumFile: async (formData: FormData): Promise<UploadCurriculumResponse> => {
    const res = await fetch(`${API_BASE}/api/v1/curriculum/upload`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const err = (await res.json()) as { detail?: string };
        if (err.detail) detail = err.detail;
      } catch {
        // ignore
      }
      throw new Error(detail);
    }
    return res.json() as Promise<UploadCurriculumResponse>;
  },
};
