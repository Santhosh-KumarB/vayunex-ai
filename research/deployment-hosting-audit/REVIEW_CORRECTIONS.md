# VAYUNEX AI — Deployment Audit Review Corrections & Evidence Validation

**Document:** Audit Review Correction Matrix & Evidence Reconciliation  
**Audit Step:** Phase 2, Step 6 — Deployment & Hosting Feasibility Audit (v1.1.0-refined)  
**Date:** November 23, 2026  
**Auditor Roles:** Senior DevOps Architect, Cloud Solutions Designer, SRE & FinOps Specialist  
**Status:** **PENDING HUMAN REVIEW (Not marked frozen or approved)**

---

## 1. Executive Correction Matrix (11 Human-Review Items)

The following table documents each initial finding or reviewed claim, its revised and verified formulation based on official documentation, the authoritative evidence source, and the resulting verification status:

| # | Dimension | Original Claim / Initial Draft | Revised & Verified Finding | Authoritative Evidence | Verification Status |
| :- | :--- | :--- | :--- | :--- | :--- |
| **1** | **AWS App Runner Lifecycle & Status** | "AWS App Runner is recommended as an AWS managed container option for FastAPI in Mumbai" | **AWS App Runner is officially CLOSED to new customers**. Existing customers may continue using it, but it cannot be recommended for new architectures. Its AWS replacement is **Amazon ECS Express Mode** / Amazon ECS on AWS Fargate ($25–$38/mo baseline with ALB). | AWS Official Documentation: "AWS App Runner is not available to new customers..." (`https://aws.amazon.com/apprunner/`); Amazon ECS Pricing (`https://aws.amazon.com/ecs/pricing/`). | `VERIFIED_OFFICIAL_DOCS`<br>`CLOSED_TO_NEW_CUSTOMERS` |
| **2** | **Render Cold-Start Duration** | "Render Free cold start takes 50 to 75 seconds on initial incoming request" | Replaced precise 50–75s duration with official documentation wording: **"approximately one minute"** delay on initial incoming request when spinning up from sleep. The 15-minute inactivity spin-down is retained. Actual cold-start duration marked **`NOT MEASURED`**. | Render Official Documentation: Free Web Services (`https://render.com/docs/free#free-web-services`). | `VERIFIED_OFFICIAL_WORDING`<br>`DURATION_NOT_MEASURED` |
| **3** | **Vercel Commercial Licensing** | "Vercel Hobby is strictly non-commercial; all public municipal pilots categorically require Pro" | Hobby tier is restricted to personal / non-commercial use. **Commercial status depends on actual project purpose, monetization, or organizational entity structure**. Hobby is appropriate for educational/hackathon prototype. Pro ($20/seat/mo) is appropriate if the project transitions to a commercial entity or paid municipal service. | Vercel Terms of Service (`https://vercel.com/legal/terms`); Vercel Pricing (`https://vercel.com/pricing`). | `VERIFIED_OFFICIAL_TERMS`<br>`CONTEXT_DEPENDENT_STATUS` |
| **4** | **Vercel Edge Performance** | "Vercel provides guaranteed sub-15 ms Indian CDN latency across India" | Removed unsupported guaranteed/sub-15 ms Indian CDN latency claims. **Distinguished global static CDN edge caching from dynamic function execution**. Verified function region configuration to Mumbai (`bom1`; default is `iad1`). Specific Chennai runtime latency marked **`NOT MEASURED`**. | Vercel Regions Documentation (`https://vercel.com/docs/edge-network/regions`). | `VERIFIED_OFFICIAL_DOCS`<br>`RUNTIME_NOT_MEASURED` |
| **5** | **Railway Pricing & Metering** | "Railway has no free tier and charges a flat $5/month base fee" | Corrected pricing from official docs (`https://railway.com/pricing`): **Free Plan ($0/mo with $1.00 monthly resource credit; services sleep when idle)**, **Hobby Plan ($5.00/mo platform fee with $5.00 included usage)**, **Pro Plan ($20.00/user/mo with $20.00 included usage)**. Metered at $0.000231/GB-hr RAM and $0.000463/vCPU-hr. | Railway Official Pricing Documentation (`https://railway.com/pricing`, `https://docs.railway.app/reference/pricing`). | `VERIFIED_OFFICIAL_DOCS`<br>`PRICING_MODEL_CORRECTED` |
| **6** | **Fly.io Regional Scope & Proximity** | "Fly.io operates in Mumbai (bom) and Delhi (del), delivering guaranteed <3 ms latency to Supabase" | **Delhi (`del`) removed from candidate scope**. Mumbai (`bom`) retained. Removed claim of guaranteed "<3 ms" latency without measurements; reclassified as a **POTENTIAL REGIONAL PROXIMITY ADVANTAGE** requiring staging benchmarks. | Fly.io Regions Documentation (`https://fly.io/docs/reference/regions/`). | `VERIFIED_OFFICIAL_DOCS`<br>`PROXIMITY_ADVANTAGE_UNVERIFIED` |
| **7** | **Cross-Region Network Latencies** | "55–75 ms cross-border RTT between Singapore and Mumbai is verified; <1 ms co-location guaranteed" | Removed `CROSS_BORDER_OVERHEAD_VERIFIED`. **Reclassified all latency figures as `ESTIMATED_NOT_MEASURED`**. Do not claim co-location guarantees <1 ms or <3 ms. Documented influencing factors (ISP routing, subsea cables, TLS handshakes, connection pooling, query batching). Defined 5-step staging benchmark plan. | Network engineering principles; lack of empirical staging probes. | `RECLASSIFIED_ESTIMATED`<br>`BENCHMARK_PLAN_DEFINED` |
| **8** | **AWS Cross-Account VPC Networking** | "Deploying backend in AWS Mumbai provides direct private VPC network peering to Supabase" | **Deploying in AWS Mumbai does NOT automatically provide private VPC connectivity to Supabase**. Supabase operates in its own AWS account and VPC. Connectivity between any cloud backend and Supabase occurs over public HTTPS / TLS-encrypted endpoints unless custom AWS PrivateLink / VPC peering is contracted. Private connectivity: **`NOT VERIFIED`**. | Supabase Architecture Documentation; AWS Cross-Account VPC Boundaries. | `VERIFIED_BOUNDARY_REALITY`<br>`PRIVATE_VPC_NOT_VERIFIED` |
| **9** | **Cost Scenarios Itemization & Currency** | "Scenario 2 is ~$57.50/mo; Scenario 3 is ~$132/mo; custom domains and platform fees mixed" | Recalculated all 3 scenarios with exact mathematical rigor: **Scenario 1 = $0.00/mo** ($7.00 optional demo week); **Scenario 2 = $58.35/mo** (₹4,930.58 INR); **Scenario 3 = $122.85/mo** (₹10,380.83 INR). Separated Render Individual workspace ($0/mo) from compute. Separated Cloudflare registrar fee ($0.85/mo) from Supabase custom domain add-on ($10.00/mo). Conversion: 1 USD = 84.50 INR. | Official Pricing Pages (Vercel, Render, Supabase, Cloudflare Registrar); Forex benchmark Nov 23, 2026. | `ARITHMETIC_EXACT_VERIFIED`<br>`ITEMIZED_FEES_SEPARATED` |
| **10** | **Render Worker Sizing & Health Checks** | "Start command runs `--workers 2`; health check guarantees zero downtime" | Recommended **`--workers 1`** for 512 MB instances to prevent Out-Of-Memory (OOM) crashes under concurrent load. Clarified that a **health-check endpoint does not itself guarantee zero downtime**; platform rollout behavior must be separated from application graceful shutdown (`SIGTERM`), connection draining, and DB pool handoff. | Uvicorn & FastAPI Memory Profiling Docs; Render Deployment Lifecycle Docs (`https://render.com/docs/deploys`). | `VERIFIED_OPERATIONAL_PRACTICE`<br>`WORKER_1_RECOMMENDED` |
| **11** | **Final Architecture Recommendations** | "Prematurely recommended AWS App Runner or Fly.io for production without benchmarks" | Separated recommendations: **A. Competition Demo:** Vercel Hobby (`bom1`) + Render Free/Starter ($7/mo) + Supabase Free (AWS Mumbai). **B. Future Production:** Evaluate Render Standard (Singapore), Fly.io Mumbai (`bom`), and Amazon ECS Express Mode via 5-step staging benchmark plan before freezing production backend selection. | Architectural Decision Records (ADR); FinOps staging protocol. | `VERIFIED_PHASED_SEPARATION`<br>`STAGING_GATE_ESTABLISHED` |

