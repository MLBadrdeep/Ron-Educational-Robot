# ADR-004: Universal Multi-Curriculum Engine & Cross-Country Data Isolation

- **Status:** Approved (2026-12-13)
- **Date:** 2026-12-13

## Context
Ron's initial prototype targets **Egypt — Primary School (Arabic primary language, English additional language)**, but the platform must scale cleanly to **Saudi Arabia, UAE, Kuwait, British Curriculum, American Curriculum, and other international education systems** without rewriting business logic, schema, APIs, or RAG pipelines.

## Decision
1. **Data-Driven Universal Curriculum Engine:** Model `Country -> EducationSystem -> Curriculum -> CurriculumVersion (academic year + version tag) -> GradeLevel (with canonical age band) -> Subject -> Recursive CurriculumNode (term/strand/theme/unit/chapter/lesson/topic) -> LearningObjective` and declarative `assessment_framework` JSON rules.
2. **Zero Hardcoded Country Logic:** Core tutoring, RAG, quiz, and analytics services must never branch on `"EG"` or hardcoded grade numbers `1..6`. Egypt Primary School is loaded purely as declarative seed data / admin uploads.
3. **Strict Curriculum Isolation:** Denormalize `(country_code, education_system_id, curriculum_id, curriculum_version_id, grade_level_id, subject_id)` onto `curriculum_documents` and `document_chunks`, and enforce mandatory `curriculum_version_id` + `grade_level_id` + `approval_status='verified'` filters at the repository boundary for every child-facing RAG query and quiz request.
4. **Source Provenance & Versioning:** Track publisher, ISBN/ministry reference code, edition, page number, and node path on every document and chunk citation, supporting multiple academic years and curriculum versions concurrently.
5. **Multi-Country API Surface:** Expose `/api/v1/curricula/countries/*` discovery endpoints and bind `child_profiles` to `(curriculum_version_id, grade_level_id)`.

## Consequences
- **Positive:** Adding Saudi Arabia, UAE, Kuwait, British, or American curricula later requires zero code changes—only curriculum configuration and verified content ingestion; prevents cross-country syllabus contamination in RAG answers.
- **Negative / Trade-off:** Slightly richer initial schema and seed fixtures in M1/M2, mitigated by keeping initial seed data focused strictly on Egypt Primary School.
