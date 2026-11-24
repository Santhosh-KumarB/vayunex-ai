"""Community Clean-Air Radar endpoints."""

from typing import Optional
from fastapi import APIRouter, Query, status, HTTPException
from app.schemas.community import (
    CommunityReportCreate,
    CommunityReportItem,
    CommunityFeedResponse,
    CommunityCategory,
    ReportStatus,
)
from app.services.community_service import community_radar_service

router = APIRouter()


@router.get(
    "/community/reports",
    response_model=CommunityFeedResponse,
    summary="List citizen pollution reports",
    description="Returns verified, under-review, and unverified citizen incident reports with optional category and status filtering.",
)
async def list_community_reports(
    category: Optional[CommunityCategory] = Query(None, description="Filter by pollution category"),
    status: Optional[ReportStatus] = Query(None, description="Filter by status (UNVERIFIED, UNDER_REVIEW, VERIFIED)"),
) -> CommunityFeedResponse:
    return community_radar_service.list_reports(category=category, status=status)


@router.post(
    "/community/reports",
    response_model=CommunityReportItem,
    status_code=status.HTTP_201_CREATED,
    summary="Submit citizen pollution incident report",
    description="Submits a localized community pollution observation (smoke, waste burning, construction dust, industrial odor). Initially assigned UNVERIFIED status.",
)
async def submit_community_report(
    payload: CommunityReportCreate,
) -> CommunityReportItem:
    return community_radar_service.create_report(payload)


@router.post(
    "/community/reports/{report_id}/upvote",
    response_model=CommunityReportItem,
    summary="Upvote an incident report",
    description="Increment community confirmation upvote count for an active incident report.",
)
async def upvote_community_report(report_id: str) -> CommunityReportItem:
    updated = community_radar_service.upvote_report(report_id)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Community report with ID '{report_id}' not found.",
        )
    return updated
