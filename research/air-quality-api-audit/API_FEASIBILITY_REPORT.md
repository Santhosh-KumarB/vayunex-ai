# VAYUNEX AI — Chennai Air Quality API Feasibility & Data Quality Verification Report

**Author:** Senior Backend Engineer & API Integration Specialist, VAYUNEX AI  
**Event:** Google PromptWars: Virtual 2026, Main Challenge 06  
**Target Geography:** Chennai, Tamil Nadu, India (`13.0827° N, 80.2707° E`, Timezone: `Asia/Kolkata` / `UTC+05:30`)  
**Audit Execution Date:** November 23, 2026  
**Document Version:** 1.2.0 — Final Feasibility Assessment (Step 1 Frozen)  

---

## 1. Executive Summary

As part of the foundational engineering for **VAYUNEX AI** — an AI-powered Environmental Intelligence Platform designed to monitor, forecast, and mitigate air pollution — a comprehensive feasibility audit and empirical verification was conducted for Chennai, Tamil Nadu, India. 

The audit evaluated three candidate providers across live network reachability, API specifications, geographic station coverage, pollutant fidelity, data freshness, authentication constraints, licensing, and latency:
1. **Provider 1 (Primary Candidate — Ground Truth):** Central Pollution Control Board (CPCB) / Tamil Nadu Pollution Control Board (TNPCB) Continuous Ambient Air Quality Monitoring Network.
2. **Provider 2 (Secondary Candidate — In-Situ Aggregator):** OpenAQ API v3.
3. **Provider 3 (Forecast Candidate — Atmospheric Modeling):** Open-Meteo Air Quality API (Copernicus CAMS Global).

### Final Decision Matrix

| Candidate Provider | Candidate Role | HTTP Status | Measured Latency | Core Data Nature | Final Classification |
| :--- | :--- | :---: | :---: | :--- | :---: |
| **CPCB / TNPCB** | Primary Candidate | `200` (Web UI) | `0.653s` | Physical CAAQMS Ground In-Situ | **`PUBLIC_API_NOT_VERIFIED`** |
| **OpenAQ (API v3)** | Secondary Candidate | `401` (Auth) | `0.187s` | Aggregated Physical In-Situ | **`AUTHENTICATION_REQUIRED`** |
| **Open-Meteo** | Forecast Candidate | `200` (REST) | `0.885s` | ECMWF CAMS Numerical Simulation | **`VERIFIED`** |

### Key Audit Conclusions
* **CPCB Public API Status (`PUBLIC_API_NOT_VERIFIED`):** The CPCB Central Control Room web portal (`https://app.cpcbccr.com/ccr`) is reachable (`HTTP 200` in `0.653s`) and physical continuous monitoring stations exist throughout Chennai (e.g. Velachery, Alandur, IIT Madras, Manali). However, **a supported public developer REST API was not established**. There is a critical distinction between **data availability** (publicly viewable on the interactive web dashboard or via manual report downloads) and **automated API integration availability** (no documented public developer endpoints, OpenAPI contracts, or key-issuance mechanisms). Undocumented internal AJAX endpoints cannot be used under project integrity guidelines (*"Do not bypass authentication or use undocumented private endpoints"*).
* **OpenAQ Authentication Enforcement (`AUTHENTICATION_REQUIRED`):** OpenAQ API v3 connectivity was confirmed (`HTTP 401 Unauthorized` in `0.187s` without credentials). This empirical test verifies authentication enforcement (`X-API-Key` required), but **does not verify live Velachery sensor measurements or station metadata**. Live station metadata and physical measurement retrieval remain **pending API key provisioning**.
* **Open-Meteo Model Verification (`VERIFIED`):** The Open-Meteo Air Quality API returned `HTTP 200 OK` in `0.885s` with zero null values across 120 hourly intervals (5-day horizon) for all five target pollutants ($\text{PM}_{2.5}$, $\text{PM}_{10}$, $\text{NO}_2$, $\text{SO}_2$, $\text{O}_3$). Current values represent **model-estimated current conditions**, derived from Copernicus Atmosphere Monitoring Service (CAMS Global) atmospheric chemistry simulations, **never physical ground measurements**.

