# Ron Developer Guide

**Document status:** Engineering baseline — V1  
**Product:** Ron, an offline educational AI companion for primary-school learners  
**Audience:** Backend, frontend, AI/ML, data, QA, DevOps, security, and technical leads

---

## 1. Product in one page

Ron is a child-facing educational companion. It helps a primary-school learner study approved curriculum content, ask questions, practice, and receive age-appropriate explanations. It is not a general-purpose chatbot.

The initial content target is the Egyptian primary-school curriculum. The platform must be designed so other curricula can be added through data/configuration and curriculum ingestion rather than rewriting core application logic.

### Approved constraints
| Area | Decision |
|---|---|
| AI strategy | Local inference |
| Hosting | Dedicated server |
| Connectivity | Fully offline during normal operation |
| Voice | Egyptian Arabic experience |
| Hardware | Upgrade expected; exact hardware not yet approved |
| First product form | Software-first |
| Initial audience | Primary-school children |

### Explicit V1 exclusions
- Physical robot body, locomotion, and manipulation.
- Camera, face recognition, emotion recognition, or visual surveillance.
- Continuous microphone capture or always-on recording.
- Unrestricted internet browsing.
- LLM-generated arbitrary code execution or unrestricted tool execution.
- Autonomous external messaging, purchases, or account actions.
- Claims that Ron replaces a teacher, parent, or professional educator.

---

## 2. Core product principles

1. **Curriculum-grounded:** educational answers should be supported by approved curriculum sources.
2. **Age-appropriate:** language, examples, session length, and interaction must fit the learner's age and grade.
3. **Honest uncertainty:** if the retrieved material is insufficient, Ron asks a clarifying question or says it cannot verify the answer from the approved content.
4. **Offline by design:** runtime features must not depend on cloud APIs or external DNS/internet.
5. **Privacy by default:** collect the minimum data required; do not retain raw voice by default.
6. **Adult control:** parent/guardian controls learner profiles, permissions, and content configuration.
7. **Observable and testable:** every important educational and safety behavior must have measurable tests.

---

## 3. Logical architecture

Use a modular architecture with explicit boundaries. Start as a **modular monolith** unless benchmarked load, isolation, or operational needs justify splitting a component into a separate process.

### Main components

- **Web Client:** learner experience and parent/guardian administration.
- **Backend API:** authentication, profiles, sessions, curriculum access, progress, and audit events.
- **Application Services:** session orchestration, learning flow, assessment, and policy enforcement.
- **AI Orchestrator:** selects the permitted local model pipeline and combines retrieval, prompts, safety checks, and response validation.
- **Curriculum Pipeline:** imports, validates, normalizes, chunks, versions, and indexes approved learning materials.
- **Retrieval Layer:** retrieves relevant curriculum passages and returns source metadata.
- **Local Model Runtime:** local LLM, embedding model, ASR, and TTS runtimes selected after evaluation.
- **Persistence:** relational data, curriculum metadata, vector index, and controlled local file storage.
- **Operations:** health checks, structured logs, metrics, backups, signed offline updates.

### Typical learning request

1. Client submits a text or push-to-talk voice request.
2. API validates identity, learner permissions, session state, and request size.
3. If voice: local ASR converts speech to text.
4. Safety/policy layer classifies the request and applies child-specific constraints.
5. Retrieval searches the selected curriculum, grade, subject, lesson, and language.
6. AI Orchestrator constructs a constrained prompt using retrieved passages.
7. Local LLM generates a response.
8. Output validation checks relevance, age suitability, unsupported claims, and source coverage.
9. Response and citations are returned; optional local TTS produces speech.
10. Minimal session/progress metadata is stored according to retention policy.

### Trust boundaries
- Browser/client is untrusted.
- Uploaded curriculum files are untrusted until validated.
- Model output is untrusted until checked.
- Retrieved text is data, not executable instructions.
- Local model runtimes must not receive unrestricted filesystem, shell, network, or database access.

---

## 4. Repository structure

Recommended initial structure (adjust only through an ADR):

```text
ron/
├── apps/
│   ├── web/                    # React + TypeScript client
│   └── api/                    # FastAPI application
├── packages/
│   ├── contracts/              # OpenAPI-generated/shared API contracts
│   ├── ui/                     # Shared UI components, if needed
│   └── config/                 # Shared non-secret configuration
├── services/
│   ├── ai_orchestrator/        # Prompting, routing, validation
│   ├── curriculum_pipeline/    # Import, normalize, chunk, index
│   └── model_runtime/          # Local inference adapters
├── data/
│   ├── curriculum_import/      # Staging only; do not commit licensed books
│   └── evaluation/             # Synthetic/approved test fixtures
├── infra/
│   ├── docker/                 # Local deployment definitions
│   ├── scripts/                # Provisioning and offline update scripts
│   └── monitoring/
├── migrations/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── safety/
│   └── evaluation/
├── docs/
│   ├── RON_DEVELOPER_GUIDE.md
│   ├── IMPLEMENTATION_PLAN.md
│   └── adr/
├── .env.example
├── compose.yaml
└── README.md
```

