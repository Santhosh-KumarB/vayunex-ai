# VAYUNEX AI — Chennai Weather & Forecast API Feasibility Audit

## Overview
This directory contains the reproducible feasibility audit and verification suite for weather and meteorological forecast data sources covering **Chennai, Tamil Nadu, India** (Latitude: `13.0827`, Longitude: `80.2707`, Timezone: `Asia/Kolkata`), developed for **VAYUNEX AI** as part of **Google PromptWars: Virtual 2026, Main Challenge 06 (Phase 2, Step 2)**.

The audit evaluates meteorological data accessibility, latency, forecast horizon, spatial and temporal resolution, authentication constraints, licensing, and environmental intelligence relevance across three candidates:
1. **Provider A (Primary Candidate): Open-Meteo Weather Forecast API** — Public Forecast API (Multi-model NWP blend).
2. **Provider B (Commercial Freemium Candidate): WeatherAPI.com** — Freemium Developer API.
3. **Provider C (Pay-As-You-Call Candidate): OpenWeather (One Call API 4.0)** — Modular Hyper-Local Timeline API.

> **CRITICAL ARCHITECTURAL BOUNDARY:**
> Phase 2, Step 1 (Air Quality API Feasibility Audit) is frozen in `research/air-quality-api-audit/`. Meteorological data evaluated here serves exclusively as **supporting context** for atmospheric dispersion, ventilation, and deposition. Weather data alone does **not** constitute direct evidence of air pollution concentration or particulate matter exposure.

---

## Directory Structure
```
research/weather-api-audit/
├── README.md                            # Audit execution guide and specifications (this file)
├── weather_audit.py                     # Reproducible Python 3 audit and testing script
├── results.json                         # Machine-readable empirical findings and metrics
└── WEATHER_API_FEASIBILITY_REPORT.md    # Detailed feasibility, use-case mapping, and architecture report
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
python research/weather-api-audit/weather_audit.py
```
Or navigate into the audit directory:
```bash
cd research/weather-api-audit
python weather_audit.py
```

### 2. Testing Authenticated Providers
To test authenticated queries for WeatherAPI.com or OpenWeather One Call 4.0:
```bash
# Windows PowerShell
$env:WEATHERAPI_KEY = "your_actual_weatherapi_key_here"
$env:OPENWEATHER_API_KEY = "your_actual_openweather_key_here"
python research/weather-api-audit/weather_audit.py

# Linux / macOS
export WEATHERAPI_KEY="your_actual_weatherapi_key_here"
export OPENWEATHER_API_KEY="your_actual_openweather_key_here"
python research/weather-api-audit/weather_audit.py
```
> **Security Note:** If environment variables are absent, the script safely probes unauthenticated endpoints, verifies the real `HTTP 401 Unauthorized` response code, and records `AUTHENTICATION_REQUIRED`. The script **never prints, logs, or commits API secrets**.

### 3. CLI Arguments
- `--output` / `-o`: Custom path for output JSON (default: `results.json` in the script directory).
- `--timeout` / `-t`: HTTP connection and read timeout in seconds (default: `10.0`).

Example:
```bash
python research/weather-api-audit/weather_audit.py --output ./custom_weather_results.json --timeout 15.0
```

---

## Audit Decision Classifications

Each candidate is evaluated and assigned one or more of the following classifications:

| Classification | Definition |
| :--- | :--- |
| **`VERIFIED_FOR_TESTING`** | Endpoint tested successfully with HTTP 200, valid JSON payload, non-null values across all required variables, and validated forecast horizon for non-commercial evaluation. |
| **`COMMERCIAL_ACCESS_REQUIRES_CONFIRMATION`** | Commercial deployment on the hosted cloud API requires contacting the provider to negotiate terms or obtain a commercial license, independent of open data rights. |
| **`PARTIALLY_VERIFIED`** | Endpoint responded, but with partial variable coverage, elevated rate limiting (HTTP 429), or missing location data. |
| **`AUTHENTICATION_REQUIRED`** | Public endpoint connectivity verified, but access requires API keys/tokens not configured in the execution environment. |
| **`NOT_VERIFIED`** | Specific requirement or claim (e.g. payment method mandates) cannot be verified from official public documentation. |
| **`UNAVAILABLE`** | Endpoint is offline, unreachable, or access violates terms of service. |
| **`NOT_TESTED`** | Candidate skipped or out of scope. |

---

## Summary of Empirical Audit Findings

| Candidate Provider | Target Role | HTTP Status | Measured Latency | Core Data Nature | Final Classifications |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Open-Meteo Weather** | Primary Candidate | `200 OK` | `0.683s` | Seamless NWP Multi-Model Blend | **`VERIFIED_FOR_TESTING`**<br>**`COMMERCIAL_ACCESS_REQUIRES_CONFIRMATION`** |
| **WeatherAPI.com** | Secondary Candidate | `401 Unauthorized` | `0.426s` | Station & NWP Aggregation | **`AUTHENTICATION_REQUIRED`** |
| **OpenWeather One Call 4.0** | Pay-as-you-call | `401 Unauthorized` | `0.204s` | Proprietary OWHL™ Model | **`AUTHENTICATION_REQUIRED`** |

