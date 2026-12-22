# Database Design — Ron-Educational-Robot (Revision 2)

## 1. Engine & Extensions

- **Primary RDBMS:** PostgreSQL 16+
- **Required Extensions:**
  - `pgvector` (`CREATE EXTENSION IF NOT EXISTS vector;`) — semantic embeddings for curriculum-aware RAG.
  - `pg_trgm` (`CREATE EXTENSION IF NOT EXISTS pg_trgm;`) — fuzzy/Arabic lexical matching fallback.
  - Native `gen_random_uuid()` — UUID primary keys.
- **ORM & Migrations:** SQLAlchemy 2.0 (async via `asyncpg`) + Alembic. All schema changes are migration-driven.

---

## 2. Entity-Relationship Overview

```mermaid
erDiagram
    countries ||--o{ education_systems : defines
    education_systems ||--o{ curricula : contains
    curricula ||--o{ curriculum_versions : versioned_as
    curriculum_versions ||--o{ grade_levels : defines
    grade_levels ||--o{ subjects : includes
    subjects ||--o{ curriculum_nodes : organizes
    curriculum_nodes ||--o{ curriculum_nodes : parent_of
    curriculum_nodes ||--o{ learning_objectives : targets
    curriculum_nodes ||--o{ curriculum_documents : backed_by
    curriculum_documents ||--o{ document_chunks : split_into
    document_chunks ||--o{ chunk_embeddings : embedded_by
    embedding_models ||--o{ chunk_embeddings : generates

    users ||--o{ refresh_tokens : has
    users ||--o{ child_profiles : manages
    curriculum_versions ||--o{ child_profiles : assigned_to
    grade_levels ||--o{ child_profiles : enrolled_in
    child_profiles ||--o{ conversations : participates
    conversations ||--o{ messages : contains
    child_profiles ||--o{ child_memory_entries : stores
    child_profiles ||--o{ quizzes : takes
    quizzes ||--o{ quiz_questions : contains
    quizzes ||--o{ quiz_attempts : recorded_by
    child_profiles ||--o{ learning_progress : tracks
    learning_objectives ||--o{ learning_progress : measured_against
    child_profiles ||--o{ safety_incidents : triggers
```

---

## 3. Dimension-Agnostic `pgvector` Strategy & Embedding Migration

Hardcoding a single embedding dimension (e.g., `vector(1536)`) across `document_chunks` locks the platform to a narrow set of embedding models and causes destructive migrations when switching between OpenAI (`1536` / `3072`), Gemini (`768` / `1536` / `3072`), or local multilingual models (`384` / `768` / `1024`).

### 3.1 Decoupled Embedding Registry & Vector Table
1. **`embedding_models`** (Registry of every embedding model ever used):
   - `id (UUID PK)`
   - `provider (VARCHAR 64 NOT NULL — e.g., openai, gemini, local_ollama, huggingface)`
   - `model_name (VARCHAR 128 NOT NULL — e.g., text-embedding-3-small, gemini-embedding-001, bge-m3)`
   - `model_version (VARCHAR 64 NOT NULL — e.g., v1, 2025-01, rev-1)`
   - `dimensions (INT NOT NULL — e.g., 384, 768, 1024, 1536, 3072)`
   - `distance_metric (ENUM: cosine, inner_product, l2 DEFAULT 'cosine')`
   - `index_type (ENUM: hnsw_vector, hnsw_halfvec, ivfflat DEFAULT 'hnsw_vector')`
   - `status (ENUM: staging, active, migrating, deprecated)`
   - `is_default (BOOL DEFAULT FALSE)`
   - `created_at (TIMESTAMPTZ)`
   - `UNIQUE(provider, model_name, model_version, dimensions)`

2. **`document_chunks`** (Model-agnostic canonical text, lexical index & provenance):
   - Stores text, normalized text, `search_tsv`, page/section references, and curriculum isolation keys — **no embedding vector column on `document_chunks`**.

