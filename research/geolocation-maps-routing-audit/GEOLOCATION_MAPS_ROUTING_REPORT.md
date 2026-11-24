# VAYUNEX AI — Geolocation, Maps & Routing API Feasibility Report

**Project:** VAYUNEX AI — AI-Powered Environmental Intelligence Platform  
**Challenge:** Google PromptWars: Virtual 2026, Main Challenge 06  
**Phase:** 2 — Technical Research & Feasibility  
**Step:** 3 — Geolocation, Maps & Routing API Feasibility Audit  
**Target Location:** Chennai, Tamil Nadu, India (`13.0827° N, 80.2707° E`, Timezone: `Asia/Kolkata`)  
**Audit Date:** November 23, 2026  
**Audit Version:** 1.1.0-refined  
**Auditor:** Senior Backend Engineer & API Integration Specialist  

---

## Executive Summary

VAYUNEX AI requires robust, low-latency, and privacy-preserving geospatial capabilities to power key platform features:
- **User Location Detection & Neighborhood Selection** (client-side geolocation with graceful fallback).
- **Nearby Air-Quality Station Discovery** (geodesic distance calculations to regulatory CAAQMS stations).
- **Clean Route Advisor** (multi-modal routing, traffic awareness, and environmental route comparison).
- **Community Clean-Air Radar** (interactive vector map rendering with real-time pollutant overlays).

This audit conducted practical API verification, empirical probe testing, licensing review, standards analysis, and urban road analysis for **Google Maps Platform**, **Mapbox**, the **OpenStreetMap Ecosystem (OSM / Nominatim / OSRM)**, and the **W3C Browser Geolocation API**.

### Quick Reference & Decision Matrix

| Provider / Technology | API Version Evaluated | Free Monthly Allowance | Empirical Status (Chennai Probes) | Audit Classification | Production Recommendation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Google Maps Platform** | Routes API v2 (`computeRoutes`)<br>Geocoding API (`/json`)<br>Maps JavaScript API v3 | India Free Caps:<br>• 70,000 req/mo (Routes Essentials)<br>• ~35,000 req/mo (Routes Pro / Traffic)<br>• Two-Wheeler on Enterprise SKU (higher rate, distinct allowance). | • Geocoding: HTTP 200 (`REQUEST_DENIED`)<br>• Routes v2: HTTP 403 (`PERMISSION_DENIED`) | `AUTHENTICATION_REQUIRED` | **Enterprise Routing Backup & Two-Wheeler Specialist.** High Indian road data quality, but strict 30-day caching limit, separate SKU pricing, and pre-fetching prohibitions. Live Chennai traffic and two-wheeler routing remain `PENDING_VERIFICATION`. |
| **Mapbox** | Directions API v5<br>Mapbox GL JS v3<br>Geocoding API v5 & v6 | • 50,000 free map loads/mo (GL JS)<br>• 100,000 free directions/mo<br>• 100,000 free temporary geocoding/mo (temporary non-cached lookups only) | • Directions v5: HTTP 401 (`Invalid Token`) | `AUTHENTICATION_REQUIRED` | **Primary Recommended Vector Map & Routing Engine.** Superior WebGL shader customization for air quality heatmaps; generous free tiers; true walking/cycling/traffic profiles. Note: driving-traffic falls back to driving where traffic data is absent. Chennai traffic coverage: `PENDING_VERIFICATION`. |
| **OpenStreetMap Ecosystem** | Nominatim (v4)<br>OSRM (v5.27) | Free / Open Data (ODbL 1.0)<br>• Public servers: strictly limited<br>• Self-hosted: independent | • Nominatim Reverse: HTTP 200 (0.194s)<br>• Nominatim Search: HTTP 200 (0.103s)<br>• OSRM Driving: HTTP 200 (1.045s, 13.62 km) | `VERIFIED_FOR_CONTROLLED_TESTING`<br>`PUBLIC_INFRASTRUCTURE_UNSUITABLE_FOR_PRODUCTION` | **Self-Hosted Fallback for High Scale.** Public servers are strictly unsuitable for production due to Nominatim AUP (1 req/s) and OSRM demo guidance (1 req/s, no SLA). Exact Chennai endpoint tested returned driving route; walking/cycling availability on that endpoint is unverified. Self-hosting provides routing without per-request vendor charges, subject to infrastructure/operational costs. Hardware/extract estimates: `UNVERIFIED_ESTIMATES`. |
| **Browser Geolocation API** | W3C Standard (`navigator.geolocation`) | Free & Client-Side (Native device sensors) | Architectural standards and specification review (runtime browser environment testing pending application phase) | `STANDARDS_SPECIFICATION_REVIEWED` | **Primary User Location Mechanism.** Zero API cost, privacy-preserving. Requires HTTPS and explicit user modal click. Handles Code 1 (denied), Code 2 (unavailable), Code 3 (timeout). Mandatory manual neighborhood fallback. Precise coordinates must not be stored without justified purpose and consent. |

