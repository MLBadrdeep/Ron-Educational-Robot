# Final Implementation Plan — Ron Local AI (Version 1.1)

**Architecture Decisions:** APPROVED (ADR-001 through ADR-010 — Fully Local AI / Fully Offline / Dedicated Server / Local Egyptian Arabic ASR & TTS / Local Data Storage Only)  
**Hardware Specifications:** PROVISIONAL (Pending M1 Benchmarks)  
**AI & Egyptian Voice Models:** NOT SELECTED (Pending M1 Benchmarks)  
**Curriculum Dataset:** PENDING VALIDATION  
**Implementation Status:** NOT STARTED  
**Next Gate:** **M0 Architecture Review & M1 Hardware/AI Benchmark Planning**

---

## 1. Execution Rules (Binding)

1. Architecture before implementation.
2. Benchmark before model approval.
3. Benchmark before hardware procurement.
4. Voice feasibility must be tested early (M1).
5. Curriculum content must be versioned (Universal Multi-Curriculum Engine, Egypt Primary first).
6. No cloud dependency may be introduced without a formal architecture revision.
7. **No application code before implementation-plan approval.**
8. No autonomous robot mobility in V1.
9. No camera analytics by default.
10. Every milestone (M0–M10) must pass its acceptance gate with measured evidence.

---

## 2. Milestone Execution Sequence (M0–M10)

| Milestone | Title | Gate / Key Verification |
|---|---|---|
| **M0** | Architecture & ADR Approval | V1.1 specs + M1 Benchmark Plan approved (**Current Gate**) |
| **M1** | Hardware & AI Feasibility Benchmarks | Local LLM, local embeddings, local Egyptian Arabic ASR/TTS benchmarked; hardware procurement spec finalized |
| **M2** | Dedicated Local Infrastructure | Ubuntu Server LTS + Docker Compose + PostgreSQL/`pgvector` + CI gates running offline |
| **M3** | Curriculum Ingestion & RAG | Universal Multi-Curriculum Engine + validated Egypt Primary seed + local embeddings + isolated RAG |
| **M4** | Local Educational AI Brain | 8-component Local AI Orchestrator on local LLM (`>= 95%` curriculum accuracy, `>= 90%` `ar-EG`, P95 `< 5s`) |
| **M5** | Egyptian Arabic Voice Engine | Local ASR (`WER <= 20%`) & Local TTS (`>= 4/5` human naturalness), barge-in, noise handling, text fallback, 0 audio saved |
| **M6** | Student Application | Kid-friendly React+TS RTL/LTR UI, voice + text fallback, avatar expressions, 0 external CDN requests |
| **M7** | Adaptive Learning & Assessments | Curriculum-grounded quizzes, mastery tracking, weak-concept recommendations |
| **M8** | Parent Dashboard & Child Safety | Parent controls, consent, memory toggle/clear, reports, hard deletion, 100% critical child-safety tests |
| **M9** | Offline Security & Operational Hardening | Firewall deny-by-default verified (`SEC-TEST-13`), encrypted backup/restore (`SEC-TEST-14`), offline update/rollback (`SEC-TEST-15`) |
| **M10** | Integration, Supervised Pilot & Release | Full `SEC-TEST-01..15`, supervised pilot, measured V1.1 evidence report, human release approval |

---

## 3. Engineering Team Assignments (10 Roles)

| # | Role | Primary Ownership (V1.1) |
|---|---|---|
| 1 | **Technical Lead / Chief Orchestrator** | Milestone gating (M0–M10), `.engineering/` persistence, handoffs, evidence audits |
| 2 | **Software Architect** | Monorepo boundaries, Universal Curriculum Engine, Local AI Orchestrator, `DeviceBridgePort` |
| 3 | **Backend Developer** | FastAPI modules, auth/RBAC, parent/child profiles, quizzes, analytics, offline admin ops |
| 4 | **Frontend Developer** | React + TS Student App & Parent Dashboard (100% self-hosted assets, zero external CDNs), RTL/LTR |
| 5 | **UI/UX Designer** | Child-friendly primary-school UI, voice/stop/text-fallback UX, clear Parent Dashboard |
| 6 | **AI/ML Engineer** | M1 local LLM/embedding/ASR/TTS benchmarks, Local AI Orchestrator, Arabic/English RAG, Voice Engine |
| 7 | **Database Engineer** | PostgreSQL 16 + `pgvector` dimension-agnostic schema (`embedding_models`/`chunk_embeddings`), backups |
| 8 | **Security Engineer** | 3-Layer Child Safety, firewall deny-by-default, encryption at rest, `SEC-TEST-01..15`, red-teaming |
| 9 | **QA Engineer** | Unit/integration/E2E tests, Egyptian Arabic eval datasets (zero real child data), pilot verification |
| 10 | **DevOps Engineer** | Ubuntu Server LTS, Docker Compose, offline image/update bundles, rollback drills, hardware benchmarking |

---

## 4. Next Gate: M0 Architecture Review & M1 Benchmark Planning

Before writing any application code or procuring hardware, our immediate next step (upon your go-ahead for M1 planning) is to design the **M1 Hardware & AI Feasibility Benchmark Plan**:
- Candidate local LLMs (`Ollama` / `llama.cpp`), local multilingual embeddings, local ASR (`whisper.cpp` / candidates), and local Egyptian Arabic TTS (`Piper` / candidates).
- Representative Egyptian Arabic evaluation dataset design (with zero real child data and documented consent/licensing).
- Concurrency, VRAM/RAM, latency (P95 < 5s), WER (<= 20%), and human TTS rubric (>= 4/5) test protocol.
