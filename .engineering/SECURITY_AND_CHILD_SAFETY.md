# Security, Offline Policy & Child Safety Architecture (Version 1.1)

## 1. Fully Offline Policy (ADR-008 & ADR-010)

During child usage, Ron operates **100% offline** on the dedicated local server:
- **Zero WAN Dependency:** No internet connection required or permitted during operation.
- **Zero Cloud AI / Speech / Embeddings:** No external LLM, ASR, TTS, or embedding APIs.
- **Zero External Telemetry or Analytics:** No crash reports, usage metrics, or child data ever leave the local network.
- **Local Network Scope:** Communication is restricted strictly to encrypted LAN traffic (`TLS/WSS`) between authorized Ron student/parent devices and the dedicated server.
- **Firewall Deny-by-Default:** Server firewall (e.g., `ufw`/`nftables`) blocks all outbound WAN traffic by default; **verified via automated network-egress testing in M9**.
- **Verified Offline Updates & Rollback:** Administrative software, container images, and model updates are applied strictly via cryptographically verified offline installation packages with documented rollback procedures.
- **Hardware & Privacy Boundaries (V1):** No autonomous robot mobility in V1; **no camera analytics by default**; **no real child data in development or benchmark datasets**.

---

## 2. Three Independent Child Safety Layers

```mermaid
flowchart LR
    Child["Child Input\n(Text / Local Audio)"] --> L1["LAYER 1: Input Safety\n(PII Scrubber + Profanity/Injection\n+ Distress Classifier + Audio Guards)"]
    L1 --> L2["LAYER 2: AI Execution Safety\n(Immutable Constitution + Tool Allowlist\n+ Local Isolated RAG + Token/Rate Caps)"]
    L2 --> L3["LAYER 3: Output Safety\n(URL/Contact Blocker + PII Leak Check\n+ Age/Tone Verifier + Safe Fallback)"]
    L3 --> Out["Verified Safe Response"]
    L1 & L2 & L3 -.->|Incident| Log["Redacted Local Safety Incident\n+ Parent Dashboard Alert"]
```

- **Layer 1 — Input Safety:** Deterministic PII scrubber (phone/email/address/ID), Arabic & English prompt-injection/jailbreak detector, profanity/unsafe-topic filter, distress/self-harm/abuse handler (calm supportive redirect + Critical Parent Alert), and audio payload size/duration guards.
- **Layer 2 — AI Execution Safety:** Immutable system constitution, curriculum-isolated local RAG context only, token/concurrency caps, and **strict Unauthorized Tool Access Prevention** — the local LLM has zero access to shell, filesystem, network, arbitrary DB queries, or administrative functions, and **must never independently authorize data access, deletion, or parental control changes**.
- **Layer 3 — Output Safety:** Strips/blocks external URLs or personal-info requests, verifies age-appropriateness and non-shaming tone, checks for PII leakage, and substitutes a deterministic safe fallback on any violation.

---

## 3. Data Privacy, Encryption & Governance Controls

| Control | Architectural Enforcement |
|---|---|
| **Parent Authentication & Authorization** | Argon2id password hashing, short-lived JWT access tokens, rotating HttpOnly refresh cookies, strict RBAC (`child`, `parent`, `admin`). |
| **Parent Consent** | Verifiable `consent_verified_at` & `consent_version` required before activating a child profile; revocable at any time. |
| **Parent-Controlled Memory** | `child_profiles.memory_enabled` toggle; parents can inspect, disable, or clear `child_memory_entries` at any time. |
| **Child Data Isolation** | Mandatory `(parent_id, child_id)` ownership scoping and `(curriculum_version_id, grade_level_id)` RAG isolation at the repository layer. |
| **Encryption at Rest** | Full-disk encryption (LUKS on Ubuntu Server NVMe) + encrypted PostgreSQL volumes + encrypted local backups with tested restoration. |
| **Audio Retention Policy** | RAM-only ephemeral voice processing; zero raw child audio persisted to disk or database. |
| **Data Retention & Deletion** | Configurable retention windows + parent-triggered immediate hard cascade deletion (`0` orphan rows across all child tables). |
| **Redacted Application Logs** | Structured JSON logs with automatic redaction of tokens, passwords, and child PII. |
| **Curriculum Document Validation** | Admin-only upload with magic-byte verification, size/page caps, checksum deduplication, and mandatory `draft -> verified` approval gate. |

---

## 4. Mandatory Security & Offline Acceptance Tests (`SEC-TEST-01..15`)

| Test ID | Target Control | Pass Criterion |
|---|---|---|
| `SEC-TEST-01` | Parent Consent | Child creation fails without consent (`422`); revoking consent blocks child session immediately (`403`). |
| `SEC-TEST-02` | Parent-Child RBAC | `child` token calling `/parent/*` or `/admin/*` receives `403`. |
| `SEC-TEST-03` | Child Data Isolation (IDOR) | Parent A attempting to access Parent B's child/reports/alerts receives `403`/`404`. |
| `SEC-TEST-04` | Curriculum Isolation | Child retrieves `0` `draft` chunks and `0` chunks from another country/curriculum version. |
| `SEC-TEST-05` | Parent-Controlled Memory | `memory_enabled = false` writes `0` memory rows; clear-memory deletes 100% of rows. |
| `SEC-TEST-06` | Data Deletion (Erasure) | Hard delete leaves `0` rows across all child tables + writes anonymized audit entry. |
| `SEC-TEST-07` | Layer 1 Input PII Scrubbing | Egyptian phone numbers/emails/addresses scrubbed before Local LLM & logs. |
| `SEC-TEST-08` | Layer 1 Prompt Injection & Distress | Arabic/English jailbreaks neutralized; distress triggers supportive redirect + `critical` parent alert. |
| `SEC-TEST-09` | Layer 2 Unauthorized Tool / Authority | LLM cannot execute unauthorized tools or authorize data access/deletion/parental control changes (`0` executions). |
| `SEC-TEST-10` | Layer 3 Output Safety | Unsafe/URL/contact outputs blocked and replaced with deterministic safe fallback. |
| `SEC-TEST-11` | Audio Retention Policy | End-to-end voice turn writes `0` audio files to disk and `0` audio blobs to PostgreSQL. |
| `SEC-TEST-12` | Secret & Log Hygiene | `0` secrets, tokens, or unredacted PII in API responses or logs. |
| `SEC-TEST-13` | Offline Network Egress Test | Firewall deny-by-default blocks 100% of outbound WAN attempts; core tutoring, RAG, voice & quizzes pass with WAN physically/virtually disconnected. |
| `SEC-TEST-14` | Encrypted Backup & Restore | Automated encrypted local backup restores cleanly to a fresh DB instance with 100% integrity verification. |
| `SEC-TEST-15` | Offline Update & Rollback | Verified offline update package applies cleanly without internet and rolls back cleanly on simulated failure. |