---

## 2. Detailed Evidence & Resolution Analysis

### 2.1 AWS App Runner Closure & Amazon ECS Express Mode / Fargate
- **Finding:** AWS has officially placed AWS App Runner into maintenance for existing customers, closing onboarding to new customers. Recommending App Runner for new architectures is obsolete.
- **Resolution:** Replaced all App Runner production references with **Amazon ECS Express Mode** / Amazon ECS on AWS Fargate. Itemized the realistic AWS baseline cost structure: Fargate 0.25 vCPU + 0.5 GB RAM (~$9.01/mo) + Application Load Balancer mandatory ingress (~$18.43/mo) + CloudWatch logging (~$3.00/mo), establishing a baseline of **$25.00 to $38.00 / month**.

### 2.2 Render Cold Starts & Worker Configuration
- **Finding:** Stating a hard "50 to 75 seconds" for Render cold starts implies an empirical measurement that was never run. Furthermore, running `--workers 2` on 512 MB containers risks Out-Of-Memory (OOM) failures when loading ML/Pydantic/Gemini libraries.
- **Resolution:** 
  1. Replaced cold-start claim with official wording: **"approximately one minute"**, marking actual duration as `NOT MEASURED`.
  2. Recommended a conservative single-worker configuration (`--workers 1`) on Free and Starter tiers, reserving multiple workers for 1 GB+ RAM instances.
  3. Clarified that while Render waits for `/api/v1/healthz` to return HTTP 200 during zero-downtime deploys, true zero downtime requires graceful application-level connection draining.

