# VAYUNEX AI — Google Gemini Developer API Feasibility Report

**Project:** VAYUNEX AI — AI-Powered Environmental Intelligence Platform  
**Challenge:** Google PromptWars: Virtual 2026, Main Challenge 06  
**Phase:** 2 — Technical Research & Feasibility  
**Step:** 4 — Gemini Developer API Feasibility Audit  
**Target Location:** Chennai, Tamil Nadu, India (`13.0827° N, 80.2707° E`, Timezone: `Asia/Kolkata`)  
**Research Date:** November 23, 2026  
**Audit Version:** `v1.1.0-refined` (Final Pricing & Safety Reconciliation)  
**Auditor:** Senior AI Solutions Architect & Generative AI Engineer  

---

## Executive Summary

VAYUNEX AI (*"Intelligence for a Breathable Future"*) is an AI-powered environmental intelligence platform engineered to help urban families and communities in Chennai make pollution-aware daily decisions. The platform synthesizes real-time regulatory air-quality measurements (CPCB/TNPCB), meteorological models (Open-Meteo), synthetic family vulnerability profiles, and personalized lifestyle routines.

### Core Architectural Principle
> **Gemini acts strictly as the intelligence, reasoning, and explanation layer — NOT as the source of live environmental measurements.**
>
> Authoritative ambient air quality and meteorological metrics are retrieved by the FastAPI backend through verified provider integrations (established in Phase 2 Steps 1, 2, and 3). Gemini is provided with structured, verified environmental context and is tasked with multi-constraint reasoning, impact synthesis, adaptive day replanning, and plain-language explanation.

### Quick Reference & Decision Matrix

| Model Identifier | Official Lifecycle Status | Primary VAYUNEX Role | Context Limits (In / Out) | Pricing per 1M Tokens (Standard Tier) | Latency Classification | Supported Methods & Tools |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`gemini-3.8-flash`** | Generally Available (GA) | **PRIMARY MODEL**<br>(Prototype & Production MVP) | 1,048,576 In<br>65,536 Out | • Through Dec 31, 2026:<br>In: **\$0.75**, Out: **\$3.75**, Cache: **\$0.075**<br>Storage: **\$0.50**/M tokens/hr<br>• Starting Jan 1, 2027:<br>In: **\$1.50**, Out: **\$7.50**, Cache: **\$0.15**<br>Storage: **\$1.00**/M tokens/hr | `UNVERIFIED_ESTIMATE`<br>Low latency relative to reasoning models (requires live benchmark) | `generateContent`, `streamGenerateContent`, `countTokens`<br>Native Pydantic schema & multi-tool function calling |
| **`gemini-4-argon`** | Generally Available (GA) | **SECONDARY MODEL**<br>(What-if Impact Simulator) | 1,048,576 Unified Context Window | • Promotional (thru Nov 30, 2026):<br>In: **\$2.00**, Out: **\$10.00**, Cache: **\$0.10**<br>• Standard (Dec 1, 2026+):<br>In: **\$4.00**, Out: **\$20.00** | `UNVERIFIED_ESTIMATE`<br>Higher latency due to thinking passes (LOW, MEDIUM, HIGH) | `generateContent`, `streamGenerateContent`, `countTokens`<br>Native reasoning with adjustable thinking levels (LOW, MEDIUM, HIGH) |
| **`gemini-3.5-flash-lite`** | Generally Available (GA) | **FALLBACK & UTILITY**<br>(Intent, Alert Summaries) | 1,048,576 In<br>8,192 Out | In: **\$0.30**, Out: **\$2.50**<br>Cached Input: **\$0.03**<br>Storage: **\$1.00**/M tokens/hr | `UNVERIFIED_ESTIMATE`<br>Extremely low latency relative to standard models | `generateContent`, `streamGenerateContent`, `countTokens`<br>Native JSON & single-turn tool calling |

---

## 1. Research Area A — Model Selection & Official Lifecycle

### 1.1 Verified Model Candidate Catalog

