"""Personal Air Exposure Twin endpoints."""

from fastapi import APIRouter, status
from app.schemas.exposure import ExposureEstimateRequest, ExposureEstimateResponse
from app.services.exposure_service import exposure_twin_service

router = APIRouter()


@router.post(
    "/exposure/estimate",
    response_model=ExposureEstimateResponse,
    status_code=status.HTTP_200_OK,
    summary="Compute personal particulate intake estimate",
    description="Calculates activity-wise and cumulative particulate exposure based on ambient CAMS reanalysis, diurnal inversion curve, and physiological ventilation rates.",
)
async def estimate_personal_exposure(
    request: ExposureEstimateRequest,
) -> ExposureEstimateResponse:
    return await exposure_twin_service.calculate_exposure(request)