3. **`chunk_embeddings`** (Multi-model, dimension-agnostic vector store):
   - `id (UUID PK)`
   - `chunk_id (FK document_chunks ON DELETE CASCADE)`
   - `embedding_model_id (FK embedding_models NOT NULL)`
   - `provider (VARCHAR 64 NOT NULL)` *(denormalized for audit/debugging)*
   - `model_name (VARCHAR 128 NOT NULL)`
   - `model_version (VARCHAR 64 NOT NULL)`
   - `dimensions (INT NOT NULL)`
   - `embedding (vector NOT NULL)` *(unconstrained `vector` type in `pgvector`; validated by `CHECK (vector_dims(embedding) = dimensions)`)*
   - **Denormalized Curriculum Isolation Keys:** `country_code (VARCHAR 8 NOT NULL)`, `education_system_id (UUID NOT NULL)`, `curriculum_id (UUID NOT NULL)`, `curriculum_version_id (UUID NOT NULL)`, `grade_level_id (UUID NOT NULL)`, `subject_id (UUID NOT NULL)`
   - `created_at (TIMESTAMPTZ)`
   - `UNIQUE(chunk_id, embedding_model_id)`

### 3.2 Indexing Strategies for Different Embedding Dimensions
Because `pgvector` HNSW/IVFFlat indexes require a fixed dimension at index creation time (and standard `vector` HNSW caps at 2,000 dimensions while `halfvec` HNSW supports up to 4,000 dimensions), Ron uses **Partial Expression Indexes per Active `embedding_model_id`**:

- **Dimensions <= 2000 (e.g., 384, 768, 1024, 1536):**
  ```sql
  CREATE INDEX CONCURRENTLY idx_chunk_emb_hnsw_<model_slug>
  ON chunk_embeddings
  USING hnsw ((embedding::vector(768)) vector_cosine_ops)
  WITH (m = 16, ef_construction = 64)
  WHERE embedding_model_id = '<model_uuid>';
  ```
- **Dimensions 2001..4000 (e.g., 3072):**
  ```sql
  CREATE INDEX CONCURRENTLY idx_chunk_emb_halfvec_<model_slug>
  ON chunk_embeddings
  USING hnsw ((embedding::halfvec(3072)) halfvec_cosine_ops)
  WITH (m = 16, ef_construction = 64)
  WHERE embedding_model_id = '<model_uuid>';
  ```
- **Curriculum Isolation Pre-Filter Index:**
  `CREATE INDEX idx_chunk_emb_isolation ON chunk_embeddings (embedding_model_id, curriculum_version_id, grade_level_id, subject_id);`
- **Query Discipline:** Every RAG vector query MUST filter by `embedding_model_id = :active_model_id` AND cast `embedding::vector(<dims>)` (or `::halfvec(<dims>)`) matching the registered partial index, guaranteeing PostgreSQL uses the HNSW index and never mixes incompatible vector spaces.

### 3.3 Zero-Downtime Embedding Model Migration Workflow
1. Register the target model in `embedding_models` with `status = 'staging'`.
2. Run a background backfill job that embeds all verified `document_chunks` into `chunk_embeddings` under the new `embedding_model_id` (existing production traffic continues unaffected on the current active model).
3. Create the partial HNSW index `CONCURRENTLY` for the new `(embedding_model_id, dimensions)`.
4. Run offline retrieval evaluation (golden set for each curriculum) comparing recall@K and latency.
5. Flip `active_embedding_model_id` (globally or per `curriculum_version`) atomically in configuration.
6. Mark the old model `deprecated`; after a rollback grace period, drop its partial index and purge obsolete `chunk_embeddings` rows.

---

## 4. Core Tables & Key Columns

### 4.1 Identity, Parents, Child Profiles & Parent-Controlled Memory
- **`users`**: `id (UUID PK)`, `email (CITEXT UNIQUE)`, `password_hash`, `role (ENUM: parent, admin)`, `full_name`, `locale`, `is_active`, `created_at`, `updated_at`.
- **`refresh_tokens`**: `id (UUID PK)`, `user_id (FK users)`, `token_hash (UNIQUE)`, `expires_at`, `revoked_at`, `created_at`.
- **`child_profiles`**: `id (UUID PK)`, `parent_id (FK users ON DELETE CASCADE)`, `nickname (VARCHAR 64)`, `birth_year (SMALLINT)`, `curriculum_version_id (FK curriculum_versions NOT NULL)`, `grade_level_id (FK grade_levels NOT NULL)`, `preferred_language (VARCHAR 16 — e.g., ar-EG, ar, en, bilingual)`, `memory_enabled (BOOL DEFAULT TRUE — Parent-Controlled Memory toggle)`, `voice_personality_config (JSONB — non-PII voice speed/tone/dialect prefs)`, `pin_hash (nullable)`, `daily_time_limit_min (INT DEFAULT 60)`, `avatar_theme (VARCHAR 32)`, `is_paused (BOOL DEFAULT FALSE)`, `consent_verified_at (TIMESTAMPTZ NOT NULL)`, `consent_version (VARCHAR 32 NOT NULL)`, `created_at`, `updated_at`.
  - *Privacy Note:* No child email, legal full name, phone number, home address, or photo stored.
