"""VAYUNEX AI — Gemini AI Bridge & Deterministic Heuristic Recommendation Engine.

Architecture:
- Primary: Google Gemini Developer API (gemini-3.8-flash)
- Fallback: Deterministic Heuristic Environmental Intelligence Engine
- Full disclosure of engine provenance (GEMINI_LIVE vs DETERMINISTIC_HEURISTIC_FALLBACK)
- Strict non-clinical boundary and environmental ground truth enforcement
"""

import os
import uuid
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone

from app.schemas.ai import (
    FamilyMemberProfile,
    AIRecommendationRequest,
    AIRecommendationResponse,
    ActivityItem,
    DayReplanRequest,
    OptimizedActivity,
    DayReplanResponse,
)
from app.schemas.environmental import EnvironmentalOverview
from app.services.environmental import environmental_service

logger = logging.getLogger("vayunex.ai_engine")

PRIMARY_GEMINI_MODEL = "gemini-3.8-flash"

SYSTEM_INSTRUCTION_RECOMMENDER = """
You are the VAYUNEX Environmental Intelligence Engine for Chennai, Tamil Nadu, India.
Your mission is to provide science-based, pollution-aware behavioral and schedule recommendations
for urban families based on real-time atmospheric data.

CRITICAL RULES:
1. Ground truth: Use ONLY the provided environmental measurements. Do NOT invent AQI or pollutant values.
2. Clear distinction: Acknowledge whether data comes from atmospheric numerical models (ECMWF CAMS) or in-situ CAAQMS stations.
3. No clinical claims: You provide environmental exposure mitigation recommendations, NOT medical diagnoses, prescriptions, or clinical treatment.
4. Actionable & specific: Recommend concrete times, corridors, and practical protective behaviors.
5. Tone: Calm, authoritative, scientifically grounded, empathetic.
"""


