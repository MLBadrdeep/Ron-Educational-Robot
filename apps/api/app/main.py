from contextlib import asynccontextmanager
import threading
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import SessionLocal, init_db
from app.routers import chat, curriculum, guardian, health, quiz, voice
from app.seed import seed_initial_data

_init_lock = threading.Lock()
_initialized = False


def ensure_initialized() -> None:
    global _initialized
    if _initialized:
        return
    with _init_lock:
        if _initialized:
            return
        init_db()
        with SessionLocal() as db:
            seed_initial_data(db)
        _initialized = True


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_initialized()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def init_guard_middleware(request: Request, call_next):
    ensure_initialized()
    return await call_next(request)


@app.get("/")
def root() -> dict:
    return {
        "service": settings.app_name,
        "version": settings.app_version,
        "health": "/api/v1/health",
        "docs": "/docs",
    }


app.include_router(health.router)
app.include_router(curriculum.router)
app.include_router(chat.router)
app.include_router(quiz.router)
app.include_router(guardian.router)
app.include_router(voice.router)