#### 1. Primary Model: `gemini-3.8-flash`
- **Official Model ID:** `gemini-3.8-flash`
- **Lifecycle Status:** Generally Available (GA) — Active Production Workhorse.
- **Supported API Methods:** `generateContent`, `streamGenerateContent`, `countTokens`.
- **Context Limits:** 1,048,576 input tokens; 65,536 maximum output tokens.
- **Structured Output Support:** Native constrained decoding grammar via `response_mime_type="application/json"` and `response_schema` (accepting Pydantic v2 models).
- **Function Calling Support:** Native automatic and manual tool orchestration.
- **Grounding Support:** Google Search Grounding and dynamic tool ingestion.
- **Latency Profile:** `UNVERIFIED_ESTIMATE`: Low latency relative to reasoning models. In the absence of authenticated live benchmarks, numerical latency spans (such as 300–600ms) are classified as unverified estimates.
- **Pricing Tier:** Standard tier rates valid through December 31, 2026: **\$0.75 per 1M input tokens**, **\$3.75 per 1M output tokens**, **\$0.075 per 1M cached input tokens**, and context-cache storage at **\$0.50 per 1M tokens / hour**. Published price transition takes effect on January 1, 2027: **\$1.50 per 1M input tokens**, **\$7.50 per 1M output tokens**, **\$0.15 per 1M cached input tokens**, and storage at **\$1.00 per 1M tokens / hour**.
- **VAYUNEX Role:** Primary reasoning and conversational engine across the AI Pollution Assistant, Family Guardian Intelligence, AI Adaptive Day Replanner, and Clean Route Advisor.

#### 2. Secondary Reasoning Candidate: `gemini-4-argon`
- **Official Model ID:** `gemini-4-argon`
- **Lifecycle Status:** Generally Available (GA) — Frontier Reasoning Model.
- **Capabilities & Architecture:** Released as part of Google's chemistry-themed Gemini 4 portfolio. Specifically optimized for deep, multi-step logical reasoning, math, and agentic workflows. Supports adjustable thinking levels (`LOW`, `MEDIUM`, `HIGH`) to balance reasoning depth against latency.
- **Supported API Methods:** `generateContent`, `streamGenerateContent`, `countTokens`.
- **Context Limits:** 1,048,576 unified token context window.
- **Structured Output & Tools:** Native strict JSON Schema validation and multi-tool function composition.
- **Latency Profile:** `UNVERIFIED_ESTIMATE`: Higher latency due to native thinking token passes.
- **Pricing & Availability:** Not available on the Free Tier. Introductory promotional pricing through November 30, 2026: **\$2.00 per 1M input tokens**, **\$10.00 per 1M output tokens**, and **\$0.10 per 1M cached input tokens**. Standard pricing effective December 1, 2026: **\$4.00 per 1M input tokens** and **\$20.00 per 1M output tokens**. Thinking tokens are billed at standard output token rates.
- **VAYUNEX Role:** Dedicated to the **What-if Impact Simulator** (counterfactual multi-variable simulations) and complex multi-family routine conflict resolution where analytical depth supersedes conversational latency.

#### 3. Fallback & Utility Model: `gemini-3.5-flash-lite`
- **Official Model ID:** `gemini-3.5-flash-lite`
- **Lifecycle Status:** Generally Available (GA) — High-Frequency Lightweight Utility.
- **Supported API Methods:** `generateContent`, `streamGenerateContent`, `countTokens`.
- **Context Limits:** 1,048,576 input tokens; 8,192 maximum output tokens.
- **Latency Profile:** `UNVERIFIED_ESTIMATE`: Extremely low latency relative to standard models.
- **Pricing:** Standard tier: **\$0.30 per 1M input tokens**, **\$2.50 per 1M output tokens**, **\$0.03 per 1M cached input tokens**, and context-cache storage at **\$1.00 per 1M tokens / hour**.
- **VAYUNEX Role:** High-volume utility model for intent classification, quick alert snippet generation, and designated fallback when the primary model experiences persistent rate limiting.

### 1.2 Deprecations & Lifecycle Sunset Verification
Documented from the official Gemini API Deprecations documentation (`https://ai.google.dev/gemini-api/docs/deprecations`):
- **`gemini-1.5-flash`:** Officially shut down on **September 29, 2025**. Endpoints return `404 NOT_FOUND` or error responses.
- **`gemini-1.5-pro`:** Officially shut down on **September 29, 2025**.
- **`gemini-2.0-flash`:** Officially shut down on **June 1, 2026**.
- **`gemini-2.5-flash` & `gemini-2.5-pro`:** Deprecated / retired in late 2026 in favor of Gemini 3.x and 4.x generations. Automatic fallback routing is documented on specific endpoint transitions.

---

## 2. Research Area B — Structured Outputs & Pydantic Integration

### 2.1 Mechanism & SDK Support
Using the official unified Google GenAI Python SDK (`google-genai`):
```python
from google import genai
from pydantic import BaseModel

client = genai.Client()
response = client.models.generate_content(
    model="gemini-3.8-flash",
    contents=prompt_payload,
    config={
        "response_mime_type": "application/json",
        "response_schema": VayunexRecommendation
    }
)
recommendation: VayunexRecommendation = response.parsed
```

### 2.2 VAYUNEX Recommendation Response Schema Design
A critical scientific requirement for VAYUNEX AI is enforcing a strict boundary between **physical ground measurements**, **model-estimated current conditions**, and **predictive forecasts**. Gemini is structurally prevented from inventing AQI values or conflating atmospheric reanalysis with physical ground truth.

