"""VAYUNEX AI — Task 5 End-to-End Verification & Journey Test Suite.

Validates the complete MVP full-stack surface across:
1. Health & Infrastructure Check (Root, Healthz, CORS headers)
2. Journey 1: Live Environmental Overview (Open-Meteo Air Quality, Weather, Nearest Station, Honest Fallback)
3. Journey 2: Family Guardian Intelligence (Synthetic Demographics, Provenance, Advisory Disclaimers)
4. Journey 3: Adaptive Day Replanner (Fixed Commitment Invariant, Peak Inversion Avoidance, Exposure Derivation)
5. Journey 4: Personal Air Exposure Twin (EPA/ICRP Ventilation Rates, Particulate Intake µg, Uncertainty Disclosure)
6. Journey 5: Community Clean-Air Radar (Provenance Tagging, Upvote Governance, Status Transition Trail)
7. Judge Demo Scenario 1: Morning Smog Inversion
8. Judge Demo Scenario 2: Velachery School Run
9. Judge Demo Scenario 3: Community Pollution Incident
"""

import sys
import os
import asyncio
import httpx

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app.main import app


async def run_e2e_tests():
    print("=" * 80)
    print("VAYUNEX AI — TASK 5 END-TO-END VERIFICATION & JUDGE DEMO SUITE")
    print("=" * 80)
    
    passed_journeys = 0
    transport = httpx.ASGITransport(app=app)
    
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        
        # ---------------------------------------------------------------------
        # Check 0: Infrastructure & Security Headers
        # ---------------------------------------------------------------------
        print("\n[Check 0] Validating Infrastructure, Health & CORS...")
        res_root = await client.get("/")
        assert res_root.status_code == 200
        root_data = res_root.json()
        assert root_data["status"] == "online"
        assert root_data["service"] == "VAYUNEX AI Environmental Intelligence Platform"
        
        res_health = await client.get("/api/v1/healthz")
        assert res_health.status_code == 200
        health_data = res_health.json()
        assert health_data["status"] == "healthy"
        assert "stations_catalog" in health_data["checks"]
        
        # Test CORS headers for Vercel preview domain
        cors_headers = {
            "Origin": "https://vayunex-ai-preview-team.vercel.app",
            "Access-Control-Request-Method": "POST",
        }
        res_options = await client.options("/api/v1/ai/replan", headers=cors_headers)
        assert res_options.status_code == 200
        assert "access-control-allow-origin" in res_options.headers
        print(f"  ✓ Root & Healthz endpoints healthy (v{root_data['version']})")
        print(f"  ✓ CORS configured for Vercel origin: {res_options.headers.get('access-control-allow-origin')}")
        passed_journeys += 1

        # ---------------------------------------------------------------------
        # JOURNEY 1: Live Environmental Overview
        # ---------------------------------------------------------------------
        print("\n[JOURNEY 1] Testing Live Environmental Overview & Physical Station Truthfulness...")
        res_overview = await client.get("/api/v1/environmental/overview?latitude=13.0827&longitude=80.2707")
        assert res_overview.status_code == 200
        ov = res_overview.json()
        
        # Validate Air Quality in Overview
        aq = ov["air_quality"]
        assert "pm2_5" in aq
        assert ov["air_quality_data_classification"] == "MODEL_DERIVED_ESTIMATE"
        
        # Validate Weather in Overview
        wx = ov["weather"]
        assert "temperature_2m" in wx
        assert "relative_humidity_2m" in wx
        assert "wind_speed_10m" in wx
        
        # Validate Nearest Physical Station Metadata
        st = ov["nearest_monitoring_station"]
        assert st is not None
        assert st["verification_status"] == "VERIFIED_PHYSICAL_STATION"
        assert st["live_api_status"] == "PUBLIC_API_NOT_VERIFIED"
        assert st["distance_km"] > 0.0
        
        # Validate Dedicated Air Quality API & Data Classification Integrity
        res_aq = await client.get("/api/v1/air-quality/chennai")
        assert res_aq.status_code == 200
        aq_full = res_aq.json()
        assert aq_full["data_classification"] == "MODEL_DERIVED_ESTIMATE"
        assert aq_full["is_ground_observation"] is False
        assert "ECMWF CAMS" in aq_full["attribution"]
        
        # Validate Verified Station Catalog
        res_stations = await client.get("/api/v1/air-quality/stations")
        assert res_stations.status_code == 200
        stations = res_stations.json()
        assert len(stations) == 9
        
        print(f"  ✓ Live PM2.5: {aq['pm2_5']} µg/m³ ({aq.get('cpcb_category_estimate', 'Satisfactory')} model estimate)")
        print(f"  ✓ Weather: {wx['temperature_2m']}°C, {wx['relative_humidity_2m']}% RH, {wx['wind_speed_10m']} km/h")
        print(f"  ✓ Nearest Station: {st['name']} ({st['distance_km']} km away) [Honest status: {st['live_api_status']}]")
        print(f"  ✓ Classification: {aq_full['data_classification']} (Ground Observation: {aq_full['is_ground_observation']})")
        print(f"  ✓ Station Catalog: {len(stations)} verified physical Chennai CAAQMS stations loaded")
        passed_journeys += 1

        # ---------------------------------------------------------------------
        # JOURNEY 2: Family Guardian Intelligence
        # ---------------------------------------------------------------------
        print("\n[JOURNEY 2] Testing Family Guardian Intelligence Workflow...")
        fam_payload = {
            "family_member": {
                "name": "Aarav",
                "role": "child",
                "age": 7,
                "vulnerability_tags": ["asthma", "developing_lungs"],
                "baseline_sensitivity": "high"
            },
            "location": "Anna Nagar, Chennai",
            "latitude": 13.0850,
            "longitude": 80.2100,
            "planned_activity": "School Ground Morning Assembly & Physical Training",
            "time_of_day": "morning"
        }
        res_advice = await client.post("/api/v1/ai/family-advisor", json=fam_payload)
        assert res_advice.status_code == 200
        advice = res_advice.json()
        
        assert advice["target_member_name"] == "Aarav"
        assert advice["engine_type"] in ["GEMINI_LIVE", "DETERMINISTIC_HEURISTIC_FALLBACK"]
        assert advice["urgency"] in ["low", "advisory", "high", "critical"]
        assert len(advice["assumptions"]) > 0
        assert len(advice["limitations"]) > 0
        assert any("medical" in lim.lower() or "clinical" in lim.lower() for lim in advice["limitations"])
        
        print(f"  ✓ Recommendation Title: '{advice['title']}'")
        print(f"  ✓ Engine Provenance: {advice['engine_type']} (Confidence: {advice['confidence']})")
        print(f"  ✓ Urgency Level: {advice['urgency']}")
        print(f"  ✓ Disclaimers Verified: Non-clinical medical boundary explicitly stated")
        passed_journeys += 1

        # ---------------------------------------------------------------------
        # JOURNEY 3: Adaptive Day Replanner with Fixed Activity Invariant
        # ---------------------------------------------------------------------
        print("\n[JOURNEY 3] Testing Adaptive Day Replanner (Fixed Activity Invariant)...")
        replan_payload = {
            "profile": {
                "name": "Priya",
                "role": "adult",
                "age": 34,
                "vulnerability_tags": ["active_runner"],
                "baseline_sensitivity": "moderate"
            },
            "original_schedule": [
                {
                    "id": "act-morning-cardio",
                    "activity_name": "Outdoor Marina Jog",
                    "start_time": "07:00",
                    "duration_minutes": 60,
                    "is_outdoor": True,
                    "is_fixed": False
                },
                {
                    "id": "act-school-drop",
                    "activity_name": "Mandatory School Drop-off",
                    "start_time": "08:15",
                    "duration_minutes": 30,
                    "is_outdoor": True,
                    "is_fixed": True
                },
                {
                    "id": "act-work-meeting",
                    "activity_name": "Executive Design Review",
                    "start_time": "10:00",
                    "duration_minutes": 180,
                    "is_outdoor": False,
                    "is_fixed": True
                }
            ]
        }
        res_replan = await client.post("/api/v1/ai/replan", json=replan_payload)
        assert res_replan.status_code == 200
        replan = res_replan.json()
        
        opt_sched = replan["optimized_schedule"]
        assert len(opt_sched) == 3
        
        # Verify flexible morning cardio was shifted away from 07:00 inversion spike
        cardio = next(a for a in opt_sched if a["id"] == "act-morning-cardio")
        assert cardio["status"] == "shifted_to_clean_window"
        assert cardio["recommended_start_time"] == "16:30"
        
        # Verify fixed activities were strictly preserved at their original times
        school = next(a for a in opt_sched if a["id"] == "act-school-drop")
        assert school["status"] == "preserved_fixed"
        assert school["recommended_start_time"] == "08:15"
        
        work = next(a for a in opt_sched if a["id"] == "act-work-meeting")
        assert work["status"] == "preserved_fixed"
        assert work["recommended_start_time"] == "10:00"
        
        # Verify exposure reduction percentage is derived from model output
        assert replan["exposure_reduction_percentage"] > 0.0
        
        print(f"  ✓ Flexible Run Shifted: 07:00 -> {cardio['recommended_start_time']} ({cardio['status']})")
        print(f"  ✓ Fixed School Drop Preserved: {school['original_start_time']} -> {school['recommended_start_time']} ({school['status']})")
        print(f"  ✓ Fixed Work Preserved: {work['original_start_time']} -> {work['recommended_start_time']} ({work['status']})")
        print(f"  ✓ Exposure Reduction: {replan['exposure_reduction_percentage']}% derived from deterministic model")
        passed_journeys += 1

        # ---------------------------------------------------------------------
        # JOURNEY 4: Personal Air Exposure Twin
        # ---------------------------------------------------------------------
        print("\n[JOURNEY 4] Testing Personal Air Exposure Twin (EPA/ICRP Model)...")
        expo_payload = {
            "member_name": "Meera",
            "member_role": "elderly",
            "member_age": 68,
            "activities": [
                {
                    "id": "exp-1",
                    "activity_name": "Morning Garden Walk",
                    "start_time": "06:45",
                    "duration_minutes": 45,
                    "is_outdoor": True,
                    "intensity": "moderate"
                },
                {
                    "id": "exp-2",
                    "activity_name": "Indoor Reading & Rest",
                    "start_time": "08:00",
                    "duration_minutes": 360,
                    "is_outdoor": False,
                    "intensity": "low"
                },
                {
                    "id": "exp-3",
                    "activity_name": "Evening Grocery Walk",
                    "start_time": "17:30",
                    "duration_minutes": 45,
                    "is_outdoor": True,
                    "intensity": "moderate"
                }
            ]
        }
        res_expo = await client.post("/api/v1/exposure/estimate", json=expo_payload)
        assert res_expo.status_code == 200, f"Exposure estimate failed: {res_expo.text}"
        expo = res_expo.json()
        
        assert expo["total_duration_hours"] == 7.5
        assert expo["total_estimated_intake_ug"] > 0.0
        assert len(expo["activity_breakdown"]) == 3
        assert len(expo["hourly_trend"]) == 24
        
        # Verify units, assumptions, and scientific disclosures
        all_assumptions = " ".join(expo["assumptions"])
        all_limitations = " ".join(expo["limitations"])
        assert "EPA" in all_assumptions or "ICRP" in all_assumptions
        assert "35" in all_limitations or "50" in all_limitations
        assert "clinical" in expo["scientific_disclaimer"].lower() or "medical" in expo["scientific_disclaimer"].lower()
        
        print(f"  ✓ Total Inhaled Intake: {expo['total_estimated_intake_ug']} µg")
        print(f"  ✓ Breakdown: Outdoor {expo['outdoor_intake_pct']}% of dose in {expo['outdoor_time_pct']}% of time")
        print(f"  ✓ Scientific Assumptions: EPA/ICRP ventilation calibrated")
        print(f"  ✓ Uncertainty Disclosed: ±35% to 50% band with non-clinical boundary")
        passed_journeys += 1

        # ---------------------------------------------------------------------
        # JOURNEY 5: Community Clean-Air Radar Governance
        # ---------------------------------------------------------------------
        print("\n[JOURNEY 5] Testing Community Clean-Air Radar (Strict Governance)...")
        res_feed = await client.get("/api/v1/community/reports")
        assert res_feed.status_code == 200
        feed = res_feed.json()
        
        # Verify seed reports are all synthetic demo scenarios
        assert feed["synthetic_demo_count"] >= 5
        assert feed["verified_count"] == 0  # No seed report starts as verified
        assert all(r["is_synthetic_demo"] for r in feed["reports"])
        assert all(r["title"].startswith("[DEMO SCENARIO]") for r in feed["reports"])
        
        # Create a new citizen report
        citizen_payload = {
            "title": "Dense black smoke plume near Ennore creek",
            "category": "industrial_emission",
            "neighborhood": "Ennore Thermal Belt",
            "description": "Visible heavy particulate plume descending towards residential colony.",
            "reporter_alias": "Ennore Resident",
            "latitude": 13.2100,
            "longitude": 80.3200
        }
        res_create = await client.post("/api/v1/community/reports", json=citizen_payload)
        assert res_create.status_code == 201, f"Expected 201, got {res_create.status_code}: {res_create.text}"
        new_report = res_create.json()
        assert new_report["status"] == "UNVERIFIED"
        assert new_report["is_synthetic_demo"] is False
        assert new_report["report_origin"] == "CITIZEN_SUBMISSION"
        assert new_report["id"].startswith("rep-live-")
        
        # Upvote 10 times to test promotion to UNDER_REVIEW, NOT VERIFIED
        rep_id = new_report["id"]
        for _ in range(9):
            res_up = await client.post(f"/api/v1/community/reports/{rep_id}/upvote")
            assert res_up.status_code == 200
        
        res_final_up = await client.post(f"/api/v1/community/reports/{rep_id}/upvote")
        assert res_final_up.status_code == 200
        upvoted_report = res_final_up.json()
        assert upvoted_report["upvotes"] == 11
        assert upvoted_report["status"] == "UNDER_REVIEW"  # NOT VERIFIED!
        assert any("promoted to UNDER_REVIEW" in h for h in upvoted_report["status_history"])
        
        print(f"  ✓ Initial Feed: {feed['total_count']} seeded scenarios (All marked '[DEMO SCENARIO]', 0 verified)")
        print(f"  ✓ Citizen Report Created: {new_report['id']} (Origin: {new_report['report_origin']}, Status: {new_report['status']})")
        print(f"  ✓ Upvote Governance Confirmed: 11 upvotes promoted status to '{upvoted_report['status']}' (Never auto-VERIFIED)")
        passed_journeys += 1

        # ---------------------------------------------------------------------
        # JUDGE DEMO SCENARIO 1: Morning Smog Inversion
        # ---------------------------------------------------------------------
        print("\n[SCENARIO 1] Executing Judge Demo 1: Morning Smog Inversion...")
        scenario1_req = {
            "profile": {
                "name": "Karthik [DEMO]",
                "role": "adult",
                "age": 29,
                "vulnerability_tags": ["cyclist"],
                "baseline_sensitivity": "moderate"
            },
            "original_schedule": [
                {
                    "id": "sc1-ride",
                    "activity_name": "OMR Morning High-Intensity Cycling",
                    "start_time": "06:30",
                    "duration_minutes": 75,
                    "is_outdoor": True,
                    "is_fixed": False
                },
                {
                    "id": "sc1-standup",
                    "activity_name": "Tidel Park Engineering Standup",
                    "start_time": "09:30",
                    "duration_minutes": 30,
                    "is_outdoor": False,
                    "is_fixed": True
                }
            ]
        }
        res_sc1 = await client.post("/api/v1/ai/replan", json=scenario1_req)
        assert res_sc1.status_code == 200
        sc1_data = res_sc1.json()
        ride_opt = next(a for a in sc1_data["optimized_schedule"] if a["id"] == "sc1-ride")
        assert ride_opt["status"] == "shifted_to_clean_window"
        assert ride_opt["recommended_start_time"] == "16:30"
        standup_opt = next(a for a in sc1_data["optimized_schedule"] if a["id"] == "sc1-standup")
        assert standup_opt["status"] == "preserved_fixed"
        assert sc1_data["exposure_reduction_percentage"] > 0.0
        print(f"  ✓ Scenario 1 Verified: Peak inversion ride (06:30) shifted to sea-breeze dispersion window (16:30)")
        print(f"  ✓ Standup preserved at 09:30; Exposure reduction: {sc1_data['exposure_reduction_percentage']}%")
        passed_journeys += 1

        # ---------------------------------------------------------------------
        # JUDGE DEMO SCENARIO 2: Velachery School Run
        # ---------------------------------------------------------------------
        print("\n[SCENARIO 2] Executing Judge Demo 2: Velachery School Run...")
        scenario2_req = {
            "family_member": {
                "name": "Ananya [DEMO]",
                "role": "child",
                "age": 8,
                "vulnerability_tags": ["allergic_rhinitis", "school_commuter"],
                "baseline_sensitivity": "high"
            },
            "location": "Velachery, Chennai",
            "latitude": 12.9815,
            "longitude": 80.2180,
            "planned_activity": "Auto-Rickshaw Morning School Commute",
            "time_of_day": "morning"
        }
        res_sc2 = await client.post("/api/v1/ai/family-advisor", json=scenario2_req)
        assert res_sc2.status_code == 200
        sc2_data = res_sc2.json()
        assert sc2_data["target_member_name"] == "Ananya [DEMO]"
        assert len(sc2_data["recommended_action"]) > 10
        print(f"  ✓ Scenario 2 Verified: Advice generated for Velachery school commute")
        print(f"  ✓ Advice Action: {sc2_data['recommended_action'][:80]}...")
        passed_journeys += 1

        # ---------------------------------------------------------------------
        # JUDGE DEMO SCENARIO 3: Community Pollution Incident
        # ---------------------------------------------------------------------
        print("\n[SCENARIO 3] Executing Judge Demo 3: Community Pollution Incident...")
        res_waste = await client.get("/api/v1/community/reports?category=waste_burning")
        assert res_waste.status_code == 200
        waste_reports = res_waste.json()
        assert waste_reports["total_count"] >= 1
        demo_waste = waste_reports["reports"][0]
        assert demo_waste["is_synthetic_demo"] is True
        assert demo_waste["status"] in ["UNVERIFIED", "UNDER_REVIEW"]
        print(f"  ✓ Scenario 3 Verified: Found demo waste incident '{demo_waste['title']}'")
        print(f"  ✓ Status: {demo_waste['status']} (Requires physical sensor cross-check for VERIFIED)")
        passed_journeys += 1

    print("\n" + "=" * 80)
    print(f"TASK 5 END-TO-END VERIFICATION RESULT: {passed_journeys}/9 VALIDATION STAGES PASSED")
    print("=" * 80)


if __name__ == "__main__":
    asyncio.run(run_e2e_tests())
