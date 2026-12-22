# ADR-0008: Offline Packaging Verification, Local Malware Scanning & Local-Only Observability

- **Status:** Proposed — Pending Owner Approval
- **Date:** 2026-12-14
- **Decision owners:** Project technical owner / DevOps & Security leads

## Context
`ADR-0002` and `docs/RON_DEVELOPER_GUIDE.md` mandate fully offline runtime operation, cryptographically signed offline release packages with rollback, malware scanning of untrusted uploaded curriculum files, and local monitoring of operational/AI metrics without external SaaS or telemetry dependencies. These operational controls require a concrete architectural baseline before infrastructure provisioning begins.

## Decision
1. **Signed Offline Release Bundles:** Offline application, container image, and model packages built in a controlled connected environment MUST include a canonical JSON manifest listing component versions and SHA-256 hashes, signed with an offline-held asymmetric signing key (e.g., Ed25519 / GPG). The dedicated server verifies the signature against a pinned local public key before unpacking into a versioned release directory and retains the prior release for deterministic rollback.
2. **Offline Curriculum File Malware Scanning:** Untrusted uploaded curriculum files (PDF/DOCX/MD/TXT) are quarantined in a non-executable staging path, validated by magic bytes and size caps, and scanned by a local offline-updated antivirus engine (e.g., ClamAV updated via signed offline definition bundles) before text extraction runs.
3. **Local-Only Observability:** System health, API error rates, latency (p50/p95), GPU/CPU/RAM utilization, RAG retrieval metrics, and redacted audit/safety counts are collected and viewed exclusively on the dedicated local server (zero outbound telemetry or external dashboards).
4. **Offline Child-Safety Escalation:** Because no external SMS or cloud push is permitted during offline operation, high-severity safety/distress events immediately record a redacted incident, surface a prominent Guardian Dashboard alert on the local LAN, and present calm, age-appropriate guidance encouraging the child to speak with a trusted guardian or teacher without promising secrecy.

## Consequences
- Closes operational security gaps in offline updates, untrusted document ingestion, and local-only monitoring.
- Adds offline key-handling and antivirus definition bundling to the release runbook (tested prior to pilot).
