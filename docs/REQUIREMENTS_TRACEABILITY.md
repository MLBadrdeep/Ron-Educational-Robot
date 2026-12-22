# Ron Educational AI Platform — Requirements Traceability Matrix (V1)

**Date:** 2026-12-14  
**Status:** Baseline Integration Audit (Pre-M0 Sign-Off)  
**Scope:** Traces approved product decisions, `docs/adr/ADR-0001..0006`, `docs/RON_DEVELOPER_GUIDE.md`, `docs/IMPLEMENTATION_PLAN.md`, and `.engineering/` specs to architectural components and verification gates.

---

## 1. Approved Product Constraints Traceability

| Req ID | Approved Constraint / Requirement | Source Authority | Architectural Component | Verification / Acceptance Gate | Status |
|---|---|---|---|---|---|
| **REQ-PROD-01** | Software-first V1; no physical robot, mobility, camera analytics, or continuous listening | `README.md`, `ADR-0001`, `ADR-0005` | `apps/web` + `apps/api`; `DeviceBridgePort` interface only | V1 scope audit; zero camera/always-on mic permissions | **Covered** |
| **REQ-PROD-02** | Initial audience: Egyptian primary-school children (pilot: 1 grade, 2–3 subjects) | `README.md`, `ADR-0001`, `IMPLEMENTATION_PLAN.md` | Universal Curriculum Engine (declarative Egypt seed) | Owner pilot selection + curriculum QA | **Pending Owner Selection** (grade & subjects) |
| **REQ-PROD-03** | Dedicated server deployment with local AI inference | `README.md`, `ADR-0002`, `ADR-0006` | Dedicated Ubuntu Server + Local Model Runtime (`Ollama`/`llama.cpp` candidates) | M0/M1 hardware & concurrency benchmark | **Pending Benchmark** |
| **REQ-PROD-04** | Fully offline operation during normal child usage (zero WAN/cloud/CDN/telemetry) | `README.md`, `ADR-0002`, `RON_DEVELOPER_GUIDE.md` | Firewall deny-by-default; self-hosted frontend assets; local AI/DB | `SEC-TEST-13` (WAN-disconnected E2E + egress monitor) | **Covered** |
| **REQ-PROD-05** | Egyptian Arabic voice experience (push-to-talk, local ASR & TTS, text fallback) | `README.md`, `ADR-0005`, `ADR-0006`, `VOICE_ARCHITECTURE.md` | Independent Local Voice Engine (`LocalASRProviderPort`, `LocalTTSProviderPort`) | Egyptian dialect WER + human naturalness eval + `SEC-TEST-11` | **High Risk — Pending Benchmark** |
| **REQ-PROD-06** | Multi-curriculum scalability (Egypt first; future GCC, British, American via data/config) | `RON_DEVELOPER_GUIDE.md`, `ADR-0001`, Proposed `ADR-0007` | Universal Curriculum Engine (`Country -> System -> Curriculum -> Version -> Grade -> Subject -> Recursive Node`) | `SEC-TEST-04` (cross-country isolation) + zero country conditionals | **Covered (Pending ADR-0007 Approval)** |

---

## 2. Core Functional & Technical Requirements Traceability

