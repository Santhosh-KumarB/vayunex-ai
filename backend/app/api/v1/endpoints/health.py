"""Health check endpoint router."""

import time
import os
from fastapi import APIRouter
from app.schemas.health import HealthCheckResponse
from app.core import config
from app.services.environmental import load_stations_catalog
from app.services.ai_engine import ai_engine_service

router = APIRouter()
START_TIME = time.time()


@router.get("/healthz", response_model=HealthCheckResponse, summary="Service health check")
async def health_check() -> HealthCheckResponse:
    """Returns application health status, uptime, and service dependencies."""
    uptime = round(time.time() - START_TIME, 2)
    env = os.getenv("ENVIRONMENT", "development")
    stations = load_stations_catalog()
    
    return HealthCheckResponse(
        status="healthy",
        service="vayunex-backend",
        version=config.VERSION,
        uptime_seconds=uptime,
        environment=env,
        checks={
            "api": "operational",
            "environment_mode": env,
            "open_meteo_service": "ready",
            "stations_catalog": f"{len(stations)} verified Chennai stations loaded",
            "gemini_api": "ready" if ai_engine_service.is_gemini_configured else "heuristic_fallback_ready",
            "database": "ready" if os.getenv("SUPABASE_URL") else "mock_in_memory_ready",
        }
    )
