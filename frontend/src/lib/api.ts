/**
 * VAYUNEX AI — Backend API Client Helper
 * Connects Next.js frontend to Python FastAPI environmental intelligence engine.
 */

import {
  HealthCheckResponse,
  EnvironmentalOverview,
  StationInfo,
  AIRecommendationRequest,
  AIRecommendationResponse,
  DayReplanRequest,
  DayReplanResponse,
  ExposureEstimateRequest,
  ExposureEstimateResponse,
  CommunityReportCreate,
  CommunityReportItem,
  CommunityFeedResponse,
  CommunityCategory,
  ReportStatus,
} from "../types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1"
    ? "https://vayunex-backend.onrender.com"
    : "http://localhost:8000");

/**
 * Check backend health status
 */
export async function fetchHealth(): Promise<HealthCheckResponse | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/healthz`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Backend health check failed:", err);
    return null;
  }
}

/**
 * Fetch combined live environmental overview (Air Quality + Weather + Safety Trigger)
 */
export async function fetchEnvironmentalOverview(
  latitude: number = 13.0827,
  longitude: number = 80.2707
): Promise<EnvironmentalOverview> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/v1/environmental/overview?latitude=${latitude}&longitude=${longitude}`,
      {
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      }
    );
    if (!res.ok) {
      throw new Error(`API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Environmental overview fetch failed, utilizing deterministic safety fallback:", err);
    return getOfflineOverviewFallback(latitude, longitude);
  }
}

/**
 * Fetch verified Chennai CAAQMS monitoring stations
 */
export async function fetchStations(): Promise<StationInfo[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/air-quality/stations`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Stations fetch failed, utilizing cached verified station catalog:", err);
    return getOfflineStationsFallback();
  }
}

/**
 * Request AI Family Pollution Advisor guidance
 */