---

## 2. Technical Provider-by-Provider Findings

```
                                  VAYUNEX AI
                           Chennai Air Quality Ingestion
                                        │
           ┌────────────────────────────┼────────────────────────────┐
           ▼                            ▼                            ▼
     [Provider 1]                 [Provider 2]                 [Provider 3]
      CPCB / TNPCB                   OpenAQ                     Open-Meteo
   (app.cpcbccr.com)            (api.openaq.org)           (air-quality-api)
           │                            │                            │
   [Web Dashboard Only]         [REST API v3]               [REST API v1]
   - Portal Reachable (200 OK)  - Requires X-API-Key        - No Key Required
   - Stations Exist in Chennai  - 401 Unauthorized Tested   - CAMS Global Model
   - No Supported Public API    - Live Data Pending Key     - 120-Step Hourly Forecast
           │                            │                            │
           ▼                            ▼                            ▼
PUBLIC_API_NOT_VERIFIED      AUTHENTICATION_REQUIRED             VERIFIED
```

---

### Provider 1: CPCB / TNPCB (Continuous Ambient Air Quality Monitoring)
* **Official Web Resource:** `https://app.cpcbccr.com/ccr`
* **Authority:** Central Pollution Control Board (Govt. of India) & Tamil Nadu Pollution Control Board
* **Audit Latency:** `0.6534 seconds`
* **Audit HTTP Code:** `200` (HTML web page response)
* **Classification:** **`PUBLIC_API_NOT_VERIFIED`**

#### 1. Public Data-Access Options & API Investigation
CPCB manages India’s National Air Quality Monitoring Programme (NAMP) and the Continuous Ambient Air Quality Monitoring Systems (CAAQMS). Investigation of the public infrastructure revealed:
* **Web UI Dashboard Reachability:** The portal at `https://app.cpcbccr.com/ccr` is fully operational and reachable, responding with `HTTP 200 OK` in `0.653s`. It is a client-side Single Page Application (SPA built with Next.js/React) engineered for interactive citizen viewing and ad-hoc manual PDF/Excel report downloads.
* **Absence of Supported Public REST API:** CPCB does not publish or maintain an official developer portal, API gateway, publicly accessible REST API, or public OpenAPI/Swagger specification.
* **Data Availability vs. Automated API Integration Availability:**
  * *Data Availability:* **Verified**. Air quality observations from physical stations across Chennai are continuously collected and presented on public web pages.
  * *Automated API Integration Availability:* **Not Verified / Not Provided**. No supported developer REST API exists for direct backend machine-to-machine ingestion.
* **Undocumented Private Endpoints:** While the web client communicates with backend microservices via internal AJAX endpoints, these endpoints:
  1. Are unversioned, undocumented, and subject to abrupt breaking changes without notice.
  2. Implement dynamic anti-scraping mechanisms and browser session tokens.
  3. Lack service-level agreements (SLAs) or uptime guarantees.
  4. Explicitly violate the audit mandate: *"Do not bypass authentication or use undocumented private endpoints."*
* **Open Government Data (data.gov.in) Platform:** CPCB periodically publishes bulk datasets to `data.gov.in`. However, live testing of the `api.data.gov.in` catalog endpoint resulted in consistent **HTTPS read timeouts (`ReadTimeout > 10s`)**, confirming that it is unsuitable for real-time automated ingestion into VAYUNEX AI.

#### 2. Chennai Station Discovery & Pollutant Matrix
CPCB/TNPCB operates 9+ continuous monitoring stations distributed across the Chennai metropolitan area:

