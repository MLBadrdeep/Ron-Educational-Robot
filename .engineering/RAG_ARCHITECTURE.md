# RAG & Curriculum Ingestion Architecture — Ron-Educational-Robot

## 1. End-to-End Curriculum Ingestion Pipeline

Only **admin-approved (`verified`)** curriculum sources can ever be retrieved for children.

```mermaid
flowchart LR
    Upload["1. Admin Upload\n(PDF / DOCX / MD / TXT)"] --> Store["2. Object Storage +\nSHA-256 Dedupe"]
    Store --> Parse["3. Text Extraction\n(PyMuPDF / python-docx)"]
    Parse --> Norm["4. Arabic + English\nNormalization"]
    Norm --> Chunk["5. Semantic Chunking\n(350-500 tokens, 15% overlap)"]
    Chunk --> Embed["6. Pluggable Embedding\nAdapter (Dimension-Agnostic)"]
    Embed --> Index["7. PostgreSQL + pgvector\n(chunk_embeddings Partial HNSW\n+ document_chunks GIN tsvector)"]
    Index --> Gate["8. Admin Verification Gate\n(draft -> verified)"]
```

### Key Ingestion Details
- **Curriculum-Scoped Provenance:** Every uploaded document MUST be bound to `(country_code, education_system_id, curriculum_id, curriculum_version_id, grade_level_id, subject_id)` plus optional `curriculum_node_id`, along with source reference metadata (`source_publisher`, `source_reference_code`, `edition`).
- **Extraction:**
  - PDFs: permissive-licensed **`pypdf` (BSD) + `pdfplumber` (MIT)** with page-number tracking and RTL text-order validation for Arabic textbooks. (Scanned image-only PDFs are rejected cleanly at upload or routed to an optional future OCR worker—never silently indexed as garbled text.)
  - DOCX: `python-docx` preserving headings/tables.
  - Markdown/TXT: heading-aware parser.
- **Language-Aware Normalization (Arabic + English, Extensible):**
  - Preserve `content_raw` for readable citations and LLM context.
  - Generate `content_normalized` for lexical search & cleaner embeddings: for Arabic (`ar*`), normalize Alef variants (`أ إ آ -> ا`), Teh Marbuta (`ة -> ه` for search index only), Alef Maksura (`ى -> ي`), strip Tatweel (`ـ`), and remove optional Harakat/diacritics for indexing while keeping them in `content_raw`; for English (`en*`), lowercase and normalize whitespace/punctuation.
- **Chunking Strategy:**
  - Hierarchy-aware recursive splitting by section/heading -> paragraph -> sentence.
  - Target 350–500 tokens per chunk with ~15% overlap, prepending a universal curriculum metadata header (`[Country | System | Version | Grade | Subject | Node Path]`) to improve retrieval precision without hardcoding any country's terminology.
- **Pluggable, Dimension-Agnostic Local Embeddings (`EmbeddingProviderPort`):**
  - **Fully Offline Mandate (ADR-005 & ADR-008):** All embedding generation runs **100% locally** using a benchmark-approved local multilingual embedding model (e.g., `bge-m3`, `multilingual-e5-large`, or other M1-benchmarked local Arabic/English models served via local `Ollama` / `llama.cpp` / local embedding container). **No external cloud embedding APIs are permitted.**
  - Embeddings are stored in `chunk_embeddings` linked to `embedding_models` (recording `provider`, `model_name`, `model_version`, `dimensions`), indexed via partial expression HNSW indexes (`vector` for <= 2000 dims, `halfvec` for 2001..4000 dims).
  - **Zero-Downtime Model Migration:** Upgrading to a better local multilingual embedding model backfills `chunk_embeddings` in the background, builds its partial HNSW index concurrently, validates recall on golden sets, and flips `active_embedding_model_id` without downtime or mixing incompatible vector spaces.

---

## 2. Curriculum-Aware Hybrid Retrieval & Isolation Pipeline

Pure vector search struggles with exact textbook terms, Arabic morphological roots, and cross-country syllabus differences (e.g., Grade 4 Science in Egypt vs. Saudi Arabia vs. UK Year 4). Ron uses **strictly isolated, curriculum-aware Hybrid Retrieval** directly in PostgreSQL:

1. **Mandatory Hard Isolation Pre-Filters (Enforced at Repository Layer):**
   - `curriculum_documents.approval_status = 'verified'`
   - `chunk_embeddings.embedding_model_id = active_embedding_model_id`
   - `chunk_embeddings.country_code = child_context.country_code`
   - `chunk_embeddings.education_system_id = child_context.education_system_id`
   - `chunk_embeddings.curriculum_version_id = child_context.curriculum_version_id`
   - `chunk_embeddings.grade_level_id = child_context.grade_level_id`
   - `chunk_embeddings.subject_id = active_subject_id` (when selected or classified)
   - *Zero Cross-Curriculum Leakage Rule:* The retrieval repository refuses to execute any child-facing query unless `embedding_model_id`, `curriculum_version_id`, and `grade_level_id` are explicitly provided.
2. **Dual Candidate Retrieval:**
   - **Dense Semantic Search:** `pgvector` HNSW cosine similarity (top 20) within the isolated curriculum scope.
   - **Sparse Lexical Search:** PostgreSQL `tsvector` + `pg_trgm` over `content_normalized` (top 20) within the same scope.
3. **Reciprocal Rank Fusion (RRF):**
   - Combines dense + sparse rankings cleanly without fragile score calibration.
4. **Thresholding, Learning Objectives & Source Citation Packaging:**
   - Top 4–6 chunks above the minimum relevance threshold are injected into the AI Tutor prompt with `[C1]`, `[C2]` markers along with associated `learning_objectives` for that `curriculum_node_id`.
   - If **zero** chunks pass the relevance threshold for a curriculum-factual query, the RAG engine returns `grounding_status = "insufficient_evidence"`, instructing the AI Tutor to avoid guessing and never fall back to another country's curriculum.
   - Full source provenance (`document_title`, `source_publisher`, `edition`, `source_reference_code`, `node_path`, `page_number`, `chunk_id`) is saved on `messages.citations` and viewable by parents/admins.
