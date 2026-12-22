# Architecture Index — Ron-Educational-Robot

This file serves as the AEOS standard entry point for architecture documentation.  
For the full specifications, refer to the dedicated architecture documents in `.engineering/`:

- **[SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md)** — Modular monolith layout, 13 domain modules, interfaces, proposed repository structure, and ROS 2 / MQTT hardware readiness.
- **[DATABASE_DESIGN.md](DATABASE_DESIGN.md)** — PostgreSQL 16 + `pgvector` schema, indexing, and retention policies.
- **[API_DESIGN.md](API_DESIGN.md)** — REST (OpenAPI 3.1) and WebSocket contracts.
- **[AI_ARCHITECTURE.md](AI_ARCHITECTURE.md)** — Pluggable LLM provider architecture (OpenAI, Gemini, Local).
- **[RAG_ARCHITECTURE.md](RAG_ARCHITECTURE.md)** — Curriculum ingestion, Arabic/English normalization, hybrid retrieval.
- **[VOICE_ARCHITECTURE.md](VOICE_ARCHITECTURE.md)** — Bilingual STT/TTS streaming pipeline.
- **[SECURITY_AND_CHILD_SAFETY.md](SECURITY_AND_CHILD_SAFETY.md)** — Threat model, moderation layers, child privacy controls.