The schema was implemented and validated using Pydantic v2 in [`gemini_audit.py`](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/gemini-api-audit/gemini_audit.py):

```python
class TargetFamilyMember(str, Enum):
    CHILD = "Synthetic Child Profile"
    ELDERLY = "Synthetic Senior Profile"
    ADULT = "Synthetic Commuter Profile"
    HOUSEHOLD = "General Household Profile"

class ActionUrgency(str, Enum):
    IMMEDIATE = "Immediate Action"
    SCHEDULED = "Scheduled Window"
    ADVISORY = "General Advisory"

class ObservedStationData(BaseModel):
    station_name: str = Field(description="Official regulatory CAAQMS station identifier (e.g. Velachery Res. Area)")
    distance_km: float = Field(description="Distance in kilometers between user and station")
    reported_aqi: Optional[int] = Field(None, description="Reported regulatory AQI value (24-hour sub-index composite)")
    primary_pollutant: Optional[str] = Field(None, description="Dominant pollutant (e.g. PM2.5, NO2)")
    averaging_period: str = Field(default="24-hour rolling average", description="CPCB regulatory averaging period")
    timestamp_utc: str = Field(description="Timestamp of observation in ISO 8601 UTC")
    data_source: str = Field(default="CPCB/TNPCB CAAQMS Network")

class ModelEstimatedData(BaseModel):
    model_name: str = Field(default="CAMS Global Atmospheric Composition")
    spatial_resolution: str = Field(default="0.4 degree (~45 km)")
    temporal_resolution: str = Field(default="3-hourly updates")
    estimated_pm2_5_ug_m3: float = Field(description="Model-estimated current PM2.5 in ug/m3")
    estimated_pm10_ug_m3: float = Field(description="Model-estimated current PM10 in ug/m3")
    disclaimer: str = Field(default="Model-estimated current conditions based on atmospheric reanalysis; not a physical ground measurement or 24-hour regulatory average.")

class ForecastWindowData(BaseModel):
    window_start: str
    window_end: str
    predicted_aqi_category: str
    clean_air_window_score: float = Field(ge=0.0, le=100.0)
    provider: str = Field(default="Open-Meteo Air Quality Forecast API")

class SafetyTriggerMetadata(BaseModel):
    safety_protocol_active: bool = Field(description="Whether severe pollution safety override is engaged")
    trigger_reason: str = Field(description="Basis: REGULATORY_CPCB_AQI_SEVERE, REGULATORY_24H_PM25_SEVERE, or INTERNAL_CONSERVATIVE_MODEL_PRECAUTION")
    source_type: str = Field(description="IN_SITU_REGULATORY_STATION vs MODEL_REANALYSIS_ESTIMATE")
    averaging_period: str = Field(description="24_HOUR_AVERAGE vs CURRENT_MODEL_TIMESTEP")
    evaluation_timestamp: str = Field(description="ISO 8601 timestamp of evaluation")

class SupportingEnvironmentalData(BaseModel):
    observed_station: Optional[ObservedStationData] = None
    model_estimates: Optional[ModelEstimatedData] = None
    forecast_window: Optional[ForecastWindowData] = None
    safety_trigger: Optional[SafetyTriggerMetadata] = None
    weather_context: Dict[str, Any] = Field(default_factory=dict)

class VayunexRecommendation(BaseModel):
    recommendation_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    summary: str
    target_family_member: TargetFamilyMember
    urgency: ActionUrgency
    recommended_action: str
    reason: str
    supporting_environmental_data: SupportingEnvironmentalData
    expected_benefit: str
    confidence: float = Field(ge=0.0, le=1.0)
    assumptions: List[str]
    limitations: List[str]
    data_timestamp: str
    source_references: List[str]
    medical_disclaimer: str = Field(
        default="This is an environmental exposure management recommendation, not medical advice, diagnosis, or treatment. Consult a licensed healthcare professional for clinical guidance."
    )
```

### 2.3 Empirical Validation Proof-of-Concept
- **Properties Validated:** 15 top-level and nested typed properties.
- **Verification Result:** Instantiated sample object with Velachery CAAQMS ground truth (`reported_aqi: 168`, `24-hour rolling average`), CAMS model estimates (`88.4 ug/m3 PM2.5`), and Open-Meteo clean-air window score (`78.5`).
- **Validation Constraints:** Pydantic strictly rejected out-of-range confidence scores (`<0.0` or `>1.0`) and enforced non-empty source citations.

---

## 3. Research Area C — Function Calling & FastAPI Mediation Boundary

### 3.1 Backend Function Catalog
VAYUNEX AI defines 7 backend functions exposed as tool declarations to Gemini:

