# Task Backlog — Ron Educational Companion (Version 1.1: M0–M10)

> All implementation tasks are queued pending **M0 Architecture Review & M1 Benchmark Planning** sign-off. Zero application code written.

## M0 — Architecture & ADR Approval (Current Gate)
- [x] `M0-01` Record approved V1.1 Architecture Decisions (`ADR-001`..`ADR-010`) & align all `.engineering/` specs
- [ ] `M0-02` Complete M0 Architecture Review & approve M1 Hardware/AI Benchmark Plan

## M1 — Hardware & AI Feasibility Benchmarks (Pre-Procurement & Pre-Model Approval)
- [ ] `M1-01` Design Egyptian Arabic evaluation set (zero real child data; licensed/consented audio)
- [ ] `M1-02` Benchmark local LLM candidates (`Ollama`/`llama.cpp`) for `ar-EG` understanding (>= 90%), reasoning, VRAM/RAM, concurrency & P95 (< 5s)
- [ ] `M1-03` Benchmark local multilingual embedding models for Arabic/English retrieval quality & speed
- [ ] `M1-04` Benchmark local Egyptian Arabic ASR (`whisper.cpp`/candidates, WER <= 20%) & TTS (`Piper`/candidates, human eval >= 4/5)
- [ ] `M1-05` Publish M1 Benchmark Report, select approved models, and finalize hardware procurement spec

## M2 — Dedicated Local Infrastructure
- [ ] `M2-01` Provision Ubuntu Server LTS, LUKS encryption at rest, Docker Compose offline stack, PostgreSQL 16 + `pgvector`, Redis
- [ ] `M2-02` Scaffold FastAPI & React+TS monorepo + CI quality gates (`ruff`, `mypy`, `pytest`, `eslint`, `tsc`, `vitest`)

## M3 — Curriculum Ingestion & RAG
- [ ] `M3-01` Implement Universal Multi-Curriculum Engine + validated Egypt Primary School declarative seed
- [ ] `M3-02` Implement local ingestion (`pypdf`/`pdfplumber`, `python-docx`, Arabic/English normalizer) + dimension-agnostic `chunk_embeddings` + isolated hybrid RAG

## M4 — Local Educational AI Brain
- [ ] `M4-01` Implement 8-component Local AI Orchestrator on approved local LLM runtime + REST/WS streaming
- [ ] `M4-02` Verify >= 95% curriculum accuracy, >= 90% `ar-EG` understanding, P95 < 5s & `SEC-TEST-07..10`

## M5 — Egyptian Arabic Voice Engine
- [ ] `M5-01` Implement local ASR/TTS engine with streaming audio, VAD/noise handling, barge-in/stop, text fallback, RAM-only audio (`SEC-TEST-11`)

## M6 — Student Application
- [ ] `M6-01` Build React+TS Student App (RTL `ar-EG` / LTR `en`, Voice Orb + text fallback, Ron avatar, zero external CDN requests)

## M7 — Adaptive Learning & Assessments
- [ ] `M7-01` Implement curriculum-grounded quiz generator/grader, mastery analytics & Student Quiz UI

## M8 — Parent Dashboard & Child Safety
- [ ] `M8-01` Build Parent Dashboard (consent, profiles, memory controls, reports, safety alerts, export & hard deletion) + run Bilingual Red-Team Suite

## M9 — Offline Security & Operational Hardening
- [ ] `M9-01` Enforce & test firewall deny-by-default (`SEC-TEST-13`), encrypted backup/restore (`SEC-TEST-14`), offline update/rollback (`SEC-TEST-15`), Admin Ops & `DeviceBridgePort`

## M10 — Integration, Supervised Pilot & Release
- [ ] `M10-01` Full regression (`SEC-TEST-01..15`), supervised pilot, final measured V1.1 Evidence & Release Report
