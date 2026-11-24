"""VAYUNEX AI — Task 4 Automated Verification Suite.

Tests:
1. Family Guardian Advisor: synthetic profile, urgency, engine provenance, protection actions.
2. Adaptive Day Replanner: fixed activity preservation, inversion shifting, exposure index calculation.
3. Personal Air Exposure Twin: indoor vs outdoor intake calculations, physiological ventilation rates, diurnal trend.
4. Community Clean-Air Radar: incident feed listing, filtering, report creation, upvoting.
"""

import sys
import os
import asyncio

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.dirname(__file__))

from app.schemas.ai import (
    FamilyMemberProfile,
    AIRecommendationRequest,
    ActivityItem,
    DayReplanRequest,
)
from app.services.ai_engine import ai_engine_service
from app.schemas.exposure import ExposureActivityInput, ExposureEstimateRequest
from app.services.exposure_service import exposure_twin_service
from app.schemas.community import CommunityReportCreate
from app.services.community_service import community_radar_service


async def run_task4_tests():
    print("=" * 70)
    print("VAYUNEX AI — TASK 4 AUTOMATED TEST SUITE")
    print("=" * 70)
    tests_passed = 0

    # -------------------------------------------------------------
    # Test 1: Family Guardian Advisor
    # -------------------------------------------------------------
    print("\n[Test 1] Testing Family Guardian Advisor...")
    fam_req = AIRecommendationRequest(
        family_member=FamilyMemberProfile(
            name="Aarav",
            role="child",
            age=7,
            vulnerability_tags=["asthma", "developing_lungs"],
            baseline_sensitivity="high",
        ),
        location="Anna Nagar, Chennai",
        latitude=13.0850,
        longitude=80.2100,
        planned_activity="School Morning Playground Exertion",
        time_of_day="morning",
    )
    fam_res = await ai_engine_service.generate_family_advice(fam_req)
    assert fam_res.target_member_name == "Aarav"
    assert fam_res.engine_type in ["GEMINI_LIVE", "DETERMINISTIC_HEURISTIC_FALLBACK"]
    assert fam_res.urgency in ["low", "advisory", "high", "critical"]
    assert len(fam_res.recommended_action) > 10
    assert len(fam_res.assumptions) >= 1
    assert len(fam_res.limitations) >= 1
    print(f"  ✓ Advisor Generated: '{fam_res.title}'")
    print(f"  ✓ Provenance: {fam_res.engine_type} | Urgency: {fam_res.urgency} | Confidence: {fam_res.confidence}")
    tests_passed += 1

    # -------------------------------------------------------------
    # Test 2: Adaptive Day Replanner with Fixed Activity Preservation
    # -------------------------------------------------------------
    print("\n[Test 2] Testing Adaptive Day Replanner (Fixed vs Flexible Activities)...")
    replan_req = DayReplanRequest(
        profile=FamilyMemberProfile(
            name="Priya",
            role="adult",
            age=34,
            vulnerability_tags=["active_runner"],
            baseline_sensitivity="moderate",
        ),
        original_schedule=[
            ActivityItem(
                id="act-cardio",
                activity_name="Morning Marina Jog",
                start_time="07:00",
                duration_minutes=60,
                is_outdoor=True,
                is_fixed=False,  # Flexible: should be shifted away from 07:00 inversion
            ),
            ActivityItem(
                id="act-school",
                activity_name="Mandatory School Drop-off",
                start_time="08:15",
                duration_minutes=30,
                is_outdoor=True,
                is_fixed=True,   # Fixed: MUST be preserved at 08:15
            ),
            ActivityItem(
                id="act-office",
                activity_name="Indoor Office Work",
                start_time="10:00",
                duration_minutes=240,
                is_outdoor=False,
                is_fixed=True,
            ),
        ],
    )
    replan_res = await ai_engine_service.generate_adaptive_day_plan(replan_req)
    assert len(replan_res.optimized_schedule) == 3
    
    # Check flexible cardio was shifted
    cardio_opt = next(a for a in replan_res.optimized_schedule if a.id == "act-cardio")
    assert cardio_opt.status == "shifted_to_clean_window"
    assert cardio_opt.recommended_start_time == "16:30"
    print(f"  ✓ Flexible activity shifted: 07:00 -> {cardio_opt.recommended_start_time} ({cardio_opt.status})")

    # Check fixed school drop-off was preserved
    school_opt = next(a for a in replan_res.optimized_schedule if a.id == "act-school")
    assert school_opt.status == "preserved_fixed"
    assert school_opt.recommended_start_time == "08:15"
    print(f"  ✓ Fixed activity preserved: {school_opt.original_start_time} -> {school_opt.recommended_start_time} ({school_opt.status})")

    assert replan_res.exposure_reduction_percentage > 0.0
    print(f"  ✓ Exposure Reduction Percentage: {replan_res.exposure_reduction_percentage}%")
    tests_passed += 1

    # -------------------------------------------------------------
    # Test 3: Personal Air Exposure Twin
    # -------------------------------------------------------------
    print("\n[Test 3] Testing Personal Air Exposure Twin Estimation Service...")
    expo_req = ExposureEstimateRequest(
        member_name="Aarav",
        member_role="child",
        member_age=7,
        activities=[
            ExposureActivityInput(
                id="e1",
                activity_name="Morning School Bus Wait",
                start_time="07:30",
                duration_minutes=30,
                is_outdoor=True,
                intensity="moderate",
            ),
            ExposureActivityInput(
                id="e2",
                activity_name="Classroom Learning",
                start_time="08:30",
                duration_minutes=300,
                is_outdoor=False,
                intensity="low",
            ),
            ExposureActivityInput(
                id="e3",
                activity_name="Evening Football Practice",
                start_time="17:00",
                duration_minutes=60,
                is_outdoor=True,
                intensity="high",
            ),
        ],
    )
    expo_res = await exposure_twin_service.calculate_exposure(expo_req)
    assert expo_res.total_duration_hours == 6.5
    assert expo_res.total_estimated_intake_ug > 0.0
    assert len(expo_res.activity_breakdown) == 3
    assert len(expo_res.hourly_trend) == 24
    assert 0.0 <= expo_res.outdoor_time_pct <= 100.0
    assert 0.0 <= expo_res.indoor_time_pct <= 100.0
    assert abs((expo_res.outdoor_time_pct + expo_res.indoor_time_pct) - 100.0) < 0.1
    print(f"  ✓ Total Intake: {expo_res.total_estimated_intake_ug} µg (Outdoor: {expo_res.outdoor_intake_pct}%, Indoor: {expo_res.indoor_intake_pct}%)")
    print(f"  ✓ Hourly diurnal curve points: {len(expo_res.hourly_trend)} hours modeled")
    tests_passed += 1

    # -------------------------------------------------------------
    # Test 4: Community Clean-Air Radar (Data Integrity & Governance)
    # -------------------------------------------------------------
    print("\n[Test 4] Testing Community Clean-Air Radar Service & Governance...")
    # List initial seeded reports
    feed = community_radar_service.list_reports()
    assert feed.total_count >= 5
    assert feed.synthetic_demo_count >= 5
    assert all(r.is_synthetic_demo for r in feed.reports)
    assert all(r.title.startswith("[DEMO SCENARIO]") for r in feed.reports)
    assert feed.under_review_count >= 1
    assert feed.unverified_count >= 4
    # All seeded demo incidents start as UNVERIFIED or UNDER_REVIEW (none are automatically VERIFIED)
    assert feed.verified_count == 0
    print(f"  ✓ Initial feed loaded: {feed.total_count} reports (Demo Scenarios: {feed.synthetic_demo_count}, Under Review: {feed.under_review_count}, Unverified: {feed.unverified_count})")
    print("  ✓ All seeded demo incidents explicitly tagged '[DEMO SCENARIO]' and is_synthetic_demo=True")

    # Filter by category
    waste_feed = community_radar_service.list_reports(category="waste_burning")
    assert all(r.category == "waste_burning" for r in waste_feed.reports)
    print(f"  ✓ Category filter 'waste_burning': {waste_feed.total_count} matches")

    # Filter by status
    unverified_feed = community_radar_service.list_reports(status="UNVERIFIED")
    assert all(r.status == "UNVERIFIED" for r in unverified_feed.reports)
    print(f"  ✓ Status filter 'UNVERIFIED': {unverified_feed.total_count} matches")

    # Create new citizen report
    new_rep = community_radar_service.create_report(
        CommunityReportCreate(
            title="Heavy black smoke from tire burning at scrap yard",
            category="waste_burning",
            neighborhood="Padi Junction",
            description="Dense noxious soot billows across traffic intersection.",
            reporter_alias="Padi Commuter",
            latitude=13.0980,
            longitude=80.1920,
        )
    )
    assert new_rep.status == "UNVERIFIED"
    assert new_rep.is_synthetic_demo is False
    assert new_rep.report_origin == "CITIZEN_SUBMISSION"
    assert new_rep.reporter_alias == "Padi Commuter"
    assert new_rep.id.startswith("rep-live-")
    print(f"  ✓ Citizen report created: {new_rep.id} (Status: {new_rep.status}, Demo: {new_rep.is_synthetic_demo})")

    # Upvote report - confirms community upvotes do NOT confer VERIFIED status
    upvoted = community_radar_service.upvote_report(new_rep.id)
    assert upvoted is not None
    assert upvoted.upvotes == 2  # Started at 1, incremented to 2
    assert upvoted.status == "UNVERIFIED"

    # Simulate 9 more upvotes to reach 11 (threshold for UNDER_REVIEW, NOT VERIFIED)
    for _ in range(9):
        upvoted = community_radar_service.upvote_report(new_rep.id)
    assert upvoted.upvotes == 11
    assert upvoted.status == "UNDER_REVIEW"
    assert any("promoted to UNDER_REVIEW" in h for h in upvoted.status_history)
    print(f"  ✓ Upvote governance verified: 11 upvotes promoted status to '{upvoted.status}' (NOT 'VERIFIED')")
    tests_passed += 1

    print("\n" + "=" * 70)
    print(f"TASK 4 BACKEND VERIFICATION COMPLETE: {tests_passed}/4 MODULES PASSED")
    print("=" * 70)


if __name__ == "__main__":
    asyncio.run(run_task4_tests())
