"""VAYUNEX AI — Regression Tests for Open-Meteo 429, Stale Cache, Coalescing & Degraded AI Context."""

import os
import sys
import time
import asyncio
from unittest.mock import AsyncMock, MagicMock, patch

sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

import httpx
from app.main import app
from app.services import environmental as env_mod
from app.services.environmental import EnvironmentalService, CACHE_TTL_SECONDS
from app.schemas.ai import (
    FamilyMemberProfile,
    AIRecommendationRequest,
    ActivityItem,
    DayReplanRequest,
)
from app.schemas.exposure import ExposureActivityInput, ExposureEstimateRequest
from app.services.ai_engine import ai_engine_service
from app.services.exposure_service import exposure_twin_service


MOCK_AQ_PAYLOAD = {
    "latitude": 13.08,
    "longitude": 80.28,
    "timezone": "Asia/Kolkata",
    "elevation": 7.0,
    "current": {
        "time": "2026-11-25T22:00",
        "interval": 3600,
        "pm2_5": 54.2,
        "pm10": 88.0,
        "nitrogen_dioxide": 22.1,
        "sulphur_dioxide": 7.4,
        "ozone": 39.5,
        "european_aqi": 62.0,
        "us_aqi": 118.0,
    },
    "current_units": {"pm2_5": "µg/m³"},
    "hourly": {"time": ["2026-11-25T22:00"], "pm2_5": [54.2]},
}

MOCK_WEATHER_PAYLOAD = {
    "latitude": 13.08,
    "longitude": 80.28,
    "timezone": "Asia/Kolkata",
    "elevation": 7.0,
    "current": {
        "time": "2026-11-25T22:00",
        "interval": 3600,
        "temperature_2m": 28.4,
        "relative_humidity_2m": 79.0,
        "apparent_temperature": 32.1,
        "precipitation": 0.0,
        "wind_speed_10m": 12.4,
        "wind_direction_10m": 115.0,
        "surface_pressure": 1012.0,
        "cloud_cover": 20.0,
        "visibility": 9000.0,
    },
    "current_units": {"temperature_2m": "°C"},
    "hourly": {"time": ["2026-11-25T22:00"], "temperature_2m": [28.4]},
}


def _clear_caches():
    env_mod._AQ_CACHE.clear()
    env_mod._WEATHER_CACHE.clear()
    env_mod._REQUEST_LOCKS.clear()


