"""Pydantic schemas for Community Clean-Air Radar with strict data integrity & provenance."""

import uuid
from typing import List, Optional, Literal
from datetime import datetime, timezone
from pydantic import BaseModel, Field


CommunityCategory = Literal[
    "smoke_biomass",
    "waste_burning",
    "construction_dust",
    "industrial_emission",
    "traffic_congestion",
]

ReportStatus = Literal["UNVERIFIED", "UNDER_REVIEW", "VERIFIED"]
ReportOrigin = Literal["SYNTHETIC_DEMO", "CITIZEN_SUBMISSION", "OFFICIAL_MONITORING"]


class CommunityReportCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=120, description="Short incident summary")
    category: CommunityCategory
    neighborhood: str = Field(..., min_length=2, max_length=100, description="Chennai locality or landmark")
    description: str = Field(..., min_length=5, max_length=1000, description="Observations regarding smoke, odor, or dust")
    reporter_alias: Optional[str] = Field(default="Anonymous Citizen", max_length=50)
    latitude: Optional[float] = Field(default=None, ge=-90.0, le=90.0)
    longitude: Optional[float] = Field(default=None, ge=-180.0, le=180.0)


class CommunityReportItem(BaseModel):
    id: str = Field(default_factory=lambda: f"rep-{uuid.uuid4().hex[:8]}")
    title: str
    category: CommunityCategory
    category_label: str
    neighborhood: str
    description: str
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    status: ReportStatus = Field(default="UNVERIFIED")
    report_origin: ReportOrigin = Field(default="CITIZEN_SUBMISSION")
    is_synthetic_demo: bool = Field(default=False, description="Flag explicitly identifying synthetic demo scenario")
    reporter_alias: str
    reporter_type: Literal["CITIZEN_REPORT", "OFFICIAL_AUDIT", "SYNTHETIC_SIMULATION"] = "CITIZEN_REPORT"
    verification_evidence: Optional[str] = Field(
        default=None,
        description="Documented independent evidence or official CAAQMS station corroboration required for VERIFIED status"
    )
    status_history: List[str] = Field(
        default_factory=list,
        description="Audit trail of status transitions"
    )
    upvotes: int = Field(default=0, ge=0, description="Community confirmation counter; does NOT automatically confer VERIFIED status")
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_official_regulatory_action: bool = False


class CommunityFeedResponse(BaseModel):
    total_count: int
    unverified_count: int
    under_review_count: int
    verified_count: int
    synthetic_demo_count: int
    reports: List[CommunityReportItem]
    data_mode: Literal["LOCAL_IN_MEMORY_DEMO", "SUPABASE_POSTGRES_LIVE"] = "LOCAL_IN_MEMORY_DEMO"
    attribution_notice: str = Field(
        default="Citizen crowd-sourced environmental reporting feed. All seeded incidents are synthetic demonstration scenarios explicitly marked DEMO. Citizen reports are initially UNVERIFIED. VERIFIED status requires documented independent evidence."
    )
