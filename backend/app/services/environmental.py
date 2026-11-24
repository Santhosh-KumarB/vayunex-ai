"""VAYUNEX AI — Environmental Data Service.

Integrates with Open-Meteo Air Quality & Weather Forecast APIs with:
- Asynchronous HTTPX requests
- Bounded retries and configurable timeouts
- In-memory TTL caching
- Explicit data classification boundaries (Model Estimate vs In-situ Sensor)
- Haversine station discovery
"""

import os
import json
import math
import time
import logging
from typing import Dict, Any, List, Optional, Tuple
from datetime import datetime, timezone
import httpx
from fastapi import HTTPException, status

from app.schemas.environmental import (
    Coordinates,
    ResolvedGridCoordinates,
    StationInfo,
    AirQualityCurrent,
    AirQualityHourlyForecast,
    AirQualityResponse,
    WeatherCurrent,
    WeatherHourlyForecast,
    WeatherResponse,
    SafetyTriggerStatus,
    EnvironmentalOverview,
)

logger = logging.getLogger("vayunex.environmental")

# Chennai Target Defaults
DEFAULT_CHENNAI_LAT = 13.0827
DEFAULT_CHENNAI_LON = 80.2707
DEFAULT_TIMEZONE = "Asia/Kolkata"

# Open-Meteo Public API Endpoints
OPEN_METEO_AQ_URL = "https://air-quality-api.open-meteo.com/v1/air-quality"
OPEN_METEO_WEATHER_URL = "https://api.open-meteo.com/v1/forecast"

# Cache Configuration
CACHE_TTL_SECONDS = 600  # 10 minutes cache window

# In-memory Caches: key -> (timestamp, data_dict)
_AQ_CACHE: Dict[str, Tuple[float, Dict[str, Any]]] = {}
_WEATHER_CACHE: Dict[str, Tuple[float, Dict[str, Any]]] = {}
_STATIONS_CATALOG: List[Dict[str, Any]] = []


def _cache_key(lat: float, lon: float) -> str:
    """Rounds coordinates to 2 decimal places (~1.1 km) for cache grouping."""
    return f"{round(lat, 2)}:{round(lon, 2)}"