class AIEngineService:
    """Orchestrates Gemini Generative AI and deterministic heuristic fallbacks."""

    def __init__(self):
        self._api_key = os.getenv("GEMINI_API_KEY")
        self._client = None
        self._init_gemini_client()

    def _init_gemini_client(self):
        """Initializes the Google GenAI SDK client if API key is present."""
        self._api_key = os.getenv("GEMINI_API_KEY")
        if self._api_key and self._api_key.strip():
            try:
                from google import genai
                self._client = genai.Client(api_key=self._api_key)
                logger.info("Google GenAI client initialized with model %s.", PRIMARY_GEMINI_MODEL)
            except ImportError:
                # If google-genai is not installed, fallback client mode
                logger.warning("google-genai SDK not installed; using REST bridge or deterministic fallback.")
                self._client = None
            except Exception as e:
                logger.error("Failed to initialize Google GenAI client: %s", type(e).__name__)
                self._client = None
        else:
            self._client = None
            logger.info("GEMINI_API_KEY not configured. Deterministic heuristic engine active.")

    @property
    def is_gemini_configured(self) -> bool:
        return self._client is not None and bool(self._api_key)

    async def generate_family_advice(
        self,
        request: AIRecommendationRequest,
    ) -> AIRecommendationResponse:
        """Generates tailored pollution exposure recommendations for a synthetic family member."""
        # 1. Retrieve current environmental context
        overview = await environmental_service.get_overview(
            latitude=request.latitude,
            longitude=request.longitude,
        )

        # 2. Attempt Gemini live generation if client is available
        if self.is_gemini_configured:
            try:
                response = await self._call_gemini_family_advisor(request, overview)
                if response:
                    return response
            except Exception as e:
                logger.warning("Gemini API call failed (%s); switching to deterministic fallback.", type(e).__name__)

        # 3. Deterministic Heuristic Fallback Engine
        return self._generate_heuristic_family_advice(request, overview)

    def _generate_heuristic_family_advice(
        self,
        request: AIRecommendationRequest,
        overview: EnvironmentalOverview,
    ) -> AIRecommendationResponse:
        """Deterministic, rule-based environmental health intelligence engine.
        
        Applies scientific atmospheric dispersion and physiological vulnerability logic:
        - Morning thermal inversion traps PM2.5 near ground (06:00-08:30)
        - Midday solar heating raises boundary layer, improving ventilation (12:00-16:00)
        - Children and elderly with respiratory conditions face compounded risk
        """
        member = request.family_member
        pm25_raw = overview.air_quality.pm2_5
        aq_status = getattr(overview, "air_quality_data_status", overview.data_status)
        weather_status = getattr(overview, "weather_data_status", overview.data_status)
        is_degraded = aq_status in ("UPSTREAM_UNAVAILABLE", "OFFLINE_FALLBACK") or pm25_raw is None
        is_weather_degraded = (
            weather_status in ("UPSTREAM_UNAVAILABLE", "OFFLINE_FALLBACK")
            or overview.weather.temperature_2m is None
        )
        is_stale = overview.is_stale
        pm25 = pm25_raw if (pm25_raw is not None and not is_degraded) else 45.0
        cpcb_band = overview.air_quality.cpcb_category_estimate or ("Unavailable" if is_degraded else "Moderate")
        temp_c = overview.weather.temperature_2m
        humidity = overview.weather.relative_humidity_2m if overview.weather.relative_humidity_2m is not None else 70.0
        nearest_st = overview.nearest_monitoring_station.name if overview.nearest_monitoring_station else "Chennai Regional Grid"

        # Determine urgency and severity
        is_severe = (not is_degraded) and (
            overview.safety_trigger.is_severe_protocol_active or (pm25_raw is not None and pm25_raw >= 120.0)
        )
        has_asthma = any("asthma" in t.lower() for t in member.vulnerability_tags)
        has_copd = any("copd" in t.lower() or "cardio" in t.lower() for t in member.vulnerability_tags)

        if is_degraded:
            urgency = "high" if (has_asthma or has_copd or member.role == "child") else "advisory"
            title = f"Precautionary Clean-Air Guidance for {member.name} (Live Telemetry Unavailable)"
            summary = (
                f"Live Open-Meteo environmental telemetry for {request.location} is temporarily unavailable. "
                "Applying conservative Chennai seasonal diurnal precaution without inventing live readings."
            )
            action = (
                f"Schedule '{request.planned_activity}' between 14:00 and 17:00 during Chennai's coastal sea-breeze dispersion window "
                "and avoid 06:00-09:00 morning thermal inversion peaks. Sensitive individuals should carry a well-fitted N95 mask on arterial roads."
            )
            reason = (
                "Because real-time atmospheric telemetry could not be retrieved from the upstream provider, this advisory relies on "
                "Chennai's documented coastal boundary-layer cycle (morning inversion trapping vs. afternoon sea-breeze mixing)."
            )
            expected_benefit = "Conservative diurnal timing reduces exposure risk during typical morning stagnation hours."
        elif is_severe:
            urgency = "critical" if (has_asthma or has_copd or member.role == "child") else "high"
            title = f"Severe Air Quality Precaution for {member.name} in {request.location}"
            summary = (
                f"Atmospheric PM2.5 is currently elevated at {pm25:.1f} µg/m³ ({cpcb_band}). "
                f"Outdoor physical exertion should be avoided today."
            )
            action = (
                f"Cancel planned outdoor activity ('{request.planned_activity}'). Shift to indoor exercises or well-ventilated indoor spaces. "
                "Keep windows closed during morning hours and operate HEPA/air cleaners if available."
            )
            reason = (
                f"High particulate matter ({pm25:.1f} µg/m³) combined with high relative humidity ({humidity:.0f}%) "
                "creates stagnant surface particulate haze. Deep inhalation during outdoor activities carries micro-particulates "
                "directly into bronchioles, elevating acute airway inflammation risk."
            )
            expected_benefit = "Avoids up to 80% of peak ambient fine particulate exposure by remaining indoors during inversion peaks."
        elif pm25 >= 60.0:
            urgency = "high" if has_asthma else "advisory"
            title = f"Clean-Air Commute Advisory for {member.name}"
            summary = (
                f"Current PM2.5 levels are {pm25:.1f} µg/m³ in {request.location}. "
                "Adjust your outdoor timing to minimize particulate inhalation."
            )
            action = (
                f"If conducting '{request.planned_activity}', schedule between 14:00 and 17:00 when sea breeze and atmospheric "
                "boundary layer mixing reduce surface concentrations. If travelling on arterial roads, wear an N95/well-fitted protective mask."
            )
            reason = (
                f"Moderate-to-poor particulate levels ({pm25:.1f} µg/m³) peak during early morning traffic corridors. "
                "Shifting activity to the afternoon dispersion window significantly lowers inhaled dose."
            )
            expected_benefit = "Reduces estimated particulate intake by 35% to 50% through temporal shifting."
        else:
            urgency = "low"
            title = f"Optimal Clean-Air Window for {member.name}"
            summary = f"Air quality in {request.location} is currently favorable (PM2.5: {pm25:.1f} µg/m³, {cpcb_band})."
            action = f"Proceed with planned activity ('{request.planned_activity}'). Outdoor recreation and ventilation are encouraged."
            reason = f"Atmospheric dispersion is healthy with surface winds and moderate particulate concentration ({pm25:.1f} µg/m³)."
            expected_benefit = "Maximal cardiovascular benefit with minimal pollutant exposure risk."

        extra_assumptions: List[str] = []
        extra_limitations: List[str] = []
        if is_degraded:
            extra_assumptions.append("Upstream air-quality telemetry was unavailable; conservative diurnal baseline rules applied.")
            extra_limitations.append("Live PM2.5 readings were unavailable during this request; no live measurements were fabricated.")
        elif is_stale:
            extra_assumptions.append(f"Environmental context used stale cached telemetry ({overview.cache_age_seconds}s old) due to upstream rate-limiting.")

        if is_weather_degraded and not is_degraded:
            extra_limitations.append("Live meteorological telemetry (temperature/humidity/wind) was unavailable; advisory uses valid air-quality PM2.5 data without live weather readings.")
        elif is_weather_degraded and is_degraded:
            extra_limitations.append("Live meteorological telemetry was also unavailable during this request.")

        return AIRecommendationResponse(
            recommendation_id=str(uuid.uuid4()),
            engine_type="DETERMINISTIC_HEURISTIC_FALLBACK",
            title=title,
            summary=summary,
            target_member_name=member.name,
            urgency=urgency,
            recommended_action=action,
            scientific_reason=reason,
            expected_benefit=expected_benefit,
            confidence=0.65 if is_degraded else (0.82 if is_weather_degraded else 0.88),
            assumptions=[
                "Assumes indoor spaces provide standard ~30-50% particulate attenuation with closed windows.",
                f"Environmental data reflects ECMWF CAMS atmospheric model grid resolution (~40 km) for Chennai coordinates ({request.latitude:.4f}, {request.longitude:.4f}).",
                f"Nearest physical reference CAAQMS monitoring station: {nearest_st}.",
                *extra_assumptions,
            ],
            limitations=[
                "Model-estimated PM2.5 does not capture micro-scale roadside exhaust spikes directly behind vehicles.",
                "This advice is preventative environmental hygiene, not clinical disease management.",
                *extra_limitations,
            ],
            supporting_environmental_context={
                "data_status": overview.data_status,
                "air_quality_data_status": aq_status,
                "weather_data_status": weather_status,
                "is_stale": is_stale,
                "cache_age_seconds": overview.cache_age_seconds,
                "degraded_mode": is_degraded,
                "weather_degraded": is_weather_degraded,
                "pm2_5_ug_m3": None if is_degraded else pm25_raw,
                "pm10_ug_m3": overview.air_quality.pm10,
                "temperature_c": temp_c,
                "relative_humidity": overview.weather.relative_humidity_2m,
                "wind_speed_kmh": overview.weather.wind_speed_10m,
                "cpcb_category_estimate": cpcb_band,
                "nearest_station": nearest_st,
            },
            data_timestamp=overview.overview_timestamp,
        )

    async def _call_gemini_family_advisor(
        self,
        request: AIRecommendationRequest,
        overview: EnvironmentalOverview,
    ) -> Optional[AIRecommendationResponse]:
        """Calls Google Gemini Developer API (gemini-3.8-flash) using structured output."""
        if not self._client:
            return None

        prompt = f"""
Location: {request.location} (Lat: {request.latitude}, Lon: {request.longitude})
Target Family Member: {request.family_member.name} ({request.family_member.role}, Age: {request.family_member.age or 'N/A'})
Health Vulnerabilities: {', '.join(request.family_member.vulnerability_tags) or 'None reported'}
Planned Activity: {request.planned_activity} (Time: {request.time_of_day})

Verified Environmental Context:
- PM2.5: {overview.air_quality.pm2_5} µg/m³ (Model: ECMWF CAMS Global)
- PM10: {overview.air_quality.pm10} µg/m³
- NO2: {overview.air_quality.nitrogen_dioxide} µg/m³
- CPCB Band Estimate: {overview.air_quality.cpcb_category_estimate}
- Temperature: {overview.weather.temperature_2m} °C
- Relative Humidity: {overview.weather.relative_humidity_2m} %
- Wind Speed: {overview.weather.wind_speed_10m} km/h
- Severe Protocol Active: {overview.safety_trigger.is_severe_protocol_active}

Generate a structured environmental advisory for this user.
"""
        try:
            # Synchronous or async call depending on google-genai client methods
            res = self._client.models.generate_content(
                model=PRIMARY_GEMINI_MODEL,
                contents=prompt,
                config={
                    "system_instruction": SYSTEM_INSTRUCTION_RECOMMENDER,
                    "response_mime_type": "application/json",
                    "response_schema": AIRecommendationResponse,
                    "temperature": 0.2,
                }
            )
            parsed: AIRecommendationResponse = res.parsed
            # Explicitly mark that this output was generated by live Gemini
            parsed.engine_type = "GEMINI_LIVE"
            return parsed
        except Exception as e:
            logger.warning("Gemini generation call encountered error: %s", e)
            return None

    async def generate_adaptive_day_plan(
        self,
        request: DayReplanRequest,
    ) -> DayReplanResponse:
        """Optimizes a daily activity schedule to shift outdoor exposure to clean-air windows."""
        overview = await environmental_service.get_overview()

        # Deterministic optimization logic
        optimized_activities = []
        original_exposure = 0.0
        optimized_exposure = 0.0

        aq_status = getattr(overview, "air_quality_data_status", overview.data_status)
        weather_status = getattr(overview, "weather_data_status", overview.data_status)
        is_degraded = aq_status in ("UPSTREAM_UNAVAILABLE", "OFFLINE_FALLBACK") or overview.air_quality.pm2_5 is None
        is_weather_degraded = (
            weather_status in ("UPSTREAM_UNAVAILABLE", "OFFLINE_FALLBACK")
            or overview.weather.temperature_2m is None
        )
        hourly_pm25 = overview.air_quality.pm2_5 if (overview.air_quality.pm2_5 is not None and not is_degraded) else 45.0

        for item in request.original_schedule:
            # Parse start time hour (e.g. "07:00" -> 7)
            start_hour = 8
            try:
                parts = item.start_time.split(":")
                start_hour = int(parts[0])
            except Exception:
                start_hour = 8

            duration_hr = item.duration_minutes / 60.0

            # Early morning hours (6 to 9 AM) in Chennai suffer high particulate concentration due to thermal inversion
            is_morning_inversion = 6 <= start_hour <= 9

            if item.is_fixed:
                # User marked activity as fixed; cannot be rescheduled
                est_ambient = hourly_pm25 * (1.4 if is_morning_inversion else 0.8) if item.is_outdoor else hourly_pm25 * 0.6
                orig_item_exp = duration_hr * est_ambient
                original_exposure += orig_item_exp
                optimized_exposure += orig_item_exp
                new_start = item.start_time
                status = "preserved_fixed"
                note = "Preserved at original time: marked as fixed by user (e.g. school or office commitment)."
            elif item.is_outdoor:
                # Baseline exposure: duration * ambient PM2.5
                est_ambient = hourly_pm25 * (1.4 if is_morning_inversion else 0.8)
                orig_item_exp = duration_hr * est_ambient
                original_exposure += orig_item_exp

                if is_morning_inversion:
                    # Shift to clean air afternoon window (16:30) or move indoor
                    new_start = "16:30"
                    status = "shifted_to_clean_window"
                    note = "Shifted from morning thermal inversion (high PM2.5) to afternoon sea-breeze dispersion window."
                    opt_ambient = hourly_pm25 * 0.75
                    opt_item_exp = duration_hr * opt_ambient
                    optimized_exposure += opt_item_exp
                else:
                    new_start = item.start_time
                    status = "as_scheduled"
                    note = "Scheduled within a reasonable atmospheric mixing window."
                    optimized_exposure += orig_item_exp
            else:
                # Indoor activities benefit from building envelope filtration (~40% reduction)
                orig_item_exp = duration_hr * (hourly_pm25 * 0.6)
                original_exposure += orig_item_exp
                optimized_exposure += orig_item_exp
                new_start = item.start_time
                status = "as_scheduled"
                note = "Indoor activity protected by building envelope."

            optimized_activities.append(
                OptimizedActivity(
                    id=item.id,
                    activity_name=item.activity_name,
                    original_start_time=item.start_time,
                    recommended_start_time=new_start,
                    duration_minutes=item.duration_minutes,
                    location=item.location,
                    is_outdoor=item.is_outdoor,
                    is_fixed=item.is_fixed,
                    status=status,
                    exposure_mitigation_note=note,
                )
            )

        if original_exposure > 0:
            reduction_pct = round(((original_exposure - optimized_exposure) / original_exposure) * 100.0, 1)
        else:
            reduction_pct = 0.0

        extra_caveats: List[str] = []
        rationale_prefix = ""
        if is_degraded:
            rationale_prefix = "[Degraded Telemetry Notice: Live Open-Meteo air-quality data was unavailable; relative exposure indices use Chennai's normalized diurnal profile.] "
            extra_caveats.append("Live air-quality telemetry was unavailable (UPSTREAM_UNAVAILABLE); relative exposure indices reflect modeled diurnal ratios rather than live readings.")
        elif overview.is_stale:
            extra_caveats.append(f"Environmental context used stale cached telemetry ({overview.cache_age_seconds}s old) due to upstream rate-limiting.")

        if is_weather_degraded and not is_degraded:
            extra_caveats.append("Live meteorological telemetry was unavailable; schedule optimization used valid air-quality PM2.5 data without live weather readings.")
        elif is_weather_degraded and is_degraded:
            extra_caveats.append("Live meteorological telemetry was also unavailable during this request.")

        return DayReplanResponse(
            plan_id=str(uuid.uuid4()),
            engine_type="DETERMINISTIC_HEURISTIC_FALLBACK",
            member_name=request.profile.name,
            original_estimated_exposure_index=round(original_exposure, 1),
            optimized_estimated_exposure_index=round(optimized_exposure, 1),
            exposure_reduction_percentage=max(0.0, reduction_pct),
            clean_air_windows_identified=[
                "14:00 - 17:30 (Afternoon Thermal Convection & Coastal Dispersion Window)",
                "11:00 - 13:00 (Midday Boundary Layer Height Peak)"
            ],
            optimized_schedule=optimized_activities,
            rationale=(
                f"{rationale_prefix}Adaptive day replanning identified early morning particulate peaks in Chennai. "
                f"Shifting outdoor activities away from 06:00-09:00 reduces cumulative inhaled fine particulates by approximately {reduction_pct:.0f}%."
            ),
            caveats=[
                "Assumes consistent atmospheric dispersion during predicted clean-air windows.",
                "Calculations represent relative environmental exposure indexes, not personal biological doses.",
                *extra_caveats,
            ],
        )


# Singleton AI Engine Service Instance
ai_engine_service = AIEngineService()
