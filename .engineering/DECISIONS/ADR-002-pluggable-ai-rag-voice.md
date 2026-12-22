# ADR-002: Pluggable AI, Hybrid pgvector RAG & Permissive PDF Extraction

- **Status:** Proposed (Awaiting Approval)
- **Date:** 2026-12-13

## Context
Ron must support OpenAI, Google Gemini, and Local LLMs without vendor lock-in, ground answers in Egyptian Arabic & English curricula, and avoid copyleft license friction in enterprise deployments.

## Decision
1. Abstract all AI & Voice services behind typed ports: `LLMProviderPort`, `EmbeddingProviderPort`, `STTProviderPort`, and `TTSProviderPort`, orchestrated by a router with circuit-breaking and fallback.
2. Use **PostgreSQL `pgvector` (HNSW, `vector(1536)`) + PostgreSQL `tsvector`/`pg_trgm`** with Reciprocal Rank Fusion (RRF) for hybrid Arabic/English curriculum retrieval—avoiding a separate vector database service.
3. Default to permissive-licensed PDF parsers (**`pypdf` (BSD-3-Clause) + `pdfplumber` (MIT)**) instead of AGPL-licensed `PyMuPDF`, keeping OCR/AGPL tools strictly opt-in.

## Consequences
- **Positive:** Zero extra vector-DB ops overhead; strict `approval_status = 'verified'` transactional consistency with curriculum metadata; clean enterprise licensing.
- **Negative / Trade-off:** Switching embedding models requires a background re-indexing job to keep vector dimensions/spaces aligned.