| Station Identifier | Location / Neighborhood | Administrative Body | Approx. Coordinates | Key Monitored Parameters |
| :--- | :--- | :--- | :---: | :--- |
| **Velachery Res. Area** | Adyar / Velachery Residential Belt | CPCB | `13.0052° N, 80.2398° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{NO}_2, \text{SO}_2, \text{CO}, \text{O}_3, \text{NH}_3$ |
| **Alandur Bus Depot** | Alandur Transit Corridor | CPCB / TNPCB | `13.0044° N, 80.2015° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{NO}_2, \text{SO}_2, \text{CO}, \text{O}_3$ |
| **Manali Industrial Area** | North Chennai Industrial Zone | CPCB / TNPCB | `13.1650° N, 80.2580° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{SO}_2, \text{NO}_x, \text{Benzene}, \text{CO}$ |
| **Manali Village** | North Chennai Suburban | TNPCB | `13.1700° N, 80.2600° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{NO}_2, \text{SO}_2, \text{CO}$ |
| **IIT Madras** | Guindy / Sardar Patel Road | CPCB | `12.9915° N, 80.2337° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{NO}_2, \text{O}_3, \text{CO}, \text{Met}$ |
| **Kodungaiyur** | Tondiarpet / Kodungaiyur | TNPCB | `13.1367° N, 80.2642° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{NO}_2, \text{SO}_2, \text{CO}$ |
| **Perungudi** | OMR IT Corridor / Perungudi | TNPCB | `12.9667° N, 80.2450° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{NO}_2, \text{SO}_2, \text{CO}$ |
| **Royapuram** | Coastal / North Chennai Port | TNPCB | `13.1118° N, 80.2974° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{NO}_2, \text{SO}_2, \text{CO}$ |
| **Arumbakkam** | Central Chennai Transit | TNPCB | `13.0719° N, 80.2114° E` | $\text{PM}_{2.5}, \text{PM}_{10}, \text{NO}_2, \text{SO}_2, \text{CO}$ |

#### 3. Timestamps & Data Freshness
* Sampling interval on physical sensors: 15-minute continuous logging.
* Public web portal presentation: 1-hour rolling average, published with a typical latency lag of 30 to 75 minutes.

---

### Provider 2: OpenAQ (API v3)
* **Official Documentation:** `https://docs.openaq.org/`
* **API Base URL:** `https://api.openaq.org/v3/`
* **Audit Latency:** `0.1865 seconds`
* **Audit HTTP Code:** `401 Unauthorized`
* **Classification:** **`AUTHENTICATION_REQUIRED`**

#### 1. Connectivity & Authentication Verification
A live HTTP GET request was executed against `https://api.openaq.org/v3/locations` targeting Chennai coordinates (`13.0827, 80.2707`, 25 km radius).
* **Observed Response:**
  ```json
  HTTP/1.1 401 Unauthorized
  Content-Type: application/json
  
  {
    "message": "Unauthorized. A valid API key must be provided in the X-API-Key header."
  }
  ```
* **Security Schema Analysis:** Inspection of OpenAQ's OpenAPI specification (`https://api.openaq.org/openapi.json`) confirmed the security definition:
  ```json
  "securitySchemes": {
    "APIKeyHeader": {
      "type": "apiKey",
      "in": "header",
      "name": "X-API-Key"
    }
  }
  ```
* **Environment Variable Verification:** The execution environment was checked for `OPENAQ_API_KEY`. The variable was not set (`None`).
* **Critical Scope Clarification:** The observed `HTTP 401` test strictly confirms API connectivity and authentication enforcement. **It does NOT verify live Velachery sensor measurements or station metadata.** In accordance with audit standards (*"Do not fabricate a successful result"*), live station metadata and measurement retrieval are formally marked as **pending API key provisioning**.

#### 2. Velachery Residential Area Station Architecture (API v3 Schema)
OpenAQ ingests CPCB and US State Department data across India. When authenticated, the querying workflow for Chennai and the Velachery station is structured as follows:

