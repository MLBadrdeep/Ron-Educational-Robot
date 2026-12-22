# ADR-0003: Modular Monolith as the Initial Application Shape

- **Status:** Proposed; confirm at M0
- **Date:** 2026-12-14

## Context
Early microservice decomposition increases deployment, networking, observability, and offline operations complexity before workload boundaries are known.

## Decision
Begin with a modular monolith and clear internal modules: identity, guardian/learner, curriculum, learning sessions, assessment, AI orchestration, safety, and audit. Model runtimes may run as separate local processes where required by GPU/runtime isolation, but do not split business modules into network services without evidence.

## Consequences
- Simpler local development and dedicated-server operations.
- Enforce module interfaces and dependency direction to prevent a monolith from becoming an unstructured codebase.
- Revisit service extraction only when measured scaling, fault isolation, or independent deployment requirements justify it.