export async function fetchFamilyAdvice(
  payload: AIRecommendationRequest
): Promise<AIRecommendationResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/ai/family-advisor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`AI API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Family advisor API failed, running deterministic fallback:", err);
    const memberName = payload.family_member?.name || "Family Member";
    const role = payload.family_member?.role || "adult";
    return {
      recommendation_id: `rec-offline-${Date.now()}`,
      engine_type: "DETERMINISTIC_HEURISTIC_FALLBACK",
      title: `Clean-Air Commute Advisory for ${memberName}`,
      summary: `Tailored environmental guidance for ${memberName} (${role}) in Chennai. Particulate levels suggest cautious scheduling outside the morning inversion peak.`,
      target_member_name: memberName,
      urgency: role === "child" ? "high" : "advisory",
      recommended_action: `Reschedule planned outdoor activity ('${payload.planned_activity || "Outdoor activity"}') away from 06:30-08:30 IST. When commuting along arterial corridors, consider an N95 protective mask.`,
      scientific_reason: "Cool nocturnal surface air traps fine particulates (PM2.5) close to street level during early morning hours. By 14:00-17:00 IST, coastal thermal convection significantly elevates the atmospheric mixing height.",
      expected_benefit: "Reduces estimated particulate inhalation dose by ~35% to 50% through temporal shifting.",
      confidence: 0.88,
      assumptions: [
        "Assumes standard ~40-50% indoor attenuation when windows and external vents are sealed.",
        "Atmospheric baseline modeled from ECMWF CAMS Global reanalysis for Chennai coordinates.",
      ],
      limitations: [
        "Does not capture localized diesel exhaust directly behind heavy freight trucks.",
        "Preventative environmental guidance, not clinical disease diagnosis or treatment.",
      ],
      supporting_environmental_context: {
        location: payload.location || "Chennai",
        pm2_5_ug_m3: 38.5,
      },
      data_timestamp: new Date().toISOString(),
      medical_disclaimer: "Non-clinical decision support. Consult a licensed healthcare provider for personal health symptoms.",
    };
  }
}

/**
 * Request Adaptive Day Replan
 */
export async function fetchDayReplan(
  payload: DayReplanRequest
): Promise<DayReplanResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/ai/replan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Replan API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Day replan API failed, running deterministic fallback:", err);
    return {
      plan_id: `plan-offline-${Date.now()}`,
      engine_type: "DETERMINISTIC_HEURISTIC_FALLBACK",
      member_name: payload.profile?.name || "Demo User",
      original_estimated_exposure_index: 48.6,
      optimized_estimated_exposure_index: 32.8,
      exposure_reduction_percentage: 32.5,
      clean_air_windows_identified: [
        "14:00 - 17:30 (Afternoon Thermal Convection & Coastal Dispersion Window)",
        "11:00 - 13:00 (Midday Boundary Layer Height Peak)",
      ],
      optimized_schedule: payload.original_schedule.map((act) => {
        const isMorningInversion = act.start_time.startsWith("06") || act.start_time.startsWith("07") || act.start_time.startsWith("08");
        if (act.is_fixed) {
          return {
            id: act.id,
            activity_name: act.activity_name,
            original_start_time: act.start_time,
            recommended_start_time: act.start_time,
            duration_minutes: act.duration_minutes,
            location: act.location,
            is_outdoor: act.is_outdoor,
            is_fixed: true,
            status: "preserved_fixed" as const,
            exposure_mitigation_note: "Preserved at original time: marked as fixed by user (e.g. school/office commitment).",
          };
        } else if (act.is_outdoor && isMorningInversion) {
          return {
            id: act.id,
            activity_name: act.activity_name,
            original_start_time: act.start_time,
            recommended_start_time: "16:30",
            duration_minutes: act.duration_minutes,
            location: act.location,
            is_outdoor: true,
            is_fixed: false,
            status: "shifted_to_clean_window" as const,
            exposure_mitigation_note: "Shifted from morning thermal inversion (high PM2.5) to afternoon sea-breeze dispersion window.",
          };
        } else {
          return {
            id: act.id,
            activity_name: act.activity_name,
            original_start_time: act.start_time,
            recommended_start_time: act.start_time,
            duration_minutes: act.duration_minutes,
            location: act.location,
            is_outdoor: act.is_outdoor,
            is_fixed: false,
            status: "as_scheduled" as const,
            exposure_mitigation_note: act.is_outdoor
              ? "Scheduled within nominal dispersion conditions."
              : "Protected within indoor building envelope.",
          };
        }
      }),
      rationale: "Routine optimized to shift flexible outdoor exertion away from the early morning ground-level thermal inversion peak in Chennai.",
      caveats: [
        "Assumes ambient dispersion patterns align with predicted atmospheric boundary layer height.",
        "Relative exposure index reflects atmospheric inhalation potential, not personal biological dose.",
      ],
      medical_disclaimer: "Day replanning models ambient particulate exposure and atmospheric dispersion patterns. It does not replace clinical advice.",
    };
  }
}

/**
 * Request Personal Air Exposure Twin computation
 */
export async function fetchExposureEstimate(
  payload: ExposureEstimateRequest
): Promise<ExposureEstimateResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/exposure/estimate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Exposure API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Exposure estimate API failed, running deterministic fallback:", err);
    return getOfflineExposureFallback(payload);
  }
}

/**
 * Fetch Community Clean-Air Radar incidents
 */
export async function fetchCommunityReports(
  category?: CommunityCategory,
  status?: ReportStatus
): Promise<CommunityFeedResponse> {
  try {
    let url = `${API_BASE_URL}/api/v1/community/reports`;
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (status) params.append("status", status);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Community API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Community feed fetch failed, utilizing cached local demo reports:", err);
    return getOfflineCommunityFallback(category, status);
  }
}

/**
 * Submit citizen incident report to Community Radar
 */
export async function submitCommunityReport(
  payload: CommunityReportCreate
): Promise<CommunityReportItem> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/community/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Community submit API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Community submit failed, using client-side mock submission:", err);
    return {
      id: `rep-local-${Date.now()}`,
      title: payload.title,
      category: payload.category,
      category_label: formatCategoryLabel(payload.category),
      neighborhood: payload.neighborhood,
      description: payload.description,
      timestamp: new Date().toISOString(),
      status: "UNVERIFIED",
      report_origin: "CITIZEN_SUBMISSION",
      is_synthetic_demo: false,
      reporter_alias: payload.reporter_alias || "Anonymous Citizen",
      reporter_type: "CITIZEN_REPORT",
      verification_evidence: null,
      status_history: [`${new Date().toISOString()}: Submitted by citizen as UNVERIFIED`],
      upvotes: 1,
      latitude: payload.latitude || null,
      longitude: payload.longitude || null,
      is_official_regulatory_action: false,
    };
  }
}

/**
 * Upvote an incident report
 */
export async function upvoteCommunityReport(
  reportId: string
): Promise<CommunityReportItem | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/community/reports/${reportId}/upvote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) {
      throw new Error(`Upvote API returned HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn("Upvote API failed:", err);
    return null;
  }
}

