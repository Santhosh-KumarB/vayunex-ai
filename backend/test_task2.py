"""VAYUNEX AI — Comprehensive Task 2 Test Suite.

Tests all 9 required verification areas:
1. Health endpoint
2. Air-quality endpoint (mocked)
3. Weather endpoint (mocked)
4. Environmental overview endpoint (mocked)
5. AI fallback when Gemini key is absent (deterministic heuristic verification)
6. Gemini response parsing using mocked SDK responses
7. Provider timeout and error handling
8. Missing environmental data tolerance
9. Correct distinction between model-estimated data and station observations
"""

import sys
import os
import asyncio
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime, timezone

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

import httpx
from app.main import app
from app.schemas.ai import (
    FamilyMemberProfile,
    AIRecommendationRequest,
    AIRecommendationResponse,
    ActivityItem,
    DayReplanRequest,
    DayReplanResponse,
)
from app.schemas.environmental import (
    Coordinates,
    AirQualityCurrent,
    AirQualityResponse,
    WeatherCurrent,
    WeatherResponse,
    StationInfo,
    SafetyTriggerStatus,
    EnvironmentalOverview,
)
from app.services.environmental import (
    EnvironmentalService,
    haversine_distance_km,
    load_stations_catalog,
    get_nearest_station,
    estimate_cpcb_category_from_pm25,
)
from app.services.ai_engine import AIEngineService

# Sample Mock Payloads
MOCK_AQ_PAYLOAD = {
    "latitude": 13.08,
    "longitude": 80.28,
    "generationtime_ms": 0.45,
    "utc_offset_seconds": 19800,
    "timezone": "Asia/Kolkata",
    "elevation": 7.0,
    "current": {
        "time": "2026-11-23T23:00",
        "interval": 3600,
        "pm2_5": 58.4,
        "pm10": 92.1,
        "nitrogen_dioxide": 24.3,
        "sulphur_dioxide": 8.7,
        "ozone": 42.0,
        "european_aqi": 68.0,
        "us_aqi": 124.0,
    },
    "current_units": {
        "pm2_5": "µg/m³",
        "pm10": "µg/m³",
        "nitrogen_dioxide": "µg/m³",
    },
    "hourly": {
        "time": ["2026-11-23T00:00", "2026-11-23T01:00"],
        "pm2_5": [52.1, 55.4],
        "pm10": [85.0, 90.2],
        "nitrogen_dioxide": [20.0, 22.1],
        "ozone": [35.0, 38.0],
        "european_aqi": [60.0, 65.0],
        "us_aqi": [115.0, 120.0],
    }
}

MOCK_WEATHER_PAYLOAD = {
    "latitude": 13.08,
    "longitude": 80.28,
    "timezone": "Asia/Kolkata",
    "elevation": 7.0,
    "current": {
        "time": "2026-11-23T23:00",
        "interval": 900,
        "temperature_2m": 28.5,
        "relative_humidity_2m": 78.0,
        "apparent_temperature": 32.1,
        "precipitation": 0.0,
        "wind_speed_10m": 12.4,
        "wind_direction_10m": 85.0,
        "surface_pressure": 1012.3,
        "cloud_cover": 25.0,
        "visibility": 8000.0,
    },
    "current_units": {
        "temperature_2m": "°C",
        "relative_humidity_2m": "%",
        "wind_speed_10m": "km/h",
    },
    "hourly": {
        "time": ["2026-11-23T00:00", "2026-11-23T01:00"],
        "temperature_2m": [27.0, 26.5],
        "relative_humidity_2m": [80.0, 82.0],
        "apparent_temperature": [30.0, 29.5],
        "precipitation_probability": [10.0, 5.0],
        "precipitation": [0.0, 0.0],
        "wind_speed_10m": [10.0, 11.0],
        "wind_direction_10m": [80.0, 85.0],
        "cloud_cover": [20.0, 30.0],
        "visibility": [8000.0, 8000.0],
    }
}