```
[Client Application]
        │
        │  GET /v3/locations?coordinates=13.0827,80.2707&radius=30000
        │  Header: X-API-Key: $OPENAQ_API_KEY
        ▼
[OpenAQ Location Engine]
        │
        ├──> Finds "Velachery Res. Area, Chennai - CPCB" (Lat: 13.0052, Lon: 80.2398)
        │    Extracts Location ID (e.g., location_id = XXXXX)
        │
        │  GET /v3/locations/{location_id}/latest
        │  Header: X-API-Key: $OPENAQ_API_KEY
        ▼
[OpenAQ Measurement Engine]
        │
        └──> Returns Discrete Sensor Telemetry (Pending API Key):
             - PM2.5 (µg/m³, physical ground sensor)
             - PM10  (µg/m³, physical ground sensor)
             - NO2   (µg/m³ or ppm, physical ground sensor)
             - SO2   (µg/m³ or ppm, physical ground sensor)
             - O3    (µg/m³ or ppm, physical ground sensor)
```

#### 3. Rate Limits & Licensing Terms
* **Free Tier Quotas:**
  * Rate limit: **60 requests per minute**, capped at **2,000 requests per hour**.
  * Tracking headers returned: `x-ratelimit-remaining`, `x-ratelimit-reset`, `x-ratelimit-used`.
  * Status code on limit breach: `HTTP 429 Too Many Requests`.
* **Licensing & Attribution:**
  * OpenAQ provides an open aggregation platform. Individual sensor data inherits the upstream provider's licensing terms (Government Open Data Policy / CPCB).
  * Commercial use is permitted provided that upstream provider attribution is retained and cited.

---

### Provider 3: Open-Meteo (Air Quality API)
* **Official Documentation:** `https://open-meteo.com/en/docs/air-quality-api`
* **API Test Endpoint:** `https://air-quality-api.open-meteo.com/v1/air-quality`
* **Audit Latency:** `0.8851 seconds`
* **Audit HTTP Code:** `200 OK`
* **Classification:** **`VERIFIED`**

#### 1. Empirical Request & Response Validation
A live HTTP GET request was executed with the exact coordinates of Chennai:
```
GET https://air-quality-api.open-meteo.com/v1/air-quality?
    latitude=13.0827&longitude=80.2707&
    current=pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,ozone&
    hourly=pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,ozone&
    timezone=Asia/Kolkata
```

#### 2. Coordinate Resolution & Metadata
* **Requested Target:** `13.0827° N, 80.2707° E`
* **Resolved Grid Node:** `13.1000° N, 80.3000° E` (Elevation: `12.0 m`)
* **Timezone Offset:** `Asia/Kolkata` (`+19800 s` / `UTC+05:30`)
* **Backend Processing Time:** `0.303 ms`
* **Current Timestamp:** `2026-11-23T19:30:00` (Local Chennai Time)

#### 3. Model-Estimated Current Conditions (Simulated)
> **IMPORTANT:** The values below represent **MODEL-ESTIMATED CURRENT CONDITIONS** from Copernicus atmospheric chemistry simulations, **never physical ground measurements**.

| Chemical Species | Requested Parameter | Model-Estimated Value | Unit of Measure | Null Check |
| :--- | :--- | :---: | :---: | :---: |
| Fine Particulate Matter | `pm2_5` | **5.7** | $\mu\text{g/m}^3$ | Passed (`false`) |
| Coarse Particulate Matter | `pm10` | **7.2** | $\mu\text{g/m}^3$ | Passed (`false`) |
| Nitrogen Dioxide | `nitrogen_dioxide` | **7.8** | $\mu\text{g/m}^3$ | Passed (`false`) |
| Sulphur Dioxide | `sulphur_dioxide` | **3.8** | $\mu\text{g/m}^3$ | Passed (`false`) |
| Ground-level Ozone | `ozone` | **52.0** | $\mu\text{g/m}^3$ | Passed (`false`) |

#### 4. 120-Hour Forecast Statistics (Chennai Domain)
As confirmed in `results.json`, the hourly forecast payload was validated across **120 consecutive hourly time steps** (from `2026-11-23T00:00` to `2026-11-27T23:00`):