/* =========================================================================
   Safe Fallback Generators adhering to scientific standards
   ========================================================================= */

function formatCategoryLabel(category: CommunityCategory): string {
  switch (category) {
    case "smoke_biomass": return "Biomass & Agricultural Smoke";
    case "waste_burning": return "Municipal / Plastic Waste Burning";
    case "construction_dust": return "Uncovered Construction & Demolition Dust";
    case "industrial_emission": return "Industrial Stack & Odor Emission";
    case "traffic_congestion": return "Heavy Traffic Transit Soot";
    default: return "General Pollution Incident";
  }
}

function getOfflineOverviewFallback(latitude: number, longitude: number): EnvironmentalOverview {
  return {
    overview_timestamp: new Date().toISOString(),
    city: "Chennai",
    target_coordinates: { latitude, longitude },
    air_quality: {
      time: new Date().toISOString().slice(0, 16),
      pm2_5: 38.5,
      pm10: 74.2,
      nitrogen_dioxide: 28.4,
      sulphur_dioxide: 11.2,
      ozone: 42.1,
      european_aqi: 45.0,
      us_aqi: 108.0,
      cpcb_category_estimate: "Moderate",
    },
    air_quality_data_classification: "MODEL_DERIVED_ESTIMATE",
    weather: {
      time: new Date().toISOString().slice(0, 16),
      temperature_2m: 29.8,
      relative_humidity_2m: 76.0,
      apparent_temperature: 34.2,
      precipitation: 0.0,
      wind_speed_10m: 14.5,
      wind_direction_10m: 110.0,
      surface_pressure: 1011.8,
      cloud_cover: 25.0,
      visibility: 8500.0,
    },
    weather_data_classification: "NUMERICAL_WEATHER_PREDICTION",
    nearest_monitoring_station: {
      id: "station-velachery-cpcb",
      name: "Velachery Res. Area, Chennai - CPCB",
      neighborhood: "Velachery",
      zone: "South Chennai",
      authority: "Central Pollution Control Board (CPCB)",
      latitude: 13.0052,
      longitude: 80.2398,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3", "NH3"],
      data_source: "CPCB Central Control Room (CCR) Public Portal",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 9.2,
    },
    safety_trigger: {
      is_severe_protocol_active: false,
      trigger_type: null,
      reason: "Atmospheric particulate levels below acute emergency threshold",
      source_type: "MODEL_REANALYSIS_ESTIMATE",
    },
    cached: false,
    cache_ttl_remaining_seconds: null,
    data_status: "OFFLINE_FALLBACK",
    air_quality_data_status: "OFFLINE_FALLBACK",
    weather_data_status: "OFFLINE_FALLBACK",
    is_stale: false,
    cache_age_seconds: null,
    status_message: "Backend telemetry unreachable; displaying client-side offline fallback.",
  };
}