### 1. Open-Meteo Weather Forecast API
* **Empirical Validation:** Returned `HTTP 200 OK` in `0.683s` with zero null values across 168 hourly time steps (7 full days) for all 11 required variables: `temperature_2m`, `relative_humidity_2m`, `apparent_temperature`, `precipitation_probability`, `precipitation`, `wind_speed_10m`, `wind_direction_10m`, `wind_gusts_10m`, `surface_pressure`, `cloud_cover`, `visibility`.
* **Current Weather Interval:** 900 seconds (15-minute interpolated model state).
* **Licensing & Access Distinctions:**
  1. *Free Hosted Access:* Strictly non-commercial, capped at 10,000 calls/day with soft concurrency limit of ~600 calls/min.
  2. *Commercial Hosted Access:* **COMMERCIAL_ACCESS_REQUIRES_CONFIRMATION**; commercial usage of Open-Meteo's hosted cloud infrastructure requires contacting Open-Meteo.
  3. *Data License:* Governed by **Creative Commons Attribution 4.0 International (CC BY 4.0)**, requiring attribution (*"Weather data by Open-Meteo.com"*). CC BY 4.0 does **not** automatically grant commercial rights to the hosted API.
  4. *Software License:* Backend source code is licensed separately under **AGPLv3** for self-hosted instances.

### 2. WeatherAPI.com
* **Empirical Validation:** Returned `HTTP 401 Unauthorized` in `0.426s` (code `1002`: *"API key is invalid or not provided"*).
* **Plan Quotas & Horizon:** Free tier offers 100,000 calls/month, with forecast horizon strictly capped at **3 days (72 hours)**. Commercial use is permitted on the free plan subject to official terms.
* **Attribution Requirement:** Free-plan users must credit WeatherAPI.com by name or brand logo as the source of the data.

### 3. OpenWeather (One Call API 4.0)
* **Empirical Validation:** Executed unauthenticated probe to gateway (`GET https://api.openweathermap.org/data/4.0/onecall?lat=13.0827&lon=80.2707`), returning `HTTP 401 Unauthorized` in `0.204s` (*"Please note that using One Call 4.0 requires a separate subscription to the One Call by Call plan"*).
* **Actual Endpoint Architecture:** Employs modular timeline endpoints (`current`, `timeline/1min`, `timeline/15min`, `timeline/1h`, `timeline/1day`, `alert/{id}`). These modular paths remain unverified live pending API key provisioning.
* **Pricing & Allowance Distinctions:**
  1. *Free Call Allowance:* First 1,000 API calls per day free under the "One Call by Call" plan.
  2. *Account Rate Limits:* Default daily account request limits and throttling thresholds are configured and documented separately from the 1,000 free-call allowance.
  3. *Overage Rate:* $0.0015 USD per additional billable call ($0.15 per 100 calls).
  4. *Credit-Card Registration Claim:* **NOT_VERIFIED**; official documentation does not definitively establish whether credit card registration is mandatory at initial registration or only upon incurring billable overages.
  5. *Pagination Nuance:* Long timeline queries return paginated batches where each page request counts as a separate billable call.

---

## DATA CLASSIFICATION AND LIMITATIONS

1. **Physical Weather Station Observations:**
   * Direct in-situ readings from calibrated meteorological instruments (e.g. IMD stations at Chennai Meenambakkam or Nungambakkam).
   * Proximity to the user must be evaluated separately; nearby airport station readings do not automatically reflect local street-level micro-climates.

2. **Model-Estimated Current Weather Conditions:**
   * Synthetic meteorological states calculated by assimilating Numerical Weather Prediction (NWP) model outputs, satellite retrievals, and surface analyses interpolated to coordinate grids.
   * Must never be described as physical ground thermometer readings.

3. **Atmospheric Weather Forecasts:**
   * Forward-looking numerical simulations predicting temperature, wind, pressure, humidity, and precipitation dynamics across future hours and days.

> [!IMPORTANT]
> **ENVIRONMENTAL INTELLIGENCE CONTEXTUAL BOUNDARY:**
> Weather variables (wind velocity/direction, relative humidity, barometric pressure, precipitation, planetary boundary layer height) serve strictly as **supporting context** for air pollution transport and dispersion. Weather data alone does NOT constitute direct evidence of air pollution concentration or particulate matter exposure. High wind speeds do not guarantee clean air (they can advect regional dust or transport industrial plumes), and high humidity does not directly determine particulate concentrations.

---

## Changelog
* **Initial Weather Audit (v1.0.0):** Empirical test execution across Open-Meteo (`200 OK`, `0.683s`), WeatherAPI (`401`, `0.426s`), and OpenWeather One Call 4.0 (`401`, `0.204s`).
* **Evidence Corrections (v1.1.0):**
  1. Open-Meteo commercial licensing decoupled from CC BY 4.0 data rights; dual-classified as `VERIFIED_FOR_TESTING` and `COMMERCIAL_ACCESS_REQUIRES_CONFIRMATION`; clarified that commercial hosted API access requires contacting Open-Meteo, distinct from AGPL software licensing.
  2. WeatherAPI attribution corrected to: *"Free-plan users must credit WeatherAPI.com by name or brand logo as the source of the data."*
  3. OpenWeather credit-card requirement revised to `NOT_VERIFIED`; clearly distinguished the 1,000 free-call daily allowance from separate account rate limits and $0.0015/call overage; accurately documented the modular timeline endpoint structure (`current`, `timeline/1min`, `timeline/15min`, `timeline/1h`, `timeline/1day`).
