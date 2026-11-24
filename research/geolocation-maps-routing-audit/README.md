# VAYUNEX AI — Geolocation, Maps & Routing API Feasibility Audit (Chennai)

This directory contains the technical feasibility audit, empirical probe scripts, and architectural evaluation of geolocation, mapping, geocoding, and routing providers for **VAYUNEX AI** (Phase 2, Step 3).

## 1. Audit Overview

- **Target City:** Chennai, Tamil Nadu, India
- **Reference Coordinates:** Latitude `13.0827° N`, Longitude `80.2707° E` (Chennai Central)
- **Timezone:** `Asia/Kolkata`
- **Supported VAYUNEX AI Features:**
  - User location detection & manual neighborhood selection
  - Nearby air-quality station discovery (geodesic distance calculations)
  - Clean Route Advisor (multi-modal routing, traffic awareness, environmental route comparison)
  - Distance calculation between user and monitoring stations (Haversine straight-line vs. road network)
  - Location-aware pollution recommendations
  - Community Clean-Air Radar

---

## 2. Directory Structure

```text
research/geolocation-maps-routing-audit/
├── README.md                              # Audit overview, execution guide, decision summary & changelog
├── GEOLOCATION_MAPS_ROUTING_REPORT.md     # In-depth architectural & feasibility audit report
├── geospatial_audit.py                    # Empirical test runner & probe execution script
└── results.json                           # Empirical benchmark results & metadata
```

---

## 3. Providers Evaluated

| Provider / Technology | API Version | Tested Endpoints | Empirical Status | Final Audit Classification | Free Tier / Cost Structure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Google Maps Platform** | Routes API v2 / Geocoding v1 | `computeRoutes`, `/maps/api/geocode/json` | HTTP 403 / HTTP 200 (`REQUEST_DENIED`) | `AUTHENTICATION_REQUIRED` | India Free Caps:<br>• 70,000 req/mo (Routes Essentials)<br>• ~35,000 req/mo (Routes Pro / Traffic)<br>• Two-Wheeler on Enterprise SKU (higher rate, distinct allowance). Live Chennai traffic and two-wheeler routing: `PENDING_VERIFICATION`. |
| **Mapbox** | Directions v5 / GL JS v3 / Geocoding v5 & v6 | `/directions/v5/mapbox/{profile}` | HTTP 401 (`Invalid Token`) | `AUTHENTICATION_REQUIRED` | • 50,000 free map loads/mo (GL JS)<br>• 100,000 free directions/mo<br>• 100,000 free temporary geocoding/mo (temporary only; permanent storage requires paid tier ~$4.00+/1k). Driving-traffic falls back to driving where traffic absent. Chennai traffic coverage: `PENDING_VERIFICATION`. |
| **OpenStreetMap Ecosystem** | Nominatim (v4) / OSRM (v5.27) | Reverse & Search Geocoding, OSRM Route Demo | HTTP 200 OK across all tested endpoints | `VERIFIED_FOR_CONTROLLED_TESTING`<br>`PUBLIC_INFRASTRUCTURE_UNSUITABLE_FOR_PRODUCTION` | Free open data (ODbL 1.0). Public Nominatim capped at 1 req/s AUP. OSRM demo server has 1 req/s guidance, no SLA or availability guarantees. Exact Chennai endpoint tested returned a driving route; walking/cycling availability on that endpoint is unverified. Self-hosting provides routing without per-request vendor charges, subject to infrastructure and operational costs (Southern India 350 MB PBF & 4–8 GB RAM are `UNVERIFIED_ESTIMATES`). |
| **Browser Geolocation API** | W3C Standard | `navigator.geolocation` | Standards & specification review (runtime browser testing pending app phase) | `STANDARDS_SPECIFICATION_REVIEWED` | Client-side native, zero API cost. Requires HTTPS and explicit user modal consent. Handles Code 1 (denied), Code 2 (unavailable), Code 3 (timeout). Mandatory manual neighborhood fallback. Precise coordinates must not be stored without justified purpose and consent. |

---

## 4. Prerequisites & Setup

### Environment
- Python 3.10+
- `requests` library

```powershell
pip install requests
```

### Environment Variables (Optional for Authenticated Runs)
To run authenticated evaluations against Google Maps Platform or Mapbox, configure the following environment variables:

```powershell
# Windows PowerShell
$env:GOOGLE_MAPS_API_KEY="AIzaSy..."
$env:MAPBOX_ACCESS_TOKEN="pk.eyJ1..."

# Command Prompt (cmd)
set GOOGLE_MAPS_API_KEY=AIzaSy...
set MAPBOX_ACCESS_TOKEN=pk.eyJ1...
```

*Note: If credentials are not set, the audit script executes unauthenticated probes that empirically verify authentication enforcement and error structures without leaking or requiring hardcoded credentials.*

---

## 5. Running the Audit Script

Run the automated audit script from the repository root:

```powershell
python research/geolocation-maps-routing-audit/geospatial_audit.py
```