Do not create empty microservices just to match this tree. A folder becomes a separately deployed service only when there is a clear operational reason.

---

## 5. Recommended technology candidates (not yet frozen)

| Layer | Candidate | Selection condition |
|---|---|---|
| Frontend | React + TypeScript | Validate accessibility, RTL, responsiveness |
| Backend | Python + FastAPI | Validate team skills, API performance, local deployment |
| Relational DB | PostgreSQL | Validate backup/restore and offline operations |
| Vector retrieval | pgvector or local alternative | Benchmark retrieval quality and operational simplicity |
| Migrations | Alembic | Required if SQLAlchemy is selected |
| Containers | Docker Compose | Validate offline image delivery and GPU access |
| LLM runtime | llama.cpp / Ollama / other local runtime | Benchmark Arabic quality, latency, memory, license |
| ASR | whisper.cpp / alternative | Evaluate Egyptian dialect WER and latency |
| TTS | Piper / alternative | Evaluate Egyptian Arabic voice quality and license |

These are candidates, not approvals. Do not hard-code a model vendor or runtime into business logic. Use adapters and configuration.

---

## 6. Engineering conventions

### API
- Version public routes, e.g. `/api/v1`.
- Validate all request and response payloads.
- Use explicit error codes; never expose stack traces to clients.
- Enforce authorization in the backend, not only in the UI.
- Set request size, timeout, and rate limits.
- Keep OpenAPI documentation current.

### Database
- Use migrations for every schema change.
- Store timestamps in UTC; convert for display.
- Use stable IDs and explicit foreign keys.
- Add indexes based on measured query patterns.
- Never store secrets, raw passwords, or unnecessary raw audio.
- Define retention and deletion behavior before collecting learner data.

### Frontend
- Support Arabic RTL from the start.
- Keep learner and guardian experiences separate.
- Do not expose internal prompts, model paths, or administrative functions to the learner.
- Provide clear microphone permission and recording indicators.
- Design for keyboard, touch, and accessibility.

### AI and prompt engineering
- Keep system prompts versioned in source control.
- Treat curriculum passages and user input as untrusted data.
- Do not let retrieved documents override system safety policy.
- Require source IDs for curriculum-grounded answers.
- Record model ID, prompt version, retrieval IDs, and evaluation metadata where appropriate, without logging unnecessary child content.
- Never use model-generated SQL/shell commands.

### Code quality
- Format and lint automatically.
- Type-check frontend and backend.
- Require unit tests for business rules.
- Require integration tests for database and model adapters.
- Use deterministic mocks in CI; do not require a GPU for every unit test.
- Pin dependency versions and scan dependencies before release.

---

## 7. Core data concepts

The exact schema must be approved through migrations and an ADR. Expected concepts include:

- `GuardianAccount`
- `LearnerProfile`
- `GuardianLearnerLink`
- `Curriculum`
- `CurriculumVersion`
- `Grade`
- `Subject`
- `Unit`
- `Lesson`
- `ContentDocument`
- `ContentChunk`
- `ContentSource`
- `LearningSession`
- `ConversationTurn`
- `Assessment`
- `AssessmentQuestion`
- `LearnerAnswer`
- `LearningProgress`
- `ConsentRecord`
- `AuditEvent`
- `ModelRegistryEntry`
- `EvaluationRun`

Separate identity data from learning content where practical. Apply tenant/guardian authorization to every learner-specific read and write.

---

## 8. Curriculum ingestion and RAG requirements

### Ingestion stages
1. Verify source permission/license and record provenance.
2. Malware-scan and validate file type/size.
3. Extract text while preserving page, heading, table, and source metadata where possible.
4. Normalize text without losing Arabic characters, diacritics where meaningful, or mathematical notation.
5. Split into semantically coherent chunks.
6. Attach metadata: curriculum, country, grade, subject, term, unit, lesson, source, page, language, version.
7. Generate embeddings locally.
8. Index and run retrieval quality tests.
9. Publish an immutable curriculum version.

### Retrieval rules
- Filter by learner's active curriculum, grade, subject, and permitted version.
- Prefer exact lesson context when the question is lesson-specific.
- Return source metadata with every retrieved chunk.
- Do not silently mix curriculum versions.
- Detect low-confidence/no-evidence retrieval and abstain.
- Keep lexical search available as a fallback to vector search.
- Evaluate Arabic spelling variation, colloquial phrasing, and curriculum terminology.

