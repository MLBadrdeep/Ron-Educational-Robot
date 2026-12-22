# Software Requirements Specification — Ron-Educational-Robot

## 1. Functional Requirements (FR)

### 1.1 Authentication & Authorization (AUTH)
- **FR-AUTH-01:** Parents and Admins authenticate via email/password with secure Argon2id password hashing and short-lived JWT access tokens + rotating HttpOnly refresh tokens.
- **FR-AUTH-02:** Children do **not** create independent accounts; a parent creates a child profile and launches a **Child Session** using a parent-authorized session switch or a child-friendly PIN/picture-passcode scoped to the parent's household.
- **FR-AUTH-03:** Role-Based Access Control (RBAC) enforces strict separation between `child`, `parent`, and `admin` roles, plus household ownership checks on every child-scoped resource.

### 1.2 Child Profiles & Parent Management (PROF)
- **FR-PROF-01:** Parents can create, update, pause, and delete child profiles (display name/nickname, age/birth year, assigned **Education System / Curriculum / Version / Grade Level** via the Universal Curriculum Engine, preferred language e.g. `ar-EG` / `en` / `bilingual`, learning preferences, daily time limit). Initial prototype seeds **Egypt — Primary School (Grades 1–6)** via data configuration only.
- **FR-PROF-02:** Parents can view child learning dashboards: subjects practiced, mastery scores, quiz history, time spent, strengths/weaknesses, and safety alert summaries.
- **FR-PROF-03:** Parents can export or permanently delete all of a child's conversation history, audio transcripts, and analytics data (Right to Erasure).

### 1.3 Universal Curriculum Engine & Content Processing (CURR)
- **FR-CURR-01:** The platform MUST implement a **Universal Curriculum Engine** supporting multiple countries (e.g., Egypt, Saudi Arabia, UAE, Kuwait) and international education systems (e.g., British, American, IB) with **zero hardcoded country-specific structures** in core business logic.
- **FR-CURR-02:** Admins can configure `Country -> Education System -> Curriculum -> Academic Year / Version -> Stage / Grade Level -> Subject -> Flexible Taxonomy Nodes (Term / Strand / Unit / Topic / Lesson)` plus curriculum-specific **Learning Objectives / Standards** and **Assessment Frameworks**.
- **FR-CURR-03:** Admins can upload approved educational sources (PDF, DOCX, Markdown, TXT) with complete **source provenance metadata** (ministry/publisher, edition, ISBN/reference code, academic year, language, approval status `draft | verified | archived`).
- **FR-CURR-04:** The ingestion pipeline extracts text (with Arabic RTL & diacritics normalization and English support), cleans noise, chunks semantically, generates embeddings, and stores vectors in `pgvector` tagged with strict curriculum isolation keys (`country_code`, `education_system_id`, `curriculum_id`, `curriculum_version_id`, `grade_level_id`, `subject_id`).
- **FR-CURR-05:** Only `verified` curriculum documents belonging to the child's active `curriculum_version_id` and `grade_level_id` are eligible for child-facing RAG retrieval. Cross-country and cross-system leakage MUST be impossible by design.
- **FR-CURR-06:** Initial prototype data seeding focuses strictly on **Egypt — Primary School (Arabic primary language, English additional language)** using the same universal data-driven engine.

### 1.4 RAG Knowledge Engine & AI Tutor (TUTOR)
- **FR-TUTOR-01:** The AI Tutor retrieves top-K curriculum chunks strictly scoped by the child's `curriculum_version_id`, `grade_level_id`, `subject_id` (when detected/selected), and `approval_status = 'verified'`, enforcing hard isolation between countries and education systems.
- **FR-TUTOR-02:** Responses adapt vocabulary, sentence length, and pedagogical tone to the child's age band and curriculum-specific learning objectives.
- **FR-TUTOR-03:** The Tutor supports the curriculum's configured languages and regional dialects (initial prototype: Egyptian Arabic, Modern Standard Arabic, English, and mixed code-switching; extensible to Gulf Arabic and international English curricula).
- **FR-TUTOR-04:** When a factual academic question has no verified match in the child's assigned curriculum version, Ron transparently states it does not have that lesson yet and avoids fabricating facts or leaking content from other countries/systems.
- **FR-TUTOR-05:** Pluggable LLM providers (OpenAI, Gemini, Local OpenAI-compatible) are selectable via Admin configuration with automatic health checks and fallback support.

