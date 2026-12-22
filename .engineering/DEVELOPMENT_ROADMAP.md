# Development Roadmap — Ron Local AI Implementation Plan (Version 1.1: M0–M10)

> **Execution Rules:**
> 1. Architecture before implementation.
> 2. Benchmark before model approval & before hardware procurement.
> 3. Voice feasibility tested early (M1).
> 4. Every milestone requires documented deliverables, unit/integration/security tests, and explicit acceptance before proceeding.
> 5. Targets MUST be measured and reported; never represented as achieved without evidence.

---

## Dependency Graph (M0–M10)

```mermaid
flowchart TD
    M0["M0: Architecture & ADR Approval"] --> M1["M1: Hardware & AI Feasibility Benchmarks"]
    M1 --> M2["M2: Dedicated Local Infrastructure"]
    M2 --> M3["M3: Curriculum Ingestion & RAG"]
    M3 --> M4["M4: Local Educational AI Brain"]
    M1 --> M5["M5: Egyptian Arabic Voice Engine"]
    M4 --> M5
    M4 --> M6["M6: Student Application"]
    M5 --> M6
    M4 --> M7["M7: Adaptive Learning & Assessments"]
    M6 --> M7
    M2 --> M8["M8: Parent Dashboard & Child Safety"]
    M7 --> M8
    M8 --> M9["M9: Offline Security & Operational Hardening"]
    M9 --> M10["M10: Integration, Supervised Pilot & Release"]
```

---

## Milestone Details (M0–M10)

### M0 — Architecture and ADR Approval (Current Gate)
- **Objectives:** Finalize V1.1 fully offline/local architecture, approve ADR-001..014, validate monorepo structure, and approve the M1 benchmark methodology.
- **Tasks:** Review and sign off all `.engineering/` specs, finalize M1 benchmark dataset plan (zero real child data), approve `FINAL_IMPLEMENTATION_PLAN.md`.
- **Responsible Agents:** Technical Lead, Software Architect, Security Engineer, AI/ML Engineer, Database Engineer.
- **Dependencies:** Explicit human approval of V1.1 implementation plan.
- **Deliverables:** Approved `.engineering/` specs, `ARCHITECTURE_DECISIONS.md`, M1 Benchmark Plan.
- **Verification / Tests:** Architecture consistency audit (zero cloud runtime dependencies, zero hardcoded Egypt logic, zero hardcoded embedding dims).
- **Acceptance Criteria:** Explicit written human approval to enter M1.
- **Completion Conditions:** M0 sign-off logged in `PROJECT_STATUS.md` & `HANDOFFS/`.

### M1 — Hardware and AI Feasibility Benchmarks (Pre-Procurement & Pre-Model Approval)
- **Objectives:** Empirically benchmark candidate local LLMs (`Ollama`/`llama.cpp`), local multilingual embeddings, local Egyptian Arabic ASR (`whisper.cpp`/local), and local Egyptian Arabic TTS (`Piper`/local) to lock in model choices and finalize dedicated hardware procurement specs.
- **Tasks:** Build `benchmarks/` harness (synthetic/consented non-child Egyptian Arabic evaluation set), measure Egyptian Arabic understanding, curriculum reasoning, ASR WER, TTS human naturalness, VRAM/RAM/latency under 1..N concurrent sessions, and verify 100% offline execution.
- **Responsible Agents:** AI/ML Engineer (lead), DevOps Engineer, Software Architect, QA Engineer.
- **Dependencies:** M0.
- **Deliverables:** Documented Benchmark Report (`REPORTS/M1-hardware-ai-benchmarks.md`), Approved Model Selection ADR, Finalized Hardware Procurement Specification.
- **Unit / Integration / Security Tests:** Reproducible benchmark scripts; verify zero outbound network traffic during benchmark execution; verify zero real child data in eval set; verify license & speaker consent records for any voice dataset.
- **Acceptance Criteria:** Measured evidence against targets (Egyptian Arabic understanding >= 90%, ASR WER <= 20%, TTS >= 4/5 human score, Text P95 < 5s on target hardware); formal go/no-go decision recorded.
- **Completion Conditions:** Human sign-off on selected local models and hardware procurement.

### M2 — Dedicated Local Infrastructure
- **Objectives:** Provision Ubuntu Server LTS, Docker Compose stack, PostgreSQL 16 + `pgvector`, Redis, FastAPI & React+TS monorepo scaffolds, CI quality gates, and encrypted local storage.
- **Tasks:** Initialize monorepo, Docker Compose (offline image bundle support), LUKS/encrypted volumes, Alembic baseline (`vector`, `pg_trgm`), `auth` & `child_profiles` core schema, CI checks (`ruff`, `mypy`, `pytest`, `eslint`, `tsc`, `vitest`).
- **Responsible Agents:** DevOps Engineer (lead), Database Engineer, Backend Developer, Frontend Developer, Security Engineer.
- **Dependencies:** M1.
- **Deliverables:** Running local Docker Compose stack, `/api/v1/health`, Alembic migrations, CI scripts, encrypted backup script skeleton.
- **Tests:** Unit (config, redacted logger), Integration (DB `pgvector` + Redis + local LLM runtime health), Security (`SEC-TEST-12` zero secrets, security headers).
- **Acceptance Criteria:** Stack boots cleanly offline; all linters, type checks, and baseline tests pass with 0 errors.
- **Completion Conditions:** All M2 tests green + Technical Lead & DevOps sign-off.

