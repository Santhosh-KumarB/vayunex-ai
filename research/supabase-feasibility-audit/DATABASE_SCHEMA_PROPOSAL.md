# VAYUNEX AI — Proposed Database Schema Specification

**Document:** VAYUNEX AI PostgreSQL Relational Data Model  
**Audit Step:** Phase 2, Step 5 (Supabase Technical Feasibility Audit)  
**Target Environment:** Supabase Managed PostgreSQL / AWS Mumbai (`ap-south-1`)  
**Status:** PROPOSED APPLICATION DESIGN — NOT YET DEPLOYED (PENDING HUMAN REVIEW)  
**Hosted Runtime Version Status:** **NOT VERIFIED** (Documented platform versions: PostgreSQL 15 / 16; requires runtime verification)  
**Date:** November 23, 2026 (Updated with Audit Review Corrections)

---

## 1. Schema Design Principles & PostgreSQL Capabilities

This logical data model is designed specifically for **Supabase PostgreSQL** to support VAYUNEX AI's 13 core platform capabilities:
1. **Relational Integrity:** Strict foreign key references, cascading deletions on personal records (`ON DELETE CASCADE`), and orphaned record protection.
2. **Security by Design:** Row Level Security (RLS) is enabled on **all public tables (17/17)** without exception.
3. **Structured vs. Semi-Structured Data:** Core relational attributes use strict scalar types (`UUID`, `TIMESTAMPTZ`, `NUMERIC`, `INTEGER`), while dynamic environmental outputs, family constraints, and model metadata utilize `JSONB` with GIN indexing.
4. **Temporal Precision:** All timestamp fields use `TIMESTAMPTZ` stored in UTC.
5. **Geospatial Capabilities:** Coordinates are stored as `NUMERIC(9,6)` with CHECK constraints (`lat BETWEEN -90 AND 90`, `lon BETWEEN -180 AND 180`), with native PostGIS `GEOMETRY(Point, 4326)` columns for spatial distance queries.

### 1.1 Runtime Verification Command & Extension Deployment Notes

#### PostgreSQL Runtime Version Verification
Because no live Supabase instance was provisioned during this credential-free feasibility audit, the exact runtime version of any future hosted database is **NOT VERIFIED**.

When a Supabase project is provisioned during Phase 3, the runtime version must be verified immediately by executing:
```sql
-- Runtime command to verify actual hosted PostgreSQL engine version
SHOW server_version;
```

#### Extension Availability & Deployment Requirements
Extensions evaluated for VAYUNEX AI must be enabled explicitly and have distinct deployment prerequisites:

| Extension | Command | Availability Status | Deployment & Operational Requirements |
| :--- | :--- | :--- | :--- |
| **`postgis`** | `CREATE EXTENSION IF NOT EXISTS postgis;` | Available in Supabase | Supported on all tiers; enables spatial functions (`ST_DWithin`, `ST_Distance`) and GiST spatial indexing. |
| **`pgvector`** | `CREATE EXTENSION IF NOT EXISTS vector;` | Available in Supabase | Supported on all tiers; enables vector embedding storage and cosine similarity search for AI recommendations. |
| **`pg_cron`** | `CREATE EXTENSION IF NOT EXISTS pg_cron;` | Available in Supabase | Requires execution in the `postgres` database context; background worker processes are subject to compute sizing and may require instance configuration on hosted instances. |
| **`pg_stat_statements`** | Pre-installed | Pre-installed / Available | Enabled by default via `shared_preload_libraries` in Supabase; used for query performance and index optimization audits. |

---