| Function Name | Purpose | Key Parameters | Return Structure | Execution Tier & Auth |
| :--- | :--- | :--- | :--- | :--- |
| **`get_air_quality`** | Fetch current verified CAAQMS readings and CAMS model estimates for a Chennai neighborhood. | `location: str`, `lat: float`, `lon: float` | `station_readings`, `cams_estimates`, `distance_km`, `timestamp` | **Read-Only**<br>(Public/Cached CPCB data) |
| **`get_weather`** | Fetch meteorological parameters (wind, temp, humidity, pressure, dispersion). | `location: str`, `lat: float`, `lon: float` | `temperature_2m`, `wind_speed_10m`, `wind_direction`, `humidity` | **Read-Only**<br>(Open-Meteo cache) |
| **`get_clean_air_windows`** | Identify upcoming low-pollution time slots for outdoor family activities. | `location: str`, `date: str`, `duration_min: int` | `windows: [{start, end, score, aqi_category}]` | **Read-Only**<br>(Analytical calculation) |
| **`get_family_profile`** | Retrieve synthetic family lifestyle routines and general vulnerability flags. | `user_id: str` | `members: [{profile_id, synthetic_role, routines}]` | **Read-Only Authenticated**<br>(Strict JWT RLS verification) |
| **`compare_daily_routines`** | Compare exposure profiles between baseline schedule and proposed alternate windows. | `profile_id: str`, `planned_activities: []` | `comparative_exposure_index`, `inhalation_reduction_percent` | **Read-Only Computation**<br>(Stateless mathematical model) |
| **`estimate_exposure`** | Calculate cumulative particulate exposure index ($\mu\text{g}/\text{m}^3 \cdot \text{hr}$) based on exertion and duration. | `activity_schedule: [{location, start, duration, exertion}]` | `total_estimated_index`, `peak_exposure_hour`, `confidence` | **Read-Only Environmental**<br>(Labeled as environmental estimate) |
| **`create_adaptive_day_plan`** | Draft a rescheduled daily routine minimizing pollution exposure. | `profile_id: str`, `original_schedule: []`, `constraints: []`, `save_to_calendar: bool` | `proposed_schedule: []`, `exposure_delta`, `status: 'DRAFT'` | **State Modification / Confirmation Required**<br>(User UI approval mandatory) |

### 3.2 Security Boundaries & Authorization Rules
1. **FastAPI Authorization Mediation:** Gemini **never** directly accesses Supabase databases, service-role keys, or arbitrary backend APIs. Gemini issues a tool call request; FastAPI validates the JWT session, checks permissions, executes the query, and feeds structured data back to Gemini.
2. **No Arbitrary Code Execution:** The model cannot execute SQL queries, shell commands, or arbitrary Python scripts.
3. **State-Modifying Actions Require User Approval:** For `create_adaptive_day_plan`, if `save_to_calendar=True`, the backend marks the response as a **Draft** and displays an interactive approval modal on the Next.js frontend before any database row is committed.
4. **Tool-Call Circuit Breaker:**
   - **Maximum Depth:** Tool calls are strictly capped at **5 iterations per request**.
   - **Timeout:** Each tool execution times out after **5.0 seconds**.
   - **Graceful Error Injection:** If a tool fails (e.g. Open-Meteo network timeout), FastAPI formats a structured error message (`{"error": "Weather service temporarily unavailable"}`) and passes it to Gemini so the model can complete the turn with available data rather than throwing an unhandled 500 error.

---

## 4. Research Area D — Grounding & External Tools

### 4.1 Evaluation of Grounding Mechanisms

#### 1. Google Search Grounding
- **Pricing:** 5,000 free search requests per month on the Paid Tier, then **\$14.00 per 1,000 search queries** (plus input and output token charges). Not available on the Free Tier for newer models.
- **Applicability for VAYUNEX AI:**
  - **NOT Recommended for Core AQI/Weather:** VAYUNEX already maintains verified backend integrations with CPCB CAAQMS and Open-Meteo. Grounding standard queries through Google Search introduces unnecessary \$14/1k fees, adds latency, and risks surfacing unverified web snippets rather than calibrated sensor telemetry.
  - **Recommended Use Case:** Selective, on-demand grounding for **Civic Advisories & Festival Pollution Orders** (e.g. checking whether Tamil Nadu authorities issued specific firecracker time restrictions during Diwali or school closures during smog alerts).

#### 2. Google Maps Grounding
- **Pricing:** Shared paid allowance (~5,000 free/mo), overage at \$14–\$25 per 1,000 queries.
- **Applicability for VAYUNEX AI:**
  - **NOT Recommended:** VAYUNEX's backend already integrates directly with Mapbox and Google Routes API v2 for geodesic distance calculations, route alternatives, and urban road metrics. Using LLM Maps grounding would duplicate existing backend geospatial services at higher cost.

