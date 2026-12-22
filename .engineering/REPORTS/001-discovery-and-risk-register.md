# Report 001 — Project Discovery & Risk Register

**Date:** 2026-12-13  
**Workspace:** `c:\Users\badr\Desktop\Projects\Ron-Educational-Robot`  

---

## 1. Discovery Findings
- **Repository State:** Brand-new empty folder; no legacy code, dependencies, tests, or security debt to remediate.
- **Missing Components (All to be created post-approval):** Git initialization, backend FastAPI app, frontend React+TS app, PostgreSQL+pgvector Docker setup, CI checks, and test suites.
- **AEOS External Path:** `C:\Users\badr\Desktop\Projects\AI-EngineeringAntigravity-Engineering-OS` was inaccessible (outside workspace sandbox; unsandboxed access denied). Local `.engineering/` persistence has been fully initialized without copying external files.

---

## 2. Project Risk Register

| ID | Risk | Category | Severity | Mitigation |
|---|---|---|---|---|
| **R-01** | Egyptian Arabic (`ar-EG`) STT/TTS quality degradation or unnatural MSA stiffness | AI / Voice | High | Benchmark `ar-EG` dialect accuracy early in M4 across multiple providers; tune prompts to blend warm Egyptian Arabic with textbook MSA terms |
| **R-02** | Arabic PDF textbooks have broken RTL character ordering or scanned image pages | RAG / Data | High | Validate text extraction quality on real Arabic sample PDFs in M2; reject unreadable/scanned PDFs cleanly at upload rather than indexing garbled text |
| **R-03** | Child-safety bypass via Arabic/English prompt injection or code-switching | Security / Safety | Critical | 3-layer moderation pipeline + immutable system constitution + bilingual adversarial red-team test suite in M6 |
| **R-04** | Child PII sent to third-party cloud LLM/STT providers | Privacy | Critical | Deterministic Layer 1 PII scrubber runs before external API dispatch; ephemeral RAM-only audio; local LLM/STT adapter option |
| **R-05** | Voice turn latency exceeds child attention span (> 3–4s) | Performance | Medium | WebSocket binary streaming + sentence-chunked TTS + immediate `ron.state("thinking")` avatar animation |
| **R-06** | Embedding model mismatch corrupts RAG similarity scores | Data / AI | Medium | Store `embedding_model` per document; block mixed-model queries; provide Admin re-index job |
| **R-07** | Copyleft license contamination (e.g., AGPL PDF libraries) | Legal / Licensing | Medium | Audit all licenses before install; prefer MIT/Apache-2.0/BSD (`pypdf`, `pdfplumber`, `python-docx`) |
| **R-08** | Scope creep into physical robot hardware during prototype phase | Project Mgmt | Medium | Enforce strict software-only prototype boundary; expose only `DeviceBridgePort` event interface for future ROS 2 / MQTT |