### 1.5 Conversation Management (CONV)
- **FR-CONV-01:** Persist multi-turn conversations per child with sliding-window context + rolling summary memory to stay within token budgets.
- **FR-CONV-02:** Support real-time streaming responses over WebSockets and fallback turn-based REST endpoints.
- **FR-CONV-03:** Emit mascot/avatar state events (`idle`, `listening`, `thinking`, `speaking`, `celebrating`) alongside conversation turns (used by UI now and future ROS 2/MQTT bridge).

### 1.6 Voice Processing (VOICE)
- **FR-VOICE-01:** Accept child voice audio via WebSocket streaming or REST upload, transcribe via pluggable STT supporting `ar-EG` and `en`.
- **FR-VOICE-02:** Synthesize Ron's responses into child-friendly, natural speech (`ar-EG` and `en`) via pluggable TTS.
- **FR-VOICE-03:** Raw child voice audio is processed ephemerally in memory by default and **not** persisted to disk unless explicit opt-in debugging is enabled in non-production environments.

### 1.7 Quiz & Assessment (QUIZ)
- **FR-QUIZ-01:** Generate age-appropriate quizzes (multiple choice, true/false, fill-in-the-blank, short answer) grounded in verified curriculum chunks and aligned to **curriculum-specific learning objectives and assessment rules**.
- **FR-QUIZ-02:** Grade child submissions automatically against curriculum-specific rubrics/objectives, provide encouraging hints/explanations with source references, and update topic mastery metrics.

### 1.8 Learning Analytics (ANALYT)
- **FR-ANALYT-01:** Track per-child, per-subject, and per-lesson mastery scores, accuracy trends, engagement streaks, and common misconceptions.
- **FR-ANALYT-02:** Generate human-readable Parent Progress Reports (weekly/on-demand summary) highlighting achievements and recommended practice topics.

### 1.9 Safety & Moderation (SAFE)
- **FR-SAFE-01:** Pre-LLM input guard screens every child message (text & STT transcript) for self-harm, abuse/distress signals, unsafe topics, prompt injection, and PII disclosure.
- **FR-SAFE-02:** Post-LLM output guard verifies tone, age-appropriateness, absence of external URLs/contact requests, and policy compliance before delivering or speaking the response.
- **FR-SAFE-03:** High-severity safety events log a redacted incident record and notify the parent portal immediately while giving the child a calm, supportive redirect.

### 1.10 Administration Dashboard (ADMIN)
- **FR-ADMIN-01:** Manage curriculum documents, trigger re-indexing, inspect retrieval quality, review moderation incidents, and manage AI/Voice provider configurations (without exposing secret API keys in UI responses).

---

## 2. Non-Functional Requirements (NFR)

| Category | Requirement | Target |
|---|---|---|
| **Performance** | Text chat first-token latency (streaming) | <= 1.2s p50, <= 2.5s p95 |
| **Performance** | Voice end-to-end turn latency (STT + LLM + TTS) | <= 2.5s p50, <= 4.5s p95 |
| **Performance** | RAG vector + lexical retrieval latency | <= 150ms p95 for 100k chunks |
| **Security** | Password hashing | Argon2id |
| **Security** | Transport & secrets | TLS 1.3 in transit; zero secrets in code/git/logs |
| **Privacy** | Child data minimization (COPPA / GDPR-K aligned) | No raw audio retention by default; PII redaction in logs; full parent deletion |
| **Reliability** | Provider resilience | Circuit breaker + configurable fallback LLM/Voice provider |
| **Accessibility** | Child UI usability | RTL (`dir="rtl"`) & LTR (`dir="ltr"`) full support, WCAG 2.1 AA contrast, large touch targets (>= 48px) |
| **Maintainability** | Code quality & test coverage | >= 80% unit/integration coverage on backend domain & safety modules; strict TypeScript (`strict: true`) |
| **Extensibility** | Future robot hardware integration | Zero coupling between domain services and UI/hardware via `DeviceBridgePort` event interface |
