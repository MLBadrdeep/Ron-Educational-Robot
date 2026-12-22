# AI Architecture — Local AI Orchestrator & Runtime (Version 1.1)

> **V1.1 Mandate (ADR-005 & ADR-008):** All LLM inference, embeddings, and educational reasoning MUST execute **100% locally** on the dedicated server. **Zero cloud AI APIs (no OpenAI, no Gemini cloud, no external inference endpoints)** are permitted without a formal architecture revision.
> **Benchmark Rule:** No local LLM or embedding model is approved until **M1** benchmark results are documented.

---

## 1. Dedicated Local AI Orchestrator (Ron Intelligence Layer)

Ron's educational intelligence lives in `backend/app/modules/intelligence/` and is completely decoupled from any specific local model weight or runtime:

```mermaid
flowchart TB
    In["Safe Child Turn\n(Post Child Safety Layer 1)"] --> ID["1. Intent Detection\n(Q&A | Explain | Hint | Quiz | Chat | Dialect)"]
    ID --> CM["2. Context Management\n(Parent-Controlled Memory + Rolling Summary + Active Node)"]
    CM --> AA["3. Age Adaptation\n(Grade Pedagogy Band + Age Range Calibration)"]
    AA --> CR["4. Curriculum-Aware Retrieval\n(Local Isolated RAG Engine + Learning Objectives)"]
    CR --> ER["5. Educational Reasoning\n(Pedagogical Strategy + Socratic Scaffolding + ar-EG/MSA/en Bridging)"]
    ER --> PM["6. Personality Management\n(Warm Ron Persona + Avatar/Hardware Emotion Events)"]
    PM --> PA["7. Local Runtime Abstraction\n(LocalLLMRouter -> Ollama / llama.cpp, Safety Layer 2)"]
    PA --> RV["8. Response Validation\n(Grounding/Citation Check + Schema + Pedagogy Check)"]
    RV --> Out["Handoff to Child Safety Layer 3\n(Output Safety Verification)"]
```

### The 8 Decoupled Components
1. **Intent Detection:** Classifies turn intent (`curriculum_question`, `concept_explanation`, `homework_hint`, `quiz_request`, `encouragement_chat`, `off_topic`) and dialect/language (`ar-EG`, `ar`, `en`, code-switched).
2. **Context Management:** Manages bounded sliding window, rolling summary, active `(curriculum_version_id, grade_level_id, subject_id, curriculum_node_id)`, and `child_memory_entries` strictly respecting `child_profile.memory_enabled`.
3. **Age Adaptation:** Calibrates vocabulary, sentence length, analogy concreteness, and concepts per turn from `grade_level.pedagogy_band` & `min_age`/`max_age` (never hardcoded grade numbers).
4. **Curriculum-Aware Retrieval:** Queries local `rag_engine` with mandatory isolation keys (`curriculum_version_id`, `grade_level_id`, `verified`, `embedding_model_id`).
5. **Educational Reasoning:** Selects pedagogical strategy (Socratic hint vs. worked example vs. step-by-step explanation) and bridges colloquial Egyptian Arabic (`عامية مصرية`) to official textbook MSA/English terms.
6. **Response Validation:** Verifies `[C#]` verified source citations, structured JSON schema validity, and length/reading-level bounds before Safety Layer 3.
7. **Personality Management:** Enforces warm, encouraging companion tone and emits typed `AvatarExpressionEvent` states (`idle`, `listening`, `thinking`, `speaking`, `celebrating`).
8. **Local Runtime Abstraction (`LocalLLMProviderPort`):** Interfaces strictly with local runtimes (`Ollama` / `llama.cpp` over localhost/Docker internal network) with timeout, health checks, and concurrency queuing.

---

## 2. Local LLM Runtime & Model Selection Criteria (M1 Benchmark Gate)

- **Candidate Runtimes:** `Ollama` and `llama.cpp` (local HTTP/gRPC server bound strictly to internal Docker/loopback interface; zero outbound WAN calls).
- **Candidate Models (Not Approved Until M1 Benchmarks):** Locally hosted multilingual open-weight models capable of strong Egyptian Arabic + MSA + English reasoning within the provisional 24 GB VRAM / 128 GB RAM envelope (e.g., Qwen2.5/Qwen3 multilingual, Gemma, Aya/Jais/Llama-3 Arabic-tuned variants — evaluated strictly on merit).
- **Mandatory M1 Evaluation Criteria:**
  1. **Egyptian Arabic Understanding:** Target **>= 90%** on human-reviewed evaluation set.
  2. **Educational Reasoning & Curriculum Accuracy:** Target **>= 95%** curriculum answer accuracy with traceable source citations.
  3. **Model Licensing:** Permissive/commercial-compatible license verified and documented.
  4. **Resource Footprint:** Measured RAM & VRAM usage under single-session and multi-session concurrency.
  5. **Latency:** Text response **P95 < 5 seconds** on approved dedicated hardware.
  6. **Offline Operation:** 100% verifiable offline execution with zero network calls during load or inference.

---

## 3. Strict LLM Authority Boundary (Security Invariant)

The local LLM **MUST NEVER** independently authorize:
- Data access outside the child's verified session scope.
- Deletion of child profiles, history, or memories.
- Changes to parental controls, consent, or safety thresholds.
- Any external network request, shell command, or file write.
