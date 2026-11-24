"""Community Clean-Air Radar service with strict data integrity, synthetic demo labeling, and verification governance."""

import uuid
from typing import List, Optional
from datetime import datetime, timezone, timedelta

from app.schemas.community import (
    CommunityReportCreate,
    CommunityReportItem,
    CommunityFeedResponse,
    CommunityCategory,
    ReportStatus,
)

CATEGORY_LABELS = {
    "smoke_biomass": "Biomass & Agricultural Smoke",
    "waste_burning": "Municipal / Plastic Waste Burning",
    "construction_dust": "Uncovered Construction & Demolition Dust",
    "industrial_emission": "Industrial Stack & Odor Emission",
    "traffic_congestion": "Heavy Traffic Transit Soot",
}


class CommunityRadarService:
    """Manages citizen pollution incident reports in memory with category/status filtering.
    
    Data Integrity Governance:
    - Every synthetic seed report is explicitly flagged with is_synthetic_demo=True and labeled '[DEMO SCENARIO]'.
    - Community upvotes serve strictly as citizen awareness/corroboration counters; they do NOT automatically confer VERIFIED status.
    - VERIFIED status requires documented independent sensor corroboration (e.g. CAAQMS spike) or authorized inspector confirmation.
    - All status changes maintain an explicit audit history.
    """

    def __init__(self):
        self._reports: List[CommunityReportItem] = self._seed_reports()

    def _seed_reports(self) -> List[CommunityReportItem]:
        now = datetime.now(timezone.utc)
        return [
            CommunityReportItem(
                id="demo-chn-01",
                title="[DEMO SCENARIO] Simulated open waste burning near marshland border",
                category="waste_burning",
                category_label=CATEGORY_LABELS["waste_burning"],
                neighborhood="Kodungaiyur Dump Yard Periphery (Demo)",
                description="Synthetic demonstration incident: Simulates citizen reporting of domestic and plastic scrap burning along drainage corridor.",
                timestamp=(now - timedelta(hours=2, minutes=15)).isoformat(),
                status="UNVERIFIED",
                report_origin="SYNTHETIC_DEMO",
                is_synthetic_demo=True,
                reporter_alias="Demo Citizen Observer",
                reporter_type="SYNTHETIC_SIMULATION",
                verification_evidence=None,
                status_history=[
                    f"{(now - timedelta(hours=2, minutes=15)).isoformat()}: Created as UNVERIFIED (Synthetic Demo Seed)"
                ],
                upvotes=14,
                latitude=13.1420,
                longitude=80.2680,
                is_official_regulatory_action=False,
            ),
            CommunityReportItem(
                id="demo-chn-02",
                title="[DEMO SCENARIO] Simulated nocturnal refinery fugitive odor episode",
                category="industrial_emission",
                category_label=CATEGORY_LABELS["industrial_emission"],
                neighborhood="Manali Industrial Area (Demo)",
                description="Synthetic demonstration incident: Simulates sulfur dioxide and VOC stack odor during shallow morning ground inversion.",
                timestamp=(now - timedelta(hours=5, minutes=40)).isoformat(),
                status="UNDER_REVIEW",
                report_origin="SYNTHETIC_DEMO",
                is_synthetic_demo=True,
                reporter_alias="Demo Community Monitor",
                reporter_type="SYNTHETIC_SIMULATION",
                verification_evidence="Evidence Under Review: Corroboration cross-checked against Manali CPCB CAAQMS micro-sensor telemetry for SO2 elevation.",
                status_history=[
                    f"{(now - timedelta(hours=5, minutes=40)).isoformat()}: Created as UNVERIFIED",
                    f"{(now - timedelta(hours=3, minutes=10)).isoformat()}: Promoted to UNDER_REVIEW following 30+ resident corroborations and sensor cross-check"
                ],
                upvotes=38,
                latitude=13.1650,
                longitude=80.2580,
                is_official_regulatory_action=False,
            ),
            CommunityReportItem(
                id="demo-chn-03",
                title="[DEMO SCENARIO] Simulated aggregate unloading dust without dust suppression",
                category="construction_dust",
                category_label=CATEGORY_LABELS["construction_dust"],
                neighborhood="Velachery Bypass Road (Demo)",
                description="Synthetic demonstration incident: Simulates dry silica sand handling on urban arterial road without geotextile wind barriers.",
                timestamp=(now - timedelta(hours=8, minutes=10)).isoformat(),
                status="UNVERIFIED",
                report_origin="SYNTHETIC_DEMO",
                is_synthetic_demo=True,
                reporter_alias="Demo Pedestrian Commuter",
                reporter_type="SYNTHETIC_SIMULATION",
                verification_evidence=None,
                status_history=[
                    f"{(now - timedelta(hours=8, minutes=10)).isoformat()}: Created as UNVERIFIED (Synthetic Demo Seed)"
                ],
                upvotes=6,
                latitude=13.0010,
                longitude=80.2290,
                is_official_regulatory_action=False,
            ),
            CommunityReportItem(
                id="demo-chn-04",
                title="[DEMO SCENARIO] Simulated heavy freight idling cluster at wholesale hub",
                category="traffic_congestion",
                category_label=CATEGORY_LABELS["traffic_congestion"],
                neighborhood="Koyambedu Wholesale Terminal (Demo)",
                description="Synthetic demonstration incident: Simulates commercial diesel idling queue causing concentrated localized black carbon accumulation.",
                timestamp=(now - timedelta(hours=14, minutes=30)).isoformat(),
                status="UNVERIFIED",
                report_origin="SYNTHETIC_DEMO",
                is_synthetic_demo=True,
                reporter_alias="Demo Market Trader",
                reporter_type="SYNTHETIC_SIMULATION",
                verification_evidence=None,
                status_history=[
                    f"{(now - timedelta(hours=14, minutes=30)).isoformat()}: Created as UNVERIFIED (Synthetic Demo Seed)"
                ],
                upvotes=19,
                latitude=13.0690,
                longitude=80.1940,
                is_official_regulatory_action=False,
            ),
            CommunityReportItem(
                id="demo-chn-05",
                title="[DEMO SCENARIO] Simulated avenue leaf sweepings burning near park",
                category="smoke_biomass",
                category_label=CATEGORY_LABELS["smoke_biomass"],
                neighborhood="Adyar / Gandhi Nagar (Demo)",
                description="Synthetic demonstration incident: Simulates localized burning of dry leaves on residential roadside verge.",
                timestamp=(now - timedelta(hours=22, minutes=5)).isoformat(),
                status="UNVERIFIED",
                report_origin="SYNTHETIC_DEMO",
                is_synthetic_demo=True,
                reporter_alias="Demo School Parent",
                reporter_type="SYNTHETIC_SIMULATION",
                verification_evidence=None,
                status_history=[
                    f"{(now - timedelta(hours=22, minutes=5)).isoformat()}: Created as UNVERIFIED (Synthetic Demo Seed)"
                ],
                upvotes=9,
                latitude=13.0060,
                longitude=80.2560,
                is_official_regulatory_action=False,
            ),
        ]

    def list_reports(
        self,
        category: Optional[CommunityCategory] = None,
        status: Optional[ReportStatus] = None,
    ) -> CommunityFeedResponse:
        filtered = self._reports
        if category:
            filtered = [r for r in filtered if r.category == category]
        if status:
            filtered = [r for r in filtered if r.status == status]

        unverified = sum(1 for r in self._reports if r.status == "UNVERIFIED")
        under_review = sum(1 for r in self._reports if r.status == "UNDER_REVIEW")
        verified = sum(1 for r in self._reports if r.status == "VERIFIED")
        synthetic_demo = sum(1 for r in self._reports if r.is_synthetic_demo)

        return CommunityFeedResponse(
            total_count=len(filtered),
            unverified_count=unverified,
            under_review_count=under_review,
            verified_count=verified,
            synthetic_demo_count=synthetic_demo,
            reports=filtered,
            data_mode="LOCAL_IN_MEMORY_DEMO",
            attribution_notice=(
                "Citizen crowd-sourced environmental reporting feed. Seeded incidents are synthetic demonstration scenarios explicitly marked DEMO. "
                "Citizen-submitted reports are assigned UNVERIFIED status. Upvotes track community confirmation but do NOT automatically confer VERIFIED status."
            ),
        )

    def create_report(self, payload: CommunityReportCreate) -> CommunityReportItem:
        category_label = CATEGORY_LABELS.get(payload.category, "General Pollution Incident")
        now_iso = datetime.now(timezone.utc).isoformat()
        item = CommunityReportItem(
            id=f"rep-live-{uuid.uuid4().hex[:6]}",
            title=payload.title,
            category=payload.category,
            category_label=category_label,
            neighborhood=payload.neighborhood,
            description=payload.description,
            timestamp=now_iso,
            status="UNVERIFIED",
            report_origin="CITIZEN_SUBMISSION",
            is_synthetic_demo=False,
            reporter_alias=payload.reporter_alias or "Anonymous Citizen",
            reporter_type="CITIZEN_REPORT",
            verification_evidence=None,
            status_history=[f"{now_iso}: Submitted by citizen as UNVERIFIED"],
            upvotes=1,
            latitude=payload.latitude,
            longitude=payload.longitude,
            is_official_regulatory_action=False,
        )
        self._reports.insert(0, item)
        return item

    def upvote_report(self, report_id: str) -> Optional[CommunityReportItem]:
        for r in self._reports:
            if r.id == report_id:
                r.upvotes += 1
                # Community governance rule: Upvotes increment citizen corroboration count,
                # but do NOT automatically establish VERIFIED status.
                # If unverified and upvotes exceed 10, mark as UNDER_REVIEW for reviewer attention.
                if r.status == "UNVERIFIED" and r.upvotes >= 10:
                    r.status = "UNDER_REVIEW"
                    r.status_history.append(
                        f"{datetime.now(timezone.utc).isoformat()}: Corroborated by {r.upvotes} residents; promoted to UNDER_REVIEW"
                    )
                return r
        return None


community_radar_service = CommunityRadarService()
