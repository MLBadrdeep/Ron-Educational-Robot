# System Architecture — Ron Educational Companion (Version 1.1 — Local AI / Fully Offline)

## 1. Architectural Overview

**Ron Educational Companion** is a **fully self-hosted, fully offline, local-AI educational platform** deployed on a **Dedicated AI Server** via **Docker Compose**. All LLM inference, Egyptian Arabic ASR/TTS, multilingual embeddings, curriculum RAG retrieval, adaptive learning, and child safety execute **100% locally** with **zero WAN dependency during child usage**.

```mermaid
flowchart TB
    subgraph LAN["Local Network (Authorized Ron Devices Only — WAN Blocked)"]
        StudentApp["1. Student Application\n(React + TS | Voice + Text + Quizzes + Avatar)"]
        ParentDash["2. Parent Dashboard\n(React + TS | Profiles + Reports + Safety + Memory)"]
        AdminUI["Admin Console\n(Offline Curriculum + Benchmarks + System Ops)"]
    end

    subgraph Server["11. Dedicated AI Server (Ubuntu Server LTS + Docker Compose + Firewall Deny-by-Default)"]
        API["3. FastAPI Backend\n(REST /api/v1 + WebSocket /ws/v1)"]
        Orch["4. Local AI Orchestrator\n(Ron Intelligence Layer)"]
        LLM["5. Local LLM Runtime\n(Ollama / llama.cpp — Local Only)"]
        Voice["6. Egyptian Arabic Voice Engine\n(Local ASR + Local TTS)"]
        RAG["7. Curriculum RAG Engine\n(Universal Multi-Curriculum + Local Embeddings)"]
        Adapt["8. Adaptive Learning Engine\n(Quizzes + Mastery + Weak Concepts)"]
        Safety["9. Child Safety Engine\n(3 Independent Layers + Offline Guards)"]
        DB["10. PostgreSQL 16 + pgvector\n(Encrypted at Rest + Encrypted Local Backup)"]
        HW["Future DeviceBridgePort\n(ROS 2 / MQTT — No Autonomous Mobility in V1)"]
    end

    StudentApp & ParentDash & AdminUI --> API
    API --> Safety
    Safety --> Orch
    Orch --> LLM
    Orch --> RAG
    Orch --> Adapt
    API --> Voice
    Voice --> Safety
    API & RAG & Adapt & Safety --> DB
    Orch -.-> HW
```

---

## 2. The 11 System Components

| # | Component | Responsibility |
|---|---|---|
| 1 | **Student Application** | Kid-friendly React + TypeScript web UI (`ar-EG` RTL + `en` LTR), voice interaction with stop/interrupt, text fallback, animated Ron avatar, interactive quizzes |
| 2 | **Parent Dashboard** | Parent authentication, verifiable consent, child profile & memory controls, mastery progress reports, safety alerts, data export & hard deletion |
| 3 | **FastAPI Backend** | Modular Python + FastAPI service hosting REST `/api/v1` and WebSocket `/ws/v1` boundaries, RBAC, session management, and offline admin ops |
| 4 | **Local AI Orchestrator** | Dedicated 8-component Ron Intelligence Layer decoupling educational reasoning, intent, context, age adaptation, validation, and personality from specific local models |
| 5 | **Local LLM Runtime** | Local inference engine (`Ollama` / `llama.cpp`) running benchmark-approved multilingual models entirely on local GPU/CPU; zero external API calls |
| 6 | **Egyptian Arabic Voice Engine** | Independent local ASR (`whisper.cpp` / benchmarked local Arabic ASR) and local TTS (`Piper` / benchmarked local Egyptian Arabic TTS) with streaming, noise handling, interruption, and text fallback |
| 7 | **Curriculum RAG Engine** | Universal Multi-Curriculum Engine (Egypt Primary seeded declaratively; future multi-country ready), versioned curriculum ingestion, local multilingual embeddings, dimension-agnostic `pgvector` + `tsvector` hybrid retrieval with strict isolation |
| 8 | **Adaptive Learning Engine** | Curriculum-grounded quiz generation, grading, mastery tracking per subject/node/learning objective, weak-concept detection, and adaptive practice recommendations |
| 9 | **Child Safety Engine** | Three independent safety layers (Input, AI Execution, Output), PII scrubbing, prompt-injection defense, tool allowlist (LLM can never authorize data access/deletion/parental control changes), redacted incident alerts |
| 10 | **PostgreSQL + `pgvector`** | Local-only relational & dimension-agnostic vector persistence (`embedding_models` + `chunk_embeddings`), encryption at rest, encrypted local backup & verified restoration |
| 11 | **Dedicated Infrastructure** | Ubuntu Server LTS, Docker Compose, firewall deny-by-default (verified by offline network tests), verified offline update & rollback packages |

---

## 3. Provisional Dedicated Hardware Target (Pending M1 Benchmarks)

> **Execution Rule 3:** These specifications are **provisional**. No hardware procurement approval shall be issued solely on these targets until M1 hardware and concurrency benchmarks are documented.

- **CPU:** 16 physical cores or higher
- **RAM:** 128 GB
- **GPU:** NVIDIA GPU with 24 GB VRAM
- **Storage:** 2 TB NVMe SSD (encrypted at rest)
- **OS:** Ubuntu Server LTS
- **Network:** Gigabit Ethernet (local LAN only; outbound WAN denied by default)
- **Backup:** Encrypted local backup with tested restoration

---

## 4. Proposed Monorepo Structure (ADR-001)

```text
Ron-Educational-Robot/
├── .engineering/                    # Specs, ADRs, benchmarks, tasks, handoffs, logs
├── backend/                         # Python + FastAPI modular monolith
│   ├── pyproject.toml
│   ├── alembic/
│   ├── app/
│   │   ├── main.py
│   │   ├── core/                    # config, db, security, events, redacted logging
│   │   ├── adapters/
│   │   │   ├── llm/                 # Local runtime adapters ONLY (Ollama / llama.cpp)
│   │   │   ├── embeddings/          # Local multilingual embedding adapters ONLY
│   │   │   ├── voice/               # Local ASR (whisper.cpp) & Local TTS (Piper/local)
│   │   │   └── hardware/            # DeviceBridgePort (future ROS 2 / MQTT; no V1 mobility)
│   │   └── modules/                 # auth, child_profiles, parent_management, curriculum,
│   │                                # content_processing, rag_engine, intelligence,
│   │                                # conversations, voice_processing, quiz_assessment,
│   │                                # learning_analytics, safety_moderation, admin_ops
│   └── tests/                       # unit/, integration/, safety_redteam/, offline_net/
├── frontend/                        # React + TypeScript (Student App, Parent Dashboard, Admin)
├── benchmarks/                      # M1 hardware, LLM, Egyptian ASR/TTS & RAG eval harnesses
├── infra/                           # Docker Compose, firewall rules, offline update/rollback scripts
└── docs/                            # Local operator & offline deployment guides
```
