# Implementation Plan — Ron-Educational-Robot

**Gate Status:** **STOPPED AT APPROVAL GATE** — No application code will be written until explicit human approval is granted.

---

## 1. Engineering Team Assignments & Orchestration Verification

### Orchestration System Status (Honest Assessment)
- **External AEOS Path (`C:\Users\badr\Desktop\Projects\AI-EngineeringAntigravity-Engineering-OS`):** Not accessible from this workspace (outside sandbox; unsandboxed access denied). No duplicate or unverified files were copied.
- **Antigravity Native Orchestration:** Verified available via `define_subagent`, `invoke_subagent`, and `send_message`, plus persistent state in `.engineering/` (`TASKS/`, `HANDOFFS/`, `DECISIONS/`, `REPORTS/`, `LOGS/`).
- **No Duplicate Agents:** Specialist subagents will be defined **once per needed role** on demand during implementation (skipping duplicate definitions if a built-in role such as `research` already covers the need).

### 10-Role Assignment Matrix

| # | Role | Primary Ownership | Active Milestones |
|---|---|---|---|
| 1 | **Technical Lead / Chief Orchestrator** | Coordinates milestones, enforces architecture & safety gates, manages `.engineering/` state, handoffs, and code reviews | All (M0–M6) |
| 2 | **Software Architect** | Enforces modular monolith boundaries, `ports.py` contracts, ADRs, OpenAPI & WebSocket contracts, `DeviceBridgePort` | M0, M2, M3, M6 |
| 3 | **Backend Developer** | FastAPI modules (`auth`, `child_profiles`, `parent_management`, `curriculum`, `conversations`, `quiz_assessment`, `learning_analytics`, `admin_ops`) | M0–M6 |
| 4 | **Frontend Developer** | React + TypeScript SPA, OpenAPI client generation, RTL (`ar-EG`) & LTR (`en`) i18n, WebSocket audio/chat client | M0, M1, M3–M6 |
| 5 | **UI/UX Designer** | Kid-friendly Child Companion UI (ages 6–12, large touch targets, avatar states), clear Parent Portal, clean Admin Console, WCAG 2.1 AA | M1, M3, M4, M5 |
| 6 | **AI/ML Engineer** | `LLMProviderPort` (OpenAI/Gemini/Local), Arabic/English RAG ingestion & hybrid retrieval, grade-adaptive prompts, STT/TTS pipeline, eval harness | M2, M3, M4, M5 |
| 7 | **Database Engineer** | PostgreSQL 16 + `pgvector` schema, Alembic migrations, HNSW & GIN indexing, query performance, retention & cascade erasure | M0, M1, M2, M5 |
| 8 | **Security Engineer** | 3-layer Child Safety & Moderation pipeline, PII scrubbing, Argon2id/JWT/RBAC hardening, threat modeling, red-team test suite | M1, M3, M4, M6 |
| 9 | **QA Engineer** | Unit/integration/E2E test suites, bilingual test fixtures, safety red-team automation, acceptance criteria verification | M1–M6 |
| 10 | **DevOps Engineer** | Docker Compose (`pgvector`, Redis, API, Web), CI/CD checks (lint/type/test/security scan), env/secret hygiene (no auto-prod deploy) | M0, M6 |

---

## 2. External Dependencies & Third-Party Evaluation Policy

Before installing or integrating any external library or GitHub repository, we verify **License (MIT/Apache-2.0/BSD preferred)**, **Maintenance Status**, **Security**, **Python 3.12 / Node 20+ Compatibility**, and **Minimal Dependency Footprint**.

### Planned Core Dependencies (To Be Pinned & Audited in M0)
- **Backend Python:** `fastapi`, `uvicorn[standard]`, `pydantic`, `pydantic-settings`, `sqlalchemy[asyncio]`, `asyncpg`, `alembic`, `pgvector`, `argon2-cffi`, `pyjwt`, `httpx`, `redis`, `pymupdf` (note: AGPL/commercial license check — **evaluate `pypdf` (BSD) vs `pdfplumber` (MIT) vs `pymupdf` (AGPL)** before M2!), `python-docx` (MIT).
  - *Important License Flag:* `PyMuPDF` uses AGPL-3.0. For permissive enterprise licensing (MIT/Apache/BSD), we recommend **`pypdf` (BSD-3-Clause) + `pdfplumber` (MIT)** as the default PDF extractor, keeping OCR/AGPL tools strictly opt-in!
- **AI / Voice SDKs (Official Only):** `openai` (Apache-2.0), `google-genai` (Apache-2.0). Optional local adapters communicate over standard HTTP (`httpx`) to Ollama / faster-whisper / Piper without bloating backend dependencies.
- **Frontend:** `react`, `react-dom`, `react-router-dom`, `tailwindcss`, `@tanstack/react-query`, `lucide-react`, `i18next` / `react-i18next`, `openapi-typescript`.
- **Testing & Quality:** `pytest`, `pytest-asyncio`, `ruff`, `mypy`, `vitest`, `@testing-library/react`, `playwright` (E2E).

---

## 3. Execution Workflow (Post-Approval)

1. **Milestone Kickoff:** Chief Orchestrator moves milestone tasks from `TASKS/BACKLOG.md` to `TASKS/IN_PROGRESS.md`.
2. **Contract-First Implementation:** Database migrations & OpenAPI/WS schemas land first, followed by service logic, adapters, and UI.
3. **Verification Gate:** Every milestone must pass lint, type-check, unit/integration tests, and security/safety checks before marking tasks `COMPLETED.md`.
4. **Persistence & Handoffs:** Update `PROJECT_STATUS.md`, `LOGS/session-log.md`, and write a milestone handoff in `HANDOFFS/` after each milestone.
5. **No Automatic Production Deployment:** All builds target local/staging dev environments only.

---

## 4. Approved Architecture Decisions Incorporated

- **ADR-004 (Approved 2026-12-13) — Multi-Curriculum Universal Engine:** Ron is designed as a multi-curriculum AI educational platform with a data-driven **Universal Curriculum Engine** (`Country -> EducationSystem -> Curriculum -> CurriculumVersion -> GradeLevel -> Subject -> Recursive CurriculumNode -> LearningObjective`). Zero Egyptian curriculum structures are hardcoded in core business logic; curriculum data is strictly isolated across countries, education systems, and versions at the database, repository, API, and RAG layers. Initial prototype data seeding focuses strictly on **Egypt — Primary School (Arabic primary, English additional)** while remaining ready for Saudi Arabia, UAE, Kuwait, British, American, and other international systems.

---

## 5. Approval Gate Checklist

Please review and confirm:
- [x] **Multi-Curriculum Universal Engine (ADR-004)** — *Approved*
- [ ] Modular Monolith architecture (13 domain modules) and repository structure
- [ ] PostgreSQL 16 + `pgvector` schema (including Universal Curriculum isolation tables) and `vector(1536)` hybrid RAG strategy
- [ ] Multi-country API surface (`/api/v1/curricula/*`, version/grade-bound child profiles)
- [ ] Pluggable AI (`OpenAI`, `Gemini`, `Local`) and Voice (`ar-EG` / `en`) provider architecture
- [ ] 3-layer Child Safety & Privacy controls (ephemeral audio, PII scrubbing, parent-anchored sessions)
- [ ] Permissive-license PDF extraction choice (`pypdf`/`pdfplumber` over AGPL `PyMuPDF`)
- [ ] Milestone roadmap (M0–M6) and preferred initial AI/Voice provider for local prototype testing
