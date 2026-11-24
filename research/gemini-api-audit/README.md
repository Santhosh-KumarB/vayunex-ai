# VAYUNEX AI — Gemini API Feasibility Audit (v1.1.0-refined)

This directory contains the technical feasibility audit, Pydantic schema validation proof-of-concept, deterministic safety rules, and architectural evaluation of the **Google Gemini Developer API** for **VAYUNEX AI** (Phase 2, Step 4).

## 1. Audit Overview

- **Project:** VAYUNEX AI — Intelligence for a Breathable Future
- **Challenge:** Google PromptWars: Virtual 2026, Main Challenge 06
- **Research Date:** November 23, 2026
- **Audit Version:** `v1.1.0-refined` (Final Pricing & Safety Reconciliation)
- **Auditor:** Senior AI Solutions Architect & Generative AI Engineer
- **Core Role:** Gemini acts strictly as the **intelligence, reasoning, and explanation layer**. Gemini is **never** the source of authoritative live environmental measurements (which are supplied by verified backend integrations with CPCB/TNPCB and Open-Meteo).

---

## 2. Directory Structure

```text
research/gemini-api-audit/
├── README.md                              # Operational overview, execution guide & decision summary
├── GEMINI_API_FEASIBILITY_REPORT.md       # In-depth architectural, pricing & safety feasibility report
├── gemini_audit.py                        # Automated audit runner & Pydantic schema validation script
└── results.json                           # Structured empirical results, schema models & scenario costs
```

---

## 3. Executive Decision Matrix

| Model Candidate | Official Model ID | Lifecycle Status | Primary Architectural Role | Standard Tier Pricing (per 1M tokens) | Latency Classification | Key Strengths & Trade-offs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Gemini 3.8 Flash** | `gemini-3.8-flash` | Generally Available (GA) | **PRIMARY MODEL (Prototype & Production MVP)** | • Through Dec 31, 2026:<br>In: **\$0.75**, Out: **\$3.75**, Cache: **\$0.075**<br>Storage: **\$0.50**/M tokens/hr<br>• Starting Jan 1, 2027:<br>In: **\$1.50**, Out: **\$7.50**, Cache: **\$0.15**<br>Storage: **\$1.00**/M tokens/hr | `UNVERIFIED_ESTIMATE`<br>Low latency relative to reasoning models (empirical timings require live test) | 1M token context, native Pydantic structured output, automatic function calling, and verified low operational cost. Ideal for conversational assistant and real-time day replanning. |
| **Gemini 4 Argon** | `gemini-4-argon` | Generally Available (GA) | **SECONDARY MODEL (Complex Reasoning)** | • Promotional (thru Nov 30, 2026):<br>In: **\$2.00**, Out: **\$10.00**, Cache: **\$0.10**<br>• Standard (Dec 1, 2026+):<br>In: **\$4.00**, Out: **\$20.00** | `UNVERIFIED_ESTIMATE`<br>Higher latency due to thinking passes (LOW, MEDIUM, HIGH) | Frontier reasoning model with native thinking capabilities. Reserved for What-if Impact Simulator. Not available on Free Tier. Higher cost. |
| **Gemini 3.5 Flash-Lite** | `gemini-3.5-flash-lite` | Generally Available (GA) | **FALLBACK & UTILITY MODEL** | In: **\$0.30**, Out: **\$2.50**<br>Cached Input: **\$0.03**<br>Storage: **\$1.00**/M tokens/hr | `UNVERIFIED_ESTIMATE`<br>Extremely low latency relative to standard models | High-frequency utility model for intent classification, alert summarization, and designated fallback when primary model is rate-limited (HTTP 429 after 2 retries). |

### Official Lifecycle & Deprecations Summary
- `gemini-1.5-flash` & `gemini-1.5-pro`: **Deprecated & Shut Down** (September 29, 2025).
- `gemini-2.0-flash`: **Deprecated & Shut Down** (June 1, 2026).
- `gemini-2.5-flash` & `gemini-2.5-pro`: **Deprecated / Retired** (phased out in late 2026 in favor of Gemini 3.x/4.x).

---

## 4. Corrected Data Governance & Privacy Terms

### Free Tier vs. Paid Tier Distinctions
1. **Product-Improvement Data Use:**
   - **Free Tier:** Content submitted may be reviewed by human annotators and used by Google to develop and improve Google products and machine learning technologies.
   - **Paid Tier:** Content submitted is **not used to train or improve Google products** under applicable terms.
2. **Retention and Transient Storage:**
   - The Paid Tier does **not** automatically provide zero data retention. Operational logs, abuse detection buffers, and token telemetry may be stored transiently on Google infrastructure for up to 30 days unless specific enterprise agreements supersede.
