/**
 * VAYUNEX AI — Shared Frontend Type Definitions
 * Strict synchronization with FastAPI Pydantic schemas.
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface ResolvedGridCoordinates {
  latitude: number;
  longitude: number;
  elevation_meters?: number | null;
}

export interface StationInfo {
  id: string;
  name: string;
  neighborhood: string;
  zone: string;
  authority: string;
  latitude: number;
  longitude: number;
  station_type: string;
  pollutants_monitored: string[];
  data_source: string;
  verification_status: string;
  live_api_status: string;
  distance_km?: number | null;
}

export interface AirQualityCurrent {
  time: string;
  interval_seconds?: number | null;
  pm2_5?: number | null;
  pm10?: number | null;
  nitrogen_dioxide?: number | null;
  sulphur_dioxide?: number | null;
  ozone?: number | null;
  european_aqi?: number | null;
  us_aqi?: number | null;
  cpcb_category_estimate?: string | null;
}

export interface AirQualityHourlyForecast {
  time: string[];
  pm2_5: (number | null)[];
  pm10: (number | null)[];
  nitrogen_dioxide: (number | null)[];
  ozone: (number | null)[];
  european_aqi: (number | null)[];
  us_aqi: (number | null)[];
}

export interface WeatherCurrent {
  time: string;
  interval_seconds?: number | null;
  temperature_2m?: number | null;
  relative_humidity_2m?: number | null;
  apparent_temperature?: number | null;
  precipitation?: number | null;
  wind_speed_10m?: number | null;
  wind_direction_10m?: number | null;
  surface_pressure?: number | null;
  cloud_cover?: number | null;
  visibility?: number | null;
}

export interface WeatherHourlyForecast {
  time: string[];
  temperature_2m: (number | null)[];
  relative_humidity_2m: (number | null)[];
  apparent_temperature: (number | null)[];
  precipitation_probability: (number | null)[];
  precipitation: (number | null)[];
  wind_speed_10m: (number | null)[];
  wind_direction_10m: (number | null)[];
  cloud_cover: (number | null)[];
  visibility: (number | null)[];
}

export interface SafetyTriggerStatus {
  is_severe_protocol_active: boolean;
  trigger_type?: string | null;
  reason?: string | null;
  source_type: string;
}

export type TelemetryStatus = "LIVE" | "CACHED" | "STALE" | "UPSTREAM_UNAVAILABLE" | "OFFLINE_FALLBACK";

export interface EnvironmentalOverview {
  overview_timestamp: string;
  city: string;
  target_coordinates: Coordinates;
  air_quality: AirQualityCurrent;
  air_quality_data_classification: string;
  weather: WeatherCurrent;
  weather_data_classification: string;
  nearest_monitoring_station?: StationInfo | null;
  safety_trigger: SafetyTriggerStatus;
  cached: boolean;
  cache_ttl_remaining_seconds?: number | null;
  data_status?: TelemetryStatus;
  air_quality_data_status?: TelemetryStatus;
  weather_data_status?: TelemetryStatus;
  is_stale?: boolean;
  cache_age_seconds?: number | null;
  status_message?: string | null;
}

export interface HealthCheckResponse {
  status: string;
  service: string;
  version: string;
  uptime_seconds: number;
  environment: string;
  checks: Record<string, string>;
}

/* =========================================================================
   FEATURE 1: Family Guardian Intelligence Types
   ========================================================================= */

export type FamilyRole = "child" | "adult" | "elderly";
export type SensitivityLevel = "low" | "moderate" | "high" | "critical";

export interface FamilyMemberProfile {
  id: string;
  name: string;
  role: FamilyRole;
  age?: number | null;
  vulnerability_tags: string[];
  baseline_sensitivity: SensitivityLevel;
  activity_preference?: string;
}

export interface AIRecommendationRequest {
  family_member: FamilyMemberProfile;
  location?: string;
  latitude?: number;
  longitude?: number;
  planned_activity?: string;
  time_of_day?: string;
}

export interface AIRecommendationResponse {
  recommendation_id: string;
  engine_type: "GEMINI_LIVE" | "DETERMINISTIC_HEURISTIC_FALLBACK";
  title: string;
  summary: string;
  target_member_name: string;
  urgency: "low" | "advisory" | "high" | "critical";
  recommended_action: string;
  scientific_reason: string;
  expected_benefit: string;
  confidence: number;
  assumptions: string[];
  limitations: string[];
  supporting_environmental_context?: Record<string, any>;
  data_timestamp: string;
  medical_disclaimer: string;
}

/* =========================================================================
   FEATURE 2: AI Adaptive Day Replanner Types
   ========================================================================= */

export interface ActivityItem {
  id?: string;
  activity_name: string;
  start_time: string; // HH:MM
  duration_minutes: number;
  location: string;
  is_outdoor: boolean;
  is_fixed: boolean;
}