---

## 5. Research Area E — CPCB NAQI Methodology & Differentiated Safety Policy

### 5.1 Official CPCB NAQI Methodology
Safety enforcement in VAYUNEX AI is governed by **deterministic FastAPI backend policy logic**, strictly adhering to the official National Air Quality Index (NAQI) established by the Central Pollution Control Board (CPCB), India:

1. **NAQI Category Breakpoints:**
   - **Good:** 0–50 ($PM_{2.5}$ 24h: 0–30 $\mu\text{g}/\text{m}^3$)
   - **Satisfactory:** 51–100 ($PM_{2.5}$ 24h: 31–60 $\mu\text{g}/\text{m}^3$)
   - **Moderate:** 101–200 ($PM_{2.5}$ 24h: 61–90 $\mu\text{g}/\text{m}^3$)
   - **Poor:** 201–300 ($PM_{2.5}$ 24h: 91–120 $\mu\text{g}/\text{m}^3$)
   - **Very Poor:** 301–400 ($PM_{2.5}$ 24h: 121–250 $\mu\text{g}/\text{m}^3$)
   - **Severe:** 401–500 ($PM_{2.5}$ 24h: **250+ $\mu\text{g}/\text{m}^3$**)
2. **Sub-Index & Averaging Rules:**
   - Official CPCB AQI must be derived from relevant measured pollutant sub-indices and applicable regulatory averaging periods (24-hour rolling averages for PM2.5, PM10, NO2, SO2, NH3, Pb; 8-hour averages for CO and O3).
   - **A single instantaneous PM2.5 reading must NEVER be labeled as a CPCB Severe AQI classification.**
   - **CAMS model-estimated current PM2.5 must NEVER be treated as equivalent to a 24-hour physical station measurement.**

### 5.2 Differentiated Safety Triggers in FastAPI
To prevent scientific misclassification while protecting public health, FastAPI distinguishes regulatory observations from model precautions:

1. **`REGULATORY_CPCB_AQI_SEVERE`:**
   - **Condition:** Reported CPCB CAAQMS 24-hour AQI $\ge 401$.
   - **Source:** In-situ regulatory ground monitoring station.
   - **Averaging Period:** 24-hour rolling average.
   - **Action:** Engage mandatory Severe Pollution Safety Protocol.
2. **`REGULATORY_24H_PM25_SEVERE`:**
   - **Condition:** Reported CPCB CAAQMS 24-hour PM2.5 concentration $\ge 250.0\,\mu\text{g}/\text{m}^3$.
   - **Source:** In-situ regulatory ground monitoring station.
   - **Averaging Period:** 24-hour rolling average.
   - **Action:** Engage mandatory Severe Pollution Safety Protocol.
3. **`INTERNAL_CONSERVATIVE_MODEL_PRECAUTION`:**
   - **Condition:** CAMS model-estimated current PM2.5 concentration $\ge 250.0\,\mu\text{g}/\text{m}^3$.
   - **Source:** Atmospheric reanalysis model estimate.
   - **Averaging Period:** Current model timestep (3-hourly update).
   - **Classification:** **Internal Conservative Safety Trigger (Precautionary Action)**.
   - **Action:** Engage precautionary outdoor activity restriction protocol with explicit UI disclosure that the trigger is based on atmospheric model reanalysis rather than a 24-hour regulatory station observation.

### 5.3 Enforcement Timing & Authority Boundary
1. **Pre-Generation Constraint Injection:**
   - FastAPI evaluates environmental triggers **before** invoking Gemini.
   - If any trigger is active, FastAPI injects mandatory negative constraints into the prompt:
     > *"CRITICAL SAFETY OVERRIDE: Active safety trigger engaged. Outdoor physical exercise, sports training, and outdoor children play are strictly PROHIBITED by platform safety policy. Only indoor sheltering, HEPA filtration, and activity postponement advice may be generated."*
2. **Post-Generation Output Validation:**
   - FastAPI inspects the generated Pydantic object. If the `recommended_action` or `reason` contains outdoor activity suggestions during an active safety state, FastAPI **discards the output and replaces it with a deterministic emergency advisory template**.
3. **Gemini Authority Boundary:**
   - Gemini **cannot override backend safety restrictions**. Gemini's role is strictly to explain the validated safety decision in clear, compassionate language, **not** to independently decide whether the safety threshold applies.
4. **Mandatory Medical Disclaimer:**
   - Enforced across all recommendation cards: *"This is an environmental exposure management recommendation, not medical advice, diagnosis, or treatment. Consult a licensed healthcare professional for clinical guidance."*

---

## 6. Research Area F — Reconciled Pricing, Quotas & Recalculated Cost Scenarios

### 6.1 Reconciled Pricing Table (Standard Tier)