def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance between two points in kilometers."""
    radius_km = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(d_lat / 2.0) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(d_lon / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(radius_km * c, 2)


def load_stations_catalog() -> List[Dict[str, Any]]:
    """Loads verified Chennai CAAQMS monitoring station catalog from disk."""
    global _STATIONS_CATALOG
    if _STATIONS_CATALOG:
        return _STATIONS_CATALOG

    catalog_path = os.path.join(os.path.dirname(__file__), "..", "data", "stations.json")
    try:
        with open(catalog_path, "r", encoding="utf-8") as f:
            _STATIONS_CATALOG = json.load(f)
            logger.info("Loaded %d verified monitoring stations from catalog.", len(_STATIONS_CATALOG))
            return _STATIONS_CATALOG
    except Exception as e:
        logger.error("Failed to load stations catalog from %s: %s", catalog_path, e)
        return []


def get_nearest_station(lat: float, lon: float) -> Optional[StationInfo]:
    """Finds the nearest verified physical CAAQMS monitoring station to coordinates."""
    stations = load_stations_catalog()
    if not stations:
        return None

    nearest_station = None
    min_dist = float("inf")

    for st in stations:
        dist = haversine_distance_km(lat, lon, st["latitude"], st["longitude"])
        if dist < min_dist:
            min_dist = dist
            nearest_station = {**st, "distance_km": dist}

    if nearest_station:
        return StationInfo(**nearest_station)
    return None


def estimate_cpcb_category_from_pm25(pm25: Optional[float]) -> str:
    """Derives internal estimated CPCB air quality band based on current PM2.5.
    
    IMPORTANT: Strictly labeled as an internal model estimate based on CAMS reanalysis.
    Never equates to an official 24-hour CPCB regulatory station index.
    """
    if pm25 is None:
        return "Unknown"
    if pm25 <= 30.0:
        return "Good"
    elif pm25 <= 60.0:
        return "Satisfactory"
    elif pm25 <= 90.0:
        return "Moderate"
    elif pm25 <= 120.0:
        return "Poor"
    elif pm25 <= 250.0:
        return "Very Poor"
    else:
        return "Severe (Internal Precautionary Trigger)"


class EnvironmentalService:
    """Service client for external meteorological and air quality APIs."""

    def __init__(
        self,
        connect_timeout: float = 5.0,
        read_timeout: float = 10.0,
        max_retries: int = 2,
    ):
        self.timeout = httpx.Timeout(read_timeout, connect=connect_timeout)
        self.max_retries = max_retries

    async def _execute_with_retry(
        self,
        client: httpx.AsyncClient,
        url: str,
        params: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Executes GET request with bounded retries and exponential backoff."""
        last_error = None
        for attempt in range(self.max_retries + 1):
            try:
                response = await client.get(url, params=params, timeout=self.timeout)
                if response.status_code == 200:
                    return response.json()
                elif response.status_code >= 500:
                    logger.warning("Provider %s returned HTTP %d, retrying...", url, response.status_code)
                    last_error = HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail="Upstream environmental provider returned a transient server error."
                    )
                else:
                    logger.error("Provider %s returned non-retryable HTTP %d: %s", url, response.status_code, response.text)
                    raise HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail=f"Upstream environmental provider returned HTTP {response.status_code}."
                    )
            except httpx.RequestError as exc:
                logger.warning("Network error on attempt %d for %s: %s", attempt + 1, url, type(exc).__name__)
                last_error = HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Upstream environmental provider is currently unreachable."
                )

            if attempt < self.max_retries:
                await httpx.AsyncClient().aclose()  # yield control
                time.sleep(0.5 * (2 ** attempt))

        raise last_error or HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Failed to retrieve environmental data after retries."
        )

    async def get_air_quality(
        self,
        latitude: float = DEFAULT_CHENNAI_LAT,
        longitude: float = DEFAULT_CHENNAI_LON,
        force_refresh: bool = False,
    ) -> AirQualityResponse:
        """Retrieves live air quality estimates from Open-Meteo CAMS Global model."""
        key = _cache_key(latitude, longitude)
        now = time.time()

        if not force_refresh and key in _AQ_CACHE:
            cached_time, cached_payload = _AQ_CACHE[key]
            if now - cached_time < CACHE_TTL_SECONDS:
                logger.debug("Serving air quality for %s from in-memory cache.", key)
                return self._build_aq_response(latitude, longitude, cached_payload)

        pollutants = ["pm2_5", "pm10", "nitrogen_dioxide", "sulphur_dioxide", "ozone", "european_aqi", "us_aqi"]
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "current": ",".join(pollutants),
            "hourly": ",".join(["pm2_5", "pm10", "nitrogen_dioxide", "ozone", "european_aqi", "us_aqi"]),
            "timezone": DEFAULT_TIMEZONE,
        }

        async with httpx.AsyncClient(headers={"User-Agent": "VayunexAI-Backend/1.0"}) as client:
            try:
                payload = await self._execute_with_retry(client, OPEN_METEO_AQ_URL, params)
                _AQ_CACHE[key] = (now, payload)
                return self._build_aq_response(latitude, longitude, payload)
            except HTTPException:
                # If cache exists (even if stale), serve it as fallback
                if key in _AQ_CACHE:
                    logger.warning("Provider failed; serving stale cached air quality for %s", key)
                    _, stale_payload = _AQ_CACHE[key]
                    return self._build_aq_response(latitude, longitude, stale_payload)
                raise

    def _build_aq_response(
        self,
        lat: float,
        lon: float,
        payload: Dict[str, Any],
    ) -> AirQualityResponse:
        current_data = payload.get("current", {})
        current_units = payload.get("current_units", {})
        hourly_data = payload.get("hourly", {})

        pm25_val = current_data.get("pm2_5")
        cpcb_band = estimate_cpcb_category_from_pm25(pm25_val)

        current = AirQualityCurrent(
            time=str(current_data.get("time", datetime.now(timezone.utc).isoformat())),
            interval_seconds=current_data.get("interval"),
            pm2_5=pm25_val,
            pm10=current_data.get("pm10"),
            nitrogen_dioxide=current_data.get("nitrogen_dioxide"),
            sulphur_dioxide=current_data.get("sulphur_dioxide"),
            ozone=current_data.get("ozone"),
            european_aqi=current_data.get("european_aqi"),
            us_aqi=current_data.get("us_aqi"),
            cpcb_category_estimate=cpcb_band,
        )

        hourly = None
        if hourly_data:
            hourly = AirQualityHourlyForecast(
                time=hourly_data.get("time", [])[:24],  # Next 24 hours
                pm2_5=hourly_data.get("pm2_5", [])[:24],
                pm10=hourly_data.get("pm10", [])[:24],
                nitrogen_dioxide=hourly_data.get("nitrogen_dioxide", [])[:24],
                ozone=hourly_data.get("ozone", [])[:24],
                european_aqi=hourly_data.get("european_aqi", [])[:24],
                us_aqi=hourly_data.get("us_aqi", [])[:24],
            )

        resolved_grid = None
        if "latitude" in payload and "longitude" in payload:
            resolved_grid = ResolvedGridCoordinates(
                latitude=payload["latitude"],
                longitude=payload["longitude"],
                elevation_meters=payload.get("elevation"),
            )

        return AirQualityResponse(
            provider="Open-Meteo Air Quality API",
            data_classification="MODEL_DERIVED_ESTIMATE",
            is_ground_observation=False,
            target_location=Coordinates(latitude=lat, longitude=lon),
            resolved_grid_coordinates=resolved_grid,
            timezone=payload.get("timezone", DEFAULT_TIMEZONE),
            retrieval_timestamp=datetime.now(timezone.utc).isoformat(),
            current=current,
            current_units=current_units,
            hourly=hourly,
        )

    async def get_weather(
        self,
        latitude: float = DEFAULT_CHENNAI_LAT,
        longitude: float = DEFAULT_CHENNAI_LON,
        force_refresh: bool = False,
    ) -> WeatherResponse:
        """Retrieves meteorological data from Open-Meteo Weather Forecast API."""
        key = _cache_key(latitude, longitude)
        now = time.time()

        if not force_refresh and key in _WEATHER_CACHE:
            cached_time, cached_payload = _WEATHER_CACHE[key]
            if now - cached_time < CACHE_TTL_SECONDS:
                logger.debug("Serving weather for %s from in-memory cache.", key)
                return self._build_weather_response(latitude, longitude, cached_payload)

        current_vars = [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "precipitation",
            "wind_speed_10m",
            "wind_direction_10m",
            "surface_pressure",
            "cloud_cover",
            "visibility",
        ]
        hourly_vars = [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "precipitation_probability",
            "precipitation",
            "wind_speed_10m",
            "wind_direction_10m",
            "cloud_cover",
            "visibility",
        ]

        params = {
            "latitude": latitude,
            "longitude": longitude,
            "current": ",".join(current_vars),
            "hourly": ",".join(hourly_vars),
            "timezone": DEFAULT_TIMEZONE,
        }

        async with httpx.AsyncClient(headers={"User-Agent": "VayunexAI-Backend/1.0"}) as client:
            try:
                payload = await self._execute_with_retry(client, OPEN_METEO_WEATHER_URL, params)
                _WEATHER_CACHE[key] = (now, payload)
                return self._build_weather_response(latitude, longitude, payload)
            except HTTPException:
                if key in _WEATHER_CACHE:
                    logger.warning("Provider failed; serving stale cached weather for %s", key)
                    _, stale_payload = _WEATHER_CACHE[key]
                    return self._build_weather_response(latitude, longitude, stale_payload)
                raise

    def _build_weather_response(
        self,
        lat: float,
        lon: float,
        payload: Dict[str, Any],
    ) -> WeatherResponse:
        current_data = payload.get("current", {})
        current_units = payload.get("current_units", {})
        hourly_data = payload.get("hourly", {})

        current = WeatherCurrent(
            time=str(current_data.get("time", datetime.now(timezone.utc).isoformat())),
            interval_seconds=current_data.get("interval"),
            temperature_2m=current_data.get("temperature_2m"),
            relative_humidity_2m=current_data.get("relative_humidity_2m"),
            apparent_temperature=current_data.get("apparent_temperature"),
            precipitation=current_data.get("precipitation"),
            wind_speed_10m=current_data.get("wind_speed_10m"),
            wind_direction_10m=current_data.get("wind_direction_10m"),
            surface_pressure=current_data.get("surface_pressure"),
            cloud_cover=current_data.get("cloud_cover"),
            visibility=current_data.get("visibility"),
        )

        hourly = None
        if hourly_data:
            hourly = WeatherHourlyForecast(
                time=hourly_data.get("time", [])[:24],
                temperature_2m=hourly_data.get("temperature_2m", [])[:24],
                relative_humidity_2m=hourly_data.get("relative_humidity_2m", [])[:24],
                apparent_temperature=hourly_data.get("apparent_temperature", [])[:24],
                precipitation_probability=hourly_data.get("precipitation_probability", [])[:24],
                precipitation=hourly_data.get("precipitation", [])[:24],
                wind_speed_10m=hourly_data.get("wind_speed_10m", [])[:24],
                wind_direction_10m=hourly_data.get("wind_direction_10m", [])[:24],
                cloud_cover=hourly_data.get("cloud_cover", [])[:24],
                visibility=hourly_data.get("visibility", [])[:24],
            )

        resolved_grid = None
        if "latitude" in payload and "longitude" in payload:
            resolved_grid = ResolvedGridCoordinates(
                latitude=payload["latitude"],
                longitude=payload["longitude"],
                elevation_meters=payload.get("elevation"),
            )

        return WeatherResponse(
            provider="Open-Meteo Weather Forecast API",
            data_classification="NUMERICAL_WEATHER_PREDICTION",
            target_location=Coordinates(latitude=lat, longitude=lon),
            resolved_grid_coordinates=resolved_grid,
            timezone=payload.get("timezone", DEFAULT_TIMEZONE),
            retrieval_timestamp=datetime.now(timezone.utc).isoformat(),
            current=current,
            current_units=current_units,
            hourly=hourly,
        )

    async def get_overview(
        self,
        latitude: float = DEFAULT_CHENNAI_LAT,
        longitude: float = DEFAULT_CHENNAI_LON,
    ) -> EnvironmentalOverview:
        """Combines air quality, weather, nearest monitoring station, and safety triggers."""
        key = _cache_key(latitude, longitude)
        is_cached = key in _AQ_CACHE and key in _WEATHER_CACHE

        aq_res = await self.get_air_quality(latitude, longitude)
        weather_res = await self.get_weather(latitude, longitude)

        nearest_st = get_nearest_station(latitude, longitude)

        # Evaluate safety protocol
        # Trigger 3: Internal conservative model precaution (PM2.5 >= 250 µg/m³)
        pm25 = aq_res.current.pm2_5 or 0.0
        if pm25 >= 250.0:
            safety = SafetyTriggerStatus(
                is_severe_protocol_active=True,
                trigger_type="INTERNAL_CONSERVATIVE_MODEL_PRECAUTION",
                reason=f"Current atmospheric model PM2.5 is {pm25} µg/m³ (>= 250 µg/m³ threshold). Precautionary outdoor activity restrictions engaged.",
                source_type="MODEL_REANALYSIS_ESTIMATE",
            )
        else:
            safety = SafetyTriggerStatus(
                is_severe_protocol_active=False,
                trigger_type=None,
                reason=None,
                source_type="MODEL_REANALYSIS_ESTIMATE",
            )

        remaining_ttl = None
        if key in _AQ_CACHE:
            ts, _ = _AQ_CACHE[key]
            remaining_ttl = max(0, int(CACHE_TTL_SECONDS - (time.time() - ts)))

        return EnvironmentalOverview(
            overview_timestamp=datetime.now(timezone.utc).isoformat(),
            city="Chennai",
            target_coordinates=Coordinates(latitude=latitude, longitude=longitude),
            air_quality=aq_res.current,
            air_quality_data_classification=aq_res.data_classification,
            weather=weather_res.current,
            weather_data_classification=weather_res.data_classification,
            nearest_monitoring_station=nearest_st,
            safety_trigger=safety,
            cached=is_cached,
            cache_ttl_remaining_seconds=remaining_ttl,
        )


# Singleton Service Instance
environmental_service = EnvironmentalService()
