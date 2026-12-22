# Ron Developer Pack — V1

This pack is the engineering handover baseline for Ron. It complements `RON_Project_Documentation_V1_1_AR.docx` and `.md`.

## Documents
- `docs/RON_DEVELOPER_GUIDE.md` — how developers understand, run, test, and extend the system.
- `docs/IMPLEMENTATION_PLAN.md` — phased delivery plan, dependencies, exit criteria, and acceptance gates.
- `docs/adr/ADR-0001-product-scope-and-v1-boundaries.md`
- `docs/adr/ADR-0002-local-first-and-fully-offline.md`
- `docs/adr/ADR-0003-modular-monolith-and-service-boundaries.md`
- `docs/adr/ADR-0004-curriculum-grounded-rag.md`
- `docs/adr/ADR-0005-child-safety-and-privacy.md`
- `docs/adr/ADR-0006-model-and-hardware-selection-policy.md`

## Status and authority
These documents record approved product constraints and proposed engineering direction. They do **not** claim that framework versions, AI models, hardware SKUs, or final deployment topology have been benchmarked and frozen.

If a conflict exists:
1. Product decisions explicitly approved by the owner take precedence.
2. The latest accepted ADR takes precedence over implementation notes.
3. The project documentation describes requirements; this pack describes the engineering workflow.
4. Any material change must be recorded in a new ADR before implementation.

## Current fixed decisions
- Dedicated server deployment.
- Local AI strategy.
- Fully offline operation after installation and provisioning.
- Egyptian Arabic voice experience.
- Hardware upgrade is expected, but final BOM is not approved.
- Primary audience: Egyptian primary-school children.
- Initial release is software-first; no physical robot, mobility, camera analytics, or always-on recording in V1.

## Important rule
Do not begin broad feature implementation until M0 architecture and environment gates in `IMPLEMENTATION_PLAN.md` have passed.