| Pollutant Parameter | Total Steps | Null Steps | Min Forecast | Max Forecast | Mean Forecast |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **$\text{PM}_{2.5}$** | 120 | **0** | $2.40\ \mu\text{g/m}^3$ | $26.50\ \mu\text{g/m}^3$ | $6.94\ \mu\text{g/m}^3$ |
| **$\text{PM}_{10}$** | 120 | **0** | $3.50\ \mu\text{g/m}^3$ | $33.10\ \mu\text{g/m}^3$ | $8.90\ \mu\text{g/m}^3$ |
| **$\text{NO}_2$** | 120 | **0** | $2.20\ \mu\text{g/m}^3$ | $12.90\ \mu\text{g/m}^3$ | $6.24\ \mu\text{g/m}^3$ |
| **$\text{SO}_2$** | 120 | **0** | $2.10\ \mu\text{g/m}^3$ | $6.90\ \mu\text{g/m}^3$ | $4.22\ \mu\text{g/m}^3$ |
| **$\text{O}_3$** | 120 | **0** | $40.00\ \mu\text{g/m}^3$ | $80.00\ \mu\text{g/m}^3$ | $56.98\ \mu\text{g/m}^3$ |

**Missing Value Assessment:** **0 null values** across all $120 \times 5 = 600$ hourly data points.

#### 5. Atmospheric Chemistry Model, Spatial Resolution & Temporal Resolution
* **Underlying Model:** Copernicus Atmosphere Monitoring Service (**CAMS Global**), operated by the European Centre for Medium-Range Weather Forecasts (ECMWF).
* **Spatial Resolution:** **Approximately 0.4° (~45 km grid resolution)** in the global atmospheric composition domain.
* **Underlying Model Temporal Resolution:** Documented separately as **approximately 3-hourly** model forecast time steps (e.g. +0h, +3h, +6h, +9h, etc.).
* **API Hourly Output Timestamps & Explicit Clarification:**
  > The 120 hourly timestamps returned by the Open-Meteo API represent hourly output records. They must not be interpreted as 120 independent CAMS model updates. The underlying CAMS Global model has its own temporal resolution, documented separately as approximately 3-hourly.
* **Assimilated Inputs:** Satellite observations (MODIS AOD, Sentinel-5P TROPOMI), global anthropogenic emission inventories (CAMS-GLOB-ANT), and ECMWF IFS meteorological forecast fields.

#### 6. Usage Conditions, Licensing & Rate Limits
* **License:** **Creative Commons Attribution 4.0 International (CC BY 4.0)**.
* **Attribution Requirement:** Mandatory attribution: *"Air quality data provided by Open-Meteo under CC BY 4.0 (derived from Copernicus Atmosphere Monitoring Service)"*.
* **Rate Limits (Non-Commercial):**
  * **No API key required**.
  * Up to **10,000 API calls per day** free of charge.
  * Soft concurrency threshold of ~600 calls/minute.
* **Commercial Terms:** Commercial, revenue-generating, or customer-facing enterprise applications require a paid subscription key via `customer-api.open-meteo.com` (starts at €29/month).
* **Self-Hosting:** Open-Meteo's API backend is open source under **AGPLv3**, allowing self-hosted deployments via Docker if offline zero-dependency operation is desired.

---

## 3. DATA CLASSIFICATION AND LIMITATIONS

To maintain rigorous scientific and data integrity in VAYUNEX AI, data feeds are partitioned into three distinct tiers:

### Data Tier Taxonomy

#### 1. Observed Station Measurements
* **Core Definition:** Observed Station Measurements are physical measurements reported by identified regulatory monitoring stations. The distance between the monitoring station and the user's selected location must be displayed separately. A nearby station reading does not automatically represent the user's exact exposure or local air quality. Representativeness depends on geography, nearby pollution sources, meteorological conditions, and station placement.
* **Representativeness:** Do not claim that a station reading represents the user's precise location. Readings reflect localized micro-climates, source emissions, and meteorological dispersion around the station site.
* **Primary Providers:** CPCB / TNPCB CAAQMS network (e.g. Velachery, Alandur, IIT Madras, Manali), accessible programmatically via OpenAQ API v3 when authenticated.

