# VAYUNEX AI — Chennai Air Quality API Feasibility Audit

## Overview
This directory contains the reproducible feasibility audit and verification suite for air quality data sources covering **Chennai, Tamil Nadu, India** (Latitude: `13.0827`, Longitude: `80.2707`, Timezone: `Asia/Kolkata`), developed for **VAYUNEX AI** as part of **Google PromptWars: Virtual 2026, Main Challenge 06**.

The audit rigorously evaluates data accessibility, response latency, authentication models, geographic relevance, pollutant metrics, and licensing across three primary architectural candidates:
1. **Central Pollution Control Board (CPCB) / Tamil Nadu Pollution Control Board (TNPCB)** — Primary Candidate (In-situ Ground Observations)
2. **OpenAQ (API v3)** — Secondary Candidate (Global Open In-situ Ground Aggregator)
3. **Open-Meteo (Air Quality API)** — Forecast Candidate (Copernicus CAMS Atmospheric Composition Model)

---

## Directory Structure
```
research/air-quality-api-audit/
├── README.md                 # Audit documentation and execution guide (this file)
├── api_audit.py              # Reproducible Python 3 audit and testing script
├── results.json              # Machine-readable test outcomes, latencies, and metrics
└── API_FEASIBILITY_REPORT.md # Comprehensive engineering feasibility and architecture report
```

---

## Technical Prerequisites

- **Python 3.10+** (tested on Python 3.14)
- **HTTP Client Library**: `requests` (v2.32+)

### Installation
```bash
pip install requests
```

---

## Execution Instructions

### 1. Basic Run (Default Providers)
Run the automated audit script from the repository root:
```bash
python research/air-quality-api-audit/api_audit.py
```
Or navigate into the audit directory:
```bash
cd research/air-quality-api-audit
python api_audit.py
```

### 2. Testing OpenAQ with Authentication
OpenAQ API v3 strictly mandates an API key passed via the `X-API-Key` HTTP header. To test authenticated station and sensor retrieval:
```bash
# Windows PowerShell
$env:OPENAQ_API_KEY = "your_actual_openaq_api_key_here"
python research/air-quality-api-audit/api_audit.py

# Linux / macOS
export OPENAQ_API_KEY="your_actual_openaq_api_key_here"
python research/air-quality-api-audit/api_audit.py
```
> **Security Note:** If `OPENAQ_API_KEY` is not present, the script executes an unauthenticated probe, validates the 401 response structure, and reports `AUTHENTICATION_REQUIRED`. The script **never prints, logs, or commits credentials**.

### 3. CLI Arguments
- `--output` / `-o`: Custom path for output JSON (default: `results.json` in the script directory).
- `--timeout` / `-t`: HTTP connection and read timeout in seconds (default: `10.0`).

Example:
```bash
python research/air-quality-api-audit/api_audit.py --output ./custom_results.json --timeout 15.0
```

---

## Audit Decision Classifications

Each candidate is evaluated and assigned one of the following strict classifications:

| Classification | Definition |
| :--- | :--- |
| **`VERIFIED`** | Endpoint tested successfully with HTTP 200, valid JSON payload, non-null pollutant metrics, and validated freshness. |
| **`PARTIALLY_VERIFIED`** | Endpoint responded, but with partial pollutant coverage, elevated rate limiting (HTTP 429), or missing location data. |
| **`AUTHENTICATION_REQUIRED`** | Public endpoint connectivity verified, but access is gated by API keys/tokens not present in the execution environment. |
| **`PUBLIC_API_NOT_VERIFIED`** | Web portal is reachable and physical monitoring stations exist, but a supported public developer REST API was not established. Distinguishes public data availability from automated API integration availability. |
| **`UNAVAILABLE`** | Endpoint is completely offline, unreachable, or access violates terms of service. |
| **`NOT_TESTED`** | Candidate skipped or out of scope. |

---

## Key Verification Findings Summary

1. **CPCB / TNPCB (`PUBLIC_API_NOT_VERIFIED`)**:
   * The official CCR portal (`https://app.cpcbccr.com/ccr`) is reachable (`HTTP 200` in `0.653s`) and physical monitoring stations exist across Chennai (Velachery, Alandur, Manali, IIT Madras, etc.).
   * **A supported public developer REST API was not established.**
   * **Data availability is strictly distinguished from automated API integration availability**: data is publicly presented on web dashboards and manual downloads, but no documented, supported public REST API exists for machine ingestion.
   * Private internal AJAX endpoints exist on the dashboard, but in strict compliance with audit standards (*"Do not bypass authentication or use undocumented private endpoints"*), they cannot be used in production.
   * Alternative national portal (`data.gov.in`) suffers from frequent gateway timeouts (>10s) and lacks real-time SLAs.