3. **Data Processing Terms & Residency:**
   - AI Studio operates under Google AI Studio Terms of Service. Enterprise Google Cloud Data Processing Addendum (DPA) applies to Vertex AI enterprise agreements.
   - The Gemini Developer API does **not** guarantee geographic data residency within India; processing may occur across global Google data centers. True Indian residency requires Google Cloud Vertex AI enterprise configurations.
4. **No Blanket Compliance Claims:**
   - No claim of blanket regulatory compliance (e.g. HIPAA, GDPR, or India DPDP Act) is made without an authoritative, signed enterprise contract.

### Prototype Privacy & Data Minimization Rules
- **Synthetic Family Profiles:** Prototype testing must use synthetic, generated personas. **Identifiable family data must never be sent to the Gemini API**.
- **Health Attribute Minimization:** Avoid including child health conditions, pregnancy status, or elderly medical vulnerabilities in prompts unless strictly necessary and contractually justified.
- **GPS Coordinates:** Rounding coordinates to two decimal places (~1.1 km) is **data minimization**, not anonymization. Exact coordinates, home addresses, and routine histories must be masked.

---

## 5. CPCB NAQI Methodology & Differentiated Safety Policy

VAYUNEX AI enforces severe-pollution safety through **deterministic FastAPI backend logic**, strictly adhering to official CPCB National Air Quality Index (NAQI) rules:

### Official CPCB NAQI Methodology
- **Severe AQI Category:** 401–500.
- **PM2.5 Breakpoint for Severe:** 250 µg/m³ and above, **based on a 24-hour average**.
- **Averaging Rules:**
  - Official CPCB AQI must be derived from relevant measured pollutant sub-indices and applicable regulatory averaging periods (24-hour rolling averages for PM2.5, PM10, NO2, SO2, NH3, Pb; 8-hour averages for CO and O3).
  - A single instantaneous PM2.5 reading must **never** be labeled as a CPCB Severe AQI classification.
  - CAMS model-estimated current PM2.5 must **never** be treated as equivalent to a 24-hour physical station measurement.

### Differentiated Safety Triggers in FastAPI
1. **`REGULATORY_CPCB_AQI_SEVERE`:** Reported CPCB CAAQMS 24-hour AQI $\ge 401$ (In-situ regulatory station; 24-hour average).
2. **`REGULATORY_24H_PM25_SEVERE`:** Reported CPCB CAAQMS 24-hour PM2.5 $\ge 250.0\,\mu\text{g}/\text{m}^3$ (In-situ regulatory station; 24-hour average).
3. **`INTERNAL_CONSERVATIVE_MODEL_PRECAUTION`:** CAMS model-estimated current PM2.5 $\ge 250.0\,\mu\text{g}/\text{m}^3$ (Model reanalysis estimate; current timestep). Explicitly classified as an **internal conservative safety trigger (precautionary action)**, distinguished from regulatory station observations.

### Enforcement Rules
- **Pre-Generation Constraint:** If any trigger is active, FastAPI pre-filters the prompt, injecting hard constraints prohibiting outdoor exercise or children's outdoor play.
- **Post-Generation Validation:** FastAPI inspects the Pydantic output. If outdoor activity is suggested during active safety triggers, FastAPI discards the output and injects a pre-validated deterministic advisory template.
- **Model Role:** Gemini **cannot override** backend safety restrictions; its role is strictly to explain validated safety decisions in clear language.
- **Medical Boundary:** Mandatory disclaimer enforced: *"This is an environmental exposure management recommendation, not medical advice, diagnosis, or treatment. Consult a licensed healthcare professional for clinical guidance."*

---

## 6. Reliability & Fallback Policy

| Failure Condition | Retryable | Handling & Fallback Policy |
| :--- | :--- | :--- |
| **HTTP 429 (Resource Exhausted)** | Yes | Bounded exponential backoff with jitter (initial delay: 1.0s, multiplier: 2.0x, jitter: $\pm 20\%$, max delay: 8.0s). Max 2 retries. **Do not switch models immediately on the first 429**. If both retries fail, route to `gemini-3.5-flash-lite`. |
| **HTTP 503 (Unavailable)** | Yes | Transient capacity or network failure. Bounded exponential backoff (max 2 retries). If persistent, route to `gemini-3.5-flash-lite` or return cached advisory. |
| **HTTP 500 (Internal Error)** | No | Non-retryable server crash. Do not retry identically. Log sanitized error trace and return deterministic fallback recommendation template. |
| **Request Timeout** | Yes | Client timeout enforced in FastAPI (10s for Flash, 30s for Argon). If timeout fires, cancel async task, log metric, and fallback to `gemini-3.5-flash-lite`. |
| **Invalid Model Response** | Yes | JSON parse error or Pydantic validation failure. Attempt one immediate repair prompt with validation error context; if that fails, return deterministic fallback template. |
| **Safety-Blocked Response** | No | Intercept `finish_reason == "SAFETY"` or `block_reason`. Return pre-validated civic safety guidance. |

