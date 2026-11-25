"""VAYUNEX AI — Personal Air Exposure Twin Computation Service.

Deterministic scientific exposure model:
- Utilizes live Open-Meteo / ECMWF CAMS atmospheric PM2.5 reanalysis.
- Applies diurnal boundary-layer scaling factors for Chennai coastal meteorology.
- Applies ICRP / US EPA physiological minute ventilation volumes (m³/h).
- Applies standard building envelope attenuation factors for indoor spaces (~50%).
- Full transparency: strictly marked as an estimated physical model, not in-vivo biological measurement.
"""

import uuid
from typing import List, Dict, Any
from datetime import datetime, timezone

from app.schemas.exposure import (
    ExposureActivityInput,
    ActivityExposureResult,
    HourlyExposurePoint,
    ExposureEstimateRequest,
    ExposureEstimateResponse,
)
from app.services.environmental import environmental_service


class ExposureTwinService:
    """Calculates deterministic particulate intake exposure estimates."""

    # Physiological minute ventilation volumes (m³/h) based on EPA Exposure Factors Handbook
    VENTILATION_RATES = {
        "child": {"low": 0.35, "moderate": 0.85, "high": 1.80},
        "adult": {"low": 0.55, "moderate": 1.20, "high": 2.50},
        "elderly": {"low": 0.50, "moderate": 1.05, "high": 2.00},
    }

    # Chennai diurnal boundary-layer PM2.5 dispersion scale factors
    DIURNAL_SCALE = {
        0: 0.90, 1: 0.90, 2: 0.90, 3: 0.92, 4: 0.95, 5: 1.10,
        6: 1.35, 7: 1.45, 8: 1.35, 9: 1.15, 10: 0.95, 11: 0.85,
        12: 0.80, 13: 0.80, 14: 0.75, 15: 0.75, 16: 0.75, 17: 0.80,
        18: 0.95, 19: 1.20, 20: 1.25, 21: 1.15, 22: 1.05, 23: 0.95,
    }

    DIURNAL_REGIMES = {
        6: "Morning Ground Inversion Peak",
        7: "Morning Ground Inversion Peak",
        8: "Morning Traffic Rush Stagnation",
        9: "Early Inversion Breakup",
        10: "Convective Boundary Layer Mixing",
        11: "Midday Solar Ventilation Window",
        12: "Midday Boundary Layer Maximum",
        13: "Convective Dispersion",
        14: "Afternoon Solar Convection",
        15: "Coastal Sea Breeze Ventilation Corridor",
        16: "Coastal Sea Breeze Dispersion Window",
        17: "Late Afternoon Sea Breeze Transition",
        18: "Dusk Transition Window",
        19: "Evening Traffic Re-inversion Peak",
        20: "Nocturnal Surface Cooling Inversion",
        21: "Nocturnal Boundary Layer Stagnation",
    }

    async def calculate_exposure(self, request: ExposureEstimateRequest) -> ExposureEstimateResponse:
        """Computes activity-by-activity and cumulative estimated particulate exposure."""
        overview = await environmental_service.get_overview(
            latitude=request.latitude,
            longitude=request.longitude,
        )

        pm25_raw = overview.air_quality.pm2_5
        aq_status = getattr(overview, "air_quality_data_status", overview.data_status)
        weather_status = getattr(overview, "weather_data_status", overview.data_status)
        is_degraded = aq_status in ("UPSTREAM_UNAVAILABLE", "OFFLINE_FALLBACK") or pm25_raw is None
        is_weather_degraded = (
            weather_status in ("UPSTREAM_UNAVAILABLE", "OFFLINE_FALLBACK")
            or overview.weather.temperature_2m is None
        )
        base_pm25 = pm25_raw if (pm25_raw is not None and not is_degraded) else 38.5
        role = request.member_role if request.member_role in self.VENTILATION_RATES else "adult"
        rates = self.VENTILATION_RATES[role]

        activity_results: List[ActivityExposureResult] = []
        total_duration_hours = 0.0
        indoor_duration_hours = 0.0
        outdoor_duration_hours = 0.0
        outdoor_intake_ug = 0.0
        indoor_intake_ug = 0.0

        # Step 1: Calculate raw intake per activity
        raw_intakes = []
        for act in request.activities:
            duration_hr = act.duration_minutes / 60.0
            total_duration_hours += duration_hr

            # Parse start hour
            try:
                hour = int(act.start_time.split(":")[0])
            except Exception:
                hour = 8

            scale = self.DIURNAL_SCALE.get(hour, 1.0)
            ambient_pm25 = base_pm25 * scale

            # Building envelope factor: 50% attenuation indoors
            eff_pm25 = ambient_pm25 if act.is_outdoor else (ambient_pm25 * 0.50)
            vent_rate = rates.get(act.intensity, rates["moderate"])

            # Intake in micrograms: Concentration (µg/m³) * Ventilation (m³/h) * Time (h)
            intake_ug = eff_pm25 * vent_rate * duration_hr

            if act.is_outdoor:
                outdoor_duration_hours += duration_hr
                outdoor_intake_ug += intake_ug
                if 6 <= hour <= 9:
                    tip = "Shift outside the 06:00-09:00 thermal inversion peak to reduce intake by up to 45%."
                elif act.intensity == "high":
                    tip = "High cardiac ventilation elevates deep lung particulate deposition; wear N95 on main roads."
                else:
                    tip = "Favorable dispersion corridor; maintain moderate exertion."
            else:
                indoor_duration_hours += duration_hr
                indoor_intake_ug += intake_ug
                tip = "Indoor space offers ~50% natural building attenuation. HEPA filtration can further reduce intake."

            raw_intakes.append({
                "act": act,
                "eff_pm25": eff_pm25,
                "vent_rate": vent_rate,
                "intake_ug": intake_ug,
                "tip": tip,
            })

        total_intake_ug = outdoor_intake_ug + indoor_intake_ug

        # Step 2: Format breakdown with percentage share
        for item in raw_intakes:
            share = (item["intake_ug"] / total_intake_ug * 100.0) if total_intake_ug > 0 else 0.0
            act = item["act"]
            activity_results.append(
                ActivityExposureResult(
                    id=act.id,
                    activity_name=act.activity_name,
                    start_time=act.start_time,
                    duration_minutes=act.duration_minutes,
                    is_outdoor=act.is_outdoor,
                    intensity=act.intensity,
                    estimated_ambient_pm25=round(item["eff_pm25"], 1),
                    ventilation_rate_m3_h=round(item["vent_rate"], 2),
                    estimated_intake_ug=round(item["intake_ug"], 1),
                    percentage_of_daily_exposure=round(share, 1),
                    mitigation_tip=item["tip"],
                )
            )

        # Step 3: Compute 24-hour diurnal trend curve
        hourly_trend: List[HourlyExposurePoint] = []
        for h in range(24):
            scale = self.DIURNAL_SCALE.get(h, 1.0)
            pm = round(base_pm25 * scale, 1)
            regime = self.DIURNAL_REGIMES.get(h, "Nighttime Boundary Layer Stagnation" if (h < 6 or h > 21) else "Nominal Dispersion")
            
            if pm >= 90.0:
                risk = "severe"
            elif pm >= 60.0:
                risk = "high"
            elif pm >= 30.0:
                risk = "moderate"
            else:
                risk = "low"

            hourly_trend.append(
                HourlyExposurePoint(
                    hour=h,
                    time_label=f"{h:02d}:00",
                    ambient_pm25=pm,
                    exposure_risk_level=risk,
                    dispersion_regime=regime,
                )
            )

        # Durations & intake percentages
        out_time_pct = (outdoor_duration_hours / total_duration_hours * 100.0) if total_duration_hours > 0 else 0.0
        in_time_pct = (indoor_duration_hours / total_duration_hours * 100.0) if total_duration_hours > 0 else 0.0
        out_intake_pct = (outdoor_intake_ug / total_intake_ug * 100.0) if total_intake_ug > 0 else 0.0
        in_intake_pct = (indoor_intake_ug / total_intake_ug * 100.0) if total_intake_ug > 0 else 0.0

        return ExposureEstimateResponse(
            calculation_id=str(uuid.uuid4()),
            timestamp=datetime.now(timezone.utc).isoformat(),
            member_name=request.member_name,
            member_role=request.member_role,
            total_duration_hours=round(total_duration_hours, 1),
            indoor_duration_hours=round(indoor_duration_hours, 1),
            outdoor_duration_hours=round(outdoor_duration_hours, 1),
            outdoor_time_pct=round(out_time_pct, 1),
            indoor_time_pct=round(in_time_pct, 1),
            total_estimated_intake_ug=round(total_intake_ug, 1),
            outdoor_intake_ug=round(outdoor_intake_ug, 1),
            indoor_intake_ug=round(indoor_intake_ug, 1),
            outdoor_intake_pct=round(out_intake_pct, 1),
            indoor_intake_pct=round(in_intake_pct, 1),
            activity_breakdown=activity_results,
            hourly_trend=hourly_trend,
            environmental_context={
                "data_status": overview.data_status,
                "air_quality_data_status": aq_status,
                "weather_data_status": weather_status,
                "is_stale": overview.is_stale,
                "cache_age_seconds": overview.cache_age_seconds,
                "degraded_mode": is_degraded,
                "weather_degraded": is_weather_degraded,
                "base_cams_pm2_5": None if is_degraded else pm25_raw,
                "reference_baseline_pm2_5": 38.5 if is_degraded else None,
                "temperature_2m": overview.weather.temperature_2m,
                "relative_humidity_2m": overview.weather.relative_humidity_2m,
                "wind_speed_10m": overview.weather.wind_speed_10m,
                "nearest_station": overview.nearest_monitoring_station.name if overview.nearest_monitoring_station else "Chennai Regional Grid",
            },
            assumptions=[
                "Mathematical Formula: Inhaled Particulate Mass (µg) = Concentration C_pm25 (µg/m³) × Minute Ventilation V_e (m³/h) × Duration Δt (h).",
                "Ventilation Rates Source: US EPA Exposure Factors Handbook (2011 Edition, Chapter 6, Tables 6-1 & 6-23) and ICRP Publication 66 (Human Respiratory Tract Model).",
                "Indoor Attenuation Assumption: Assumes natural building envelope provides 50% particulate attenuation (f_indoor = 0.50) with closed windows; actual attenuation varies from 20% to 80% depending on building airtightness, HVAC filtration, and HEPA air purifiers.",
                "Diurnal Scaling Source: Modeled from Chennai coastal boundary layer dynamics (nocturnal surface cooling inversion at 06:00-08:30 IST vs late afternoon sea breeze ventilation at 15:00-18:00 IST).",
            ],
            limitations=[
                "Inhaled Mass vs Biological Dose: This model computes inhaled particulate mass entering the upper respiratory tract. It does NOT compute absorbed, retained, or biological lung tissue dose.",
                "Model Uncertainty: Estimated uncertainty range is ±35% to 50% due to hyper-local roadside exhaust gradients, micro-scale wind eddies, and personal physiological respiration differences.",
                "Non-Medical Boundary: Model estimates provide lifestyle exposure intelligence only; they do not represent clinical medical diagnoses or in-vivo biomarker measurements.",
                *(
                    ["Degraded Telemetry Notice: Live Open-Meteo air-quality data was unavailable; calculations use a conservative Chennai reference baseline (38.5 µg/m³) rather than live measurements."]
                    if is_degraded
                    else (
                        [f"Stale Cache Notice: Environmental context used stale cached telemetry ({overview.cache_age_seconds}s old) due to upstream rate-limiting."]
                        if overview.is_stale
                        else []
                    )
                ),
                *(
                    ["Weather Telemetry Unavailable: Live meteorological data (temperature/humidity/wind) was unavailable; exposure calculations used valid air-quality PM2.5 data."]
                    if is_weather_degraded
                    else []
                ),
            ],
        )


exposure_twin_service = ExposureTwinService()
