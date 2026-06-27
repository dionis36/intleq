from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.core.logger import logger
from app.database.connection import engine
from app.models.base import Base
from app.models.interaction import InteractionLog
from app.models.user import User
from app.models.faq import FAQChunk
from app.api.endpoints import chat, auth, admin, uploads, eval
from sqlalchemy import text

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Bootstraps database tables on server launch
    logger.info("Bootstrapping database tables...")
    async with engine.begin() as conn:
        if "postgresql" in settings.DATABASE_URL:
            await conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database tables bootstrapped successfully.")
    yield
    logger.info("Application shutting down.")

# OpenAPI Customization (Module 2.7 Compliance)
tags_metadata = [
    {
        "name": "Health",
        "description": "Operations to check the operational state of the stack.",
    },
    {
        "name": "Auth",
        "description": "JWT-based authentication and user registration.",
    },
    {
        "name": "Chat",
        "description": "Core AI orchestration and LLM communication endpoints.",
    },
    {
        "name": "RAG",
        "description": "Retrieval-Augmented Generation context endpoints.",
    },
    {
        "name": "Uploads",
        "description": "Secure document uploads with Context Window Sieve limits.",
    },
    {
        "name": "Eval",
        "description": "Feedback and strict rubric-compliant evaluation logging.",
    }
]

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="A professional, container-ready AI Platform powered by FastAPI and Ollama.",
    version="1.0.0",
    openapi_tags=tags_metadata,
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", tags=["Health"])
def health_check():
    """
    Check the operational state of the backend platform.
    Returns HTTP 200 OK if the system is responsive.
    """
    logger.info("Health check endpoint accessed.")
    return {"status": "ok", "project": settings.PROJECT_NAME}

# Register Routers
app.include_router(auth.router, prefix="/api/auth")
app.include_router(admin.router, prefix="/api/admin")
app.include_router(uploads.router, prefix="/api/uploads")
app.include_router(chat.router, prefix="/api")
app.include_router(eval.router, prefix="/api/eval")
