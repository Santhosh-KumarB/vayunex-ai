"""Environmental intelligence endpoints for Air Quality, Weather, and CAAQMS stations."""

from typing import List, Optional
from fastapi import APIRouter, Query, status

from app.schemas.environmental import (
    AirQualityResponse,
    WeatherResponse,
    EnvironmentalOverview,
    StationInfo,
)
from app.services.environmental import (
    environmental_service,
    load_stations_catalog,
    DEFAULT_CHENNAI_LAT,
    DEFAULT_CHENNAI_LON,
)

router = APIRouter()


@router.get(
    "/air-quality/chennai",
    response_model=AirQualityResponse,
    summary="Get live Chennai air quality estimates",
    description="Retrieves live model-estimated air quality metrics from the ECMWF CAMS Global atmospheric model via Open-Meteo.",
)
async def get_chennai_air_quality(
    latitude: float = Query(DEFAULT_CHENNAI_LAT, ge=-90.0, le=90.0, description="Latitude coordinate"),
    longitude: float = Query(DEFAULT_CHENNAI_LON, ge=-180.0, le=180.0, description="Longitude coordinate"),
    force_refresh: bool = Query(False, description="Bypass in-memory cache and fetch fresh data"),
) -> AirQualityResponse:
    return await environmental_service.get_air_quality(
        latitude=latitude,
        longitude=longitude,
        force_refresh=force_refresh,
    )


@router.get(
    "/weather/chennai",
    response_model=WeatherResponse,
    summary="Get live Chennai weather metrics",
    description="Retrieves live temperature, humidity, wind, and surface pressure parameters from Open-Meteo.",
)
async def get_chennai_weather(
    latitude: float = Query(DEFAULT_CHENNAI_LAT, ge=-90.0, le=90.0, description="Latitude coordinate"),
    longitude: float = Query(DEFAULT_CHENNAI_LON, ge=-180.0, le=180.0, description="Longitude coordinate"),
    force_refresh: bool = Query(False, description="Bypass in-memory cache and fetch fresh data"),
) -> WeatherResponse:
    return await environmental_service.get_weather(
        latitude=latitude,
        longitude=longitude,
        force_refresh=force_refresh,
    )


@router.get(
    "/environmental/overview",
    response_model=EnvironmentalOverview,
    summary="Get combined environmental overview",
    description="Returns integrated air quality, meteorological context, nearest physical monitoring station, and severe safety protocol status.",
)
async def get_environmental_overview(
    latitude: float = Query(DEFAULT_CHENNAI_LAT, ge=-90.0, le=90.0, description="Latitude coordinate"),
    longitude: float = Query(DEFAULT_CHENNAI_LON, ge=-180.0, le=180.0, description="Longitude coordinate"),
) -> EnvironmentalOverview:
    return await environmental_service.get_overview(
        latitude=latitude,
        longitude=longitude,
    )


@router.get(
    "/air-quality/stations",
    response_model=List[StationInfo],
    summary="List verified Chennai monitoring stations",
    description="Returns the verified catalog of 9 Continuous Ambient Air Quality Monitoring Stations (CAAQMS) in Chennai.",
)
async def list_monitoring_stations() -> List[StationInfo]:
    raw_stations = load_stations_catalog()
    return [StationInfo(**st) for st in raw_stations]