### M3 — Curriculum Ingestion and RAG
- **Objectives:** Deliver the Universal Multi-Curriculum Engine (seeded declaratively with validated Egyptian Primary School curriculum), source provenance, dimension-agnostic `embedding_models` + `chunk_embeddings` (local multilingual embeddings only), and strictly isolated hybrid RAG.
- **Tasks:** Implement `curriculum`, `content_processing` (`pypdf`/`pdfplumber`, `python-docx`, Arabic/English normalizer), local embedding adapter, partial HNSW indexes (`vector`/`halfvec`), and isolated hybrid `rag_engine`.
- **Responsible Agents:** AI/ML Engineer (lead), Database Engineer, Backend Developer, QA Engineer.
- **Dependencies:** M2.
- **Deliverables:** Universal Curriculum Engine + Egypt Primary seed + local ingestion pipeline + isolated hybrid RAG + multi-country APIs.
- **Tests:** Unit (Arabic normalization, chunking, RRF, dimension check), Integration (upload -> verify -> retrieve + multi-dimension coexistence), Security (`SEC-TEST-04` cross-country/draft isolation, upload validation).
- **Acceptance Criteria:** Verified Egyptian Primary chunks retrieve accurately with traceable source references; 0 cross-curriculum or `draft` leaks; zero external embedding calls.
- **Completion Conditions:** All tests green + retrieval eval report saved in `REPORTS/`.

### M4 — Local Educational AI Brain (Local AI Orchestrator)
- **Objectives:** Implement the 8-component **Local AI Orchestrator (Ron Intelligence Layer)** running exclusively on the M1-approved local LLM runtime (`Ollama`/`llama.cpp`), integrated with RAG and Child Safety Layers 1–3.
- **Tasks:** Implement Intent Detection, Context Management (parent-controlled memory), Age Adaptation, Curriculum-Aware Retrieval, Educational Reasoning, Response Validation, Personality Management, `LocalLLMProviderPort`, and `conversations` (REST + WS streaming).
- **Responsible Agents:** AI/ML Engineer (lead), Security Engineer, Backend Developer, QA Engineer.
- **Dependencies:** M3.
- **Deliverables:** Local AI Orchestrator + streaming text tutoring APIs + golden curriculum evaluation report.
- **Tests:** Unit (all 8 components isolated), Integration (bilingual `ar-EG`/`ar`/`en` multi-turn tutoring + citations + `insufficient_evidence`), Security (`SEC-TEST-07..10`).
- **Acceptance Criteria:** Measured curriculum answer accuracy >= 95% with traceable citations; Egyptian Arabic understanding >= 90%; text response P95 < 5s on approved hardware; 100% local execution.
- **Completion Conditions:** All tests & measured metrics documented and signed off.

### M5 — Egyptian Arabic Voice Engine
- **Objectives:** Integrate the M1-approved local Egyptian Arabic ASR & TTS models into the independent streaming Voice Engine with child-friendly speed, noise handling, barge-in/stop, text fallback, and RAM-only audio privacy.
- **Tasks:** Implement `LocalASRProviderPort` (`whisper.cpp`/approved), `LocalTTSProviderPort` (`Piper`/approved), local VAD/denoise, WebSocket binary audio streaming, sentence-chunked TTS, `turn.cancel`, and `VoicePersonalityConfig`.
- **Responsible Agents:** AI/ML Engineer (lead), Backend Developer, Security Engineer, QA Engineer.
- **Dependencies:** M1, M4.
- **Deliverables:** Local Egyptian Arabic Voice Engine + human evaluation report.
- **Tests:** Unit (audio guards, sentence chunker, barge-in), Integration (end-to-end local WS voice turns in `ar-EG`, `ar`, `en` + text fallback), Security (`SEC-TEST-11` zero audio persistence).
- **Acceptance Criteria:** Measured ASR WER <= 20% on representative Egyptian Arabic speech; TTS naturalness >= 4/5 human score; barge-in and text fallback verified; 0 raw audio persisted; 0 external speech calls.
- **Completion Conditions:** Human voice eval + all automated tests signed off.

### M6 — Student Application
- **Objectives:** Build the kid-friendly React + TypeScript Student Application with RTL Egyptian Arabic & LTR English UI, voice interaction (with stop/interrupt & noise indicator), text fallback, animated Ron avatar, and subject/lesson navigation.
- **Tasks:** Implement Child Session login/launch, Voice Orb + streaming transcript/audio playback, Text Chat UI, Ron avatar expression animations, accessible primary-school layout (>= 48px touch targets).
- **Responsible Agents:** Frontend Developer (lead), UI/UX Designer, QA Engineer.
- **Dependencies:** M4, M5.
- **Deliverables:** Student Application SPA integrated with local FastAPI REST & WebSocket endpoints.
- **Tests:** Unit (Vitest component & i18n RTL/LTR tests), Integration/E2E (Playwright local student voice/text flows & text fallback), Security (`SEC-TEST-02` child token isolation).
- **Acceptance Criteria:** Smooth local LAN operation; Arabic RTL & English LTR verified; graceful text fallback verified; zero external asset/CDN/font requests.
- **Completion Conditions:** All UI/E2E tests pass + UI/UX & QA sign-off.

