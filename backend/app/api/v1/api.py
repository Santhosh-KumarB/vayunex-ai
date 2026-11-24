"""API v1 master router."""

from fastapi import APIRouter
from app.api.v1.endpoints import health, environmental, ai, exposure, community

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(environmental.router, tags=["Environmental"])
api_router.include_router(ai.router, tags=["AI Engine"])
api_router.include_router(exposure.router, tags=["Exposure Twin"])
api_router.include_router(community.router, tags=["Community Radar"])