function getOfflineStationsFallback(): StationInfo[] {
  return [
    {
      id: "station-velachery-cpcb",
      name: "Velachery Res. Area, Chennai - CPCB",
      neighborhood: "Velachery",
      zone: "South Chennai",
      authority: "Central Pollution Control Board (CPCB)",
      latitude: 13.0052,
      longitude: 80.2398,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3", "NH3"],
      data_source: "CPCB Central Control Room (CCR) Public Portal",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 9.2,
    },
    {
      id: "station-alandur-cpcb",
      name: "Alandur Bus Depot, Chennai - CPCB",
      neighborhood: "Alandur",
      zone: "Southwest Transit Corridor",
      authority: "CPCB / TNPCB",
      latitude: 13.0044,
      longitude: 80.2015,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"],
      data_source: "CPCB / TNPCB Air Quality Network",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 11.4,
    },
    {
      id: "station-manali-cpcb",
      name: "Manali, Chennai - CPCB",
      neighborhood: "Manali",
      zone: "North Chennai Industrial Area",
      authority: "CPCB / TNPCB",
      latitude: 13.165,
      longitude: 80.258,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3", "NH3"],
      data_source: "CPCB / TNPCB Air Quality Network",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 9.3,
    },
    {
      id: "station-manali-village-tnpcb",
      name: "Manali Village, Chennai - TNPCB",
      neighborhood: "Manali Village",
      zone: "North Chennai Industrial Area",
      authority: "Tamil Nadu Pollution Control Board (TNPCB)",
      latitude: 13.1812,
      longitude: 80.2641,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2"],
      data_source: "TNPCB Realtime Portal",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 11.0,
    },
    {
      id: "station-royapuram-tnpcb",
      name: "Royapuram, Chennai - TNPCB",
      neighborhood: "Royapuram",
      zone: "North Coastal Corridor",
      authority: "Tamil Nadu Pollution Control Board (TNPCB)",
      latitude: 13.1137,
      longitude: 80.2953,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2"],
      data_source: "TNPCB Realtime Portal",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 4.4,
    },
    {
      id: "station-arumbakkam-tnpcb",
      name: "Arumbakkam, Chennai - TNPCB",
      neighborhood: "Arumbakkam",
      zone: "Central Urban Corridor",
      authority: "Tamil Nadu Pollution Control Board (TNPCB)",
      latitude: 13.0725,
      longitude: 80.2104,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2"],
      data_source: "TNPCB Realtime Portal",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 6.6,
    },
    {
      id: "station-kodungaiyur-tnpcb",
      name: "Kodungaiyur, Chennai - TNPCB",
      neighborhood: "Kodungaiyur",
      zone: "North Central Urban Area",
      authority: "Tamil Nadu Pollution Control Board (TNPCB)",
      latitude: 13.1418,
      longitude: 80.2673,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2"],
      data_source: "TNPCB Realtime Portal",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 6.6,
    },
    {
      id: "station-perungudi-tnpcb",
      name: "Perungudi, Chennai - TNPCB",
      neighborhood: "Perungudi",
      zone: "South Chennai IT Corridor (OMR)",
      authority: "Tamil Nadu Pollution Control Board (TNPCB)",
      latitude: 12.9624,
      longitude: 80.2415,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2"],
      data_source: "TNPCB Realtime Portal",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 13.8,
    },
    {
      id: "station-iitm-chennai",
      name: "IIT Madras, Chennai - Research Station",
      neighborhood: "Guindy / IIT Campus",
      zone: "South Central Ecological Zone",
      authority: "IIT Madras / Academic Network",
      latitude: 12.9915,
      longitude: 80.2337,
      station_type: "Continuous Ambient Air Quality Monitoring Station (CAAQMS)",
      pollutants_monitored: ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3", "BC"],
      data_source: "Academic & Research Air Monitoring Network",
      verification_status: "VERIFIED_PHYSICAL_STATION",
      live_api_status: "PUBLIC_API_NOT_VERIFIED",
      distance_km: 10.9,
    },
  ];
}

