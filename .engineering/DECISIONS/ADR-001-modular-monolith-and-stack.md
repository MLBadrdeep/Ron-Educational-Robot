# ADR-001: Modular Monolith Backend & Core Stack

- **Status:** Proposed (Awaiting Approval)
- **Date:** 2026-12-13

## Context
Ron-Educational-Robot requires 13 distinct functional domains, low-latency voice/text tutoring, strict child-safety enforcement on every turn, and future readiness for ROS 2 / MQTT physical robot integration—starting with a software-only prototype.

## Decision
Adopt a **Modular Monolith** using **Python 3.12+, FastAPI, Pydantic v2, SQLAlchemy 2.0 (async), Alembic**, **PostgreSQL 16 + `pgvector`**, and a **React + TypeScript + Vite + Tailwind** frontend. Enforce module boundaries via public `service.py` interfaces and a typed internal event bus (`DeviceBridgePort` for future ROS 2 / MQTT).

## Consequences
- **Positive:** Low operational complexity for prototype; sub-millisecond in-process calls between Safety, RAG, and Tutor; single ACID transaction boundary; clean path to extract heavy workers later.
- **Negative / Trade-off:** Requires strict code review discipline to prevent cross-module ORM coupling.