#### 2. Model-Estimated Current Conditions
* **Core Definition:** Synthetic numerical simulations reflecting the current hourly atmospheric constituent concentrations derived from CAMS Global chemical transport models.
* **Representativeness:** Spatially averaged across a ~45 km regional grid cell (~0.4° resolution). Reflects broad regional atmospheric background rather than localized street-level emissions.
* **Primary Provider:** Open-Meteo Air Quality API (`current` endpoint).

#### 3. Atmospheric Model Forecasts
* **Core Definition:** Forward-looking chemical transport simulations predicting pollutant advection, chemical transformation, and boundary layer dynamics over subsequent hours and days (120-hour forecast horizon).
* **Representativeness:** Regional grid cell scale (~45 km). Output is formatted in 1-hour timestamps derived from underlying ~3-hourly model updates.
* **Primary Provider:** Open-Meteo Air Quality API (`hourly` endpoint).

### Critical Data Integrity Warning
> [!CAUTION]
> **EXPLICIT WARNING AGAINST DISPLAYING MODEL ESTIMATES AS LIVE MEASURED AQI:**
> Model-estimated current conditions (such as the `5.7 µg/m³` $\text{PM}_{2.5}$ reading from Open-Meteo) must **NEVER** be displayed, reported, or labeled as live measured AQI or physical ground-station observations.
> 
> **Why this matters for Chennai:**
> 1. **Spatial Smoothing:** An atmospheric model grid cell of ~45 km spans from the Bay of Bengal coastline across central Chennai into Kanchipuram and Tiruvallur districts. Localized, high-concentration emission plumes (e.g. heavy traffic along Sardar Patel Road in Velachery, port emissions in Royapuram, or industrial emissions in Manali) are averaged across the entire 2,000 $\text{km}^2$ grid cell.
> 2. **Public Health Risks:** Presenting a smoothed model estimate of $5.7\ \mu\text{g/m}^3$ as "live measured AQI" when a citizen is standing near a roadside monitoring station experiencing acute particulate spikes ($\text{PM}_{2.5} > 60\ \mu\text{g/m}^3$) presents dangerously misleading environmental intelligence.
> 3. **Architectural Enforcement:** VAYUNEX AI schemas must enforce distinct database tables and UI badges: `OBSERVED` (green/ground badge with explicit station name and distance in km) vs. `MODEL_ESTIMATE` (blue/forecast badge).

---

## 4. Risks, Edge Cases & Limitations

| Provider | Critical Operational Risks | Recommended Engineering Mitigation |
| :--- | :--- | :--- |
| **CPCB / TNPCB** | 1. Supported public developer REST API was not established.<br>2. Risk of IP blocking or CAPTCHA triggers if web scraping is attempted.<br>3. Frequent schema changes in frontend Next.js bundles.<br>4. data.gov.in gateway timeouts (>10s). | Do not scrape `app.cpcbccr.com`. Instead, ingest CPCB ground stations via authenticated OpenAQ v3 queries or evaluate manual bulk export pipelines for offline model calibration. |
| **OpenAQ** | 1. API key dependency: unauthenticated requests hard-fail with HTTP 401.<br>2. HTTP 401 confirms auth only; does not verify live Velachery sensor measurements.<br>3. Free tier rate limit (60 calls/min) can be exhausted during high concurrency. | 1. Provision and safely configure `OPENAQ_API_KEY`.<br>2. Cache station responses using Redis with a 30-minute TTL.<br>3. Monitor `x-ratelimit-remaining` response headers. |
| **Open-Meteo** | 1. Coarse spatial resolution (~45 km grid) cannot detect micro-climate or street-level variations in Chennai.<br>2. 120 hourly timestamps represent output records, not 120 independent model updates (model resolution is ~3-hourly).<br>3. Commercial licensing compliance required if VAYUNEX AI monetizes. | 1. Use Open-Meteo strictly for regional trend forecasting and multi-day lookaheads.<br>2. Never display model estimates as live measured AQI.<br>3. Train residual ML bias-correction models using ground-truth station observations from Velachery/Alandur once OpenAQ is authenticated. |