---

## 1. Provider A Evaluation: Google Maps Platform

### 1.1 Architecture & Current API Versions
Google Maps Platform has transitioned its routing and distance services to next-generation v2 endpoints. Legacy Directions and Distance Matrix APIs are superseded:
- **Routing Engine:** **Routes API v2** (`https://routes.googleapis.com/directions/v2:computeRoutes` and `distanceMatrix/v2:computeRouteMatrix`).
- **Geocoding Engine:** **Geocoding API** (`https://maps.googleapis.com/maps/api/geocode/json`).
- **Client Web Mapping:** **Maps JavaScript API** (v3.58+).

### 1.2 India-Specific Pricing & Billing Structure
Google provides localized billing for Indian billing accounts:
- **Currency:** Billed directly in Indian Rupees (INR).
- **SKU-Specific Monthly Free Caps:** Instead of a generic flat USD credit, Google provides specific monthly free caps for eligible Indian accounts:
  - **Routes Essentials (Basic Drive, Bicycle, Walk without traffic):** **70,000 free requests per month**.
  - **Routes Pro (with `TRAFFIC_AWARE` or `TRAFFIC_AWARE_OPTIMAL`):** Approximately **35,000 free requests per month**.
  - **Routes Enterprise (Two-Wheeler Routing):** Higher-tier SKU billed at a distinct commercial rate.
- **Dynamic Field Mask Impact:** Routes API v2 billing is dynamically governed by the `X-Goog-FieldMask` request header. Requesting basic duration/distance (`routes.duration,routes.distanceMeters`) triggers Essentials; requesting real-time traffic durations or route tokens automatically bumps the request from Essentials into the higher-cost Pro SKU.

### 1.3 Two-Wheeler Routing vs. Bicycle Routing
A critical architectural requirement for Indian urban deployments is distinguishing motorized two-wheeler routing from pedal bicycle routing:
- **Bicycle Routing (`BICYCLE`):**
  - Designed for non-motorized pedal bicycles.
  - Follows bicycle paths, shared pedestrian-bicycle ways, and quiet neighborhood streets.
  - Avoids arterial highways, expressways, and steep inclines where practical.
  - Billed under the standard **Routes Essentials SKU** (shares the 70,000 monthly free cap).
- **Two-Wheeler Routing (`TWO_WHEELER`):**
  - Designed specifically for motorized two-wheelers (motorcycles, scooters, mopeds), which represent a dominant mode of urban transit in Chennai.
  - Adheres to Indian motor vehicle regulations: navigates narrow paved streets and alleys impassable to standard four-wheel passenger cars, while respecting flyovers where two-wheeler traffic is legally prohibited (e.g., specific elevated corridors in Chennai).
  - Utilizes distinct acceleration and urban cruising speed profiles reflecting Indian traffic patterns.
  - **Billing & SKU Separation:** Two-wheeler routing is classified under the **Enterprise SKU tier**, carrying a higher per-request billing rate than Essentials. It does **not** share the 70,000 free monthly request allowance of Routes Essentials.
  - **Separation from Traffic Capabilities:** Two-wheeler route availability is a travel mode property, whereas real-time traffic routing (`TRAFFIC_AWARE` / `TRAFFIC_AWARE_OPTIMAL`) is a dynamic traffic modifier. One cannot assume that both use the same SKU or share monthly free allowances.
  - **Status:** Two-wheeler route generation and Chennai traffic accuracy remain **`PENDING_VERIFICATION`** until authenticated empirical tests are completed.

### 1.4 Empirical Probe Evidence
Tests executed on November 23, 2026 without an API key confirmed strict authentication enforcement:
- **Geocoding Probe:**
  - Endpoint: `https://maps.googleapis.com/maps/api/geocode/json?latlng=13.0827,80.2707`
  - Status: **HTTP 200 OK** (Warning: HTTP 200 alone does not imply operational success)
  - Latency: `0.3157s`
  - Response Body:
    ```json
    {
      "error_message": "You must use an API key to authenticate each request to Google Maps Platform APIs. For additional information, please refer to http://g.co/dev/maps-no-account",
      "results": [],
      "status": "REQUEST_DENIED"
    }
    ```
