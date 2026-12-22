# ADR-0005: Child Safety and Privacy Baseline

- **Status:** Accepted baseline
- **Date:** 2026-12-14

## Context
The primary users are children. Safety and privacy requirements affect product behavior, architecture, data collection, and operational procedures.

## Decision
A guardian controls learner setup and permissions. Collect only data necessary for learning functionality. Voice capture is explicit push-to-talk; no continuous listening or default raw-audio retention. The system has no unrestricted web access, arbitrary code execution, or unbounded model tools.

Apply server-side authorization for every learner-specific operation, documented retention/deletion rules, protected backups, auditability for sensitive administrative actions, and age-appropriate safety policies. Do not promise children secrecy where safety escalation may be required.

## Consequences
- Safety/privacy tests are release gates, not optional polish.
- Applicable child-data and education laws require qualified legal review before pilot/production.
- Any new sensor, data category, external connection, or retention purpose requires review and an ADR.