### 2.3 Vercel Commercial Licensing & Regional Execution
- **Finding:** Categorically stating that any municipal deployment automatically requires Vercel Pro is overly rigid; non-commercial community pilots can run on Hobby if non-monetized and educational. Furthermore, claims of "guaranteed sub-15 ms CDN latency" across India are unverified.
- **Resolution:** 
  1. Clarified that commercial status depends on actual entity structure, monetization, and terms. Hobby is appropriate for the hackathon prototype; Pro is appropriate if commercialized.
  2. Verified Mumbai (`bom1`) function configuration via `vercel.json`.
  3. Reclassified all dynamic and edge latencies from Chennai as `NOT MEASURED` (theoretical estimates only).

### 2.4 Railway Pricing Corrections
- **Finding:** Initial notes stated Railway had no free tier and billed a flat $5/month base.
- **Resolution:** Updated from official docs (`https://railway.com/pricing`): Railway offers a **Free Plan ($0/mo)** with **$1.00 monthly resource credit** (services sleep when idle), a **Hobby Plan ($5.00/mo)** with $5.00 included usage, and a **Pro Plan ($20.00/user/mo)** with $20.00 included usage. Metered per second at $0.000231/GB-hr RAM and $0.000463/vCPU-hr.

### 2.5 Fly.io Mumbai Scope & Latency Reclassification
- **Finding:** Delhi (`del`) was included without justification, and backend-to-Supabase latency in Mumbai was claimed to be "<3 ms guaranteed".
- **Resolution:** Removed Delhi (`del`). Retained Mumbai (`bom`). Reclassified co-location latency to Supabase as a **Potential Regional Proximity Advantage**, marking numerical latency as `ESTIMATED_NOT_MEASURED` pending staging benchmarks.

### 2.6 Cross-Region Latency & 5-Step Staging Benchmark Plan
- **Finding:** Labeling cross-region latency as "VERIFIED" without running network probes violates audit integrity.
- **Resolution:** Reclassified all latency figures as `ESTIMATED_NOT_MEASURED`. Defined a formal 5-step staging benchmark plan (deploy test endpoints, ping/traceroute from Chennai, synthetic DB queries, memory stress test, and multi-dimensional decision matrix).

### 2.7 AWS Cross-Account VPC Networking Reality
- **Finding:** Assuming that deploying FastAPI inside AWS Mumbai automatically provides private VPC peering to Supabase is technically incorrect.
- **Resolution:** Supabase operates in its own AWS account and VPC. All connections between AWS compute and Supabase flow over public HTTPS/REST and pooled database endpoints unless custom AWS PrivateLink or VPC peering is established. Private connectivity is marked `NOT VERIFIED`.

### 2.8 Itemized FinOps Cost Reconciliation
- **Finding:** Previous totals mixed workspace and compute fees, combined domain registrar fees with platform fees, and contained minor rounding discrepancies.
- **Resolution:** Itemized every component with mathematical rigor:
  - **Scenario 1:** $0.00 / month ($7.00 optional Render Starter upgrade).
  - **Scenario 2:** `$20.00 (Vercel Pro) + $0.00 (Render Individual) + $7.00 (Render Starter) + $25.00 (Supabase Pro base) + $0.00 (Net Compute Credit) + $5.50 (Gemini API) + $0.85 (Cloudflare Registrar) + $0.00 (Platform Domain Fees) = $58.35 / month` (₹4,930.58 INR).
  - **Scenario 3:** `$20.00 (Vercel Pro) + $0.00 (Render Individual) + $25.00 (Render Standard) + $25.00 (Supabase Pro base) + $0.00 (Net Compute Credit) + $42.00 (Gemini API) + $0.85 (Cloudflare Registrar) + $10.00 (Supabase Custom Domain Add-on) + $0.00 (Platform Domain Fees) = $122.85 / month` (₹10,380.83 INR).
  - Conversions verified at 1 USD = 84.50 INR.

### 2.9 Phased Architectural Separation
- **Finding:** The prototype evaluation was conflated with production recommendations.
- **Resolution:** Explicitly separated the **Competition Demo Architecture** ($0.00/mo baseline, optional $7.00 Starter upgrade) from the **Future Production Architecture** (which mandates the 5-step staging benchmark before choosing between Render Singapore, Fly.io Mumbai, or Amazon ECS Express Mode).
