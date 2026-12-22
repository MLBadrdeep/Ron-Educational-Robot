# Ron Implementation Plan

**Status:** Proposed execution baseline — V1  
**Planning rule:** each phase has a measurable exit gate. Do not skip gates to create the appearance of progress.

## 1. Delivery strategy

Build a reliable educational software product before attempting a physical robot. Start with one Egyptian primary grade and two or three subjects, using approved curriculum sources. Keep curriculum, grade, and subject configurable so expansion does not require architectural redesign.

### Workstream ownership
- Product/education: learning objectives, age fit, curriculum correctness.
- Backend: API, identity, sessions, data model, authorization.
- Frontend: learner and guardian experiences, Arabic RTL.
- AI/ML: retrieval, local LLM, ASR/TTS evaluation, safety.
- Data/content: source licensing, ingestion, metadata, curriculum QA.
- DevOps/security: dedicated server, offline packaging, monitoring, backup/restore.
- QA: functional, educational, safety, offline, load, and recovery validation.

## 2. Phases and gates

| Phase | Scope | Main deliverables | Exit gate |
|---|---|---|---|
| M0 | Architecture and feasibility | ADR approval, requirements baseline, hardware discovery, benchmark plan, threat model | Owner approves architecture and measurable targets |
| M1 | Engineering foundation | Repository, CI, coding standards, API skeleton, DB migrations, local dev environment | Clean setup from documented steps; tests pass |
| M2 | Guardian and learner foundation | Guardian auth, learner profiles, consent/configuration, authorization | Cross-learner access tests pass |
| M3 | Curriculum platform | Ingestion pipeline, versioning, metadata, source viewer | Approved sample curriculum imported and traceable |
| M4 | Text-based learning MVP | Learner UI, session flow, local LLM adapter, RAG, citations, abstention | Grounded-answer evaluation passes |
| M5 | Assessment and progress | Question generation from sources, answer checking, progress summaries | Educational QA confirms correctness and age fit |
| M6 | Voice MVP | Push-to-talk, local ASR, Egyptian Arabic TTS, transcript handling | Dialect and latency thresholds pass |
| M7 | Safety and privacy hardening | Safety filters, abuse escalation flow, retention, audit, security tests | Safety/privacy review passes |
| M8 | Offline dedicated deployment | Signed offline packages, server deployment, monitoring, backups | Full offline acceptance and restore test pass |
| M9 | Pilot | Small supervised pilot, feedback, issue triage, metrics | Pilot goals met; critical issues closed |
| M10 | Release candidate | Performance, accessibility, docs, operations runbooks | Release checklist signed off |

## 3. M0 — mandatory decisions before broad implementation

### Required outputs
1. Product scope and first pilot definition.
2. Curriculum source inventory and permission/licensing review.
3. Hardware discovery: available GPU, VRAM, CPU, RAM, storage, power, cooling.
4. AI benchmark dataset:
   - Egyptian Arabic learner questions.
   - Formal Arabic curriculum questions.
   - Mixed colloquial/formal utterances.
   - Common spelling and speech recognition variations.
   - Questions with no answer in the supplied curriculum.
5. Candidate-model shortlist with license review.
6. Threat model and data-retention draft.
7. Performance targets for response latency and concurrency.
8. Architecture decision records accepted by owner.

### Benchmark dimensions
- LLM: curriculum correctness, groundedness, grade appropriateness, Arabic quality, latency, peak VRAM/RAM, license.
- Embeddings/retrieval: Recall@k, MRR/nDCG, lesson-level precision, Arabic robustness.
- ASR: word error rate plus human-rated meaning preservation on Egyptian dialect.
- TTS: intelligibility, naturalness, Egyptian dialect suitability, pronunciation of curriculum terms.
- System: cold start, concurrent sessions, CPU/GPU saturation, offline operation, recovery.

Do not select a model based only on parameter count, a leaderboard, or a demo.

## 4. Initial pilot definition

