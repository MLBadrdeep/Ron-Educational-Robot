# ADR-0006: Model and Hardware Selection Must Be Benchmark-Driven

- **Status:** Accepted policy; exact choices pending
- **Date:** 2026-12-14

## Context
The project requires local LLM, embeddings/retrieval, Egyptian Arabic ASR, and Egyptian Arabic TTS. Model capability, licensing, VRAM use, and dialect performance vary significantly.

## Decision
Do not freeze model names, runtime, GPU SKU, or final hardware bill of materials until a representative benchmark is run on candidate hardware. Evaluate:
- educational correctness and groundedness;
- Egyptian Arabic and formal Arabic quality;
- retrieval Recall@k / ranking quality;
- ASR transcript quality on Egyptian dialect;
- TTS intelligibility and pronunciation;
- latency under expected concurrency;
- peak VRAM/RAM, cold start, and thermal/power constraints;
- license and offline redistribution rights;
- model update and rollback process.

Use adapters so the application is not coupled to a single model/runtime.

## Consequences
- M0 must produce a benchmark report and recommendation.
- Hardware purchase follows measured workload, not parameter-count assumptions.
- Candidate technology names in project documents remain provisional until an approval record is added.
