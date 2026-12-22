# ADR-0004: Curriculum-Grounded Answering

- **Status:** Accepted baseline
- **Date:** 2026-12-14

## Context
An educational companion must not present plausible-sounding unsupported content as official curriculum instruction.

## Decision
Curriculum questions use retrieval over approved, versioned sources. Retrieval is filtered by learner curriculum, grade, subject, and relevant lesson context. Responses carry source references internally and display useful source details to the learner where appropriate.

If evidence is insufficient, conflicting, or outside the approved corpus, Ron must ask for clarification, provide a clearly labeled general explanation only if policy permits, or abstain. It must not fabricate citations, pages, or curriculum facts.

## Consequences
- Curriculum provenance, versioning, and metadata are first-class data.
- Retrieval and answer quality require human-reviewed evaluation datasets.
- LLM output is not considered verified merely because it is fluent.