Recommended pilot boundary:
- One primary grade selected with the education owner.
- Two or three subjects.
- Only approved and versioned curriculum materials.
- Text learning first; voice introduced after text grounding is stable.
- A small supervised group of learners.
- Guardian-managed access.
- No open web access.

The exact grade, subjects, learner count, and source documents remain owner decisions.

## 5. Proposed acceptance targets

These are **provisional targets** to validate during M0, not claims of current performance.

| Area | Proposed target |
|---|---|
| Offline runtime | Core learning flow succeeds with WAN disconnected |
| Curriculum traceability | 100% of curriculum-grounded answers expose valid source references internally |
| Unsupported answers | System abstains or asks clarification when evidence is insufficient |
| Cross-learner isolation | 0 unauthorized reads/writes in security test suite |
| Critical safety tests | 100% pass for the agreed critical test set |
| API reliability | At least 99.5% success in the defined pilot workload, excluding intentional refusals |
| Text response latency | Define p50/p95 thresholds after hardware/model benchmark |
| Voice latency | Define p50/p95 thresholds after ASR/TTS benchmark |
| Retrieval | Define Recall@5 and MRR thresholds using a human-reviewed evaluation set |
| Backup recovery | Successful documented restore to a clean environment |
| Offline update | Signature and hash verification required; rollback demonstrated |

Avoid promising fixed response-time numbers until the hardware and model are known.

## 6. Dependency order

```text
M0 decisions
   |
   v
M1 engineering foundation
   |
   +--> M2 identity / guardian / learner
   |
   +--> M3 curriculum ingestion and versioning
              |
              v
       M4 grounded text learning
              |
       +------+------+
       v             v
      M5            M6
  assessment       voice
       +------+------+
              v
             M7
      safety/privacy hardening
              |
              v
             M8
      offline deployment
              |
              v
             M9 -> M10
```

M2 and M3 can proceed in parallel after M1. M5 and M6 can proceed in parallel after M4, but voice must not delay the text MVP.

## 7. Sprint-level execution template

For every milestone, create issues with:
- Problem statement.
- User story or engineering objective.
- Scope and explicit non-goals.
- Dependencies.
- Acceptance criteria.
- Test plan.
- Security/privacy impact.
- Offline impact.
- Documentation impact.
- Rollback/migration notes.

Keep tasks small enough to review independently. A task that changes data schema, safety policy, model behavior, and UI simultaneously should be split.

## 8. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Egyptian dialect quality is weak | Poor child experience | Human benchmark with real dialect samples; compare multiple models |
| Curriculum rights unclear | Legal/product risk | Verify permission before ingestion or distribution |
| Hallucinations | Educational misinformation | RAG, citations, abstention, evaluation, teacher review |
| GPU undersized | High latency or inability to serve models | Benchmark before purchasing; measure concurrent workload |
| Offline dependency leak | Runtime failure without internet | Network-isolated acceptance test and dependency inventory |
| Child data exposure | High severity | Data minimization, authorization tests, encryption, retention |
| Prompt injection in content | Unsafe behavior | Treat documents as data; isolate instructions; adversarial tests |
| Scope expansion into robot hardware | Delayed MVP | Keep physical robot explicitly out of V1 |

## 9. Release gates

### Pilot gate
- M0–M8 exit criteria complete.
- Approved content and guardian consent flow ready.
- No unresolved critical/high security or child-safety issues.
- Backup and rollback tested.
- Offline test passed.

### Production gate
- Pilot feedback reviewed.
- Performance targets met under expected concurrency.
- Content QA and educational review signed off.
- Operational ownership, incident response, and update process documented.
- Applicable legal/privacy review completed.

## 10. Project dashboard metrics

Track at minimum:
- Active learners and completed learning sessions.
- Lesson completion and assessment accuracy.
- Retrieval Recall@k and source coverage.
- Human-rated educational correctness.
- Abstention rate on unsupported questions.
- ASR word error rate and human-rated transcript quality.
- TTS human-rated intelligibility.
- p50/p95 latency and GPU/CPU/RAM utilization.
- Offline test pass rate.
- Safety test pass rate and incident count.
- Crash/error rate and backup restore success.
