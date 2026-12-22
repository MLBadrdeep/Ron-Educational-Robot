# ADR-003: Child Safety by Design & Ephemeral Voice Processing

- **Status:** Proposed (Awaiting Approval)
- **Date:** 2026-12-13

## Context
Ron serves primary-school children (ages 6–12). LLM hallucination, prompt injection, PII disclosure, or retaining raw child voice recordings creates severe legal (COPPA / GDPR-K) and ethical risks.

## Decision
1. Implement a mandatory **3-Layer Safety Pipeline** (deterministic PII/profanity/injection filter -> semantic input moderation -> post-LLM output verifier) on every text and voice turn.
2. Anchor all child profiles to verified parent accounts with explicit consent timestamps, scoped short-lived Child Session tokens, and full cascade erasure.
3. Process raw child voice audio **ephemerally in RAM only**—zero raw audio persistence to disk or database in the prototype.

## Consequences
- **Positive:** Strong protection against unsafe outputs and child PII leakage; clear parental control and trust.
- **Negative / Trade-off:** Adds ~100–250ms moderation overhead per turn (mitigated via fast Layer 1 deterministic checks and streaming sentence-level checks).