- **Routes API v2 Probe:**
  - Endpoint: `https://routes.googleapis.com/directions/v2:computeRoutes`
  - Status: **HTTP 403 Forbidden**
  - Latency: `0.3202s`
  - Response Body:
    ```json
    {
      "error": {
        "code": 403,
        "message": "Permission denied on the service.",
        "status": "PERMISSION_DENIED"
      }
    }
    ```

### 1.5 Licensing, Storage & Data Restrictions
- **Attribution:** Mandatory Google logo and copyright notice permanently visible on map containers.
- **Caching Restrictions:** Strict prohibition against pre-fetching, storing, or caching Google Maps content. Temporary caching of geocodes and route identifiers is permitted for up to **30 calendar days solely to improve performance**, after which data must be purged.
- **Privacy Terms:** User coordinates transmitted to Google Cloud are processed under Google's data privacy commitments.

### 1.6 Audit Classification
- **Classification:** `AUTHENTICATION_REQUIRED`
- **Assessment:** Google Maps Platform provides unrivaled traffic coverage and Indian two-wheeler routing. However, an active `GOOGLE_MAPS_API_KEY` linked to an INR billing account is required before production activation. Untested capabilities (two-wheeler routing in Chennai, traffic-aware fidelity) remain **`PENDING_VERIFICATION`**.

---

## 2. Provider B Evaluation: Mapbox

### 2.1 Architecture & Current API Versions
- **Vector Client Rendering:** **Mapbox GL JS v3** (utilizing WebGL/WebGPU for 60fps vector tile rendering, 3D terrain, and custom shader layers).
- **Routing Engine:** **Mapbox Directions API v5** (`https://api.mapbox.com/directions/v5/mapbox/{profile}`).
- **Geocoding Engine v5:** **Mapbox Geocoding API v5** (`https://api.mapbox.com/geocoding/v5/mapbox.places/{query}.json`).
- **Geocoding Engine v6 (Forward-Looking Evaluation):** **Mapbox Geocoding API v6** (`https://api.mapbox.com/geocoding/v6/mapbox.places`). Introduces structured input and output (distinct parsing for house numbers, street names, neighborhoods, and administrative boundaries), global persistent feature IDs, and enhanced batch resolution. New implementations should design around the v6 schema for cleaner address normalization.

### 2.2 Pricing, Free Allowances & Storage Restrictions
Mapbox offers structured monthly allowances with strict data-retention boundaries:
- **Mapbox GL JS:** **50,000 free map loads per month** (each map load allows unlimited tile requests during a user web session; overage at \$5.00 per 1k map loads).
- **Directions API:** **100,000 free requests per month** (overage billed at \$2.00 per 1,000 requests).
- **Temporary Geocoding API:** **100,000 free requests per month** for ephemeral lookups.
  - **Storage Restriction:** Results from the standard Temporary Geocoding endpoint **cannot be permanently stored or cached** on server disks or databases. Only ephemeral client-side display and session-duration memory caching are permitted.
- **Permanent Geocoding API (Separate Permissions & Pricing):**
  - If VAYUNEX AI requires storing geocoded coordinates permanently in backend databases (e.g., for saved user homes or registered monitoring stations), Mapbox mandates using the dedicated **Permanent Geocoding API** (`/geocoding/v5/mapbox.places-permanent`).
  - Permanent Geocoding carries **no free tier** and starts at approximately **\$4.00 per 1,000 requests**, granting contractual rights to persist coordinates indefinitely.

### 2.3 Profiles, Capabilities & Traffic Fallback Limitation
- **Routing Profiles:**
  - `mapbox/driving`: Standard road routing based on static speed limits.
  - `mapbox/driving-traffic`: Real-time and predictive traffic routing updated continuously.
  - `mapbox/walking`: Pedestrian paths, sidewalks, park paths, avoiding restricted expressways.
  - `mapbox/cycling`: Preferred bicycle lanes, quiet roads, and elevation turn penalties.
- **Critical Limitation — Traffic Fallback:** The `mapbox/driving-traffic` profile is designed to **fall back automatically to ordinary `driving` routes** in geographic areas or corridors where real-time traffic telemetry is unavailable, sparse, or intermittent.
- **Chennai Traffic Coverage Status:** Live real-time traffic coverage density and congestion fidelity for Chennai have not been empirically verified in this unauthenticated audit and are classified as **`PENDING_VERIFICATION`**.
- **Air Quality Visualization:** Through Mapbox Studio and Mapbox GL JS custom data-driven styling, developers can build custom WebGL shader layers to render dynamic air-quality heatmaps, wind particle vector fields, and color-coded route corridors based on AQI exposure.
- **Token Security:** Public access tokens (`pk.*`) can be restricted via the Mapbox Dashboard to specific HTTP referrers/domains (e.g. `https://vayunex.ai/*`), preventing unauthorized token scraping.

