# Ron Educational AI Platform — Architecture Review & Documentation Integration

**Review Date:** 2026-12-14  
**Reviewers:** Senior Software Architect & Technical Lead  
**Review Scope:** Full integration audit of `README.md`, `docs/`, `docs/adr/`, and `.engineering/`  
**Execution Status:** Documentation & Architecture Review Only — Zero application code written; zero packages installed; zero models downloaded.

---

## 1. Documentation Inventory Reviewed

### Authoritative Developer Pack (`README.md` & `docs/`)
1. `README.md` — Pack index, authority precedence rules, fixed V1 decisions.
2. `docs/RON_DEVELOPER_GUIDE.md` — System architecture, trust boundaries, repo layout, conventions, data concepts, RAG, voice, safety, offline releases, testing, DoD.
3. `docs/IMPLEMENTATION_PLAN.md` — M0–M10 phased delivery plan, pilot definition, provisional targets, risks, release gates.
4. `docs/adr/ADR-0001-product-scope-and-v1-boundaries.md` — Accepted baseline.
5. `docs/adr/ADR-0002-local-first-and-fully-offline.md` — Accepted baseline.
6. `docs/adr/ADR-0003-modular-monolith-and-service-boundaries.md` — Proposed; confirm at M0.
7. `docs/adr/ADR-0004-curriculum-grounded-rag.md` — Accepted baseline.
8. `docs/adr/ADR-0005-child-safety-and-privacy.md` — Accepted baseline.
9. `docs/adr/ADR-0006-model-and-hardware-selection-policy.md` — Accepted policy; exact choices pending.