---

## 5. Architectural Recommendation for VAYUNEX AI

To deliver high-precision environmental intelligence for Chennai in **Google PromptWars 2026 (Challenge 06)**, VAYUNEX AI should implement a **Three-Tier Hybrid Data Architecture**:

```
                              VAYUNEX AI ARCHITECTURE
                                         
   [ Ground Truth Layer ]                       [ Predictive Layer ]
    OpenAQ API v3 Client                       Open-Meteo API Client
  (Requires OPENAQ_API_KEY)                    (CC BY 4.0 Attribution)
             │                                            │
             │ In-Situ Physical CAAQMS                    │ 120-Hour CAMS Forecast
             │ (Velachery, Alandur, Manali)               │ (PM2.5, PM10, NO2, SO2, O3)
             ▼                                            ▼
     ┌───────────────┐                            ┌───────────────┐
     │ In-Situ Store │                            │ Forecast Store│
     │  (OBSERVED)   │                            │  (PREDICTED)  │
     └───────┬───────┘                            └───────┬───────┘
             │                                            │
             └─────────────────────┬──────────────────────┘
                                   ▼
                   ┌───────────────────────────────┐
                   │    VAYUNEX AI Fusion Core     │
                   │                               │
                   │ • Bias-Correction Engine      │
                   │ • Micro-Climate Downscaling   │
                   │ • Citizen Alert Generation    │
                   └───────────────────────────────┘
```

### Ingestion Blueprint
1. **Tier 1 — Ground Truth Observation Ingestion (OpenAQ v3):**
   * Register a free developer API key at `https://openaq.org/`.
   * Export `OPENAQ_API_KEY` into VAYUNEX AI's backend environment (`.env` or secret manager).
   * Poll Chennai stations (Velachery Res. Area, Alandur, IIT Madras) every 60 minutes.
   * Store as immutable ground observations with source attribution (`source: "CPCB/TNPCB via OpenAQ"`).
   * In all user-facing interfaces, display the exact physical distance between the reporting station and the user's location.

2. **Tier 2 — Synoptic Forecast Ingestion (Open-Meteo):**
   * Query `https://air-quality-api.open-meteo.com/v1/air-quality` every 6 hours for Chennai coordinates.
   * Ingest 120-hour forecast trajectories for all 5 species.
   * Clearly label stored records as `MODEL_ESTIMATE` / `FORECAST`.

3. **Tier 3 — AI/ML Downscaling & Fusion Engine:**
   * Compute error residuals between CAMS model forecasts and Velachery physical sensor observations.
   * Apply localized spatial downscaling to model how Chennai's coastal sea breeze and urban corridors modulate air quality.

---

## 6. Audit Sign-Off & Changelog

### Audit Lifecycle Status: STEP 1 FROZEN

### Formal Changelog:
* **Initial Audit (v1.0.0):** Empirical testing across CPCB (HTML 200), OpenAQ (HTTP 401), and Open-Meteo (HTTP 200 with 120 hourly forecast records).
* **Classification Alignment (v1.1.0):** Updated CPCB classification to `PUBLIC_API_NOT_VERIFIED`, clarified OpenAQ authentication vs. measurement scope, renamed Open-Meteo readings to `MODEL-ESTIMATED CURRENT CONDITIONS`, and introduced `DATA CLASSIFICATION AND LIMITATIONS`.
* **Step 1 Refinements & Freeze (v1.2.0):**
  1. Refined Observed Station Measurement classification: removed universal 10 m–500 m radius claim, enforced separate distance display, and prohibited claiming that a station represents user's precise location.
  2. Clarified Open-Meteo temporal resolution: stated that 120 hourly timestamps represent output records rather than 120 independent model updates, documenting underlying ~3-hourly CAMS resolution.
  3. Synchronized `results.json`, `API_FEASIBILITY_REPORT.md`, and `README.md`.
  4. Final changelog entry recorded:
     > **"Final classification refinements completed. Air Quality API Feasibility Audit — Step 1 frozen."**
