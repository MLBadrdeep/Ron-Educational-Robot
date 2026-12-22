"""Curriculum-grounded Hybrid RAG Engine (ADR-0004).

Uses deterministic local character/word n-gram hashing embeddings (64-dim)
compatible with PostgreSQL pgvector (Vector(64)) and SQLite fallback,
combined with Arabic-normalized lexical overlap for reliable Egyptian Arabic matching.
"""

from dataclasses import dataclass
import hashlib
import math
import re
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.models import ContentChunk


ARABIC_DIACRITICS = re.compile(r"[\u0617-\u061A\u064B-\u0652\u0670]")
NON_WORD = re.compile(r"[^\w\u0600-\u06FF\s]")

STOPWORDS_AR = {
    "في", "من", "على", "إلى", "الى", "عن", "مع", "هو", "هي", "هم", "هذا", "هذه",
    "ما", "ماذا", "كيف", "لماذا", "ليه", "ايه", "إيه", "ازاي", "إزاي", "فين", "امتى",
    "هل", "يا", "رون", "اشرح", "اشرحلي", "قولي", "عرفني", "يعني", "ممكن", "عاوز",
    "عايز", "افهم", "درس", "الدرس", "عن", "ان", "إن", "أن", "كان", "تكون", "يكون",
    "او", "أو", "و", "ثم", "التي", "الذي", "اللي", "ده", "دي", "دول", "كل", "بعض",
}


def normalize_arabic(text: str) -> str:
    text = ARABIC_DIACRITICS.sub("", text)
    text = re.sub(r"[إأآا]", "ا", text)
    text = text.replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    text = NON_WORD.sub(" ", text)
    text = re.sub(r"\s+", " ", text).strip().lower()
    return text


def tokenize_arabic(text: str) -> list[str]:
    norm = normalize_arabic(text)
    tokens: list[str] = []
    for raw in norm.split():
        if raw in STOPWORDS_AR or len(raw) < 2:
            continue
        # Strip common Arabic definite article "ال" for better matching
        stem = raw[2:] if raw.startswith("ال") and len(raw) > 3 else raw
        tokens.append(stem)
        if stem != raw:
            tokens.append(raw)
    return tokens


def compute_local_embedding(text: str, dim: int | None = None) -> list[float]:
    """Deterministic offline embedding vector (no external API or model download required)."""
    d = dim or settings.embedding_dim
    vec = [0.0] * d
    norm = normalize_arabic(text)
    tokens = tokenize_arabic(norm)

    features: list[str] = list(tokens)
    # Add character 3-grams for Egyptian Arabic spelling variations
    compact = norm.replace(" ", "_")
    for i in range(max(0, len(compact) - 2)):
        features.append(f"c3:{compact[i:i+3]}")

    if not features:
        return vec

    for feat in features:
        digest = hashlib.blake2b(feat.encode("utf-8"), digest_size=8).digest()
        idx = int.from_bytes(digest[:4], "little") % d
        sign = 1.0 if (digest[4] & 1) == 0 else -1.0
        weight = 2.0 if not feat.startswith("c3:") else 0.7
        vec[idx] += sign * weight

    magnitude = math.sqrt(sum(v * v for v in vec))
    if magnitude > 0:
        vec = [round(v / magnitude, 6) for v in vec]
    return vec


def cosine_similarity(a: list[float], b: list[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


@dataclass
class RetrievedChunk:
    chunk: ContentChunk
    score: float
    lexical_overlap: float
    vector_score: float


def retrieve_curriculum_chunks(
    db: Session,
    query: str,
    grade_id: str,
    subject_id: str,
    lesson_id: str | None = None,
    top_k: int = 3,
) -> list[RetrievedChunk]:
    """Retrieve chunks strictly isolated to the learner's active grade & subject."""
    query_vec = compute_local_embedding(query)
    query_tokens = set(tokenize_arabic(query))

    # Strict curriculum isolation by grade_id and subject_id (ADR-0004)
    stmt = select(ContentChunk).where(
        ContentChunk.grade_id == grade_id,
        ContentChunk.subject_id == subject_id,
    )
    if settings.is_postgres:
        # Use native pgvector cosine distance ordering to pre-filter top candidates
        stmt = stmt.order_by(ContentChunk.embedding.cosine_distance(query_vec)).limit(12)

    candidates = list(db.scalars(stmt).all())
    if not candidates:
        return []

    scored: list[RetrievedChunk] = []
    for chunk in candidates:
        chunk_vec = chunk.embedding or compute_local_embedding(chunk.content_ar)
        vec_sim = max(0.0, cosine_similarity(query_vec, chunk_vec))

        chunk_text_for_match = chunk.content_ar + " " + " ".join(chunk.keywords or [])
        chunk_tokens = set(tokenize_arabic(chunk_text_for_match))

        if query_tokens:
            matches = 0
            for qt in query_tokens:
                if qt in chunk_tokens or (
                    len(qt) >= 4 and any(qt in ct or ct in qt for ct in chunk_tokens if len(ct) >= 4)
                ):
                    matches += 1
            lex_score = matches / len(query_tokens)
        else:
            lex_score = 0.0

        has_signal = lex_score >= 0.18 or vec_sim >= 0.38
        lesson_boost = 0.12 if (has_signal and lesson_id and chunk.lesson_id == lesson_id) else 0.0
        combined = (0.60 * lex_score) + (0.40 * vec_sim) + lesson_boost

        # Generic lesson overview request ("اشرح الدرس", "ملخص") gets strong match on active lesson
        norm_q = normalize_arabic(query)
        is_overview_q = any(
            phrase in norm_q
            for phrase in ("اشرح", "ملخص", "نبدا", "الدرس ده", "بيتكلم عن ايه", "فهمني")
        )
        if is_overview_q and lesson_id and chunk.lesson_id == lesson_id:
            combined = max(combined, 0.62)

        scored.append(
            RetrievedChunk(
                chunk=chunk,
                score=round(min(combined, 0.99), 3),
                lexical_overlap=round(lex_score, 3),
                vector_score=round(vec_sim, 3),
            )
        )

    scored.sort(key=lambda item: item.score, reverse=True)
    return scored[:top_k]