### Engineering Workspace Specs (`.engineering/`)
10. `.engineering/ARCHITECTURE_DECISIONS.md` (V1.1 ADR-001..014)
11. `.engineering/SYSTEM_ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `API_DESIGN.md`, `AI_ARCHITECTURE.md`, `RAG_ARCHITECTURE.md`, `VOICE_ARCHITECTURE.md`, `SECURITY_AND_CHILD_SAFETY.md`
12. `.engineering/SOFTWARE_REQUIREMENTS.md`, `PROJECT_OVERVIEW.md`, `PROJECT_CONTEXT.md`, `PROJECT_STATUS.md`
13. `.engineering/DEVELOPMENT_ROADMAP.md`, `MILESTONE_ACCEPTANCE_CRITERIA.md`, `FINAL_ARCHITECTURE_REVIEW.md`, `FINAL_IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_PLAN.md` (legacy V1.0)
14. `.engineering/DECISIONS/ADR-001..004` (legacy drafts), `TASKS/*`, `REPORTS/001-discovery-and-risk-register.md`, `HANDOFFS/000-init-to-approval.md`, `LOGS/session-log.md`

### Missing Referenced Documents
- `RON_Project_Documentation_V1_1_AR.docx` and `.md` (referenced in `README.md` line 3, not present in the repository).

---

## 2. Authority Precedence Applied (Per `README.md`)

1. Explicitly approved product constraints take highest precedence (Dedicated server, Local AI, Fully offline runtime, Egyptian Arabic voice, Software-first V1, Egyptian primary-school initial audience, No hardware/mobility/camera/always-on recording in V1).
2. Accepted ADRs in `docs/adr/ADR-0001..0006` take precedence over implementation notes and legacy `.engineering/` drafts.
3. No AI models, GPU SKUs, or final framework versions are frozen without documented M0/M1 benchmark evidence (`ADR-0006`).

---

## 3. Architectural Conflicts & Duplications Identified

| ID | Severity | Area | Conflict / Duplication | Recommended Resolution (Requires Owner Approval) |
|---|---|---|---|---|
| **C-01** | **High** | Milestone Plan | `docs/IMPLEMENTATION_PLAN.md` and `.engineering/DEVELOPMENT_ROADMAP.md` both define M0–M10 with **conflicting milestone order**: `docs/` places Foundation (M1), Auth (M2), Curriculum (M3), Text MVP (M4), Assessment (M5), Voice (M6), Safety (M7), Offline Deploy (M8), Pilot (M9), Release (M10); `.engineering/` places Benchmarks (M1), Infra (M2), RAG (M3), AI Brain (M4), Voice (M5), Student UI (M6), Assessments (M7), Parent/Safety (M8), Offline Hardening (M9), Pilot/Release (M10). Also `ADR-0006` requires a benchmark report in M0 while `docs/IMPLEMENTATION_PLAN.md` lists a benchmark plan in M0. | Adopt **one** authoritative milestone plan. Recommended: keep `docs/IMPLEMENTATION_PLAN.md`'s text-first delivery order (so Voice does not block Text MVP) while explicitly requiring **early M0/M1 Voice & LLM feasibility benchmarks** before hardware procurement or model freeze (`ADR-0006`). |
| **C-02** | **High** | ADR Registry | Two parallel ADR numbering schemes exist: `docs/adr/ADR-0001..0006` (authoritative) vs. `.engineering/ARCHITECTURE_DECISIONS.md` (`ADR-001..014`) and `.engineering/DECISIONS/ADR-001..004` (containing superseded V1.0 cloud notes). | Designate `docs/adr/ADR-XXXX` as the **single canonical ADR registry**; retire duplicate numbering in `.engineering/` and cross-link to `docs/adr/`. |
| **C-03** | **High** | Repository Structure | `docs/RON_DEVELOPER_GUIDE.md` defines `apps/web`, `apps/api`, `packages/{contracts,ui,config}`, `services/{ai_orchestrator,curriculum_pipeline,model_runtime}`, `data/`, `migrations/`, `compose.yaml`. `.engineering/SYSTEM_ARCHITECTURE.md` defines `backend/`, `frontend/`, `benchmarks/`, `infra/docker-compose.yml`. | Freeze one monorepo layout in M0. Recommended: adopt `docs/RON_DEVELOPER_GUIDE.md`'s `apps/` + `packages/` + `infra/` + `data/` + `tests/` + `docs/` layout, keeping business modules inside `apps/api` (per `ADR-0003` modular monolith) and adding `benchmarks/`. |
| **C-04** | **Medium** | Stack Freeze Status | `docs/RON_DEVELOPER_GUIDE.md` Sec. 5 marks `FastAPI`, `React+TS`, `PostgreSQL`, `pgvector`, `Alembic`, `Docker Compose` as **candidates (not yet frozen)**; `.engineering/ARCHITECTURE_DECISIONS.md` marks them **APPROVED**. | Clarify with owner: approve the **core application stack** (`FastAPI`, `React+TS`, `PostgreSQL+pgvector`, `Docker Compose`) at M0 while keeping **exact framework versions, AI models, runtimes, and GPU hardware** unfrozen until M0/M1 benchmarks (`ADR-0006`). |
| **C-05** | **Medium** | Voice Capture Mode | `docs/RON_DEVELOPER_GUIDE.md` & `ADR-0005` mandate **explicit push-to-talk in V1** (no continuous listening). `.engineering/VOICE_ARCHITECTURE.md` describes streaming VAD + barge-in. | Strictly enforce **push-to-talk** (`ADR-0005`) for recording initiation; retain explicit **Stop/Cancel playback** button and optional streaming TTS playback after push-to-talk ends. |
| **C-06** | **Medium** | Data Model Entities | `docs/RON_DEVELOPER_GUIDE.md` models `GuardianAccount` + `LearnerProfile` + `GuardianLearnerLink` (many-to-many) and `Unit -> Lesson`. `.engineering/DATABASE_DESIGN.md` models 1:N `parent_id`, recursive `CurriculumNode`, and dimension-agnostic `embedding_models` + `chunk_embeddings`. | Combine the best of both in an M0 schema ADR (`ADR-0007`): keep `GuardianAccount` / `LearnerProfile` / `GuardianLearnerLink` (multi-guardian support) + recursive Universal Curriculum Engine (`CurriculumNode` + `LearningObjective`) + dimension-agnostic `chunk_embeddings`. |
| **C-07** | **Medium** | Performance Targets | `docs/IMPLEMENTATION_PLAN.md` Sec. 5 warns against fixing latency numbers before benchmarking; `.engineering/` V1.1 sets `< 5s` text P95, `>= 95%` accuracy, `>= 90%` `ar-EG`, `<= 20%` WER, `>= 4/5` TTS. | Classify V1.1 numbers as **provisional benchmark evaluation targets** (never claimed performance), validated and adjusted if needed after M0/M1 hardware benchmarks. |
| **C-08** | **Low** | Legacy V1.0 Cloud Artifacts | `.engineering/PROJECT_CONTEXT.md`, `.engineering/IMPLEMENTATION_PLAN.md`, and `.engineering/DECISIONS/ADR-002` still contain legacy references to OpenAI/Gemini cloud providers and S3. | Archive/clean superseded V1.0 drafts inside `.engineering/` once M0 consolidation is approved; enforce `ADR-0002` (zero cloud runtime dependencies). |

---

## 4. Architecture Review Across the 12 Required Domains

| # | Domain | Readiness | Key Findings & Gaps |
|---|---|---|---|
| 1 | **Frontend & Backend Architecture** | Good (8/10) | Modular monolith (`ADR-0003`) + React/TS RTL-first client is sound. Needs canonical repo layout decision (`C-03`) and strict zero-CDN asset bundling policy (self-hosted Arabic/English fonts). |
| 2 | **Database Architecture** | Good (8/10) | PostgreSQL + `pgvector` with dimension-agnostic `embedding_models` + `chunk_embeddings` (partial HNSW `vector`/`halfvec`) solves model migration cleanly. Needs `GuardianLearnerLink` reconciliation (`C-06`) and formal schema ADR. |
| 3 | **AI Orchestration** | Strong (8.5/10) | 8-component Local AI Orchestrator (`Intent`, `Context`, `Age Adaptation`, `Retrieval`, `Reasoning`, `Validation`, `Personality`, `Runtime Abstraction`) decouples pedagogy from models and enforces strict abstention/citations. |
| 4 | **Local LLM Integration** | Pending Eval (6/10) | Adapter contract (`LocalLLMProviderPort`) is solid, but **no model/runtime is benchmarked yet** (`Ollama` vs `llama.cpp`, VRAM, Arabic dialect quality, concurrency). Cannot freeze until M0/M1 benchmark. |
| 5 | **Curriculum Ingestion** | Needs Detail (6.5/10) | Provenance, versioning, and approval gates are strong. **Missing:** offline malware scanning design (`RON_DEVELOPER_GUIDE` Sec. 8), scanned-PDF/OCR policy, Arabic math/diagram handling, and legal copyright clearance workflow. |
| 6 | **RAG & Embeddings** | Strong (8.5/10) | Hybrid retrieval (dimension-agnostic `pgvector` + `tsvector` RRF) with mandatory `curriculum_version_id` & `grade_level_id` isolation and abstention meets `ADR-0004`. Pending local embedding model benchmark. |
| 7 | **Egyptian Arabic ASR & TTS** | High Risk / Pending Eval (5/10) | Highest technical risk in V1. Push-to-talk + RAM-only audio + human evaluation (`>= 4/5` TTS, `<= 20%` WER) are well specified, but local Egyptian Arabic TTS naturalness & child-speech ASR accuracy remain unproven until benchmarked. |
| 8 | **Child Safety & Privacy** | Strong (8.5/10) | 3-layer safety model + 15 security tests (`SEC-TEST-01..15`) + no camera/mobility/continuous listening. **Missing:** offline abuse/distress escalation workflow (no SMS/cloud push) and qualified Egyptian legal/privacy review plan (PDPL). |
| 9 | **Authentication & Authorization** | Good (7.5/10) | Argon2id + JWT + rotating HttpOnly refresh + server-side RBAC + scoped learner sessions. **Missing:** shared-device guardian/learner switching UX (inactivity lock, re-auth/PIN boundary) and multi-guardian permission rules. |
| 10 | **Offline Deployment** | Needs Detail (6.5/10) | Fully offline policy & firewall deny-by-default are clear. **Missing:** offline cryptographic signing/key-management specification (Ed25519/GPG/Cosign), offline container registry/tarball workflow, and offline ClamAV signature updates. |
| 11 | **Testing & Monitoring** | Needs Detail (6.5/10) | 10-layer test strategy (`RON_DEVELOPER_GUIDE` Sec. 13) is comprehensive. **Missing:** concrete local-only observability stack architecture (metrics/logs/GPU telemetry without external SaaS) and synthetic evaluation dataset specification. |
| 12 | **Multi-Curriculum & Country Scalability** | Strong (9/10) | Universal Multi-Curriculum Engine (`Country -> EducationSystem -> Curriculum -> Version -> Grade -> Subject -> Recursive Node -> LearningObjective`) with strict isolation cleanly supports Egypt Primary first and future GCC/British/American expansion via data only. |

---

## 5. Missing Requirements Summary

1. **Missing Companion Spec:** `RON_Project_Documentation_V1_1_AR.docx` / `.md` referenced in `README.md` is absent from the repository.
2. **Target Concurrency & Workload Envelope:** Single-learner home setup vs. multi-learner classroom concurrency (e.g., 1 vs. 5 vs. 15 simultaneous sessions) is not yet specified; required to size GPU/RAM in benchmarks.
3. **Pilot Scope Freeze:** Exact Egyptian primary grade (1–6), exact 2–3 pilot subjects, learner count, and licensed curriculum source files are still pending owner decision.
4. **Offline Cryptographic Signing & Key Management:** Signing tool, key storage, verification flow, and key rotation for offline release bundles (`ADR-0002`).
5. **Offline Malware Scanning:** Local scanner architecture (e.g., ClamAV with offline definition bundles) for untrusted uploaded curriculum files (`RON_DEVELOPER_GUIDE` Sec. 8).
6. **Scanned PDF, Arabic Math & Diagram Policy:** How V1 handles image-only Arabic textbooks, RTL equations, and visual diagrams.
7. **Offline Distress/Abuse Escalation Protocol:** Concrete local alerting & guardian escalation flow when no WAN/SMS/cloud push is available (`ADR-0005`).
8. **Shared-Device Guardian/Learner Lock & Multi-Guardian Rules:** Session handoff and re-authentication rules when learner and guardian share a tablet/PC.
9. **Local-Only Observability Stack:** Concrete local monitoring architecture for GPU/CPU/RAM, latency, error rates, and offline health checks.
10. **Legal/Privacy & Copyright Sign-Off Checklist:** Pre-pilot review against applicable Egyptian child-data & education regulations and textbook copyright permissions.

---

## 6. Architecture Readiness Score & GO / NO-GO Recommendation

### Architecture Readiness Score: **7.2 / 10 (Conditional)**
- **Product Vision, Offline Boundaries, Child Safety & Multi-Curriculum Design:** Strong (**8.5–9.0 / 10**).
- **Documentation Alignment, Benchmark Evidence & Operational Specs (Offline Signing, Malware Scan, Voice Feasibility):** Incomplete (**5.0–6.5 / 10**).

### Explicit Recommendation: **NO-GO for Broad Feature Implementation | CONDITIONAL GO for M0 Consolidation & Benchmark Execution**
- **NO-GO** on writing application code, installing dependencies, or procuring hardware today due to unresolved milestone/repo/ADR conflicts (`C-01`..`C-06`) and missing M0/M1 benchmark evidence (`ADR-0006`).
- **GO** to execute **M0 tasks** immediately upon owner approval of the conflict resolutions in Section 3:
  1. Unify milestone plan (`C-01`), canonical `docs/adr/` registry (`C-02`), and monorepo layout (`C-03`).
  2. Confirm pilot scope (grade, 2–3 subjects, concurrency target) and licensed curriculum sources.
  3. Approve proposed `ADR-0007` (Universal Multi-Curriculum & Dimension-Agnostic RAG) and `ADR-0008` (Offline Packaging, Malware Scan & Local Observability), plus confirm `ADR-0003`.
  4. Execute M0/M1 hardware & AI feasibility benchmarks (local LLM, local embeddings, local Egyptian Arabic ASR/TTS) on synthetic/consented non-child data before freezing models or purchasing hardware.