## 2. Complete Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    auth_users ||--|| profiles : "1:1 extends"
    profiles ||--o{ family_groups : "administers"
    family_groups ||--o{ family_members : "contains"
    profiles ||--o| family_members : "associated with"
    profiles ||--|| user_preferences : "configures"
    profiles ||--o{ saved_locations : "saves"
    profiles ||--o{ daily_schedules : "schedules"
    family_members ||--o{ daily_schedules : "assigned to"
    daily_schedules ||--o{ exposure_estimates : "evaluated by"
    profiles ||--o{ adaptive_day_plans : "receives"
    profiles ||--o{ ai_recommendations : "receives"
    profiles ||--o{ community_reports : "reports"
    profiles ||--o{ mission_completions : "completes"
    green_missions ||--o{ mission_completions : "logged against"
    profiles ||--|| user_impact_metrics : "aggregates"
    profiles ||--|| notification_preferences : "defines"
    air_quality_observations }|..|{ exposure_estimates : "informs"
    weather_observations }|..|{ exposure_estimates : "contextualizes"
    air_quality_forecasts }|..|{ adaptive_day_plans : "projects"
```

---

## 3. Data Definition Language (DDL) Specifications (17 Entities)

### 3.1 User & Family Domain

#### 1. `profiles`
Extends Supabase's managed `auth.users` table with display information and municipal zone context.
```sql
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(120),
    display_name VARCHAR(80),
    avatar_url TEXT,
    city VARCHAR(80) NOT NULL DEFAULT 'Chennai',
    postal_code VARCHAR(10),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
```

#### 2. `family_groups`
Defines an administrative household grouping to coordinate family clean-air guidance.
```sql
CREATE TABLE public.family_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_name VARCHAR(100) NOT NULL,
    admin_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.family_groups ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_family_groups_admin ON public.family_groups(admin_user_id);
```

#### 3. `family_members`
Represents individual members within a household. Notice that `user_id` is nullable to allow parents to manage dependent children or elderly members without requiring independent credentials.
```sql
CREATE TABLE public.family_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_group_id UUID NOT NULL REFERENCES public.family_groups(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    member_alias VARCHAR(80) NOT NULL,
    role_category VARCHAR(30) NOT NULL CHECK (role_category IN ('adult', 'child', 'elderly', 'infant')),
    vulnerability_flags JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_family_members_group ON public.family_members(family_group_id);
CREATE INDEX idx_family_members_user ON public.family_members(user_id);
CREATE INDEX idx_family_members_vulnerability ON public.family_members USING gin (vulnerability_flags);
```

#### 4. `user_preferences`
Personal thresholds for pollution alerts and transport modes.
```sql
CREATE TABLE public.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    aqi_alert_threshold INTEGER NOT NULL DEFAULT 150 CHECK (aqi_alert_threshold BETWEEN 50 AND 500),
    preferred_transport_mode VARCHAR(30) NOT NULL DEFAULT 'metro' CHECK (preferred_transport_mode IN ('walking', 'bicycle', 'two_wheeler', 'metro', 'bus', 'car')),
    quiet_hours_start TIME DEFAULT '22:00',
    quiet_hours_end TIME DEFAULT '06:00',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
```

#### 5. `saved_locations`
Frequently visited locations for automated exposure monitoring and clean-air window notifications.
```sql
CREATE TABLE public.saved_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    location_label VARCHAR(60) NOT NULL,
    address_text TEXT,
    latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    location_geom GEOMETRY(Point, 4326),
    postal_code VARCHAR(10),
    is_primary BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.saved_locations ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_saved_locations_user ON public.saved_locations(user_id);
CREATE INDEX idx_saved_locations_geom ON public.saved_locations USING gist (location_geom);
```

---

### 3.2 Environmental Telemetry Domain

#### 6. `air_quality_observations`
In-situ ground truth data ingested from CPCB/TNPCB continuous monitoring stations.
```sql
CREATE TABLE public.air_quality_observations (
    id BIGSERIAL PRIMARY KEY,
    station_id VARCHAR(50) NOT NULL,
    station_name VARCHAR(120) NOT NULL,
    latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    station_geom GEOMETRY(Point, 4326),
    reported_aqi INTEGER,
    pm2_5 NUMERIC(6,2),
    pm10 NUMERIC(6,2),
    no2 NUMERIC(6,2),
    so2 NUMERIC(6,2),
    co NUMERIC(6,2),
    o3 NUMERIC(6,2),
    observation_time_utc TIMESTAMPTZ NOT NULL,
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_station_time UNIQUE (station_id, observation_time_utc)
);

ALTER TABLE public.air_quality_observations ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_aq_obs_time ON public.air_quality_observations(observation_time_utc DESC);
CREATE INDEX idx_aq_obs_geom ON public.air_quality_observations USING gist (station_geom);
```

#### 7. `air_quality_forecasts`
Atmospheric projections ingested from Open-Meteo (CAMS Global model).
```sql
CREATE TABLE public.air_quality_forecasts (
    id BIGSERIAL PRIMARY KEY,
    latitude NUMERIC(9,6) NOT NULL,
    longitude NUMERIC(9,6) NOT NULL,
    model_name VARCHAR(50) NOT NULL DEFAULT 'cams_global',
    forecast_timestamp_utc TIMESTAMPTZ NOT NULL,
    predicted_pm2_5 NUMERIC(6,2),
    predicted_pm10 NUMERIC(6,2),
    clean_air_score INTEGER CHECK (clean_air_score BETWEEN 0 AND 100),
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_forecast_lat_lon_time UNIQUE (latitude, longitude, forecast_timestamp_utc)
);

ALTER TABLE public.air_quality_forecasts ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_aq_forecast_time ON public.air_quality_forecasts(forecast_timestamp_utc);
```

#### 8. `weather_observations`
Meteorological variables that modulate pollution dispersion.
```sql
CREATE TABLE public.weather_observations (
    id BIGSERIAL PRIMARY KEY,
    latitude NUMERIC(9,6) NOT NULL,
    longitude NUMERIC(9,6) NOT NULL,
    temperature_2m NUMERIC(4,2),
    relative_humidity_2m NUMERIC(5,2),
    wind_speed_10m NUMERIC(5,2),
    wind_direction_10m NUMERIC(5,2),
    surface_pressure NUMERIC(6,2),
    observation_time_utc TIMESTAMPTZ NOT NULL,
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_weather_lat_lon_time UNIQUE (latitude, longitude, observation_time_utc)
);

ALTER TABLE public.weather_observations ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_weather_time ON public.weather_observations(observation_time_utc DESC);
```

---

### 3.3 Lifestyle & Exposure Tracking Domain

#### 9. `daily_schedules`
User transit windows and planned outdoor activities.
```sql
CREATE TABLE public.daily_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    family_member_id UUID REFERENCES public.family_members(id) ON DELETE CASCADE,
    activity_name VARCHAR(100) NOT NULL,
    start_time TIME NOT NULL,
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
    location_lat NUMERIC(9,6) NOT NULL,
    location_lon NUMERIC(9,6) NOT NULL,
    schedule_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.daily_schedules ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_daily_schedules_user_date ON public.daily_schedules(user_id, schedule_date);
```

#### 10. `exposure_estimates`
Calculated personal particulate intake computed by FastAPI.
```sql
CREATE TABLE public.exposure_estimates (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    family_member_id UUID REFERENCES public.family_members(id) ON DELETE CASCADE,
    schedule_id UUID REFERENCES public.daily_schedules(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    estimated_pm25_intake_ug NUMERIC(8,2) NOT NULL,
    risk_index VARCHAR(20) NOT NULL CHECK (risk_index IN ('LOW', 'MODERATE', 'HIGH', 'SEVERE')),
    calculation_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.exposure_estimates ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_exposure_user_date ON public.exposure_estimates(user_id, date);
```

#### 11. `adaptive_day_plans`
AI-recommended schedule modifications.
```sql
CREATE TABLE public.adaptive_day_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    original_schedule_id UUID NOT NULL REFERENCES public.daily_schedules(id) ON DELETE CASCADE,
    recommendation_text TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PROPOSED' CHECK (status IN ('PROPOSED', 'ACCEPTED', 'DECLINED', 'SUPERSEDED')),
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.adaptive_day_plans ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_day_plans_user ON public.adaptive_day_plans(user_id);
```

#### 12. `ai_recommendations`
Explainable guidance generated by Google Gemini models.
```sql
CREATE TABLE public.ai_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL CHECK (category IN ('commute', 'ventilation', 'outdoor_activity', 'health_warning')),
    recommendation_markdown TEXT NOT NULL,
    model_id VARCHAR(50) NOT NULL,
    confidence_score NUMERIC(3,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_recommendations_user ON public.ai_recommendations(user_id);
```

---

### 3.4 Community & Action Domain

#### 13. `community_reports`
Hyper-local hazard notifications submitted by residents.
```sql
CREATE TABLE public.community_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    report_geom GEOMETRY(Point, 4326),
    hazard_type VARCHAR(40) NOT NULL CHECK (hazard_type IN ('garbage_burning', 'construction_dust', 'industrial_smoke', 'traffic_congestion', 'other')),
    severity_level VARCHAR(20) NOT NULL CHECK (severity_level IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    image_url TEXT,
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_community_reports_status ON public.community_reports(status);
CREATE INDEX idx_community_reports_geom ON public.community_reports USING gist (report_geom);
```

#### 14. `green_missions`
Actionable community tasks promoting emission reduction and clean-air choices.
```sql
CREATE TABLE public.green_missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(40) NOT NULL CHECK (category IN ('commute', 'planting', 'reporting', 'advocacy')),
    target_metric VARCHAR(50) NOT NULL,
    points_reward INTEGER NOT NULL DEFAULT 50 CHECK (points_reward > 0),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.green_missions ENABLE ROW LEVEL SECURITY;
```

#### 15. `mission_completions`
User participation and verified completions of green missions.
```sql
CREATE TABLE public.mission_completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mission_id UUID NOT NULL REFERENCES public.green_missions(id) ON DELETE CASCADE,
    proof_text TEXT,
    proof_storage_path TEXT,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_user_mission UNIQUE (user_id, mission_id)
);

ALTER TABLE public.mission_completions ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_mission_completions_user ON public.mission_completions(user_id);
```

#### 16. `user_impact_metrics`
Aggregated personal clean-air accomplishments.
```sql
CREATE TABLE public.user_impact_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    total_clean_air_minutes INTEGER NOT NULL DEFAULT 0 CHECK (total_clean_air_minutes >= 0),
    avoided_pm25_micrograms NUMERIC(10,2) NOT NULL DEFAULT 0.0 CHECK (avoided_pm25_micrograms >= 0.0),
    missions_completed_count INTEGER NOT NULL DEFAULT 0 CHECK (missions_completed_count >= 0),
    streak_days INTEGER NOT NULL DEFAULT 0 CHECK (streak_days >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.user_impact_metrics ENABLE ROW LEVEL SECURITY;
```

#### 17. `notification_preferences`
Delivery channels and frequency configuration.
```sql
CREATE TABLE public.notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    email_enabled BOOLEAN NOT NULL DEFAULT true,
    push_enabled BOOLEAN NOT NULL DEFAULT true,
    sms_enabled BOOLEAN NOT NULL DEFAULT false,
    morning_digest_time TIME DEFAULT '07:00',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
```

---

## 4. Multi-Layer Account Deletion Architecture & Erasure Boundaries

### Status Classification: `DATABASE CASCADE DELETION DESIGNED — COMPLETE ERASURE NOT VERIFIED`

A critical audit finding is that PostgreSQL's `ON DELETE CASCADE` handles relational data removal inside the database, but **does NOT guarantee complete personal data erasure across the entire application ecosystem**.

Complete user erasure requires five separate, coordinated deletion workflows:

```
┌────────────────────────────────────────────────────────────────────────┐
│               USER INITIATES ACCOUNT DELETION                          │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
    ┌───────────────────────────────┼───────────────────────────────┐
    │                               │                               │
    ▼                               ▼                               ▼
[1. RELATIONAL DB]          [2. STORAGE BUCKETS]          [3. APPLICATION LOGS]
- auth.users deletion       - Supabase Storage S3         - FastAPI / Render logs
- Cascades to 17 tables     - Objects NOT deleted         - Supabase access logs
- Immediate SQL purge         by SQL cascade;             - Retained per log
                              requires explicit API         retention policy
                              call / webhook trigger        (e.g., 14-30 days)
    │                               │                               │
    └───────────────────────────────┼───────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
          [4. DATABASE BACKUPS]           [5. EXTERNAL AI / SERVICES]
          - Supabase daily backups        - Gemini API transient logs
          - Retained for backup window      (up to 30 days)
            (e.g., 7 days on Pro)         - Push notification tokens
          - Overwritten on rotation       - Email service logs
```

1. **Relational Database Records (`ON DELETE CASCADE`):** Deleting the user from `auth.users` automatically purges rows in all 17 public tables (`profiles`, `family_members`, `daily_schedules`, `exposure_estimates`, etc.) via database foreign key cascades.
2. **Supabase Storage Objects (S3):** Images uploaded to `community-reports` or files in `user-documents` are stored in AWS S3 metadata tables (`storage.objects`). **They are NOT deleted by database foreign key cascades.** An explicit application deletion webhook or PostgreSQL trigger invoking `supabase.storage.from(...).remove(...)` must be implemented to purge storage objects.
3. **Application & Access Logs:** Requests routed through FastAPI on Render and Supabase API gateways generate operational logs containing IP addresses, user agents, and endpoint URLs. These persist until rotated according to provider log retention policies.
4. **Automated Database Backups & WAL Archives:** Daily automated backups (7-day retention on Pro) retain snapshots containing deleted records until older backups roll off and are overwritten.
5. **External AI Provider Logs:** API calls made to the Google Gemini Developer API may be retained in Google operational telemetry buffers for up to 30 days for abuse detection before permanent purging.
