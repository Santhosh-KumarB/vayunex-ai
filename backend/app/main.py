"""VAYUNEX AI — Main FastAPI Application Entrypoint."""

import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core import config
from app.api.v1.api import api_router
from app.api.v1.endpoints.health import health_check

logger = logging.getLogger("vayunex.api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup initialization
    yield
    # Graceful shutdown


app = FastAPI(
    title=config.PROJECT_NAME,
    version=config.VERSION,
    description="VAYUNEX AI — Intelligence for a Breathable Future. Environmental Intelligence API.",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{config.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# Configure CORS Middleware for frontend communication
if config.IS_PRODUCTION:
    ALLOWED_ORIGIN_REGEX = r"^https:\/\/(vayunex(-ai)?(-[a-zA-Z0-9_-]+)?)\.vercel\.app$"
else:
    ALLOWED_ORIGIN_REGEX = r"^https:\/\/[a-zA-Z0-9_-]+\.vercel\.app$"

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_origin_regex=ALLOWED_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    max_age=3600,
)

# Global unhandled exception handler to protect internal stack traces
@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled error processing %s: %s", request.url.path, exc)
    return JSONResponse(
        status_code=500,
        content={
            "error": "InternalServerError",
            "message": "An unexpected error occurred while processing your request.",
            "path": request.url.path,
        }
    )

# Root endpoint
@app.get("/", summary="Root status and index")
async def root():
    return JSONResponse(
        content={
            "service": "VAYUNEX AI Environmental Intelligence Platform",
            "tagline": "Intelligence for a Breathable Future",
            "status": "online",
            "version": config.VERSION,
            "docs": "/docs",
            "health": f"{config.API_V1_STR}/healthz",
        }
    )

# Include API v1 router
app.include_router(api_router, prefix=config.API_V1_STR)

# Also expose direct /healthz for platform monitoring compatibility
app.add_api_route("/healthz", health_check, methods=["GET"], tags=["Health"])


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    host = os.getenv("HOST", "0.0.0.0")
    uvicorn.run("app.main:app", host=host, port=port, reload=True)