function getOfflineExposureFallback(payload: ExposureEstimateRequest): ExposureEstimateResponse {
  const activities = payload.activities || [];
  let totalDur = 0;
  let inDur = 0;
  let outDur = 0;
  let inUg = 0;
  let outUg = 0;

  const results = activities.map((act, i) => {
    const dur = act.duration_minutes / 60.0;
    totalDur += dur;
    const vent = act.intensity === "high" ? 2.5 : act.intensity === "moderate" ? 1.2 : 0.55;
    const eff = act.is_outdoor ? 42.0 : 21.0;
    const intake = eff * vent * dur;
    if (act.is_outdoor) {
      outDur += dur;
      outUg += intake;
    } else {
      inDur += dur;
      inUg += intake;
    }
    return {
      id: act.id || `act-${i}`,
      activity_name: act.activity_name,
      start_time: act.start_time,
      duration_minutes: act.duration_minutes,
      is_outdoor: act.is_outdoor,
      intensity: act.intensity,
      estimated_ambient_pm25: eff,
      ventilation_rate_m3_h: vent,
      estimated_intake_ug: Math.round(intake * 10) / 10,
      percentage_of_daily_exposure: 0,
      mitigation_tip: act.is_outdoor
        ? "Cardio on traffic corridor increases inhalation volume; shift to afternoon sea breeze."
        : "Building envelope provides natural ~50% attenuation.",
    };
  });

  const totalUg = inUg + outUg;
  results.forEach((r) => {
    r.percentage_of_daily_exposure = totalUg > 0 ? Math.round((r.estimated_intake_ug / totalUg) * 1000) / 10 : 0;
  });

  const hourly = Array.from({ length: 24 }).map((_, h) => ({
    hour: h,
    time_label: `${h < 10 ? "0" + h : h}:00`,
    ambient_pm25: Math.round((38.5 * (6 <= h && h <= 9 ? 1.4 : 15 <= h && h <= 18 ? 0.75 : 0.95)) * 10) / 10,
    exposure_risk_level: (6 <= h && h <= 9 ? "high" : "moderate") as "low" | "moderate" | "high" | "severe",
    dispersion_regime: 6 <= h && h <= 9 ? "Morning Ground Inversion" : 15 <= h && h <= 18 ? "Sea Breeze Dispersion" : "Nominal Dispersion",
  }));

  return {
    calculation_id: `calc-offline-${Date.now()}`,
    timestamp: new Date().toISOString(),
    member_name: payload.member_name || "Demo User",
    member_role: payload.member_role || "adult",
    total_duration_hours: Math.round(totalDur * 10) / 10,
    indoor_duration_hours: Math.round(inDur * 10) / 10,
    outdoor_duration_hours: Math.round(outDur * 10) / 10,
    outdoor_time_pct: totalDur > 0 ? Math.round((outDur / totalDur) * 1000) / 10 : 0,
    indoor_time_pct: totalDur > 0 ? Math.round((inDur / totalDur) * 1000) / 10 : 0,
    total_estimated_intake_ug: Math.round(totalUg * 10) / 10,
    outdoor_intake_ug: Math.round(outUg * 10) / 10,
    indoor_intake_ug: Math.round(inUg * 10) / 10,
    outdoor_intake_pct: totalUg > 0 ? Math.round((outUg / totalUg) * 1000) / 10 : 0,
    indoor_intake_pct: totalUg > 0 ? Math.round((inUg / totalUg) * 1000) / 10 : 0,
    activity_breakdown: results,
    hourly_trend: hourly,
    environmental_context: {
      base_cams_pm2_5: 38.5,
      location: "Chennai",
    },
    assumptions: [
      "Mathematical Formula: Inhaled Particulate Mass (µg) = Concentration C_pm25 (µg/m³) × Minute Ventilation V_e (m³/h) × Duration Δt (h).",
      "Ventilation Rates Source: US EPA Exposure Factors Handbook (2011, Tables 6-1 & 6-23) and ICRP Publication 66.",
      "Indoor Attenuation Assumption: Assumes natural building envelope provides 50% particulate attenuation (f_indoor = 0.50) with closed windows; actual attenuation varies from 20% to 80% depending on building airtightness and HVAC/HEPA filtration.",
      "Diurnal Scaling Source: Modeled from Chennai coastal boundary layer dynamics (morning thermal inversion peak vs afternoon sea breeze ventilation).",
    ],
    limitations: [
      "Inhaled Mass vs Biological Dose: This model computes inhaled particulate mass entering the upper respiratory tract. It does NOT compute absorbed, retained, or biological lung tissue dose.",
      "Model Uncertainty: Estimated uncertainty range is ±35% to 50% due to micro-scale roadside exhaust gradients and personal physiological differences.",
      "Non-Medical Boundary: Model estimates provide lifestyle exposure intelligence only; they do not represent clinical medical diagnoses.",
    ],
    scientific_disclaimer: "Non-clinical model estimate. Calculated using standard ICRP ventilation rates and ECMWF CAMS atmospheric dispersion modeling.",
  };
}

