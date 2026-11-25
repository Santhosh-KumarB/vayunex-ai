"""Pydantic schemas for Air Quality, Weather, and Environmental Overview."""

from typing import List, Optional, Dict, Any, Literal
from datetime import datetime, timezone
from pydantic import BaseModel, Field


class Coordinates(BaseModel):
    latitude: float = Field(..., description="Latitude in decimal degrees", ge=-90.0, le=90.0)
    longitude: float = Field(..., description="Longitude in decimal degrees", ge=-180.0, le=180.0)


class ResolvedGridCoordinates(BaseModel):
    latitude: float
    longitude: float
    elevation_meters: Optional[float] = None


class StationInfo(BaseModel):
    id: str
    name: str
    neighborhood: str
    zone: str
    authority: str
    latitude: float
    longitude: float
    station_type: str
    pollutants_monitored: List[str]
    data_source: str
    verification_status: str
    live_api_status: str
    distance_km: Optional[float] = Field(None, description="Distance from requested query location in kilometers")


class AirQualityCurrent(BaseModel):
    time: str = Field(..., description="Timestamp of the model estimate (ISO 8601 or YYYY-MM-DDTHH:MM)")
    interval_seconds: Optional[int] = Field(None, description="Time step duration in seconds")
    pm2_5: Optional[float] = Field(None, description="PM2.5 particulate concentration (µg/m³)")
    pm10: Optional[float] = Field(None, description="PM10 particulate concentration (µg/m³)")
    nitrogen_dioxide: Optional[float] = Field(None, description="NO2 concentration (µg/m³)")
    sulphur_dioxide: Optional[float] = Field(None, description="SO2 concentration (µg/m³)")
    ozone: Optional[float] = Field(None, description="O3 concentration (µg/m³)")
    european_aqi: Optional[float] = Field(None, description="European Air Quality Index (0-100+)")
    us_aqi: Optional[float] = Field(None, description="US EPA Air Quality Index (0-500)")
    cpcb_category_estimate: Optional[str] = Field(
        None,
        description="Estimated CPCB category classification based on current PM2.5. Strictly labeled as internal model estimate, NOT official 24h CPCB station average."
    )


class AirQualityHourlyForecast(BaseModel):
    time: List[str] = Field(default_factory=list, description="Array of hourly timestamps")
    pm2_5: List[Optional[float]] = Field(default_factory=list, description="Hourly PM2.5 (µg/m³)")
    pm10: List[Optional[float]] = Field(default_factory=list, description="Hourly PM10 (µg/m³)")
    nitrogen_dioxide: List[Optional[float]] = Field(default_factory=list, description="Hourly NO2 (µg/m³)")
    ozone: List[Optional[float]] = Field(default_factory=list, description="Hourly O3 (µg/m³)")
    european_aqi: List[Optional[float]] = Field(default_factory=list, description="Hourly European AQI")
    us_aqi: List[Optional[float]] = Field(default_factory=list, description="Hourly US AQI")


class AirQualityResponse(BaseModel):
    provider: str = Field(default="Open-Meteo Air Quality API", description="Data provider name")
    data_classification: Literal["MODEL_DERIVED_ESTIMATE", "IN_SITU_GROUND_OBSERVATION"] = Field(
        default="MODEL_DERIVED_ESTIMATE",
        description="Classification: Numerical atmospheric chemistry model estimate (ECMWF CAMS), NOT physical in-situ sensor reading."
    )
    is_ground_observation: bool = Field(
        default=False,
        description="Strict boolean flag: False indicates atmospheric numerical model; True indicates physical CAAQMS analyzer."
    )
    target_location: Coordinates
    resolved_grid_coordinates: Optional[ResolvedGridCoordinates] = None
    timezone: str = Field(default="Asia/Kolkata")
    retrieval_timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    current: AirQualityCurrent
    current_units: Dict[str, str] = Field(default_factory=dict)
    hourly: Optional[AirQualityHourlyForecast] = None
    attribution: str = Field(
        default="Data provided by Open-Meteo under CC BY 4.0. Atmospheric dispersion model ECMWF CAMS Global (~40km grid resolution)."
    )
    regulatory_disclaimer: str = Field(
        default="Notice: Model-estimated current values reflect atmospheric chemistry simulations. They do NOT constitute official 24-hour Continuous Ambient Air Quality Monitoring (CAAQMS) regulatory station measurements published by CPCB or TNPCB."
    )
    data_status: Literal["LIVE", "CACHED", "STALE", "UPSTREAM_UNAVAILABLE"] = Field(
        default="LIVE",
        description="Telemetry freshness status: LIVE, CACHED, STALE, or UPSTREAM_UNAVAILABLE."
    )
    is_stale: bool = Field(default=False, description="True if serving expired cache after upstream failure.")
    cache_age_seconds: Optional[int] = Field(default=None, description="Age of cached payload in seconds.")
    status_message: Optional[str] = Field(default=None, description="Human-readable telemetry status or degradation notice.")