The script:
1. Probes Google Maps Platform Geocoding and Routes API v2 endpoints.
2. Probes Mapbox Directions API v5.
3. Performs live reverse geocoding and forward search via OpenStreetMap Nominatim for Chennai locations.
4. Benchmarks routing across Chennai Central to Velachery via OSRM.
5. Computes the geodesic Haversine distance matrix for Chennai CAAQMS stations and calculates the route-specific urban road detour ratio.
6. Exports structured empirical results to `results.json`.

---

## 6. Key Scientific & Architectural Takeaways

### Clean Route Advisor Scientific Boundary
> **Core Principle:** A shorter or faster route is **not** automatically a lower-pollution route.
>
> True clean-route navigation requires simultaneous multi-source environmental evidence:
> 1. In-situ regulatory station readings along the corridor.
> 2. Real-time wind speed and advection directions (upwind vs. downwind dispersion).
> 3. Traffic congestion intensity and stop-and-go localized vehicular emissions.
> 4. Urban street-canyon geometry and tree canopy pollutant trapping.
>
> In the absence of dense corridor sensor meshes, routing outputs must be classified as an **Estimated Environmental Route Comparison** and never marketed as certified clean air.

### Chennai Urban Detour Ratio Analysis
- **Selected Origin:** Chennai Central (`13.0827° N, 80.2707° E`)
- **Selected Destination:** Velachery CAAQMS Station (`13.0052° N, 80.2398° E`)
- **Routing Profile:** Driving
- **Straight-line (Haversine) Distance:** **9.245 km**
- **Urban Road Driving Distance (OSRM):** **13.62 km**
- **Urban Detour Ratio:** **1.47x**
- **Scope & Context:** This 1.47x ratio is specific to the selected origin, destination, and driving profile; it **must not be generalized** to all Chennai journeys. Geographic features such as the Buckingham Canal, Cooum River bridges, suburban/MRTS railway lines, and arterial radial corridors are **plausible geographic contributors**, not proven causal measurements.

### Privacy & Data Minimization
- Geolocation review is based on W3C architectural standards and specification compliance (runtime browser environment testing is deferred to the application development phase).
- Location must **never** be requested automatically on initial landing; it requires an explicit user gesture (e.g. clicking "Locate Clean Air Near Me").
- Precise coordinates must **not be permanently stored** without a justified purpose and explicit user consent.
- Precision coordinates should be truncated to 2–3 decimal places (~100m to 1km resolution) for anonymous air quality lookups.
- A manual neighborhood selector (e.g. Velachery, T. Nagar, Adyar, Royapuram) is mandatory for users who deny browser location access, experience timeouts, or have position unavailable.

---

## 7. Audit Compliance & Integrity Statement

- **Phase 2, Step 1** (`research/air-quality-api-audit/`) remains **frozen and unmodified**.
- **Phase 2, Step 2** (`research/weather-api-audit/`) remains **frozen and unmodified**.
- No production application code or dependencies have been modified during this research step.
- All empirical data, HTTP statuses, and latencies reflect actual network responses verified on November 23, 2026.

---

## 8. Version Changelog

### v1.1.0-refined (November 23, 2026)
- **Mapbox:** Clarified that temporary geocoding cannot be permanently stored; documented separate permanent-geocoding permissions and pricing (~$4.00+/1k); evaluated Geocoding API v6 for forward-looking implementations; documented traffic-to-driving fallback; marked Chennai live traffic coverage as `PENDING_VERIFICATION`.
- **Google Maps:** Separated two-wheeler routing (`TWO_WHEELER` motorized) from bicycle routing (`BICYCLE` non-motorized); documented two-wheeler Enterprise SKU billing at higher rates; separated two-wheeler availability from traffic-aware routing capabilities without assuming identical SKUs or free monthly allowances; marked untested capabilities as `PENDING_VERIFICATION`.
- **OpenStreetMap & OSRM:** Corrected blanket demo server statements; clarified that the exact Chennai endpoint tested returned a driving route; marked walking and cycling profile availability on that specific endpoint as unverified; documented OSRM demo server's 1 req/s guidance and lack of availability guarantees; replaced "zero-cost unlimited routing" with "self-hosted open-source routing without per-request vendor API charges, subject to infrastructure and operational costs"; reclassified Southern India 4–8 GB RAM and 350 MB PBF estimates as `UNVERIFIED_ESTIMATES`.
- **Chennai Detour Analysis:** Explicitly noted that the 1.47x detour ratio is specific to the selected origin, destination, and driving profile, and not generalizable across all journeys; rephrased canal, river, and arterial road explanations as plausible geographic contributors rather than proven causal measurements.
- **Browser Geolocation:** Explicitly distinguished standards/specification review from actual browser runtime testing; preserved HTTPS and explicit modal consent requirements; detailed handling for permission denial, timeout, and position unavailable; reinforced data minimization (no persistent coordinate storage without justified purpose and consent).

### v1.0.0 (November 23, 2026)
- Initial Phase 2, Step 3 Geolocation, Maps & Routing API Feasibility Audit.
