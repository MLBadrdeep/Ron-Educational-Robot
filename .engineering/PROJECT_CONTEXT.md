# Project Context — Ron-Educational-Robot

**Last Updated:** 2026-12-13  
**Workspace Root:** `c:\Users\badr\Desktop\Projects\Ron-Educational-Robot`  
**Phase:** Discovery & Planning (Awaiting Approval Gate)  
**Deliverable Scope:** Software-only prototype (no physical robot hardware in Phase 1; future ROS 2 / MQTT integration points designed in).

---

## 1. Workspace Discovery Summary

| Attribute | Discovered State |
|---|---|
| Existing Source Code | None (clean, empty workspace) |
| Git Repository | Not initialized yet |
| Existing Dependencies | None |
| Existing Tests | None |
| Existing Documentation | None (initialized in `.engineering/`) |
| External AEOS Path | `C:\Users\badr\Desktop\Projects\AI-EngineeringAntigravity-Engineering-OS` — **not accessible** (outside workspace sandbox; unsandboxed access denied by user) |

---

## 2. Project Summary

**Ron-Educational-Robot** is an enterprise-grade, AI-powered educational companion for primary-school children (ages 6–12). The software prototype enables children to converse naturally in **Egyptian Arabic (`ar-EG`)** and **English (`en`)** via text and voice, learn approved school curricula with age-appropriate explanations, practice with generated quizzes and interactive exercises, and stay protected under strict child-safety and privacy guardrails—while giving parents clear progress reports and controls.

---

## 3. Technology Stack Baseline

| Layer | Technology | Notes |
|---|---|---|
| Backend | Python 3.12+, FastAPI, Pydantic v2, SQLAlchemy 2.0 (async), Alembic | Modular monolith with clean internal boundaries |
| Frontend | React 18+, TypeScript, Vite, Tailwind CSS | Responsive web app with Child Mode, Parent Portal, Admin Console |
| Database | PostgreSQL 16 + `pgvector` | Relational domain data + vector embeddings for curriculum RAG |
| Cache / PubSub | Redis (optional in dev, recommended for WS scaling & rate limits) | Session/rate-limit/task coordination |
| AI / LLM | Pluggable Provider Interface (`OpenAI`, `Google Gemini`, `Local/OpenAI-compatible` e.g. Ollama/vLLM) | Provider-agnostic routing, fallback, and policy enforcement |
| Voice | Pluggable STT & TTS Adapters (Egyptian Arabic + English) | Streaming/turn-based audio over WebSocket & REST |
| Communication | REST API (OpenAPI 3.1) + WebSockets | Real-time chat, voice streaming, live tutor state |
| Future Hardware | Event/Command Adapter boundary (ROS 2 / MQTT ready) | Abstracted behind `DeviceBridgePort`—not implemented in prototype |

---

## 4. AEOS & Orchestration Status (Honest Capability Report)

1. **External AEOS Repository:** Could not be loaded because `C:\Users\badr\Desktop\Projects\AI-EngineeringAntigravity-Engineering-OS` is outside the workspace and unsandboxed read permission was denied. No AEOS source files were copied into this repository.
2. **Persistence & Resumability:** Fully implemented locally inside `.engineering/` (`PROJECT_CONTEXT.md`, `PROJECT_STATUS.md`, `TASKS/`, `HANDOFFS/`, `DECISIONS/`, `REPORTS/`, `LOGS/`) so any Antigravity session can resume cleanly after restart.
3. **Multi-Agent Orchestration:** Antigravity's native runtime provides `define_subagent`, `invoke_subagent`, and `send_message` for coordinating specialist roles on demand. External AEOS agent definitions are not automatically loaded across restarts; specialist subagents will be instantiated cleanly per milestone once the Approval Gate is passed.

---

## 5. Engineering Document Index

- [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) — Vision, personas, scope, success metrics
- [SOFTWARE_REQUIREMENTS.md](SOFTWARE_REQUIREMENTS.md) — Functional & non-functional requirements
- [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md) — Modular architecture, 13 domain modules, repo structure, hardware readiness
- [ARCHITECTURE.md](ARCHITECTURE.md) — AEOS pointer & high-level summary
- [DATABASE_DESIGN.md](DATABASE_DESIGN.md) — PostgreSQL + `pgvector` schema, indexes, tenancy, retention
- [API_DESIGN.md](API_DESIGN.md) — REST & WebSocket contracts, auth, pagination, error model
- [AI_ARCHITECTURE.md](AI_ARCHITECTURE.md) — Pluggable LLM router, prompt templates, tool use, guardrails
- [RAG_ARCHITECTURE.md](RAG_ARCHITECTURE.md) — Curriculum ingestion, chunking, hybrid retrieval, citation verification
- [VOICE_ARCHITECTURE.md](VOICE_ARCHITECTURE.md) — Bilingual (`ar-EG`/`en`) STT/TTS pipeline, WebSocket audio protocol
- [SECURITY_AND_CHILD_SAFETY.md](SECURITY_AND_CHILD_SAFETY.md) — Child protection, COPPA/GDPR-K principles, moderation, threat model
- [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) — Milestones M0–M6, dependency graph, priority matrix, complexity estimates
- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) — Team assignments, execution workflow, acceptance criteria, external dependencies