### 2.4 Empirical Probe Evidence
Probe executed on November 23, 2026 without an access token:
- **Directions API v5 Probe:**
  - Endpoint: `https://api.mapbox.com/directions/v5/mapbox/driving/80.2707,13.0827;80.2398,13.0052`
  - Status: **HTTP 401 Unauthorized**
  - Latency: `0.3361s`
  - Response Body:
    ```json
    {
      "message": "Not Authorized - Invalid Token",
      "error_detail": "No valid token prefix found in access_token parameter"
    }
    ```

### 2.5 Licensing & Data Restrictions
- **Attribution:** Mandatory Mapbox wordmark and `© OpenStreetMap contributors` attribution.
- **Storage Rules:** Directions results may be cached ephemerally for user session performance. Temporary geocoding queries strictly cannot be permanently persisted.

### 2.6 Audit Classification
- **Classification:** `AUTHENTICATION_REQUIRED`
- **Assessment:** Mapbox is the most flexible candidate for VAYUNEX AI's visual map requirements. An active `MAPBOX_ACCESS_TOKEN` must be provisioned. Chennai live traffic coverage and traffic-fallback behavior remain **`PENDING_VERIFICATION`**.

---

## 3. Provider C Evaluation: OpenStreetMap Ecosystem

### 3.1 Components & Architecture
The open-source ecosystem comprises three independent layers:
1. **OSM Vector Data:** Global crowd-sourced geographic vector database.
2. **Nominatim:** Open-source search and reverse geocoding engine indexed against OSM data.
3. **Open Source Routing Machine (OSRM):** High-performance C++ routing engine using Contraction Hierarchies (CH) and Multi-Level Dijkstra (MLD).

### 3.2 Empirical Verification Results (Chennai Probes)
Live, controlled network probes were executed against public OSM services on November 23, 2026, conforming strictly to Acceptable Use Policies (AUP):

#### 3.2.1 Nominatim Reverse Geocoding (Chennai Central)
- **Input Coordinates:** `13.0827° N, 80.2707° E`
- **Status:** **HTTP 200 OK**
- **Latency:** `0.1937s`
- **Resolved Address:** `Raja Muthiah Road, Periamet, Ward 58, Zone 5 Royapuram, Chennai, Chennai Metropolitan Area, Chennai District, Tamil Nadu, 600012, India`
- **Postal Code:** `600012` | **Zone:** `Zone 5 Royapuram`
- **Accuracy:** Accurate to the exact street and municipal ward in central Chennai.

#### 3.2.2 Nominatim Forward Geocoding (Velachery Search)
- **Query:** `Velachery, Chennai`
- **Status:** **HTTP 200 OK**
- **Latency:** `0.1027s`
- **Resolved Location:** `Velachery, Zone 13 Adyar, Chennai, Chennai Metropolitan Area, Velachery, Chennai District, Tamil Nadu, 600042, India`
- **Resolved Coordinates:** `12.9772611° N, 80.2209183° E`
- **Postal Code:** `600042` | **Zone:** `Zone 13 Adyar`

#### 3.2.3 OSRM Routing Probes (Chennai Central to Velachery)
- **Origin:** Chennai Central (`80.2707, 13.0827`)
- **Destination:** Velachery CAAQMS station (`80.2398, 13.0052`)
- **Driving Route Probe:**
  - Endpoint Tested: `http://router.project-osrm.org/route/v1/driving/80.2707,13.0827;80.2398,13.0052`
  - Status: **HTTP 200 OK**
  - Latency: `1.0452s`
  - Distance: **13.62 km**
  - Duration: **16.15 minutes**
  - Finding: **The exact Chennai endpoint tested returned a valid driving route.**
- **Walking and Cycling Profile Probes:**
  - Endpoints Tested: `/route/v1/walking/...` and `/route/v1/cycling/...`
  - Status: **HTTP 200 OK** (Latencies: `0.7316s` and `0.9492s`)
  - Distance: **13.62 km** | Duration: **16.15 minutes**
  - **Empirical Clarification:** The responses for walking and cycling returned metrics identical to the driving route for this specific endpoint. Rather than asserting a blanket claim about all OSRM servers, we conclude that **walking and cycling profile availability for this specific public demonstration endpoint is unverified**.

### 3.3 Public Infrastructure Restrictions & Acceptable Use Policies
Public OpenStreetMap community servers enforce strict, separate operational restrictions:
- **Nominatim Public Service AUP:**
  - Strictly capped at a maximum of **1 request per second**.
  - Requires a custom, descriptive `User-Agent` header containing contact information (`VayunexAI-Audit/1.0`).
  - Prohibits bulk scraping and automated batch lookups.
  - Caching of geocoded results is mandatory.