async def run_regression_suite():
    print("=" * 72)
    print("VAYUNEX AI — HTTP 429 & RESILIENCE REGRESSION SUITE")
    print("=" * 72)

    assert CACHE_TTL_SECONDS == 900, f"Expected 900s default TTL, got {CACHE_TTL_SECONDS}"
    svc = EnvironmentalService(connect_timeout=0.5, read_timeout=0.5, max_retries=2, max_retry_delay_seconds=0.2)

    # 1. Upstream HTTP 200 -> LIVE, then CACHED on repeat
    _clear_caches()
    with patch.object(EnvironmentalService, "_execute_with_retry", new_callable=AsyncMock) as mock_exec:
        mock_exec.return_value = MOCK_AQ_PAYLOAD
        res1 = await svc.get_air_quality(13.0827, 80.2707)
        assert res1.data_status == "LIVE"
        assert res1.is_stale is False
        assert res1.current.pm2_5 == 54.2

        res2 = await svc.get_air_quality(13.0827, 80.2707)
        assert res2.data_status == "CACHED"
        assert res2.is_stale is False
        assert mock_exec.call_count == 1
    print("[PASS] 1. Upstream HTTP 200 -> LIVE then CACHED")

    # 2. Upstream HTTP 429 with Retry-After -> respects bounded Retry-After and succeeds on retry
    _clear_caches()
    resp_429 = MagicMock()
    resp_429.status_code = 429
    resp_429.headers = {"Retry-After": "0.1"}

    resp_200 = MagicMock()
    resp_200.status_code = 200
    resp_200.json.return_value = MOCK_AQ_PAYLOAD

    mock_client = AsyncMock()
    mock_client.get.side_effect = [resp_429, resp_200]
    with patch("app.services.environmental.asyncio.sleep", new_callable=AsyncMock) as mock_sleep:
        data = await svc._execute_with_retry(mock_client, "https://mock.open-meteo/aq", {})
        assert data["current"]["pm2_5"] == 54.2
        mock_sleep.assert_awaited_once_with(0.1)
    print("[PASS] 2. Upstream HTTP 429 with Retry-After respected & bounded")

    # 3. Upstream HTTP 429 with stale cache available -> serves STALE, never LIVE
    _clear_caches()
    key = env_mod._cache_key(13.0827, 80.2707)
    env_mod._AQ_CACHE[key] = (time.time() - (CACHE_TTL_SECONDS + 120), MOCK_AQ_PAYLOAD)
    with patch.object(
        EnvironmentalService,
        "_execute_with_retry",
        new_callable=AsyncMock,
        side_effect=env_mod.HTTPException(status_code=503, detail="Upstream environmental provider rate-limited (HTTP 429)."),
    ):
        stale_res = await svc.get_air_quality(13.0827, 80.2707)
        assert stale_res.data_status == "STALE"
        assert stale_res.is_stale is True
        assert stale_res.cache_age_seconds is not None and stale_res.cache_age_seconds >= CACHE_TTL_SECONDS
        assert stale_res.current.pm2_5 == 54.2
    print("[PASS] 3. Upstream HTTP 429 with stale cache serves STALE with cache_age_seconds")

    # 4. Upstream HTTP 429 with no cache available -> UPSTREAM_UNAVAILABLE, no fabricated data
    _clear_caches()
    with patch.object(
        EnvironmentalService,
        "_execute_with_retry",
        new_callable=AsyncMock,
        side_effect=env_mod.HTTPException(status_code=503, detail="Upstream environmental provider rate-limited (HTTP 429)."),
    ):
        unavail_aq = await svc.get_air_quality(13.0827, 80.2707)
        assert unavail_aq.data_status == "UPSTREAM_UNAVAILABLE"
        assert unavail_aq.current.pm2_5 is None
        assert unavail_aq.current.us_aqi is None

        unavail_wx = await svc.get_weather(13.0827, 80.2707)
        assert unavail_wx.data_status == "UPSTREAM_UNAVAILABLE"
        assert unavail_wx.current.temperature_2m is None

        unavail_ov = await svc.get_overview(13.0827, 80.2707)
        assert unavail_ov.data_status == "UPSTREAM_UNAVAILABLE"
        assert unavail_ov.air_quality.pm2_5 is None
        assert unavail_ov.weather.temperature_2m is None
        assert unavail_ov.safety_trigger.source_type == "UPSTREAM_UNAVAILABLE"
    print("[PASS] 4. Upstream HTTP 429 with no cache returns UPSTREAM_UNAVAILABLE with null readings")

    # 5. Concurrent requests for same location -> coalesced to 1 upstream fetch
    _clear_caches()
    call_counter = {"count": 0}

    async def slow_upstream(*args, **kwargs):
        call_counter["count"] += 1
        await asyncio.sleep(0.05)
        return MOCK_AQ_PAYLOAD

    with patch.object(EnvironmentalService, "_execute_with_retry", side_effect=slow_upstream):
        results = await asyncio.gather(*[svc.get_air_quality(13.0827, 80.2707) for _ in range(5)])
        assert call_counter["count"] == 1, f"Expected 1 upstream call, got {call_counter['count']}"
        assert results[0].data_status == "LIVE"
        assert all(r.data_status in ("LIVE", "CACHED") for r in results)
    print("[PASS] 5. Concurrent requests for same location coalesced to 1 upstream call")

    # 6. Downstream AI & Exposure endpoints with UPSTREAM_UNAVAILABLE environmental context
    _clear_caches()
    with patch.object(
        EnvironmentalService,
        "_execute_with_retry",
        new_callable=AsyncMock,
        side_effect=env_mod.HTTPException(status_code=503, detail="Upstream environmental provider rate-limited (HTTP 429)."),
    ):
        fam_req = AIRecommendationRequest(
            family_member=FamilyMemberProfile(name="Aarav", role="child", age=8, vulnerability_tags=["asthma"]),
            location="Velachery",
            planned_activity="Morning football practice",
        )
        fam_res = await ai_engine_service.generate_family_advice(fam_req)
        assert fam_res.supporting_environmental_context["data_status"] == "UPSTREAM_UNAVAILABLE"
        assert fam_res.supporting_environmental_context["pm2_5_ug_m3"] is None
        assert fam_res.supporting_environmental_context["degraded_mode"] is True

        replan_req = DayReplanRequest(
            profile=FamilyMemberProfile(name="Meera", role="adult", age=34),
            original_schedule=[
                ActivityItem(activity_name="Morning Jog", start_time="07:00", duration_minutes=45, is_outdoor=True),
            ],
        )
        replan_res = await ai_engine_service.generate_adaptive_day_plan(replan_req)
        assert "Degraded Telemetry Notice" in replan_res.rationale

        exp_req = ExposureEstimateRequest(
            member_name="Karthik",
            member_role="adult",
            activities=[ExposureActivityInput(activity_name="Walk", start_time="07:30", duration_minutes=30, is_outdoor=True)],
        )
        exp_res = await exposure_twin_service.calculate_exposure(exp_req)
        assert exp_res.environmental_context["data_status"] == "UPSTREAM_UNAVAILABLE"
        assert exp_res.environmental_context["base_cams_pm2_5"] is None
        assert exp_res.environmental_context["degraded_mode"] is True
    print("[PASS] 6. Downstream AI & Exposure endpoints handle UPSTREAM_UNAVAILABLE gracefully")

    # 7. FastAPI endpoint contract compatibility via ASGI TestClient
    _clear_caches()
    with patch.object(EnvironmentalService, "_execute_with_retry", new_callable=AsyncMock) as mock_exec:
        mock_exec.side_effect = [MOCK_AQ_PAYLOAD, MOCK_WEATHER_PAYLOAD]
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
            ov = await client.get("/api/v1/environmental/overview")
            assert ov.status_code == 200
            assert ov.json()["data_status"] == "LIVE"
            aq = await client.get("/api/v1/air-quality/chennai")
            assert aq.status_code == 200
            assert aq.json()["data_status"] == "CACHED"
            wx = await client.get("/api/v1/weather/chennai")
            assert wx.status_code == 200
            assert wx.json()["data_status"] == "CACHED"
    print("[PASS] 7. Existing FastAPI endpoint contracts verified via ASGI")

    # 8. Partial availability: AQ LIVE while Weather UPSTREAM_UNAVAILABLE
    _clear_caches()
    async def partial_upstream(client, url, params):
        if "air-quality" in url:
            return MOCK_AQ_PAYLOAD
        raise env_mod.HTTPException(status_code=503, detail="Weather provider rate-limited (HTTP 429).")

    with patch.object(EnvironmentalService, "_execute_with_retry", side_effect=partial_upstream):
        fam_req = AIRecommendationRequest(
            family_member=FamilyMemberProfile(name="Aarav", role="child", age=8, vulnerability_tags=["asthma"]),
            location="Velachery",
            planned_activity="Morning football practice",
        )
        fam_res = await ai_engine_service.generate_family_advice(fam_req)
        assert fam_res.supporting_environmental_context["data_status"] == "UPSTREAM_UNAVAILABLE"
        assert fam_res.supporting_environmental_context["air_quality_data_status"] == "LIVE"
        assert fam_res.supporting_environmental_context["weather_data_status"] == "UPSTREAM_UNAVAILABLE"
        assert fam_res.supporting_environmental_context["pm2_5_ug_m3"] == 54.2
        assert fam_res.supporting_environmental_context["degraded_mode"] is False
        assert fam_res.supporting_environmental_context["weather_degraded"] is True
        assert any("meteorological telemetry" in lim.lower() for lim in fam_res.limitations)

        replan_req = DayReplanRequest(
            profile=FamilyMemberProfile(name="Meera", role="adult", age=34),
            original_schedule=[
                ActivityItem(activity_name="Morning Jog", start_time="07:00", duration_minutes=45, is_outdoor=True),
            ],
        )
        replan_res = await ai_engine_service.generate_adaptive_day_plan(replan_req)
        assert "Degraded Telemetry Notice" not in replan_res.rationale
        assert any("meteorological telemetry" in c.lower() for c in replan_res.caveats)

        exp_req = ExposureEstimateRequest(
            member_name="Karthik",
            member_role="adult",
            activities=[ExposureActivityInput(activity_name="Walk", start_time="07:30", duration_minutes=30, is_outdoor=True)],
        )
        exp_res = await exposure_twin_service.calculate_exposure(exp_req)
        assert exp_res.environmental_context["data_status"] == "UPSTREAM_UNAVAILABLE"
        assert exp_res.environmental_context["air_quality_data_status"] in ("LIVE", "CACHED")
        assert exp_res.environmental_context["weather_data_status"] == "UPSTREAM_UNAVAILABLE"
        assert exp_res.environmental_context["base_cams_pm2_5"] == 54.2
        assert exp_res.environmental_context["degraded_mode"] is False
        assert exp_res.environmental_context["weather_degraded"] is True
        assert any("weather telemetry unavailable" in lim.lower() for lim in exp_res.limitations)
    print("[PASS] 8. Partial availability (AQ LIVE + Weather UPSTREAM_UNAVAILABLE) verified across AI & Exposure")
    print("=" * 72)
    print("ALL 8 REGRESSION TESTS PASSED!")


if __name__ == "__main__":
    asyncio.run(run_regression_suite())