class WeatherCurrent(BaseModel):
    time: str = Field(..., description="Timestamp of the weather observation/model step")
    interval_seconds: Optional[int] = None
    temperature_2m: Optional[float] = Field(None, description="Air temperature at 2 meters (°C)")
    relative_humidity_2m: Optional[float] = Field(None, description="Relative humidity at 2 meters (%)")
    apparent_temperature: Optional[float] = Field(None, description="Heat index / 'Feels like' temperature (°C)")
    precipitation: Optional[float] = Field(None, description="Total precipitation (mm)")
    wind_speed_10m: Optional[float] = Field(None, description="Wind speed at 10 meters (km/h)")
    wind_direction_10m: Optional[float] = Field(None, description="Wind direction (degrees 0-360)")
    surface_pressure: Optional[float] = Field(None, description="Atmospheric pressure at surface (hPa)")
    cloud_cover: Optional[float] = Field(None, description="Total cloud cover (%)")
    visibility: Optional[float] = Field(None, description="Horizontal visibility in meters")


class WeatherHourlyForecast(BaseModel):
    time: List[str] = Field(default_factory=list)
    temperature_2m: List[Optional[float]] = Field(default_factory=list)
    relative_humidity_2m: List[Optional[float]] = Field(default_factory=list)
    apparent_temperature: List[Optional[float]] = Field(default_factory=list)
    precipitation_probability: List[Optional[float]] = Field(default_factory=list)
    precipitation: List[Optional[float]] = Field(default_factory=list)
    wind_speed_10m: List[Optional[float]] = Field(default_factory=list)
    wind_direction_10m: List[Optional[float]] = Field(default_factory=list)
    cloud_cover: List[Optional[float]] = Field(default_factory=list)
    visibility: List[Optional[float]] = Field(default_factory=list)


class WeatherResponse(BaseModel):
    provider: str = Field(default="Open-Meteo Weather Forecast API", description="Data provider name")
    data_classification: Literal["NUMERICAL_WEATHER_PREDICTION"] = Field(
        default="NUMERICAL_WEATHER_PREDICTION",
        description="Classification: Numerical weather prediction model."
    )
    target_location: Coordinates
    resolved_grid_coordinates: Optional[ResolvedGridCoordinates] = None
    timezone: str = Field(default="Asia/Kolkata")
    retrieval_timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    current: WeatherCurrent
    current_units: Dict[str, str] = Field(default_factory=dict)
    hourly: Optional[WeatherHourlyForecast] = None
    attribution: str = Field(default="Weather data provided by Open-Meteo under CC BY 4.0.")
    data_status: Literal["LIVE", "CACHED", "STALE", "UPSTREAM_UNAVAILABLE"] = Field(
        default="LIVE",
        description="Telemetry freshness status: LIVE, CACHED, STALE, or UPSTREAM_UNAVAILABLE."
    )
    is_stale: bool = Field(default=False, description="True if serving expired cache after upstream failure.")
    cache_age_seconds: Optional[int] = Field(default=None, description="Age of cached payload in seconds.")
    status_message: Optional[str] = Field(default=None, description="Human-readable telemetry status or degradation notice.")


class SafetyTriggerStatus(BaseModel):
    is_severe_protocol_active: bool = Field(default=False)
    trigger_type: Optional[str] = Field(
        None,
        description="INTERNAL_CONSERVATIVE_MODEL_PRECAUTION, REGULATORY_CPCB_AQI_SEVERE, or REGULATORY_24H_PM25_SEVERE"
    )
    reason: Optional[str] = None
    source_type: str = Field(default="MODEL_REANALYSIS_ESTIMATE")


class EnvironmentalOverview(BaseModel):
    overview_timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    city: str = Field(default="Chennai")
    target_coordinates: Coordinates
    air_quality: AirQualityCurrent
    air_quality_data_classification: str = Field(default="MODEL_DERIVED_ESTIMATE")
    weather: WeatherCurrent
    weather_data_classification: str = Field(default="NUMERICAL_WEATHER_PREDICTION")
    nearest_monitoring_station: Optional[StationInfo] = None
    safety_trigger: SafetyTriggerStatus
    cached: bool = Field(default=False, description="Whether this response was served from memory cache")
    cache_ttl_remaining_seconds: Optional[int] = None
    data_status: Literal["LIVE", "CACHED", "STALE", "UPSTREAM_UNAVAILABLE"] = Field(
        default="LIVE",
        description="Overall telemetry status: LIVE, CACHED, STALE, or UPSTREAM_UNAVAILABLE."
    )
    air_quality_data_status: Literal["LIVE", "CACHED", "STALE", "UPSTREAM_UNAVAILABLE"] = Field(
        default="LIVE",
        description="Air-quality-specific telemetry status."
    )
    weather_data_status: Literal["LIVE", "CACHED", "STALE", "UPSTREAM_UNAVAILABLE"] = Field(
        default="LIVE",
        description="Weather-specific telemetry status."
    )
    is_stale: bool = Field(default=False, description="True if any underlying telemetry came from expired stale cache.")
    cache_age_seconds: Optional[int] = Field(default=None, description="Age of cached telemetry in seconds.")
    status_message: Optional[str] = Field(default=None, description="Human-readable telemetry status or degradation notice.")