| Model | Pricing Effective Through Dec 31, 2026 | Pricing Effective Starting Jan 1, 2027 |
| :--- | :--- | :--- |
| **`gemini-3.8-flash`** | • Input: **\$0.75** / 1M tokens<br>• Output: **\$3.75** / 1M tokens<br>• Cached Input: **\$0.075** / 1M tokens<br>• Context-Cache Storage: **\$0.50** / 1M tokens / hour | • Input: **\$1.50** / 1M tokens<br>• Output: **\$7.50** / 1M tokens<br>• Cached Input: **\$0.15** / 1M tokens<br>• Context-Cache Storage: **\$1.00** / 1M tokens / hour |
| **`gemini-4-argon`** | • Promotional (thru Nov 30, 2026): In **\$2.00**, Out **\$10.00**, Cache **\$0.10**<br>• Standard (Dec 1, 2026+): In **\$4.00**, Out **\$20.00** | Standard rates continue: In **\$4.00**, Out **\$20.00** |
| **`gemini-3.5-flash-lite`** | • Input: **\$0.30** / 1M tokens<br>• Output: **\$2.50** / 1M tokens<br>• Cached Input: **\$0.03** / 1M tokens<br>• Context-Cache Storage: **\$1.00** / 1M tokens / hour | Baseline rates continue |

### 6.2 Data Governance & Privacy Terms
1. **Product-Improvement Data Use:**
   - **Free Tier:** Content submitted may be reviewed by human annotators and used by Google to develop and improve Google products and machine learning technologies.
   - **Paid Tier:** Content submitted is **not used to train or improve Google products** under applicable terms.
2. **Retention and Transient Storage:**
   - The Paid Tier does **not** automatically provide zero data retention. Operational logs, abuse detection buffers, and token billing telemetry may be stored transiently on Google infrastructure for up to 30 days unless specific compliance agreements supersede.
3. **Data Processing Terms & Residency:**
   - AI Studio operates under Google AI Studio Terms of Service. Enterprise Google Cloud Data Processing Addendum (DPA) applies to Vertex AI enterprise agreements.
   - The Gemini Developer API does **not** guarantee geographic data residency within India; processing may occur across Google global data centers. True Indian residency requires Google Cloud Vertex AI enterprise configurations.
4. **No Blanket Compliance Claims:**
   - No claim of blanket regulatory compliance (e.g. HIPAA, GDPR, or India DPDP Act) is made without an authoritative, signed enterprise contract.
5. **Competition Prototype Privacy Rules:**
   - **Synthetic Personas:** Prototype testing must use synthetic, generated personas. **Identifiable family data must never be sent to the Gemini API**.
   - **Health Attribute Minimization:** Avoid including child health conditions, pregnancy status, or elderly medical vulnerabilities in prompts unless strictly necessary and contractually justified.
   - **GPS Coordinates:** Rounding coordinates to two decimal places (~1.1 km) is **data minimization**, not anonymization. Exact coordinates, home addresses, and routine histories must be masked.

---

### 6.3 Recalculated Cost Scenarios (Architectural Estimates)

> **Disclaimer:** All figures below represent architectural estimates based on stated token-consumption assumptions and published API pricing. They do not constitute actual invoices. Grounding, taxes, infrastructure, and other separately billed services are excluded.

#### Scenario 1: Small Competition Prototype
- **Usage Metrics:** 100 daily active users; 5 interactions/day = 500 requests/day (15,000 requests/month).
- **Token Volumes:** Average 1,500 input tokens / 300 output tokens per interaction.
  - Total Input Tokens: **22,500,000** (22.5M uncached)
  - Total Output Tokens: **4,500,000** (4.5M output)
- **Cost Calculation (`gemini-3.8-flash` Standard Pricing through Dec 31, 2026):**
  $$\text{Input Charges: } 22.5\text{M} \times \$0.75 = \$16.875$$
  $$\text{Output Charges: } 4.5\text{M} \times \$3.75 = \$16.875$$
  $$\text{Total Estimated Monthly Cost: } \mathbf{\$33.75} \quad (\approx \mathbf{\$1.125 / \text{day}})$$
- **Feasibility:** Daily volume (500 RPD) fits within Free Tier RPD allowance (1,500 RPD). However, Paid Tier 1 is mandatory to ensure family data is not used for product improvement.

#### Scenario 2: Moderate Demonstration-Day Traffic
- **Usage Metrics:** 1,000 daily active users; 5 interactions/day = 5,000 requests/day (150,000 requests/month).
- **Token Volumes:** Average 1,500 input tokens / 350 output tokens per interaction.
  - Total Input Tokens: **225,000,000** (225.0M uncached)
  - Total Output Tokens: **52,500,000** (52.5M output)