async def test_suite():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        print("\n" + "=" * 80)
        print("VAYUNEX AI — RUNNING TASK 2 BACKEND TEST SUITE")
        print("=" * 80)

        # ----------------------------------------------------------------------
        # TEST 1: Health Endpoint
        # ----------------------------------------------------------------------
        print("\n[TEST 1] Validating GET /api/v1/healthz...")
        res = await client.get("/api/v1/healthz")
        assert res.status_code == 200, f"Health check failed with {res.status_code}"
        data = res.json()
        assert data["status"] == "healthy"
        assert "open_meteo_service" in data["checks"]
        assert "stations_catalog" in data["checks"]
        assert "9 verified" in data["checks"]["stations_catalog"]
        print("  ✓ Health check passed:", data["status"], "| Checks:", data["checks"])

        # ----------------------------------------------------------------------
        # TEST 2: Air Quality Endpoint with Mock Data
        # ----------------------------------------------------------------------
        print("\n[TEST 2] Validating GET /api/v1/air-quality/chennai (Mocked Provider)...")
        with patch.object(EnvironmentalService, "_execute_with_retry", new_callable=AsyncMock) as mock_exec:
            mock_exec.return_value = MOCK_AQ_PAYLOAD
            res = await client.get("/api/v1/air-quality/chennai?force_refresh=true")
            assert res.status_code == 200
            aq_data = res.json()
            assert aq_data["provider"] == "Open-Meteo Air Quality API"
            assert aq_data["current"]["pm2_5"] == 58.4
            assert aq_data["current"]["cpcb_category_estimate"] == "Satisfactory"
            print("  ✓ Air quality parsed successfully:", aq_data["current"]["pm2_5"], "µg/m³ | Category:", aq_data["current"]["cpcb_category_estimate"])

        # ----------------------------------------------------------------------
        # TEST 3: Weather Endpoint with Mock Data
        # ----------------------------------------------------------------------
        print("\n[TEST 3] Validating GET /api/v1/weather/chennai (Mocked Provider)...")
        with patch.object(EnvironmentalService, "_execute_with_retry", new_callable=AsyncMock) as mock_exec:
            mock_exec.return_value = MOCK_WEATHER_PAYLOAD
            res = await client.get("/api/v1/weather/chennai?force_refresh=true")
            assert res.status_code == 200
            weather_data = res.json()
            assert weather_data["current"]["temperature_2m"] == 28.5
            assert weather_data["current"]["relative_humidity_2m"] == 78.0
            print("  ✓ Weather parsed successfully:", weather_data["current"]["temperature_2m"], "°C | Humidity:", weather_data["current"]["relative_humidity_2m"], "%")

        # ----------------------------------------------------------------------
        # TEST 4: Environmental Overview Endpoint
        # ----------------------------------------------------------------------
        print("\n[TEST 4] Validating GET /api/v1/environmental/overview...")
        with patch.object(EnvironmentalService, "_execute_with_retry", new_callable=AsyncMock) as mock_exec:
            mock_exec.side_effect = [MOCK_AQ_PAYLOAD, MOCK_WEATHER_PAYLOAD]
            res = await client.get("/api/v1/environmental/overview")
            assert res.status_code == 200
            overview = res.json()
            assert overview["city"] == "Chennai"
            assert overview["air_quality"]["pm2_5"] == 58.4
            assert overview["weather"]["temperature_2m"] == 28.5
            assert overview["nearest_monitoring_station"] is not None
            assert overview["nearest_monitoring_station"]["distance_km"] is not None
            print("  ✓ Overview passed! Nearest physical station:", overview["nearest_monitoring_station"]["name"],
                  f"({overview['nearest_monitoring_station']['distance_km']} km)")

        # ----------------------------------------------------------------------
        # TEST 5: AI Fallback when Gemini Key is Absent
        # ----------------------------------------------------------------------
        print("\n[TEST 5] Validating AI Fallback when GEMINI_API_KEY is absent...")
        # Test Family Advisor Fallback
        req_payload = {
            "family_member": {
                "name": "Aarav",
                "role": "child",
                "age": 8,
                "vulnerability_tags": ["asthma", "allergy"],
                "baseline_sensitivity": "high"
            },
            "location": "Velachery, Chennai",
            "latitude": 13.0052,
            "longitude": 80.2398,
            "planned_activity": "Morning football practice in school field",
            "time_of_day": "morning"
        }
        with patch.object(EnvironmentalService, "_execute_with_retry", new_callable=AsyncMock) as mock_exec:
            mock_exec.side_effect = [MOCK_AQ_PAYLOAD, MOCK_WEATHER_PAYLOAD]
            res = await client.post("/api/v1/ai/family-advisor", json=req_payload)
            assert res.status_code == 200
            advice = res.json()
            assert advice["engine_type"] == "DETERMINISTIC_HEURISTIC_FALLBACK"
            assert "Aarav" in advice["target_member_name"]
            assert advice["confidence"] > 0.0
            assert "medical advice" in advice["medical_disclaimer"].lower()
            print("  ✓ Family advisor fallback response verified!")
            print("    - Engine:", advice["engine_type"])
            print("    - Title:", advice["title"])
            print("    - Urgency:", advice["urgency"])

        # Test Day Replan Fallback
        replan_payload = {
            "profile": {
                "name": "Priya",
                "role": "adult",
                "age": 34,
                "vulnerability_tags": ["active_runner"]
            },
            "original_schedule": [
                {"activity_name": "Morning Jog in Marina Beach", "start_time": "07:00", "duration_minutes": 60, "location": "Marina Beach", "is_outdoor": True},
                {"activity_name": "Office Work", "start_time": "09:30", "duration_minutes": 480, "location": "T. Nagar", "is_outdoor": False},
                {"activity_name": "Evening Grocery Walk", "start_time": "18:00", "duration_minutes": 30, "location": "T. Nagar", "is_outdoor": True}
            ],
            "constraints": ["Keep office hours fixed"]
        }
        with patch.object(EnvironmentalService, "_execute_with_retry", new_callable=AsyncMock) as mock_exec:
            mock_exec.side_effect = [MOCK_AQ_PAYLOAD, MOCK_WEATHER_PAYLOAD]
            res = await client.post("/api/v1/ai/replan", json=replan_payload)
            assert res.status_code == 200
            replan = res.json()
            assert replan["engine_type"] == "DETERMINISTIC_HEURISTIC_FALLBACK"
            assert replan["exposure_reduction_percentage"] > 0
            assert len(replan["optimized_schedule"]) == 3
            # Ensure morning jog was shifted
            jog_item = replan["optimized_schedule"][0]
            assert jog_item["status"] == "shifted_to_clean_window"
            assert jog_item["recommended_start_time"] != "07:00"
            print("  ✓ Adaptive day replanner fallback verified!")
            print("    - Exposure reduction:", replan["exposure_reduction_percentage"], "%")
            print("    - Original Start:", jog_item["original_start_time"], "-> Recommended:", jog_item["recommended_start_time"])

        # ----------------------------------------------------------------------
        # TEST 6: Gemini Response Parsing Using Mocked SDK Responses
        # ----------------------------------------------------------------------
        print("\n[TEST 6] Validating Gemini Response Parsing via Mocked SDK...")
        mock_parsed = AIRecommendationResponse(
            recommendation_id="gemini-mock-uuid-1234",
            engine_type="GEMINI_LIVE",
            title="Clean Morning Routine for Aarav",
            summary="Air quality in Velachery is moderate. Exercise precautions during morning traffic.",
            target_member_name="Aarav",
            urgency="advisory",
            recommended_action="Conduct football practice in gymnasium or indoor auditorium.",
            scientific_reason="Fine particulate matter (PM2.5: 58.4 µg/m³) is concentrated near ground level.",
            expected_benefit="Reduces inhaled fine particles by up to 55%.",
            confidence=0.92,
            assumptions=["Indoor air filtration operational."],
            limitations=["Does not replace pediatric asthma plan."],
            supporting_environmental_context={"pm2_5": 58.4},
            data_timestamp=datetime.now(timezone.utc).isoformat(),
        )

        mock_gemini_client = MagicMock()
        mock_models = MagicMock()
        mock_response = MagicMock()
        mock_response.parsed = mock_parsed
        mock_models.generate_content.return_value = mock_response
        mock_gemini_client.models = mock_models

        ai_engine = AIEngineService()
        ai_engine._client = mock_gemini_client
        ai_engine._api_key = "fake_gemini_key_for_unit_test"

        with patch.object(EnvironmentalService, "_execute_with_retry", new_callable=AsyncMock) as mock_exec:
            mock_exec.side_effect = [MOCK_AQ_PAYLOAD, MOCK_WEATHER_PAYLOAD]
            req_obj = AIRecommendationRequest(**req_payload)
            res_obj = await ai_engine.generate_family_advice(req_obj)
            assert res_obj.engine_type == "GEMINI_LIVE"
            assert res_obj.confidence == 0.92
            assert res_obj.recommendation_id == "gemini-mock-uuid-1234"
            print("  ✓ Gemini mock response parsed with engine_type=GEMINI_LIVE and confidence=0.92!")

        # ----------------------------------------------------------------------
        # TEST 7: Provider Timeout and Error Handling
        # ----------------------------------------------------------------------
        print("\n[TEST 7] Validating Provider Timeout and Error Handling...")
        env_svc = EnvironmentalService(connect_timeout=0.1, read_timeout=0.1, max_retries=1)
        mock_client = AsyncMock()
        mock_client.get.side_effect = httpx.ReadTimeout("Mocked read timeout")

        try:
            await env_svc._execute_with_retry(mock_client, "https://mocked.provider/api", {})
            assert False, "Expected HTTPException 503 on timeout"
        except Exception as exc:
            assert hasattr(exc, "status_code")
            assert exc.status_code == 503
            assert "unreachable" in exc.detail
            print("  ✓ Timeout properly intercepted and mapped to clean HTTP 503:", exc.detail)

        # ----------------------------------------------------------------------
        # TEST 8: Missing Environmental Data Tolerance
        # ----------------------------------------------------------------------
        print("\n[TEST 8] Validating Missing Data Tolerance...")
        sparse_aq_payload = {
            "latitude": 13.08,
            "longitude": 80.28,
            "current": {
                "time": "2026-11-23T23:00",
                "pm2_5": None,  # Missing PM2.5
                "pm10": 45.0,
                # Missing other pollutants
            }
        }
        sparse_res = env_svc._build_aq_response(13.0827, 80.2707, sparse_aq_payload)
        assert sparse_res.current.pm2_5 is None
        assert sparse_res.current.pm10 == 45.0
        assert sparse_res.current.cpcb_category_estimate == "Unknown"
        print("  ✓ Sparse/null environmental metrics handled cleanly without crash!")

        # ----------------------------------------------------------------------
        # TEST 9: Correct Distinction Between Model-Estimated Data and Station Observations
        # ----------------------------------------------------------------------
        print("\n[TEST 9] Validating Model-Estimated vs. Physical Station Distinction...")
        aq_model_response = env_svc._build_aq_response(13.0827, 80.2707, MOCK_AQ_PAYLOAD)
        assert aq_model_response.data_classification == "MODEL_DERIVED_ESTIMATE"
        assert aq_model_response.is_ground_observation is False
        assert "Notice: Model-estimated current values reflect atmospheric chemistry simulations" in aq_model_response.regulatory_disclaimer

        stations = load_stations_catalog()
        assert len(stations) == 9
        for st in stations:
            assert st["verification_status"] == "VERIFIED_PHYSICAL_STATION"
            assert st["live_api_status"] == "PUBLIC_API_NOT_VERIFIED"
            assert any(auth_tag in st["authority"] for auth_tag in ["CPCB", "TNPCB", "Central Pollution Control Board", "Tamil Nadu Pollution Control Board"])

        nearest = get_nearest_station(13.0827, 80.2707)
        assert nearest is not None
        assert nearest.verification_status == "VERIFIED_PHYSICAL_STATION"
        print("  ✓ Distinction strictly enforced:")
        print("    - Model Output: data_classification =", aq_model_response.data_classification, "| is_ground_observation =", aq_model_response.is_ground_observation)
        print("    - Physical Station: verification_status =", nearest.verification_status, "| live_api_status =", nearest.live_api_status)

        print("\n" + "=" * 80)
        print(">>> ALL 9 TASK 2 TEST SUITES PASSED CLEANLY! <<<")
        print("=" * 80 + "\n")

if __name__ == "__main__":
    asyncio.run(test_suite())