---

## 7. Recalculated Cost Scenarios (Architectural Estimates)

> **Disclaimer:** All figures below represent architectural estimates based on stated token-consumption assumptions and published API pricing. They do not constitute actual invoices. Grounding, taxes, infrastructure, and other separately billed services are excluded.

### Summary Table

| Deployment Scenario | Active Users & Daily Queries | Monthly Input Tokens | Monthly Output Tokens | Monthly Cost (`gemini-3.8-flash` through 2026) | Daily Equivalent | Feasibility & Tier Assessment |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Small Prototype** | 100 DAU / 500 queries/day | 22.5M uncached | 4.5M output | **\$33.75** | **\$1.125 / day** | Input: 22.5M × \$0.75 = \$16.875; Output: 4.5M × \$3.75 = \$16.875. Fits Free Tier volume, but Paid Tier 1 mandatory for data privacy. |
| **2. Moderate Demo-Day** | 1,000 DAU / 5,000 queries/day | 225.0M uncached | 52.5M output | **\$365.625** | **\$12.188 / day** | Input: 225M × \$0.75 = \$168.75; Output: 52.5M × \$3.75 = \$196.875. Exceeds Free Tier RPD cap (1,500 RPD). Paid Tier 1 mandatory. |
| **3. Future Production (with Caching)** | 50,000 MAU / 1.5M queries/mo | • 1.08B uncached (60%)<br>• 720M cached (40%) | 450.0M output | **\$2,587.50** | **\$0.0518 / user / mo** | Uncached: 1.08B × \$0.75 = \$810; Cached: 720M × \$0.075 = \$54; Cache storage: 100k × 720 hrs × \$0.50 = \$36; Output: 450M × \$3.75 = \$1,687.50. |
| **Production without Caching** | 50,000 MAU / 1.5M queries/mo | 1.8B uncached | 450.0M output | **\$3,037.50** | **\$0.0608 / user / mo** | Input: 1.8B × \$0.75 = \$1,350; Output: 450M × \$3.75 = \$1,687.50. |
| **Production 2027 Projection** | 50,000 MAU / 1.5M queries/mo | • 1.08B uncached<br>• 720M cached | 450.0M output | **\$5,175.00** | **\$0.1035 / user / mo** | Uncached: 1.08B × \$1.50 = \$1,620; Cached: 720M × \$0.15 = \$108; Storage: 100k × 720 hrs × \$1.00 = \$72; Output: 450M × \$7.50 = \$3,375. |

---

## 8. Version Changelog

### v1.1.0-refined (November 23, 2026 — Final Reconciliation)
- **Pricing Reconciliation:** Reconciled `gemini-3.8-flash` Standard pricing through Dec 31, 2026: Input \$0.75, Output \$3.75, Cached Input \$0.075 per 1M tokens, Context-cache storage \$0.50/M tokens/hr; recorded Jan 1, 2027 rates: Input \$1.50, Output \$7.50, Cached Input \$0.15, Storage \$1.00. Corrected `gemini-3.5-flash-lite` cached input to \$0.03/1M tokens (from \$0.075).
- **Cost Scenarios Recalculation:** Recalculated all scenario estimates: Prototype (\$33.75/mo), Demo-Day (\$365.625/mo), Production with caching through 2026 (\$2,587.50/mo), Production without caching (\$3,037.50/mo), Production Jan 1, 2027 projection (\$5,175.00/mo). Marked all figures as estimates excluding taxes, grounding, and infrastructure.
- **CPCB Safety Rule Clarification:** Clarified official CPCB NAQI methodology: Severe category is 401–500, with PM2.5 breakpoint $\ge 250\,\mu\text{g}/\text{m}^3$ based on a 24-hour average. Prohibited labeling instantaneous PM2.5 or CAMS model estimates as official CPCB Severe AQI; classified CAMS model-estimated PM2.5 $\ge 250\,\mu\text{g}/\text{m}^3$ separately as an **internal conservative safety trigger**.
- **Model Performance Reclassification:** Reclassified unbenchmarked latency ranges (300–600ms, 150–300ms) as `UNVERIFIED_ESTIMATES` pending authenticated empirical benchmarks.
- **Previous v1.1.0 Items Maintained:** Retained `gemini-3.8-flash` (primary), `gemini-4-argon` (secondary reasoning), `gemini-3.5-flash-lite` (fallback); verified deprecations; synthetic family personas; data minimization; deterministic backend safety logic.

### v1.0.0 (November 23, 2026)
- Initial Phase 2, Step 4 Gemini API Feasibility Audit.