export interface DayReplanRequest {
  profile: FamilyMemberProfile;
  original_schedule: ActivityItem[];
  constraints?: string[];
  target_date?: string;
}

export interface OptimizedActivity {
  id?: string;
  activity_name: string;
  original_start_time: string;
  recommended_start_time: string;
  duration_minutes: number;
  location: string;
  is_outdoor: boolean;
  is_fixed: boolean;
  status: "as_scheduled" | "shifted_to_clean_window" | "moved_indoor" | "curtailed" | "preserved_fixed";
  exposure_mitigation_note: string;
}

export interface DayReplanResponse {
  plan_id: string;
  engine_type: "GEMINI_LIVE" | "DETERMINISTIC_HEURISTIC_FALLBACK";
  member_name: string;
  original_estimated_exposure_index: number;
  optimized_estimated_exposure_index: number;
  exposure_reduction_percentage: number;
  clean_air_windows_identified: string[];
  optimized_schedule: OptimizedActivity[];
  rationale: string;
  caveats: string[];
  medical_disclaimer: string;
}

/* =========================================================================
   FEATURE 3: Personal Air Exposure Twin Types
   ========================================================================= */

export interface ExposureActivityInput {
  id?: string;
  activity_name: string;
  start_time: string; // HH:MM
  duration_minutes: number;
  is_outdoor: boolean;
  intensity: "low" | "moderate" | "high";
  location?: string;
}

export interface ActivityExposureResult {
  id?: string;
  activity_name: string;
  start_time: string;
  duration_minutes: number;
  is_outdoor: boolean;
  intensity: string;
  estimated_ambient_pm25: number;
  ventilation_rate_m3_h: number;
  estimated_intake_ug: number;
  percentage_of_daily_exposure: number;
  mitigation_tip: string;
}

export interface HourlyExposurePoint {
  hour: number;
  time_label: string;
  ambient_pm25: number;
  exposure_risk_level: "low" | "moderate" | "high" | "severe";
  dispersion_regime: string;
}

export interface ExposureEstimateRequest {
  member_name?: string;
  member_role?: FamilyRole;
  member_age?: number;
  activities: ExposureActivityInput[];
  latitude?: number;
  longitude?: number;
}

export interface ExposureEstimateResponse {
  calculation_id: string;
  timestamp: string;
  member_name: string;
  member_role: string;
  total_duration_hours: number;
  indoor_duration_hours: number;
  outdoor_duration_hours: number;
  outdoor_time_pct: number;
  indoor_time_pct: number;
  total_estimated_intake_ug: number;
  outdoor_intake_ug: number;
  indoor_intake_ug: number;
  outdoor_intake_pct: number;
  indoor_intake_pct: number;
  activity_breakdown: ActivityExposureResult[];
  hourly_trend: HourlyExposurePoint[];
  environmental_context: Record<string, any>;
  assumptions: string[];
  limitations: string[];
  scientific_disclaimer: string;
}

/* =========================================================================
   FEATURE 4: Community Clean-Air Radar Types
   ========================================================================= */

export type CommunityCategory =
  | "smoke_biomass"
  | "waste_burning"
  | "construction_dust"
  | "industrial_emission"
  | "traffic_congestion";

export type ReportStatus = "UNVERIFIED" | "UNDER_REVIEW" | "VERIFIED";

export type ReportOrigin = "SYNTHETIC_DEMO" | "CITIZEN_SUBMISSION" | "OFFICIAL_MONITORING";

export interface CommunityReportCreate {
  title: string;
  category: CommunityCategory;
  neighborhood: string;
  description: string;
  reporter_alias?: string;
  latitude?: number;
  longitude?: number;
}

export interface CommunityReportItem {
  id: string;
  title: string;
  category: CommunityCategory;
  category_label: string;
  neighborhood: string;
  description: string;
  timestamp: string;
  status: ReportStatus;
  report_origin: ReportOrigin;
  is_synthetic_demo: boolean;
  reporter_alias: string;
  reporter_type: "CITIZEN_REPORT" | "OFFICIAL_AUDIT" | "SYNTHETIC_SIMULATION";
  verification_evidence?: string | null;
  status_history?: string[];
  upvotes: number;
  latitude?: number | null;
  longitude?: number | null;
  is_official_regulatory_action: boolean;
}

export interface CommunityFeedResponse {
  total_count: number;
  unverified_count: number;
  under_review_count: number;
  verified_count: number;
  synthetic_demo_count: number;
  reports: CommunityReportItem[];
  data_mode: "LOCAL_IN_MEMORY_DEMO" | "SUPABASE_POSTGRES_LIVE";
  attribution_notice: string;
}

export type ActiveTab =
  | "overview"
  | "stations"
  | "family"
  | "replanner"
  | "exposure"
  | "community";