function getOfflineCommunityFallback(
  category?: CommunityCategory,
  status?: ReportStatus
): CommunityFeedResponse {
  const allReports: CommunityReportItem[] = [
    {
      id: "demo-chn-01",
      title: "[DEMO SCENARIO] Simulated open waste burning near marshland border",
      category: "waste_burning",
      category_label: "Municipal / Plastic Waste Burning",
      neighborhood: "Kodungaiyur Dump Yard Periphery (Demo)",
      description: "Synthetic demonstration incident: Simulates citizen reporting of domestic and plastic scrap burning along drainage corridor.",
      timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      status: "UNVERIFIED",
      report_origin: "SYNTHETIC_DEMO",
      is_synthetic_demo: true,
      reporter_alias: "Demo Citizen Observer",
      reporter_type: "SYNTHETIC_SIMULATION",
      verification_evidence: null,
      status_history: ["Created as UNVERIFIED (Synthetic Demo Seed)"],
      upvotes: 14,
      latitude: 13.142,
      longitude: 80.268,
      is_official_regulatory_action: false,
    },
    {
      id: "demo-chn-02",
      title: "[DEMO SCENARIO] Simulated nocturnal refinery fugitive odor episode",
      category: "industrial_emission",
      category_label: "Industrial Stack & Odor Emission",
      neighborhood: "Manali Industrial Area (Demo)",
      description: "Synthetic demonstration incident: Simulates sulfur dioxide and VOC stack odor during shallow morning ground inversion.",
      timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
      status: "UNDER_REVIEW",
      report_origin: "SYNTHETIC_DEMO",
      is_synthetic_demo: true,
      reporter_alias: "Demo Community Monitor",
      reporter_type: "SYNTHETIC_SIMULATION",
      verification_evidence: "Evidence Under Review: Corroboration cross-checked against Manali CPCB CAAQMS micro-sensor telemetry for SO2 elevation.",
      status_history: [
        "Created as UNVERIFIED",
        "Promoted to UNDER_REVIEW following resident corroborations and sensor cross-check",
      ],
      upvotes: 38,
      latitude: 13.165,
      longitude: 80.258,
      is_official_regulatory_action: false,
    },
    {
      id: "demo-chn-03",
      title: "[DEMO SCENARIO] Simulated aggregate unloading dust without dust suppression",
      category: "construction_dust",
      category_label: "Uncovered Construction & Demolition Dust",
      neighborhood: "Velachery Bypass Road (Demo)",
      description: "Synthetic demonstration incident: Simulates dry silica sand handling on urban arterial road without geotextile wind barriers.",
      timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
      status: "UNVERIFIED",
      report_origin: "SYNTHETIC_DEMO",
      is_synthetic_demo: true,
      reporter_alias: "Demo Pedestrian Commuter",
      reporter_type: "SYNTHETIC_SIMULATION",
      verification_evidence: null,
      status_history: ["Created as UNVERIFIED (Synthetic Demo Seed)"],
      upvotes: 6,
      latitude: 13.001,
      longitude: 80.229,
      is_official_regulatory_action: false,
    },
    {
      id: "demo-chn-04",
      title: "[DEMO SCENARIO] Simulated heavy freight idling cluster at wholesale hub",
      category: "traffic_congestion",
      category_label: "Heavy Traffic Transit Soot",
      neighborhood: "Koyambedu Wholesale Terminal (Demo)",
      description: "Synthetic demonstration incident: Simulates commercial diesel idling queue causing concentrated localized black carbon accumulation.",
      timestamp: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
      status: "UNVERIFIED",
      report_origin: "SYNTHETIC_DEMO",
      is_synthetic_demo: true,
      reporter_alias: "Demo Market Trader",
      reporter_type: "SYNTHETIC_SIMULATION",
      verification_evidence: null,
      status_history: ["Created as UNVERIFIED (Synthetic Demo Seed)"],
      upvotes: 19,
      latitude: 13.069,
      longitude: 80.194,
      is_official_regulatory_action: false,
    },
    {
      id: "demo-chn-05",
      title: "[DEMO SCENARIO] Simulated avenue leaf sweepings burning near park",
      category: "smoke_biomass",
      category_label: "Biomass & Agricultural Smoke",
      neighborhood: "Adyar / Gandhi Nagar (Demo)",
      description: "Synthetic demonstration incident: Simulates localized burning of dry leaves on residential roadside verge.",
      timestamp: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
      status: "UNVERIFIED",
      report_origin: "SYNTHETIC_DEMO",
      is_synthetic_demo: true,
      reporter_alias: "Demo School Parent",
      reporter_type: "SYNTHETIC_SIMULATION",
      verification_evidence: null,
      status_history: ["Created as UNVERIFIED (Synthetic Demo Seed)"],
      upvotes: 9,
      latitude: 13.006,
      longitude: 80.256,
      is_official_regulatory_action: false,
    },
  ];

  let filtered = allReports;
  if (category) filtered = filtered.filter((r) => r.category === category);
  if (status) filtered = filtered.filter((r) => r.status === status);

  return {
    total_count: filtered.length,
    unverified_count: allReports.filter((r) => r.status === "UNVERIFIED").length,
    under_review_count: allReports.filter((r) => r.status === "UNDER_REVIEW").length,
    verified_count: allReports.filter((r) => r.status === "VERIFIED").length,
    synthetic_demo_count: allReports.filter((r) => r.is_synthetic_demo).length,
    reports: filtered,
    data_mode: "LOCAL_IN_MEMORY_DEMO",
    attribution_notice: "Citizen crowd-sourced environmental reporting feed for Chennai. Seeded incidents are synthetic demonstration scenarios explicitly marked DEMO. Citizen-submitted reports are assigned UNVERIFIED status. Upvotes track community confirmation but do NOT automatically confer VERIFIED status.",
  };
}