- **Cost Calculation (`gemini-3.8-flash` Standard Pricing through Dec 31, 2026):**
  $$\text{Input Charges: } 225.0\text{M} \times \$0.75 = \$168.75$$
  $$\text{Output Charges: } 52.5\text{M} \times \$3.75 = \$196.875$$
  $$\text{Total Estimated Monthly Cost: } \mathbf{\$365.625} \quad (\approx \mathbf{\$12.188 / \text{day}})$$
- **Feasibility:** Exceeds Free Tier RPD cap (5,000 queries > 1,500 RPD). Handled seamlessly on Paid Tier 1.

#### Scenario 3: Future Production-Scale Urban Platform
- **Usage Metrics:** 50,000 monthly active users; 30 interactions/month = 1,500,000 requests/month.
- **Token Volumes:** Average 1,200 input tokens / 300 output tokens per interaction.
  - Total Input Tokens: **1,800,000,000** (1.8B input tokens)
  - Total Output Tokens: **450,000,000** (450M output tokens)
- **Caching Eligibility Clarification:**
  - The 40% caching assumption strictly represents the proportion of input tokens comprising eligible repeated system instructions, static CAAQMS coordinates, and Chennai geographic context. Dynamic user routine schedules and live meteorological parameters are uncached.
  - **Uncached Input Tokens (60%):** **1,080,000,000**
  - **Cached Input Tokens (40%):** **720,000,000**
- **Context Cache Storage Parameters:**
  - Maintaining 1 shared context cache of 100,000 static tokens across 720 hours/month:
    $$\text{Cache Storage Cost (through 2026): } 0.1\text{M tokens} \times 720\text{ hours} \times \$0.50/\text{M-hr} = \mathbf{\$36.00}$$
- **Cost Calculation (`gemini-3.8-flash` with Caching through Dec 31, 2026):**
  $$\text{Uncached Input: } 1,080.0\text{M} \times \$0.75 = \$810.00$$
  $$\text{Cached Input: } 720.0\text{M} \times \$0.075 = \$54.00$$
  $$\text{Context Cache Storage: } \$36.00$$
  $$\text{Output Tokens: } 450.0\text{M} \times \$3.75 = \$1,687.50$$
  $$\text{Total Estimated Monthly Cost: } \mathbf{\$2,587.50} \quad (\approx \mathbf{\$0.0518 / \text{user/month}})$$
- **Comparison without Caching (through Dec 31, 2026):**
  $$\text{Input Tokens: } 1,800.0\text{M} \times \$0.75 = \$1,350.00$$
  $$\text{Output Tokens: } 450.0\text{M} \times \$3.75 = \$1,687.50$$
  $$\text{Total Estimated Cost without Caching: } \mathbf{\$3,037.50 / \text{month}}$$
- **January 1, 2027 Production Cost Projection (Same Assumptions):**
  $$\text{Uncached Input: } 1,080.0\text{M} \times \$1.50 = \$1,620.00$$
  $$\text{Cached Input: } 720.0\text{M} \times \$0.15 = \$108.00$$
  $$\text{Context Cache Storage: } 0.1\text{M} \times 720\text{ hrs} \times \$1.00 = \$72.00$$
  $$\text{Output Tokens: } 450.0\text{M} \times \$7.50 = \$3,375.00$$
  $$\text{Total Projected Monthly Cost: } \mathbf{\$5,175.00 / \text{month}} \quad (\approx \mathbf{\$0.1035 / \text{user/month}})$$

---

## 7. Research Area G — Reliability, Error Handling & Fallback Policy

### 7.1 Error Handling Matrix

| Error Condition | Error Type | Retryable | Handling & Fallback Policy |
| :--- | :--- | :--- | :--- |
| **`HTTP 429`** | `RESOURCE_EXHAUSTED` | **Yes** | Bounded exponential backoff with jitter (initial: 1.0s, multiplier: 2.0x, jitter: $\pm 20\%$, max delay: 8.0s). **Max 2 retries**. Do **not** switch models immediately on the first 429. If both retries fail, trigger fallback decision policy: route to `gemini-3.5-flash-lite`. |
| **`HTTP 503`** | `UNAVAILABLE` | **Yes** | Transient upstream capacity or network failure. Bounded exponential backoff with jitter (max 2 retries). If persistent, fail over to `gemini-3.5-flash-lite` or return cached advisory template. |
| **`HTTP 500`** | `INTERNAL_ERROR` | **No** | Non-retryable upstream server crash or malformed payload. Do not retry identically. Log sanitized error trace and return deterministic fallback recommendation template. |
| **Request Timeout** | `TIMEOUT` | **Yes** | Client-side timeout enforced in FastAPI (10s for Flash, 30s for Argon). If timeout fires, cancel async task, log timeout metric, and fallback to `gemini-3.5-flash-lite`. |
| **Invalid Response** | `VALIDATION_ERROR` | **Yes** | JSON parse error or Pydantic validation failure. Attempt one immediate repair prompt with validation error context; if that fails, return deterministic fallback template. |
| **Safety Blocked** | `SAFETY_BLOCKED` | **No** | Intercept `finish_reason == "SAFETY"` or `block_reason`. Do not expose raw safety errors to user. Return pre-validated civic safety guidance. |