### M7 — Adaptive Learning and Assessments
- **Objectives:** Deliver the Adaptive Learning Engine: curriculum-grounded quiz generation, automated grading with encouraging hints, mastery tracking per subject/node/learning objective, and weak-concept practice recommendations.
- **Tasks:** Implement `quiz_assessment` & `learning_analytics` modules + Child Interactive Quiz UI (MCQ, True/False, Fill-in-the-blank).
- **Responsible Agents:** Backend Developer (lead), AI/ML Engineer, Frontend Developer, Database Engineer, QA Engineer.
- **Dependencies:** M4, M6.
- **Deliverables:** Quiz & Adaptive Learning modules + Student Quiz UI.
- **Tests:** Unit (quiz schema, grading, mastery calculation), Integration (quiz -> mastery update -> adaptive recommendation), Security (child scope & curriculum isolation on quizzes).
- **Acceptance Criteria:** Quizzes cite verified curriculum chunks & learning objectives; mastery scores accurately reflect performance; all inference remains 100% local.
- **Completion Conditions:** All tests green + Technical Lead sign-off.

### M8 — Parent Dashboard and Child Safety
- **Objectives:** Deliver the complete Parent Dashboard (consent, child profiles, parent-controlled memory, mastery progress reports, safety alerts, data export & hard deletion) and complete Child Safety Engine verification.
- **Tasks:** Implement `parent_management` UI, Parent Progress Reports, Safety Alerts viewer, memory toggle/clear, export & hard cascade delete, and bilingual child-safety red-team suite.
- **Responsible Agents:** Security Engineer (lead), Backend Developer, Frontend Developer, UI/UX Designer, QA Engineer.
- **Dependencies:** M2, M7.
- **Deliverables:** Parent Dashboard UI + Bilingual Child Safety Red-Team Report.
- **Tests:** Unit & Integration (parent workflows), Security (`SEC-TEST-01..10` + full Bilingual Red-Team Suite).
- **Acceptance Criteria:** 100% of critical child-safety test cases pass (0 unblocked unsafe outputs); parent controls & hard deletion verified; LLM cannot independently authorize data/parent changes.
- **Completion Conditions:** Security Engineer & Technical Lead sign-off.

### M9 — Offline Security and Operational Hardening
- **Objectives:** Harden the dedicated server for production-grade offline operation: firewall deny-by-default, TLS on LAN, encrypted local backup & restoration drills, verified offline update & rollback procedures, and Admin Ops console.
- **Tasks:** Configure `ufw`/`nftables` outbound WAN block, run automated offline network egress verification, test encrypted backup & bare-metal/fresh-DB restore, validate offline update bundle & rollback, finalize Admin Dashboard (`admin_ops`), verify `DeviceBridgePort` (ROS 2/MQTT) contracts.
- **Responsible Agents:** DevOps Engineer (lead), Security Engineer, Database Engineer, QA Engineer.
- **Dependencies:** M8.
- **Deliverables:** Hardened server runbooks, Offline Network Test Report, Backup/Restore Drill Report, Offline Update/Rollback Drill Report.
- **Tests:** Security (`SEC-TEST-12`, `SEC-TEST-13` offline WAN block, `SEC-TEST-14` backup/restore, `SEC-TEST-15` offline update/rollback).
- **Acceptance Criteria:** Core educational platform passes full E2E suite with WAN disconnected; backup/restore and offline update/rollback pass 100%; zero external traffic detected.
- **Completion Conditions:** Security & DevOps sign-off on all operational drills.

### M10 — Integration, Supervised Pilot, and Release
- **Objectives:** Execute full-system integration testing, run a supervised pilot with consented participants, measure all V1.1 acceptance metrics on final hardware, and sign off V1.1 release readiness.
- **Tasks:** Run full regression (`SEC-TEST-01..15`, curriculum accuracy, Egyptian Arabic understanding, ASR WER, TTS naturalness, P95 latency), conduct supervised pilot, collect parent/educator feedback, fix P0/P1 defects, publish final Evidence & Release Report.
- **Responsible Agents:** Technical Lead (lead), QA Engineer, Security Engineer, AI/ML Engineer, DevOps Engineer.
- **Dependencies:** M9.
- **Deliverables:** Final V1.1 Evidence & Pilot Report (`REPORTS/M10-pilot-and-release.md`), Verified Offline Release Package.
- **Acceptance Criteria:** Every quantitative V1.1 acceptance target measured and documented with evidence; all critical safety and offline tests pass; explicit human release approval.
- **Completion Conditions:** Final human release sign-off.
