"""Pydantic schemas for Personal Air Exposure Twin."""

import uuid
from typing import List, Optional, Dict, Any, Literal
from datetime import datetime, timezone
from pydantic import BaseModel, Field


class ExposureActivityInput(BaseModel):
    id: Optional[str] = None
    activity_name: str = Field(..., description="Activity title, e.g. 'Morning Jog', 'Office Desk Work'")
    start_time: str = Field(..., description="Start time in HH:MM format (24-hour)")
    duration_minutes: int = Field(default=60, ge=5, le=720)
    is_outdoor: bool = Field(default=True, description="Whether activity takes place outdoors")
    intensity: Literal["low", "moderate", "high"] = Field(
        default="moderate",
        description="Physical metabolic intensity: low (sedentary/indoor), moderate (walking/commute), high (cardio/running)"
    )
    location: str = Field(default="Chennai", description="Neighborhood or micro-environment")


class ActivityExposureResult(BaseModel):
    id: Optional[str] = None
    activity_name: str
    start_time: str
    duration_minutes: int
    is_outdoor: bool
    intensity: str
    estimated_ambient_pm25: float = Field(..., description="Estimated ambient or micro-environment PM2.5 (µg/m³)")
    ventilation_rate_m3_h: float = Field(..., description="Estimated inhalation volume per hour (m³/h)")
    estimated_intake_ug: float = Field(..., description="Estimated particulate mass intake during activity (µg)")
    percentage_of_daily_exposure: float = Field(..., description="Share of total daily estimated particulate intake (%)")
    mitigation_tip: str


class HourlyExposurePoint(BaseModel):
    hour: int = Field(..., ge=0, le=23)
    time_label: str
    ambient_pm25: float
    exposure_risk_level: Literal["low", "moderate", "high", "severe"]
    dispersion_regime: str


class ExposureEstimateRequest(BaseModel):
    member_name: str = Field(default="Demo User")
    member_role: Literal["child", "adult", "elderly"] = Field(default="adult")
    member_age: Optional[int] = Field(default=30, ge=0, le=120)
    activities: List[ExposureActivityInput] = Field(..., min_length=1, max_length=24)
    latitude: float = Field(default=13.0827, ge=-90.0, le=90.0)
    longitude: float = Field(default=80.2707, ge=-180.0, le=180.0)


class ExposureEstimateResponse(BaseModel):
    calculation_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    member_name: str
    member_role: str
    total_duration_hours: float
    indoor_duration_hours: float
    outdoor_duration_hours: float
    outdoor_time_pct: float
    indoor_time_pct: float
    total_estimated_intake_ug: float = Field(..., description="Total estimated inhaled particulate mass in micrograms (µg)")
    outdoor_intake_ug: float
    indoor_intake_ug: float
    outdoor_intake_pct: float
    indoor_intake_pct: float
    activity_breakdown: List[ActivityExposureResult]
    hourly_trend: List[HourlyExposurePoint]
    environmental_context: Dict[str, Any]
    assumptions: List[str]
    limitations: List[str]
    scientific_disclaimer: str = Field(
        default="Non-Clinical Model Estimate: Calculated using standard ICRP respiratory physiological ventilation rates and ECMWF CAMS atmospheric dispersion modeling. This estimate models ambient exposure dynamics and does not represent an in-vivo biological measurement or medical diagnosis."
    )
