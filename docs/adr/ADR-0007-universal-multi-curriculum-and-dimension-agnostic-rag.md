# ADR-0007: Universal Multi-Curriculum Engine, Multi-Guardian Data Model & Dimension-Agnostic RAG

- **Status:** Proposed — Pending Owner Approval
- **Date:** 2026-12-14
- **Decision owners:** Product owner / project technical owner

## Context
`ADR-0001` and `ADR-0004` establish that V1 targets Egyptian primary-school curricula while requiring configuration/data-led expansion to future countries and education systems (e.g., Saudi Arabia, UAE, Kuwait, British, American). Additionally, `ADR-0006` requires benchmark-driven local embedding model selection, meaning embedding vector dimensions (e.g., 384, 768, 1024, 1536, 3072) cannot be hardcoded into the database schema. Finally, `docs/RON_DEVELOPER_GUIDE.md` defines `GuardianAccount`, `LearnerProfile`, and `GuardianLearnerLink` for multi-guardian households.

## Decision
1. **Universal Curriculum Engine:** Model `Country -> EducationSystem -> Curriculum -> CurriculumVersion -> GradeLevel (with canonical age/pedagogy band) -> Subject -> Recursive CurriculumNode (term/strand/theme/unit/chapter/lesson/topic) -> LearningObjective`. Zero country-specific conditionals are permitted in core business logic; Egyptian primary content is loaded strictly via declarative configuration and approved curriculum ingestion.
2. **Multi-Guardian Household Model:** Use `GuardianAccount`, `LearnerProfile`, and `GuardianLearnerLink` (with explicit `ConsentRecord` and parent-controlled memory toggle) so one or more guardians can manage learner profiles with strict server-side authorization.
3. **Dimension-Agnostic Local Vector Storage:** Separate canonical text & lexical search (`ContentChunk` / `document_chunks`) from `EmbeddingModelRegistry` (`provider`, `model_name`, `model_version`, `dimensions`, `distance_metric`, `status`) and `ChunkEmbedding` (unconstrained `vector` with `CHECK (vector_dims(embedding) = dimensions)` and denormalized curriculum isolation keys). Use partial expression HNSW indexes per active `(embedding_model_id, dimensions)` (`vector` for `<= 2000` dims; `halfvec` for `2001..4000` dims) to enable zero-downtime local embedding model migrations without mixing vector spaces.
4. **Hard Curriculum Isolation:** Every learner-facing retrieval query MUST require `(embedding_model_id, curriculum_version_id, grade_level_id)` and `approval_status = 'verified'` at the repository boundary.

## Consequences
- Future countries, academic years, and local embedding models can be adopted with zero core code rewrites and zero destructive vector-column migrations.
- Queries must cast vectors to match the active model's partial index dimension and never execute without isolation filters.