| Req ID | Requirement | Source Authority | Architectural Component | Test / Verification Gate | Gap / Action Needed |
|---|---|---|---|---|---|
| **REQ-ARCH-01** | Modular monolith with explicit internal service boundaries | `ADR-0003`, `RON_DEVELOPER_GUIDE.md` | `apps/api` modular monolith (`identity`, `guardian/learner`, `curriculum`, `sessions`, `assessment`, `intelligence`, `safety`, `audit`) | Module boundary lint/import checks + unit tests | Confirm `ADR-0003` & unify repo layout (`C-03`) |
| **REQ-DATA-01** | Guardian-learner relationship, consent, retention, hard deletion | `RON_DEVELOPER_GUIDE.md` Sec. 7, `ADR-0005`, `DATABASE_DESIGN.md` | `GuardianAccount`, `LearnerProfile`, `GuardianLearnerLink`, `ConsentRecord`, `child_memory_entries` | `SEC-TEST-01`, `02`, `03`, `05`, `06` | Reconcile 1:N vs M:N `GuardianLearnerLink` (`C-06`) |
| **REQ-RAG-01** | Approved, versioned curriculum ingestion with provenance & citations | `ADR-0004`, `RON_DEVELOPER_GUIDE.md` Sec. 8 | `curriculum_pipeline`, `curriculum_documents`, `document_chunks`, `source_citation_json` | Ingestion integration tests; 100% source traceability | Add offline malware scan & scanned-PDF/math policy |
| **REQ-RAG-02** | Dimension-agnostic local embeddings & zero-downtime model migration | `DATABASE_DESIGN.md`, Proposed `ADR-0007` | `embedding_models`, `chunk_embeddings` (partial HNSW `vector`/`halfvec`), hybrid RRF | Multi-dimension coexistence test + Recall@k eval | Approve Proposed `ADR-0007`; benchmark local embeddings |
| **REQ-RAG-03** | Honest uncertainty / abstention when evidence is insufficient | `ADR-0004`, `RON_DEVELOPER_GUIDE.md` Sec. 2 & 8 | `rag_engine` threshold + `Local AI Orchestrator` (`Educational Reasoning` & `Response Validation`) | Unsupported-question abstention eval set | Define abstention threshold during M0/M1 eval |
| **REQ-AI-01** | Provider-agnostic educational intelligence (8 components) | `AI_ARCHITECTURE.md`, `ADR-0006` | `intelligence` module + `LocalLLMProviderPort` | Isolated unit tests (mocked runtime) + golden eval set | Benchmark local LLMs before model freeze |
| **REQ-SAFE-01** | 3-layer child safety (Input, AI Execution/Tool Allowlist, Output) | `ADR-0005`, `SECURITY_AND_CHILD_SAFETY.md` | `safety_moderation` (Layer 1, Layer 2, Layer 3) | `SEC-TEST-07..10` + Bilingual Red-Team Suite (100% pass) | Define offline abuse/distress escalation workflow |
| **REQ-SAFE-02** | Zero raw audio retention by default; PII redaction in logs | `ADR-0005`, `RON_DEVELOPER_GUIDE.md` | RAM-only audio buffer; structured log redactor | `SEC-TEST-11`, `SEC-TEST-12` | Covered |
| **REQ-AUTH-01** | Server-side authorization & guardian/learner separation | `ADR-0005`, `RON_DEVELOPER_GUIDE.md` Sec. 6 | `auth` module (Argon2id, JWT, rotating HttpOnly refresh, RBAC) | `SEC-TEST-02`, `SEC-TEST-03` | Specify shared-device lock & re-auth UX |
| **REQ-OPS-01** | Signed offline update packages, hash verification & rollback | `ADR-0002`, `RON_DEVELOPER_GUIDE.md` Sec. 11 | `infra/scripts/` offline bundle installer + verifier | `SEC-TEST-15` (verified update + rollback drill) | Approve Proposed `ADR-0008` (signing & key mgmt) |
| **REQ-OPS-02** | Encrypted storage, encrypted local backups & tested restoration | `ADR-0005`, `SECURITY_AND_CHILD_SAFETY.md` | LUKS full-disk encryption + encrypted PG backup scripts | `SEC-TEST-14` (clean-environment restore drill) | Covered |
| **REQ-OPS-03** | Local-only monitoring, health checks & dashboard metrics | `RON_DEVELOPER_GUIDE.md`, `IMPLEMENTATION_PLAN.md` Sec. 10 | `infra/monitoring/` local observability stack | Health check & load-test telemetry verification | Approve Proposed `ADR-0008` (local observability) |
| **REQ-LEGAL-01** | Applicable child-data legal review & textbook copyright clearance | `ADR-0005`, `IMPLEMENTATION_PLAN.md` Sec. 3 & 9 | Pre-pilot governance & content licensing register | Owner & legal sign-off before pilot | **Gap — Create Pre-Pilot Legal & Licensing Checklist** |
