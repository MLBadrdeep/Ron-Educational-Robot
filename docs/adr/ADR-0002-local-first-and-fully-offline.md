# ADR-0002: Local AI and Fully Offline Runtime

- **Status:** Accepted baseline
- **Date:** 2026-12-14

## Context
The approved deployment direction is a dedicated server with local AI and fully offline runtime. Child learning data and audio must not depend on external cloud inference services.

## Decision
All runtime inference and core application services operate locally. Normal learning sessions must continue with WAN/internet disconnected. No external LLM, ASR, TTS, embedding, analytics, telemetry, CDN, or font service may be required at runtime.

Updates and model/content packages may be prepared in a controlled connected environment and transferred offline. Packages must have signed manifests and verified cryptographic hashes.

## Consequences
- Model and runtime selection must consider offline packaging, license, hardware footprint, and reproducibility.
- External integrations are disabled by default and require a new ADR and owner approval.
- Offline acceptance tests must monitor attempted outbound connections, not merely demonstrate that the UI loads.
