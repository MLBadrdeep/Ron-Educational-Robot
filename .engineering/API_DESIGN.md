# API Design — Ron-Educational-Robot

## 1. Conventions & Standards

- **Base Path:** `/api/v1` (REST) and `/ws/v1` (WebSockets).
- **Contract-First:** FastAPI generates OpenAPI 3.1 schema at `/api/v1/openapi.json`; TypeScript client types are generated from this schema so frontend and backend never drift.
- **Error Format:** RFC 7807 Problem Details (`application/problem+json`) with `type`, `title`, `status`, `detail`, `trace_id`, and optional `errors[]`. Never leak stack traces or internal SQL errors.
- **Pagination:** Cursor-based or `limit`/`offset` (`default=20, max=100`) returning `{ items, total, limit, offset }`.
- **Rate Limiting:** Per-IP and per-user/child token-bucket limits (stricter on auth, LLM chat, quiz generation, and voice endpoints).

---

## 2. Authentication & Session Model

- **Parent / Admin:** `Authorization: Bearer <access_jwt>` (15-min TTL) + `HttpOnly; Secure; SameSite=Lax` refresh cookie (7-day TTL, rotated on use).
- **Child Session:** Issued via `POST /api/v1/auth/child-session` (authenticated by Parent or household PIN). Carries `role: "child"`, `child_id`, `parent_id`, `grade_level`, and short TTL (60 min, renewable while within daily time limit). Child tokens can **only** access `/child/*` and `/ws/v1/session` endpoints.

---

## 3. REST Endpoint Map

### 3.1 Authentication (`/api/v1/auth`)
| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register parent account |
| POST | `/auth/login` | Public | Authenticate parent or admin |
| POST | `/auth/refresh` | Cookie | Rotate refresh token & issue new access token |
| POST | `/auth/logout` | Authenticated | Revoke refresh token |
| POST | `/auth/child-session` | Parent | Start scoped child session for a specific `child_id` |
| GET | `/auth/me` | Authenticated | Current actor profile & permissions |

### 3.2 Public / Authenticated Curriculum Discovery (`/api/v1/curricula`)
| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET | `/curricula/countries` | Authenticated | List supported countries (`EG`, future `SA`, `AE`, `KW`, `INTL`) |
| GET | `/curricula/countries/{country_code}/systems` | Authenticated | List education systems & active curriculum versions for a country |
| GET | `/curricula/versions/{version_id}/grades` | Authenticated | List grade levels & age bands for a curriculum version (used during child profile setup) |

### 3.3 Parent & Child Profiles (`/api/v1/parent`)
| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET | `/parent/children` | Parent | List household child profiles |
| POST | `/parent/children` | Parent | Create child profile (requires parental consent flag) |
| PATCH | `/parent/children/{child_id}` | Parent | Update grade, language, time limit, pause state |
| DELETE | `/parent/children/{child_id}` | Parent | Permanently erase child profile & all associated data |
| GET | `/parent/children/{child_id}/report` | Parent | Fetch learning progress report & mastery breakdown |
| GET | `/parent/children/{child_id}/safety-alerts` | Parent | List redacted safety incidents for child |
| POST | `/parent/children/{child_id}/export` | Parent | Export child learning & conversation data (JSON) |

### 3.4 Child Companion & Tutoring (`/api/v1/child`)
| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET | `/child/subjects` | Child | List verified subjects & curriculum nodes for the child's assigned `curriculum_version_id` & `grade_level_id` |
| POST | `/child/conversations` | Child | Start a new tutoring conversation |
| GET | `/child/conversations` | Child | List child's recent conversations |
| POST | `/child/conversations/{id}/messages` | Child | Send text message (REST fallback; returns Ron's reply + citations + avatar state) |
| POST | `/child/voice/turn` | Child | REST fallback for single audio turn (multipart audio -> transcript + reply + audio stream) |
| POST | `/child/quizzes/generate` | Child | Generate curriculum-grounded quiz for a lesson/topic |
| POST | `/child/quizzes/{quiz_id}/submit` | Child | Submit answers, get encouraging grading & explanations |

### 3.5 Curriculum & Admin Operations (`/api/v1/admin`)
| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET / POST | `/admin/countries` | Admin | Manage supported countries (`EG`, `SA`, `AE`, `KW`, `INTL`) |
| GET / POST | `/admin/education-systems` | Admin | Manage education systems, hierarchy schemas & assessment frameworks |
| GET / POST | `/admin/curricula/versions` | Admin | Manage curricula, academic years, versions (`draft | active | archived`), grades, subjects, recursive nodes & learning objectives |
| POST | `/admin/documents/upload` | Admin | Upload PDF/DOCX/MD/TXT source file with provenance metadata & isolation keys |
| POST | `/admin/documents/{id}/approve` | Admin | Mark document `verified` (enables curriculum-isolated RAG retrieval) |
| POST | `/admin/documents/{id}/reindex` | Admin | Re-run extraction, chunking, and embedding |
| POST | `/admin/rag/test-query` | Admin | Debug curriculum-isolated hybrid retrieval & inspect returned chunks/citations |
| GET | `/admin/moderation/incidents` | Admin | Review flagged safety incidents |
| GET / PATCH | `/admin/providers` | Admin | View/update active LLM, Embedding, STT, TTS providers & priorities |
| GET | `/admin/health` | Admin | Deep health check (DB, pgvector, Redis, active AI/Voice providers) |

---

## 4. WebSocket Protocol (`/ws/v1/session`)

Used by the Child Companion UI for low-latency **streaming text chat** and **real-time voice turns**.

- **Authentication:** Short-lived single-use WS ticket obtained via `POST /api/v1/auth/ws-ticket` (avoids putting JWTs in query strings/server logs).
- **Client -> Server Events (JSON / Binary Audio Frames):**
  - `session.start`: `{ conversation_id, mode: "text" | "voice", subject_id?, lesson_id?, language_hint? }`
  - `chat.message`: `{ text }`
  - `audio.start`: `{ format: "webm_opus" | "pcm_16k", language_hint? }`
  - *Binary frames:* Audio chunks (capped at max chunk size & max turn duration of 30s)
  - `audio.end`: `{}`
  - `turn.cancel`: `{}` (barge-in / stop speaking)
- **Server -> Client Events:**
  - `ron.state`: `{ state: "idle" | "listening" | "thinking" | "speaking" | "celebrating" }`
  - `stt.transcript`: `{ text, language, is_final }`
  - `tutor.delta`: `{ text_chunk }` (streamed token-by-token)
  - `tutor.complete`: `{ message_id, full_text, citations[], safety_status }`
  - `tts.audio`: Binary audio frames or `{ audio_base64, mime_type, seq }`
  - `tts.done`: `{}`
  - `safety.notice`: `{ friendly_message }` (calm child-appropriate redirect if blocked)
  - `error`: `{ code, message }`
