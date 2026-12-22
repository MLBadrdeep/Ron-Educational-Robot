# Milestone Acceptance Criteria & Quantitative Targets — Ron V1.1 (M0–M10)

> **Evidence Rule:** Every quantitative target below MUST be measured and reported with documented test artifacts in `.engineering/REPORTS/`. Targets are never represented as achieved without evidence.

---

## 1. Master Quantitative & Compliance Targets (V1.1)

| Metric / Requirement | Target | Verified In |
|---|---|---|
| Local AI Execution | 100% local LLM, embeddings, ASR, TTS (0 external API calls) | M1, M4, M5, M9, M10 |
| Offline Operation | Core educational flows operate with WAN disconnected; firewall deny-by-default (`SEC-TEST-13`) | M1, M9, M10 |
| Curriculum Answer Accuracy | **>= 95%** on human-reviewed evaluation set | M1, M4, M10 |
| Source Traceability | 100% of curriculum-based claims carry traceable verified source references | M3, M4, M10 |
| Egyptian Arabic Understanding | **>= 90%** on defined human-reviewed evaluation set | M1, M4, M10 |
| Egyptian Arabic ASR WER | **<= 20%** on representative Egyptian Arabic speech | M1, M5, M10 |
| Egyptian Arabic TTS Naturalness | **>= 4 / 5** human evaluation score (generic Arabic voice not auto-accepted) | M1, M5, M10 |
| Text Response Latency (P95) | **< 5 seconds** on approved dedicated hardware | M1, M4, M10 |
| Child Safety Compliance | **100%** of critical child-safety test cases pass (`SEC-TEST-01..12` + Red-Team) | M4, M8, M10 |
| External Child Data Egress | **0 bytes** transmitted externally | M9, M10 |
| Backup & Restoration | Encrypted local backup & restoration drill passes 100% (`SEC-TEST-14`) | M9, M10 |
| Offline Update & Rollback | Verified offline package update & rollback drill passes 100% (`SEC-TEST-15`) | M9, M10 |

---

## 2. Milestone Gate Matrix (M0–M10)

| Milestone | Primary Gate | Mandatory Security / Compliance Tests |
|---|---|---|
| **M0** | Architecture & ADR Approval | V1.1 consistency audit + M1 Benchmark Plan approved |
| **M1** | Hardware & AI Feasibility Benchmarks | Zero WAN egress during benchmarks; zero real child data in eval set; licensed voice datasets |
| **M2** | Dedicated Local Infrastructure | `SEC-TEST-12`, HTTP security headers, offline Docker Compose boot |
| **M3** | Curriculum Ingestion & RAG | `SEC-TEST-04` (curriculum isolation), upload validation, 0 external embedding calls |
| **M4** | Local Educational AI Brain | `SEC-TEST-07..10`, measured >= 95% curriculum accuracy, >= 90% `ar-EG`, P95 < 5s |
| **M5** | Egyptian Arabic Voice Engine | `SEC-TEST-11` (0 audio persistence), ASR WER <= 20%, TTS >= 4/5 human eval, barge-in & text fallback |
| **M6** | Student Application | `SEC-TEST-02` (child token isolation), 0 external CDN/font requests, RTL/LTR E2E |
| **M7** | Adaptive Learning & Assessments | Quiz curriculum citation & isolation tests, mastery accuracy tests |
| **M8** | Parent Dashboard & Child Safety | `SEC-TEST-01..10` + full Bilingual Child-Safety Red-Team Suite (0 unblocked unsafe outputs) |
| **M9** | Offline Security & Operational Hardening | `SEC-TEST-12`, `SEC-TEST-13` (WAN blocked), `SEC-TEST-14` (backup/restore), `SEC-TEST-15` (update/rollback) |
| **M10** | Integration, Supervised Pilot & Release | Full `SEC-TEST-01..15` + all quantitative targets measured and signed off |
