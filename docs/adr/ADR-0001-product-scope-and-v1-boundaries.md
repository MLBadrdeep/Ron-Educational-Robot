# ADR-0001: Product Scope and V1 Boundaries

- **Status:** Accepted baseline
- **Date:** 2026-12-14
- **Decision owners:** Product owner / project technical owner

## Context
Ron is intended to be an educational companion for primary-school learners. Attempting to build a physical robot, general assistant, curriculum platform, voice system, and autonomous agent simultaneously would create excessive technical and safety risk.

## Decision
V1 is a software-first educational companion for primary-school learners, initially targeting approved Egyptian curriculum content. The first pilot is limited to one grade and two or three subjects, with exact selection pending owner approval.

V1 excludes physical robot hardware, locomotion, camera/face analytics, continuous listening, open internet browsing, unrestricted tool execution, and autonomous external actions.

## Consequences
- Product and engineering work can focus on curriculum grounding, learner experience, safety, and offline reliability.
- Future robot hardware must integrate through explicit, permissioned interfaces and a separate ADR.
- Curriculum expansion must be configuration/data-led where feasible.
