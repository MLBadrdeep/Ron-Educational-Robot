from collections.abc import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings


class Base(DeclarativeBase):
    pass


def _build_engine(url: str):
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    return create_engine(url, future=True, pool_pre_ping=True, connect_args=connect_args)


engine = _build_engine(settings.database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


def init_db() -> None:
    if settings.is_postgres:
        with engine.begin() as conn:
            conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
    Base.metadata.create_all(bind=engine)
    # Lightweight prototype schema upgrade for existing local DBs
    with engine.begin() as conn:
        if settings.is_postgres:
            conn.execute(
                text(
                    "ALTER TABLE content_chunks "
                    "ADD COLUMN IF NOT EXISTS document_id VARCHAR(64)"
                )
            )
        else:
            cols = [row[1] for row in conn.execute(text("PRAGMA table_info(content_chunks)")).fetchall()]
            if "document_id" not in cols:
                conn.execute(text("ALTER TABLE content_chunks ADD COLUMN document_id VARCHAR(64)"))


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
