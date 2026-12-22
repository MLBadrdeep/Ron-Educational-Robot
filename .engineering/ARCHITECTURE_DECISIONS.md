# Architecture Decisions Register — Ron Educational Companion (Version 1.1)

**Status:** V1.1 Core Architecture Decisions **APPROVED** — Supersedes conflicting cloud/hybrid provider options from V1.0.  
**Implementation Status:** NOT STARTED (Next Gate: M0 Architecture Review & M1 Hardware/AI Benchmark Planning).

---

## 1. Approved Core Architecture Decisions (V1.1 — Authoritative)

| ID | Decision | Approved Value | Status |
|---|---|---|---|
| **ADR-001** | Repository | Monorepo | **APPROVED** |
| **ADR-002** | Backend | Python + FastAPI | **APPROVED** |
| **ADR-003** | Frontend | React + TypeScript | **APPROVED** |
| **ADR-004** | Database | PostgreSQL + `pgvector` | **APPROVED** |
| **ADR-005** | AI Runtime | **Fully Local LLM** (e.g., Ollama / `llama.cpp` — benchmarked before model approval) | **APPROVED** |
| **ADR-006** | Deployment | **Dedicated AI Server** (Ubuntu Server LTS; hardware specs provisional until M1 benchmarks) | **APPROVED** |
| **ADR-007** | Voice | **Local Egyptian Arabic ASR / TTS** (benchmarked & human-evaluated before model approval) | **APPROVED** |
| **ADR-008** | Connectivity | **Fully Offline During Operation** (zero WAN dependency, firewall deny-by-default) | **APPROVED** |
| **ADR-009** | Infrastructure | Docker Compose (offline-capable container images & verified offline update packages) | **APPROVED** |
| **ADR-010** | Data Privacy | **Local Data Storage Only** (encryption at rest, encrypted local backups, zero external egress) | **APPROVED** |

> **Governance Rule:** No cloud AI inference, cloud speech API, cloud embedding API, or external telemetry dependency may be introduced without a formal architecture revision.

---

## 2. Supplementary Structural Decisions (Aligned with V1.1)

| ID | Title | Status | Summary |
|---|---|---|---|
| **ADR-011** | Universal Multi-Curriculum Engine & Data Isolation | **Approved** | Data-driven `Country -> EducationSystem -> Curriculum -> Version -> Grade -> Subject -> Recursive Node -> LearningObjective`. Zero hardcoded Egypt logic; Egypt Primary School seeded declaratively; strict cross-country isolation. |
| **ADR-012** | Dimension-Agnostic `pgvector` & Embedding Migration | Proposed (M0 Review) | Decoupled `embedding_models` + `chunk_embeddings` (unconstrained `vector` + `CHECK`), partial expression HNSW indexes (`vector` <= 2000 dims / `halfvec` 2001..4000 dims), supporting local multilingual embedding model migrations without downtime. |
| **ADR-013** | Dedicated Ron Intelligence Layer (Local AI Orchestrator) | Proposed (M0 Review) | 8 provider-agnostic local components (`Intent`, `Context`, `Age Adaptation`, `Curriculum Retrieval`, `Educational Reasoning`, `Response Validation`, `Personality`, `Local Runtime Abstraction`) decoupled from any specific local model. |
| **ADR-014** | Three-Layer Child Safety & Offline Hardening | Proposed (M0 Review) | Independent Input, AI Execution (tool allowlist + LLM cannot authorize data/parent changes), and Output safety layers; zero real child data in dev datasets; no camera analytics by default; no autonomous robot mobility in V1. |