2. **OpenAQ API v3 (`AUTHENTICATION_REQUIRED`)**:
   * API v3 endpoint (`https://api.openaq.org/v3/locations`) responded in `0.187s` with `HTTP 401 Unauthorized`.
   * OpenAQ v3 mandates an API key via the `X-API-Key` header.
   * **The HTTP 401 test validates authentication enforcement, but does not verify live Velachery sensor measurements or station metadata.**
   * Live station metadata and physical measurement retrieval are formally marked as **pending API key provisioning**. Without `OPENAQ_API_KEY` configured, data cannot be fabricated. Registration at `https://openaq.org/` is required to obtain a free key.

3. **Open-Meteo Air Quality API (`VERIFIED`)**:
   * Endpoint responded with `HTTP 200 OK` in `0.885s`.
   * Current readings are **MODEL-ESTIMATED CURRENT CONDITIONS** from Copernicus atmospheric chemistry simulations, **never physical ground measurements**.
   * Returned 120 hourly time steps (5-day horizon) across all 5 requested pollutants (`PM2.5`, `PM10`, `NO2`, `SO2`, `O3`) with **zero null values**, confirmed by `results.json`.
   * **Model Spatial & Temporal Resolution:** Driven by **Copernicus CAMS Global**, with approximately **0.4° (~45 km)** spatial resolution and **approximately 3-hourly underlying model resolution**.
   * **API Hourly Output Timestamps Clarification:**
     > The 120 hourly timestamps returned by the Open-Meteo API represent hourly output records. They must not be interpreted as 120 independent CAMS model updates. The underlying CAMS Global model has its own temporal resolution, documented separately as approximately 3-hourly.

---

## DATA CLASSIFICATION AND LIMITATIONS

To maintain scientific integrity and prevent misinformation, VAYUNEX AI enforces a strict three-tier classification:

1. **Observed Station Measurements:**
   * **Definition:** Observed Station Measurements are physical measurements reported by identified regulatory monitoring stations. The distance between the monitoring station and the user's selected location must be displayed separately. A nearby station reading does not automatically represent the user's exact exposure or local air quality. Representativeness depends on geography, nearby pollution sources, meteorological conditions, and station placement.
   * **Placement Rule:** Do not claim that a station reading represents the user's precise location.
   * **Source:** In-situ physical sensors (e.g. CPCB/TNPCB CAAQMS stations in Velachery, Alandur, IIT Madras; programmatically accessed via OpenAQ API v3 when authenticated).

2. **Model-Estimated Current Conditions:**
   * **Definition:** Synthetic simulation for the current hour derived from CAMS Global numerical atmospheric chemistry models.
   * **Representativeness:** Spatially smoothed across a ~45 km grid cell; reflects regional background air quality.
   * **Source:** Open-Meteo Air Quality API (`current` endpoint).

3. **Atmospheric Model Forecasts:**
   * **Definition:** Forward predictive simulations across subsequent hours and days (120-hour forecast horizon).
   * **Representativeness:** Regional grid cell scale (~45 km), output at hourly intervals from underlying ~3-hourly model updates.
   * **Source:** Open-Meteo Air Quality API (`hourly` endpoint).

> [!CAUTION]
> **EXPLICIT WARNING AGAINST DISPLAYING MODEL ESTIMATES AS LIVE MEASURED AQI:**
> Model-estimated current conditions must **NEVER** be displayed, reported, or badged as live measured AQI or ground-truth physical sensor measurements. Doing so conflates synthetic numerical simulations with real-world in-situ ground truth, masking hyper-local roadside pollution spikes and misleading public health advisories.

---

## Safe Integration Rule
> **CRITICAL ARCHITECTURAL BOUNDARY:**
> In accordance with environmental intelligence best practices, VAYUNEX AI strictly segregates **observed in-situ ground monitoring data** (physical CAAQMS sensors) from **atmospheric dispersion model forecasts and estimates** (Open-Meteo / CAMS). They must never be merged into a single measured value.

---

## Status
Final classification refinements completed. Air Quality API Feasibility Audit — Step 1 frozen.