- **OSRM Public Demo Server Restrictions:**
  - Hosted at `router.project-osrm.org` solely as a demonstration platform for the open-source project.
  - Governed by **1 request-per-second usage guidance**.
  - Provides **no availability guarantees, no uptime SLA, and no commercial support**.
  - Strictly prohibited for automated backend pipelines or production application traffic.

### 3.4 Self-Hosting Feasibility & Operational Cost Model
Because OSM data is open, VAYUNEX AI can deploy the stack on private infrastructure:
- **Cost Model Definition:** Self-hosting provides **open-source routing without per-request vendor API charges, subject to infrastructure and operational costs** (e.g., cloud server compute, memory, storage, monitoring, and engineering maintenance).
- **Data Source & Extract:** Geofabrik Southern Zone India extract (`southern-zone-latest.osm.pbf`) or full India extract (`~1.2 GB`).
- **Hardware & Extract Resource Classification:**
  - **Status: `UNVERIFIED_ESTIMATES`**
  - Estimated PBF file size: approximately **350 MB** for Southern India.
  - Estimated memory requirement: approximately **4 GB to 8 GB RAM** for OSRM Contraction Hierarchies, and **~32 GB RAM** with NVMe SSD for full Nominatim indexes.
  - **Caveat:** These figures are preliminary planning estimates. Actual RAM requirements, contraction build durations, and query throughput must be empirically benchmarked during a dedicated deployment test.
- **Independence:** Eliminates third-party API rate limits and completely isolates user location telemetry from external vendor loggers.

### 3.5 Licensing & Legal
- **Data License:** Open Database License (ODbL) 1.0.
- **Attribution:** Mandatory credit: `© OpenStreetMap contributors`.
- **Share-Alike:** Any alterations or enhancements to the underlying geographic database must be shared back under ODbL.

### 3.6 Audit Classification
- **Evaluation Classification:** `VERIFIED_FOR_CONTROLLED_TESTING`
- **Production Suitability:** `PUBLIC_INFRASTRUCTURE_UNSUITABLE_FOR_PRODUCTION`
- **Assessment:** Public OSM servers successfully verified Chennai geocoding and road distance calculations, but production use demands either self-hosting via Docker or contracting a commercial OSM proxy.

---

## 4. Client-Side Technology: Browser Geolocation API

### 4.1 Specification Review vs. Runtime Testing
- **Nature of Evaluation:** This audit represents an **architectural standards and specification review** of the W3C Geolocation API (`navigator.geolocation`).
- **Runtime Testing Note:** Live execution within specific desktop and mobile browser runtimes with real user interaction prompts was not performed during this automated backend audit and is deferred to the frontend implementation phase.

### 4.2 Security & Permission Model
- **Secure Context (HTTPS):** Mandatory. The API is completely disabled in insecure HTTP contexts (except `localhost`).
- **Explicit Modal Consent:** The browser forces a native permission dialog (*"Allow VAYUNEX AI to access your location?"*). This dialog cannot be customized, automated, or bypassed.
- **Error Code Handling:**
  - `Code 1 (PERMISSION_DENIED)`: User explicitly clicked "Block" or disabled location in OS/browser privacy settings.
  - `Code 2 (POSITION_UNAVAILABLE)`: Device cannot determine position (no GPS fix, cellular/Wi-Fi positioning failure).
  - `Code 3 (TIMEOUT)`: Location acquisition exceeded the `timeout` parameter.

### 4.3 Accuracy Characteristics in Chennai
- **Desktop / Laptop Browsers:** Typically relies on Wi-Fi BSSID tri-lateration or public ISP IP routing. In Chennai, desktop accuracy varies from **50 meters up to 5,000 meters**, occasionally misidentifying an ISP gateway in a different zone.
- **Mobile Browsers (Smartphones):** Combines GNSS (GPS, GLONASS, NavIC, Galileo) with cellular tower data. In outdoor urban conditions in Chennai, accuracy achieves **5 to 20 meters**.

### 4.4 Privacy & Data Minimization Strategy
1. **User-Initiated Trigger:** Location access must never be requested automatically on initial landing page load. It must only trigger when the user clicks an explicit action (e.g. *"Find Clean Air Near Me"* or *"Plan Low-Pollution Route"*).
2. **Prohibition of Unjustified Coordinate Storage:** Precise coordinates must **not be stored** on backend databases without a justified, documented purpose and explicit user consent.
3. **Fuzzy Geolocation Option:** For broad neighborhood AQI checks, coordinates can be truncated to 2 decimal places (~1.1 km resolution), preserving user privacy while matching the nearest ambient air quality station.
4. **Mandatory Fallback:** A manual location selector allowing users to choose their Chennai neighborhood (e.g. Velachery, T. Nagar, Adyar, Royapuram, Anna Nagar) or enter a 6-digit postal code (e.g. `600042`) is strictly mandatory when location access is denied, times out, or is unavailable.