- **`child_memory_entries`**: `id (UUID PK)`, `child_id (FK child_profiles ON DELETE CASCADE)`, `memory_type (ENUM: learning_preference, concept_mastery_note, conversation_summary)`, `content_text (TEXT — PII-scrubbed)`, `created_by_system (BOOL DEFAULT TRUE)`, `is_pinned (BOOL DEFAULT FALSE)`, `expires_at (TIMESTAMPTZ, nullable)`, `created_at`.
  - *Parent Control:* Parents can inspect, disable (`memory_enabled = FALSE`), or purge all `child_memory_entries` at any time.

### 4.2 Universal Curriculum Engine & Source Provenance
- **`countries`**: `code (VARCHAR(8) PK — e.g., EG, SA, AE, KW, INTL)`, `name_i18n (JSONB)`, `default_locale (VARCHAR 16)`, `is_active (BOOL)`.
- **`education_systems`**: `id (UUID PK)`, `country_code (FK countries)`, `code (VARCHAR 64 UNIQUE)`, `name_i18n (JSONB)`, `structure_schema (JSONB)`, `assessment_framework (JSONB)`, `is_active (BOOL)`.
- **`curricula`**: `id (UUID PK)`, `education_system_id (FK education_systems)`, `code (VARCHAR 64)`, `stage_type (VARCHAR 32)`, `name_i18n (JSONB)`, `supported_languages (JSONB)`, `is_active (BOOL)`.
- **`curriculum_versions`**: `id (UUID PK)`, `curriculum_id (FK curricula)`, `academic_year (VARCHAR 16)`, `version_tag (VARCHAR 32)`, `active_embedding_model_id (FK embedding_models, nullable)`, `status (ENUM: draft, active, archived)`, `effective_from (DATE)`, `effective_to (DATE, nullable)`, `created_at`, `UNIQUE(curriculum_id, academic_year, version_tag)`.
- **`grade_levels`**: `id (UUID PK)`, `curriculum_version_id (FK curriculum_versions ON DELETE CASCADE)`, `code (VARCHAR 32)`, `sequence_order (SMALLINT)`, `label_i18n (JSONB)`, `min_age (SMALLINT)`, `max_age (SMALLINT)`, `pedagogy_band (ENUM: early_primary, mid_primary, upper_primary, middle)`.
- **`subjects`**: `id (UUID PK)`, `grade_level_id (FK grade_levels ON DELETE CASCADE)`, `curriculum_version_id (FK curriculum_versions NOT NULL)`, `code (VARCHAR 64)`, `name_i18n (JSONB)`, `instruction_language (VARCHAR 16)`, `is_active (BOOL)`.
- **`curriculum_nodes`**: `id (UUID PK)`, `subject_id (FK subjects ON DELETE CASCADE)`, `curriculum_version_id (FK curriculum_versions NOT NULL)`, `parent_node_id (FK curriculum_nodes, nullable)`, `node_type (VARCHAR 32)`, `order_index (INT)`, `code (VARCHAR 64, nullable)`, `title_i18n (JSONB)`, `metadata (JSONB)`.
- **`learning_objectives`**: `id (UUID PK)`, `curriculum_node_id (FK curriculum_nodes ON DELETE CASCADE)`, `curriculum_version_id (FK curriculum_versions NOT NULL)`, `standard_code (VARCHAR 64, nullable)`, `description_i18n (JSONB)`, `bloom_level (VARCHAR 32, nullable)`, `assessment_criteria (JSONB)`.
- **`curriculum_documents`**: `id (UUID PK)`, `country_code (FK countries NOT NULL)`, `education_system_id (FK education_systems NOT NULL)`, `curriculum_id (FK curricula NOT NULL)`, `curriculum_version_id (FK curriculum_versions NOT NULL)`, `grade_level_id (FK grade_levels NOT NULL)`, `subject_id (FK subjects NOT NULL)`, `curriculum_node_id (FK curriculum_nodes, nullable)`, `title`, `language (VARCHAR 16)`, `source_type (pdf | docx | md | txt)`, `source_publisher (VARCHAR 128)`, `source_reference_code (VARCHAR 128)`, `edition (VARCHAR 64, nullable)`, `storage_key`, `checksum_sha256`, `approval_status (ENUM: draft, verified, archived)`, `ingestion_status (ENUM: pending, processing, indexed, failed)`, `error_message`, `approved_by (FK users)`, `approved_at`, `created_at`.
- **`document_chunks`**: `id (UUID PK)`, `document_id (FK curriculum_documents ON DELETE CASCADE)`, `country_code (VARCHAR 8 NOT NULL)`, `education_system_id (UUID NOT NULL)`, `curriculum_id (UUID NOT NULL)`, `curriculum_version_id (UUID NOT NULL)`, `grade_level_id (UUID NOT NULL)`, `subject_id (UUID NOT NULL)`, `curriculum_node_id (UUID, nullable)`, `language (VARCHAR 16)`, `chunk_index (INT)`, `content_raw (TEXT)`, `content_normalized (TEXT)`, `token_count (INT)`, `page_number (INT, nullable)`, `section_ref (VARCHAR 128, nullable)`, `source_citation_json (JSONB)`, `metadata (JSONB)`, `search_tsv (tsvector GENERATED)`.

