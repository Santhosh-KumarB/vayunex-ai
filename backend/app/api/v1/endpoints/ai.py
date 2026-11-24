"""AI reasoning and adaptive day replanning endpoints."""

from fastapi import APIRouter, status

from app.schemas.ai import (
    AIRecommendationRequest,
    AIRecommendationResponse,
    DayReplanRequest,
    DayReplanResponse,
)
from app.services.ai_engine import ai_engine_service

router = APIRouter()


@router.post(
    "/ai/family-advisor",
    response_model=AIRecommendationResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate family pollution protection advice",
    description="Synthesizes live environmental conditions, member vulnerability profile, and planned activities into tailored advice.",
)
async def family_pollution_advisor(
    request: AIRecommendationRequest,
) -> AIRecommendationResponse:
    return await ai_engine_service.generate_family_advice(request)


@router.post(
    "/ai/replan",
    response_model=DayReplanResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate adaptive daily schedule replan",
    description="Reschedules daily routines to shift outdoor particulate exposure away from morning thermal inversion peaks into clean-air windows.",
)
async def adaptive_day_replan(
    request: DayReplanRequest,
) -> DayReplanResponse:
    return await ai_engine_service.generate_adaptive_day_plan(request)