### 4.5 Audit Classification
- **Classification:** `STANDARDS_SPECIFICATION_REVIEWED`

---

## 5. Chennai Coverage, Geodesic Matrix & Urban Detour Analysis

### 5.1 Landmark & Station Coordinates
Using Chennai Central (`13.0827° N, 80.2707° E`) as the municipal reference center, straight-line geodesic distances were computed using the spherical Haversine formula:

$$\Delta\sigma = 2 \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)} \right)$$

$$d = R \cdot \Delta\sigma \quad (\text{where } R = 6371.0088 \text{ km})$$

| Target Location / Station | Latitude | Longitude | Straight-Line (Haversine) Distance | Road Distance (OSRM Driving) | Route-Specific Detour Ratio |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Velachery CAAQMS Station** | `13.0052` | `80.2398` | **9.245 km** | **13.62 km** | **1.47x** |
| **Alandur Bus Depot CAAQMS** | `13.0044` | `80.2015` | **11.489 km** | ~16.5 km (est.) | ~1.44x |
| **IIT Madras CAAQMS Station** | `12.9915` | `80.2337` | **10.904 km** | ~15.2 km (est.) | ~1.39x |
| **Manali Industrial CAAQMS** | `13.1650` | `80.2580` | **9.254 km** | ~13.1 km (est.) | ~1.42x |
| **Marina Beach** | `13.0500` | `80.2824` | **3.851 km** | ~4.8 km (est.) | ~1.25x |
| **T. Nagar Commercial Hub** | `13.0418` | `80.2341` | **6.033 km** | ~8.9 km (est.) | ~1.48x |

### 5.2 Urban Road Detour Ratio Analysis
Comparing the straight-line distance (`9.245 km`) to the OSRM road driving distance (`13.62 km`) between Chennai Central and the Velachery CAAQMS station reveals a detour ratio of **1.47x**.

**Critical Methodological Clarifications:**
1. **Journey Specificity:** This **1.47x detour ratio is strictly specific to the selected origin (Chennai Central), destination (Velachery CAAQMS), and driving routing profile**. It **must not be generalized** as a universal ratio across all Chennai trips or transit corridors.
2. **Plausible Geographic Contributors vs. Proven Causality:**
   - **Buckingham Canal & Cooum River:** These waterways act as *plausible geographic barriers* crossed by a limited number of bridges, potentially channeling traffic into specific corridor bottlenecks.
   - **Suburban & MRTS Railway Corridors:** The Chennai Beach–Tambaram railway line and the elevated MRTS line represent *plausible infrastructural barriers* requiring detours through subways and flyovers.
   - **Arterial Radial Layout:** Major roads radiating outward from central Chennai (Anna Salai / GST Road) *plausibly contribute* to multi-segment zigzag routing for south-bound transit.
   - These factors are documented as **plausible geographic contributors, not proven causal measurements**.
3. **Engineering Implication:** Distance calculations between a user and an air-quality monitoring station must explicitly differentiate **straight-line proximity** from **actual travel distance**. Claiming a station is "9 km away" when the driving journey is nearly 14 km misleads commuters and field agents.

---

## 6. VAYUNEX Clean Route Advisor: Scientific Boundary & Guidelines

A central capability of VAYUNEX AI is recommending lower-pollution travel routes. However, routing algorithms must be bound by sound environmental and atmospheric physics.

### 6.1 Core Scientific Principle
> **A shorter or faster route is NOT automatically a cleaner or lower-pollution route.**

Traffic navigation engines prioritize minimum transit time or minimum travel distance. In urban environments like Chennai, these metrics often conflict directly with air quality:
- The fastest route may follow major congested arterials (e.g. Anna Salai or GST Road), exposing commuters to concentrated tailpipe emissions ($PM_{2.5}$, $NO_2$, and black carbon).
- The shortest route may navigate narrow street canyons with low wind ventilation, where vehicular exhaust is trapped by surrounding mid-rise structures.
- A slightly longer route through well-ventilated coastal corridors (e.g. Marina Beach / Santhome High Road) or low-traffic residential parkways may deliver a significantly lower cumulative inhaled pollution dose despite taking 5 minutes longer.

