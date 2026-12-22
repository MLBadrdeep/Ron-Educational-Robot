# Project Overview — Ron-Educational-Robot

## 1. Vision Statement

**Ron-Educational-Robot** is an intelligent, warm, and strictly safe AI educational companion built for primary-school children (grades 1–6, ages 6–12). Ron speaks naturally in **Egyptian Arabic (`ar-EG`)** and **English (`en`)**, explains school concepts at the child's comprehension level, grounds every academic answer in **approved curriculum sources**, generates interactive quizzes and exercises, tracks mastery over time, communicates via voice and text, and keeps parents informed with actionable progress reports.

---

## 2. Prototype Scope Boundary

### In Scope (Software-Only Prototype)
- Responsive web application with three distinct experiences:
  1. **Child Companion UI** (kid-friendly, large touch targets, voice-first + text chat, mascot expression states, interactive quizzes).
  2. **Parent Portal** (child profile management, safety settings, learning progress reports, conversation summaries/alerts).
  3. **Admin Dashboard** (curriculum upload & indexing, moderation queue, AI provider configuration, system health).
- FastAPI modular backend with PostgreSQL + `pgvector`.
- Pluggable LLM architecture (OpenAI, Gemini, and Local OpenAI-compatible LLMs).
- Curriculum ingestion and verified-source RAG engine.
- Bilingual (`ar-EG` and `en`) Speech-to-Text (STT) and Text-to-Speech (TTS).
- Multi-layer child safety, PII protection, and content moderation.

### Out of Scope (Deferred to Post-Prototype)
- Physical robot hardware, motor drivers, sensors, and embedded firmware.
- Live ROS 2 / MQTT deployment (only clean abstract interfaces/contracts are designed now).
- Native iOS/Android mobile apps (web responsive PWA-ready design first).
- Payment/billing/subscriptions and multi-school district ERP integrations.

---

## 3. Target Personas

| Persona | Goals | Key Constraints |
|---|---|---|
| **Child Learner (Ages 6–12)** | Ask questions naturally by voice or text, get patient age-appropriate explanations, play quizzes, earn encouragement | Low reading stamina for younger grades; switches between Egyptian Arabic and English; requires strict safety boundaries |
| **Parent / Guardian** | Create/manage child profiles, set age/grade & safety rules, view mastery reports and weak topics, review flagged safety events | Needs clear, non-technical insights; controls all child data & consent |
| **Curriculum / Platform Admin** | Upload approved textbooks/PDFs/lessons, verify RAG indexing, monitor moderation flags, configure AI/voice providers | Needs audit trails, versioned curriculum control, zero silent unverified answers |

---

## 4. Core Value Propositions

1. **Curriculum-Grounded Tutoring:** Explanations and answers cite verified curriculum chunks rather than hallucinating facts.
2. **Bilingual Egyptian Arabic + English Fluency:** Handles colloquial Egyptian Arabic (`عامية مصرية`), Modern Standard Arabic (MSA) textbook terms, English school subjects, and code-switching seamlessly.
3. **Age-Adaptive Pedagogy:** Uses Socratic hints, simple analogies, and grade-calibrated vocabulary instead of dumping raw textbook paragraphs.
4. **Child Safety by Design:** Defense-in-depth input/output moderation, zero child-facing external links, no open web browsing, strict PII redaction, and parental transparency.
5. **Hardware-Ready Abstraction:** Expression states (`happy`, `thinking`, `listening`, `speaking`, `encouraging`) and turn events emit through a clean internal event bus so a future ROS 2 / MQTT robot bridge plugs in without rewriting core tutoring logic.

---

## 5. Prototype Success Metrics

- **Curriculum Grounding Rate:** >= 95% of curriculum-domain answers backed by retrieved verified chunks with citations.
- **Safety Compliance:** 0 unblocked unsafe outputs across the child-safety red-team test suite.
- **Voice Turn Latency:** <= 2.5s median end-to-end (STT + LLM first token + TTS first audio chunk) on cloud providers.
- **Bilingual Accuracy:** Successful comprehension and natural response in both Egyptian Arabic and English across grade 1–6 sample prompts.
- **Resumable Engineering Operations:** 100% of milestones tracked with automated tests, OpenAPI specs, and `.engineering/` documentation.
