"""
Chepi — FastAPI entrypoint.
CORS is configured to allow the local Next.js dev server AND any Vercel
deployment URL (configure ALLOWED_ORIGINS in .env for production).
"""
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app.routers.routers import (
    projects_router,
    folders_router,
    submodules_router,
    links_router,
    search_router,
)

# Allow comma-separated origins via env var — defaults to local dev
_raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000",
)
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create all tables on startup (swap for Alembic in production)."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Chepi API",
    description="Link organization hub — Projects, Folders, Submodules & Links",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",  # any Vercel preview URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects_router, prefix="/api/v1")
app.include_router(folders_router, prefix="/api/v1")
app.include_router(submodules_router, prefix="/api/v1")
app.include_router(links_router, prefix="/api/v1")
app.include_router(search_router, prefix="/api/v1")


@app.get("/health")
def health():
    return {"status": "ok", "app": "chepi"}


# Run with: uvicorn app.main:app --reload --port 8000