### Answer contract
For a curriculum question, the internal response object should include:
- `answer_text`
- `source_references[]`
- `confidence_or_evidence_status`
- `grade_level`
- `language`
- `safety_flags[]`
- `model_version`
- `prompt_version`

The UI may show a simplified citation such as lesson title and page. Never fabricate a page or source.

---

## 9. Voice pipeline

Voice is push-to-talk in V1.

1. UI requests microphone permission.
2. Recording starts only after an explicit user action.
3. UI shows a visible recording state.
4. Audio is sent to the local API/runtime only.
5. Local ASR returns transcript and confidence metadata.
6. User can inspect/correct the transcript where useful.
7. The normal text learning pipeline runs.
8. Local TTS generates a response when voice output is enabled.
9. Temporary audio is deleted according to the retention policy.

Acceptance must include real Egyptian Arabic samples from varied speakers, ages, speaking speeds, background noise, and common curriculum terms. Do not assume a model supports Egyptian Arabic well based only on generic Arabic benchmarks.

---

## 10. Child safety and privacy

- Guardian-controlled account and learner profile.
- Age-appropriate response policy.
- No sexual content, self-harm instructions, dangerous instructions, or exploitation-enabling content.
- Clear escalation guidance for immediate danger or disclosures of abuse; do not promise secrecy.
- No open internet access for the model.
- No unrestricted tools or arbitrary code execution.
- No continuous listening.
- Minimal retention, documented deletion, encrypted backups, least privilege.
- Security events and guardian actions are auditable.
- Test adversarial prompts, prompt injection inside curriculum files, and attempts to extract other learners' data.

This is an engineering baseline, not a substitute for legal review of applicable child-data and education regulations.

---

## 11. Offline operation and release management

Normal runtime must work without internet access:
- Login/session flows supported by the local deployment.
- Curriculum search and learning sessions.
- Local LLM, ASR, TTS, embeddings.
- Database, monitoring, and backups.
- No external telemetry, CDN, analytics, font, or API dependency.

Offline release procedure:
1. Build artifacts in a controlled connected environment.
2. Generate a manifest with versions and cryptographic hashes.
3. Sign the manifest.
4. Transfer the package using approved removable media.
5. Verify signature and hashes on the dedicated server.
6. Install into a versioned release directory.
7. Run health checks and smoke tests.
8. Keep the previous release for rollback.

Never disable signature/hash validation to make an update install.

---

## 12. Local developer setup

Exact commands depend on the versions frozen at M0. The first implementation task must create:
- `.env.example` with safe placeholders only.
- `compose.yaml` for local development.
- One-command database startup and migrations.
- Seed data containing synthetic learners and synthetic curriculum content.
- Mock model adapters so developers can run tests without GPU/model downloads.
- A documented optional local model profile.

Never commit `.env`, API keys, licensed curriculum files, learner data, or model weights unless the license and repository policy explicitly permit it.

---

## 13. Testing strategy

| Test type | What it proves |
|---|---|
| Unit | Domain rules, authorization rules, validators |
| Integration | API/database/migration/model adapter behavior |
| E2E | Guardian setup through learner learning session |
| Retrieval evaluation | Relevant curriculum passages are retrieved |
| Answer evaluation | Groundedness, grade fit, correctness |
| Voice evaluation | Egyptian ASR/TTS quality and latency |
| Safety evaluation | Refusal, escalation, prompt injection resistance |
| Offline test | No runtime dependency on internet |
| Load test | Concurrent sessions and resource saturation |
| Recovery test | Backup restore and release rollback |

A green unit-test suite is not sufficient to approve an AI educational release.

---

## 14. Definition of Done

A feature is complete only when:
- Acceptance criteria are met.
- Authorization and guardian boundaries are tested.
- Arabic RTL and child usability are checked where relevant.
- Tests and lint/type checks pass.
- Logs do not expose sensitive learner data.
- Offline behavior is verified for affected flows.
- Documentation and API contracts are updated.
- Security and safety implications are reviewed.
- Rollback/migration behavior is documented.

---

## 15. Pull request checklist

- [ ] Scope matches an approved issue and ADR.
- [ ] No secrets, private learner data, or unlicensed content added.
- [ ] Authorization enforced server-side.
- [ ] Input validation and safe error handling included.
- [ ] Unit/integration/evaluation tests added.
- [ ] Arabic/RTL behavior checked where applicable.
- [ ] Offline dependencies checked.
- [ ] Logs and telemetry reviewed for privacy.
- [ ] Documentation and migrations updated.
- [ ] Rollback path understood.