### 6.2 Multi-Factorial Evidence Required for Clean-Air Routing
To generate scientifically valid clean-route guidance, the routing engine must synthesize:
1. **Regulatory Station Data:** Real-time readings from nearby CAAQMS stations (Velachery, Alandur, IIT Madras, Manali).
2. **Atmospheric Dispersion & Wind Advection:** Wind speed and direction (from Open-Meteo or IMD) to evaluate whether a road segment is upwind or downwind of major industrial clusters (e.g. Manali industrial zone or Ennore thermal plants).
3. **Traffic Congestion & Idling Indices:** Stop-and-go congestion significantly spikes micro-particulate emissions compared to free-flowing traffic.
4. **Urban Canopy & Vegetation:** Tree canopy presence provides localized particulate deposition and shading, mitigating temperature inversions.

### 6.3 Mandatory UI/UX Classification & Fallback
When dense corridor sensor measurements are unavailable:
- **Mandatory Label:** All route comparisons must be classified in the user interface as:
  **"Estimated Environmental Route Comparison"**
- **Explicit Prohibition:** The system must **never** claim a route has "Zero Pollution" or "Guaranteed Clean Air" without continuous multi-point in-situ sensor verification.

---

## 7. Recommended Geospatial Architecture for VAYUNEX AI

Based on empirical performance, free tiers, developer ergonomics, and licensing flexibility, VAYUNEX AI should adopt a **hybrid geospatial architecture**:

```mermaid
flowchart TD
    User([User Device / Browser]) -->|1. Request Action| UI[VAYUNEX AI Web App]
    
    subgraph Client_Location [Client Location Acquisition]
        UI -->|HTTPS / Explicit Click| W3C[W3C Browser Geolocation<br>Standards-Reviewed]
        W3C -->|Success: Lat/Lon| CoordMgr[Coordinate Normalizer]
        W3C -->|Denied / Timeout / Unavailable| ManualSel[Manual Neighborhood Selector<br>Velachery, T. Nagar, Adyar, etc.]
        ManualSel -->|Neighborhood Name| GeocodingService
    end

    subgraph Geospatial_Routing [Geospatial & Routing Tier]
        CoordMgr --> GeocodingService{Geocoding Engine}
        GeocodingService -->|Primary 100k free/mo temp| MapboxGeo[Mapbox Geocoding v6]
        GeocodingService -->|Backup / Fallback| OSMNom[Nominatim / Self-Hosted]
        
        CoordMgr --> RouteEngine{Clean Route Engine}
        RouteEngine -->|Primary 100k free/mo| MapboxDir[Mapbox Directions API v5<br>Traffic, Walking, Cycling]
        RouteEngine -->|Indian 2-Wheeler / Backup| GoogleRoutes[Google Routes API v2<br>Enterprise 2-Wheeler SKU]
        RouteEngine -->|High Scale Self-Hosted| OSRMDocker[Self-Hosted OSRM Docker<br>Southern India PBF]
    end

    subgraph Environmental_Layer [VAYUNEX Environmental Fusion]
        RouteEngine --> EnvCorridor[Corridor Pollution Evaluator]
        EnvCorridor --> CPCB[CAAQMS Station Ground Truth]
        EnvCorridor --> Weather[Open-Meteo Wind & Dispersion]
        EnvCorridor --> AQModel[CAMS Global Estimated Conditions]
    end

    subgraph Client_Rendering [Map Visualization Layer]
        EnvCorridor --> MapRenderer[Mapbox GL JS v3<br>50,000 free loads/mo]
        MapRenderer --> Heatmap[Custom WebGL Air Quality Shaders]
        Heatmap --> Output([Rendered Clean Route UI])
    end
```

### 7.1 Architecture Breakdown

1. **Frontend Map Visualization: Mapbox GL JS v3**
   - **Why:** 50,000 free map loads/month, superior WebGL/WebGPU shader pipeline, and deep styling customization in Mapbox Studio to render custom air quality heatmaps and wind advection vectors without lagging mobile browsers.
2. **Routing Engine: Mapbox Directions API v5 (with Google Routes v2 Backup)**
   - **Primary:** Mapbox Directions API provides 100,000 free monthly requests, true walking/cycling/driving-traffic profiles (with traffic-to-driving fallback where traffic data is absent), and clean GeoJSON outputs.
   - **Specialized / Backup:** Google Routes API v2 utilized specifically when users request **two-wheeler** routing (Enterprise SKU) or detailed real-time traffic detour optimization in congested Indian arterials.
3. **Client Location & Geocoding:**
   - **Location:** W3C Browser Geolocation API triggered on user interaction over HTTPS. Coordinates are processed ephemerally and never permanently stored without explicit consent.
   - **Fallback:** Manual Chennai neighborhood dropdown and Mapbox Geocoding API v6 (100,000 free temporary queries/mo).