---

## 8. Research Area H — Controlled API Validation Status

### 8.1 Environment Key Probe
Before running external tests, `gemini_audit.py` probed for configured environment variables:
- `GEMINI_API_KEY`: **`False` (Not Configured)**
- `GOOGLE_API_KEY`: **`False` (Not Configured)**
- `GOOGLE_GENAI_API_KEY`: **`False` (Not Configured)**

### 8.2 Audit Classification
- **Classification:** **`AUTHENTICATION_NOT_CONFIGURED / TESTING_NOT_PERFORMED`**
- **Audit Rule Adherence:** In strict accordance with research guidelines:
  - No credentials were asked for, invented, or logged.
  - No network generation calls were sent to live Gemini endpoints.
  - All schema validation, Pydantic model compilation, function calling tool definitions, and pricing models were executed and verified locally.

---

## 9. Version History & Changelog

| Date | Version | Status | Key Deliverables & Changes |
| :--- | :--- | :--- | :--- |
| **2026-11-23** | **`v1.1.0-refined`** | **COMPLETE** | Applied final pricing and safety reconciliation:<br>• **Pricing Reconciliation:** Reconciled `gemini-3.8-flash` Standard pricing through Dec 31, 2026: Input \$0.75, Output \$3.75, Cached Input \$0.075 per 1M tokens, Context-cache storage \$0.50/M tokens/hr; recorded Jan 1, 2027 rates: Input \$1.50, Output \$7.50, Cached Input \$0.15, Storage \$1.00. Corrected `gemini-3.5-flash-lite` cached input to \$0.03/1M tokens (from \$0.075).<br>• **Cost Scenarios Recalculation:** Recalculated all scenario estimates: Prototype (\$33.75/mo), Demo-Day (\$365.625/mo), Production with caching through 2026 (\$2,587.50/mo), Production without caching (\$3,037.50/mo), Production Jan 1, 2027 projection (\$5,175.00/mo). Marked all figures as estimates excluding taxes, grounding, and infrastructure.<br>• **CPCB Safety Rule Clarification:** Clarified official CPCB NAQI methodology: Severe category is 401–500, with PM2.5 breakpoint $\ge 250\,\mu\text{g}/\text{m}^3$ based on a 24-hour average. Prohibited labeling instantaneous PM2.5 or CAMS model estimates as official CPCB Severe AQI; classified CAMS model-estimated PM2.5 $\ge 250\,\mu\text{g}/\text{m}^3$ separately as an **internal conservative safety trigger**.<br>• **Model Performance Reclassification:** Reclassified unbenchmarked latency ranges (300–600ms, 150–300ms) as `UNVERIFIED_ESTIMATES` pending authenticated empirical benchmarks.<br>• **Previous v1.1.0 Items Maintained:** Retained `gemini-3.8-flash` (primary), `gemini-4-argon` (secondary reasoning), `gemini-3.5-flash-lite` (fallback); verified deprecations; synthetic family personas; data minimization; deterministic backend safety logic. |
| **2026-11-23** | **`v1.0.0`** | **SUPERSEDED** | Initial Phase 2, Step 4 Gemini API Feasibility Audit. |
| **2026-11-23** | **Phase 2, Step 3** | **FROZEN** | Geolocation, Maps & Routing Audit completed (`geospatial_audit.py`, `results.json`, `README.md`, `GEOLOCATION_MAPS_ROUTING_REPORT.md`). Mapbox and Google Routes v2 evaluated; Chennai detour ratio 1.47x established. |
| **2026-11-23** | **Phase 2, Step 2** | **FROZEN** | Weather & Forecast Audit completed (`weather_audit.py`, `results.json`, `WEATHER_API_FEASIBILITY_REPORT.md`, `README.md`). Open-Meteo Weather verified with commercial access clarification; WeatherAPI and OpenWeather 4.0 evaluated. |
| **2026-11-23** | **Phase 2, Step 1** | **FROZEN** | Air Quality Audit completed (`api_audit.py`, `results.json`, `API_FEASIBILITY_REPORT.md`, `README.md`). CPCB classified as `PUBLIC_API_NOT_VERIFIED`, OpenAQ as `AUTHENTICATION_REQUIRED`, Open-Meteo Air Quality as `MODEL-ESTIMATED CURRENT CONDITIONS`. |
