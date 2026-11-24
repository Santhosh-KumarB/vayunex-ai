"""Health check response schemas."""

from typing import Dict, Any
from pydantic import BaseModel, Field


class HealthCheckResponse(BaseModel):
    status: str = Field(default="healthy", description="Application operational status")
    service: str = Field(default="vayunex-backend", description="Service identifier")
    version: str = Field(default="1.0.0", description="Semantic service version")
    uptime_seconds: float = Field(..., description="Seconds since process startup")
    environment: str = Field(default="development", description="Current execution environment")
    checks: Dict[str, Any] = Field(default_factory=dict, description="Component health statuses")