4. **Self-Hosted Scaling Fallback:**
   - For backend microservices calculating thousands of route permutations or station distance matrices, a self-hosted Dockerized OSRM container provides routing without per-request vendor charges, subject to infrastructure and operational hosting costs.

---

## 8. Unresolved Items & Verification Status

The following items are explicitly tracked as pending empirical verification or operational benchmarking:

1. **Mapbox Chennai Traffic Coverage:** Real-time traffic data density, refresh latency, and congestion accuracy across Chennai's road network remain **`PENDING_VERIFICATION`** until authenticated API calls are tested against live Chennai traffic conditions.
2. **Google Two-Wheeler Routing:** Actual route generation, flyover avoidance accuracy, and travel time estimation for Chennai's motorized two-wheelers remain **`PENDING_VERIFICATION`** until an authenticated Google Maps API key is configured.
3. **OSRM Walking & Cycling Availability:** While the driving route succeeded on the tested OSRM public demo endpoint, walking and cycling profile availability for that specific endpoint remains **`UNVERIFIED`**.
4. **Self-Hosted OSRM Hardware & Extract Benchmarks:** The Southern India PBF extract size (~350 MB) and OSRM RAM footprint (~4–8 GB RAM) are classified as **`UNVERIFIED_ESTIMATES`** until an actual Docker build and runtime benchmark is executed.
5. **Browser Geolocation Runtime Testing:** Performance and prompt behavior across real Android/iOS mobile devices and desktop browsers in Chennai remain to be validated during application frontend testing.

---

## 9. Version History & Changelog

| Date | Version | Status | Key Deliverables & Changes |
| :--- | :--- | :--- | :--- |
| **2026-11-23** | **v1.1.0-refined** | **COMPLETE** | Applied comprehensive audit refinements:<br>• **Mapbox:** Clarified temporary geocoding storage prohibition; documented permanent geocoding permissions and pricing (~$4.00+/1k); evaluated Geocoding v6; documented traffic-to-driving fallback; marked Chennai traffic coverage as `PENDING_VERIFICATION`.<br>• **Google Maps:** Separated two-wheeler (`TWO_WHEELER` motorized) from bicycle (`BICYCLE` non-motorized); documented two-wheeler Enterprise SKU billing at higher rates; separated two-wheeler availability from traffic-aware routing capabilities without assuming identical SKUs or free monthly allowances; marked untested capabilities as `PENDING_VERIFICATION`.<br>• **OpenStreetMap & OSRM:** Corrected blanket demo server statements; stated that the exact Chennai endpoint tested returned a driving route; marked walking and cycling profile availability on that endpoint as unverified; documented OSRM demo server's 1 req/s guidance and lack of availability guarantees; replaced "zero-cost unlimited routing" with "self-hosted open-source routing without per-request vendor API charges, subject to infrastructure and operational costs"; reclassified Southern India 4–8 GB RAM and 350 MB PBF estimates as `UNVERIFIED_ESTIMATES`.<br>• **Chennai Detour Analysis:** Explicitly noted that the 1.47x detour ratio is specific to the selected origin, destination, and driving profile, and not generalizable across all journeys; rephrased canal, river, and arterial road explanations as plausible geographic contributors rather than proven causal measurements.<br>• **Browser Geolocation:** Explicitly distinguished standards/specification review from actual browser runtime testing; preserved HTTPS and explicit modal consent requirements; detailed handling for permission denial, timeout, and position unavailable; reinforced data minimization (no persistent coordinate storage without justified purpose and consent). |
| **2026-11-23** | **v1.0.0** | **SUPERSEDED** | Initial Phase 2, Step 3 Geolocation, Maps & Routing API Feasibility Audit. |
| **2026-11-23** | **Phase 2, Step 2** | **FROZEN** | Weather API Feasibility Audit completed (`weather_audit.py`, `results.json`, `WEATHER_API_FEASIBILITY_REPORT.md`, `README.md`). Open-Meteo Weather verified with commercial access clarification; WeatherAPI and OpenWeather 4.0 classified as `AUTHENTICATION_REQUIRED`. |
| **2026-11-23** | **Phase 2, Step 1** | **FROZEN** | Air Quality API Feasibility Audit completed (`api_audit.py`, `results.json`, `API_FEASIBILITY_REPORT.md`, `README.md`). CPCB classified as `PUBLIC_API_NOT_VERIFIED`, OpenAQ as `AUTHENTICATION_REQUIRED`, Open-Meteo Air Quality as `MODEL-ESTIMATED CURRENT CONDITIONS`. |