### 4.3 Conversations, Quizzes, Analytics, Safety & Audit
- **`conversations`**: `id`, `child_id (FK)`, `curriculum_version_id (FK)`, `subject_id (FK, nullable)`, `curriculum_node_id (FK, nullable)`, `mode (text | voice)`, `language_detected`, `rolling_summary`, `started_at`, `last_message_at`, `ended_at`.
- **`messages`**: `id`, `conversation_id (FK)`, `sender (child | ron | system)`, `content_text`, `citations (JSONB)`, `safety_status (clean | redacted | blocked_redirected)`, `llm_provider`, `llm_model`, `latency_ms`, `created_at`.
- **`quizzes` / `quiz_questions` / `quiz_attempts`**: Scoped by `child_id` and `curriculum_version_id`, linked to `learning_objectives` and `document_chunks`.
- **`learning_progress`**: `child_id`, `curriculum_version_id`, `subject_id`, `curriculum_node_id`, `learning_objective_id`, `mastery_score`, `questions_answered`, `questions_correct`, `time_spent_sec`, `weak_concepts (JSONB)`, `last_practiced_at`.
- **`safety_incidents`**: `id`, `child_id`, `conversation_id`, `safety_layer (input | execution | output)`, `category`, `severity`, `redacted_excerpt`, `action_taken`, `parent_notified_at`, `reviewed_by`, `created_at`.
- **`provider_configs`**: `id`, `service_type (llm | embedding | stt | tts)`, `provider_name`, `model_name`, `model_version`, `base_url`, `api_key_env_var`, `is_default`, `priority`, `config_json`, `is_enabled`, `updated_at`. *(Zero plaintext secrets stored in DB.)*
- **`audit_logs`**: Immutable log of consent changes, child deletions/exports, curriculum approvals, embedding migrations, and moderation reviews.

---

## 5. Additional Indexes & Retention Policy

- **Lexical Search:** `CREATE INDEX idx_chunks_search_tsv ON document_chunks USING gin (search_tsv);`
- **Curriculum Isolation (Text):** `CREATE INDEX idx_chunks_curriculum_isolation ON document_chunks (curriculum_version_id, grade_level_id, subject_id, document_id);`
- **Operational Indexes:** `curriculum_nodes (subject_id, parent_node_id, order_index)`, `conversations (child_id, last_message_at DESC)`, `messages (conversation_id, created_at ASC)`, `safety_incidents (child_id, severity, created_at DESC)`, `learning_progress (child_id, curriculum_version_id, subject_id)`.
- **Hard Delete Cascade:** Deleting a `child_profile` permanently cascades across `conversations`, `messages`, `child_memory_entries`, `quizzes`, `quiz_attempts`, `learning_progress`, and `safety_incidents`, recording only an anonymized deletion audit event.
- **Audio Retention:** Zero raw audio columns exist anywhere in PostgreSQL.
