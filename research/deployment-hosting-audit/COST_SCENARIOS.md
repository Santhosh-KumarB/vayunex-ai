# VAYUNEX AI — Deployment & Infrastructure Cost Scenarios

**Document Reference:** `VAYUNEX-RES-PH2-STEP06-COST-SCENARIOS`  
**Research Phase:** Phase 2 — Technical Research & Feasibility  
**Step:** Step 6 — Deployment & Hosting Feasibility Audit (v1.1.0-refined)  
**Date:** November 23, 2026  
**Auditor Roles:** Senior DevOps Architect, Cloud Financial Analyst (FinOps)  
**Status:** **PENDING HUMAN REVIEW (Not marked frozen or approved)**

---

## 1. Cost Modeling Assumptions & Billing Rules

All cost calculations in this document are derived from official vendor pricing documentation verified on November 23, 2026:
- **Vercel Pricing:** Official catalog (`https://vercel.com/pricing`). Hobby is $0.00/mo (restricted to personal/non-commercial use); Pro is $20.00/user/month (commercial use permitted).
- **Render Pricing:** Official catalog (`https://render.com/pricing`). Individual workspace subscription is $0.00/mo; Free web service compute is $0.00/mo (with 15-min inactivity spin-down); Starter compute is $7.00/mo; Standard compute is $25.00/mo.
- **Supabase Pricing:** Official catalog (`https://supabase.com/pricing`). Free is $0.00/mo (with 7-day inactivity pause); Pro is $25.00/mo base (includes $10.00/mo compute credit, which covers the Micro compute instance). Optional custom domain add-on is $10.00/month.
- **Domain Fees Separation:**
  - **Domain Registrar Fee:** An annual domain registration fee paid to a domain registrar (e.g., Cloudflare Registrar at ~$10.00 / year ≈ **$0.85 / month** prorated).
  - **Platform Custom Domain Fees:** Vercel and Render charge **$0.00 platform fees** for custom domains. Supabase charges **$10.00 / month** as a platform add-on for dedicated custom domain routing on auth/API endpoints.
- **Currency Standard:** All vendor invoices are denominated in **US Dollars (USD)**. For Indian municipal operational context, an illustrative exchange rate of **1 USD ≈ ₹84.50 INR** is applied.
- **Invoice Disclaimer:** **All figures represent architectural engineering projections based on stated usage parameters. They do NOT constitute guaranteed vendor invoices or commitments.**

---

## 2. Detailed Itemized Cost Scenarios

### 2.1 Scenario 1: Competition Prototype / Low Traffic

**Context:** Hackathon judging evaluation, mentor demonstrations, and initial testing by ~100 registered residents in Chennai.

#### Traffic & Infrastructure Sizing
- Registered Users: 100
- Monthly Active Users (MAUs): 100
- Daily API Requests: ~250 requests / day
- Frontend Monthly Bandwidth (Egress): ~2.5 GB (HTML, Tailwind CSS, Mapbox JS bundle)
- Backend Compute Hours: Intermittent (~50 hours of active testing)
- Database Storage Volume: ~65 MB (17 tables + 3 months CAAQMS station history)
- File Storage (Photos): ~150 MB (50 citizen hazard reports @ 3 MB)

#### Itemized Monthly Cost Breakdown
| Infrastructure Component | Selected Tier | Quota Allocation | Estimated Usage | Monthly Cost (USD) | Monthly Cost (INR) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend: Vercel** | **Hobby Plan** | 100 GB egress, 60s max execution | 2.5 GB egress (2.5%) | **$0.00** | ₹0.00 |
| **Backend Workspace: Render** | **Individual Workspace** | Team seats: 1 | 1 developer | **$0.00** | ₹0.00 |
| **Backend Compute: Render** | **Free Web Service** | 750 free hrs/mo, 512 MB RAM | ~50 active hrs (6.7%) | **$0.00** | ₹0.00 |
| **Database & Auth: Supabase** | **Free Tier** | 500 MB DB, 1 GB storage, 50k MAU | 65 MB DB (13.0%) | **$0.00** | ₹0.00 |
| **Database Compute Credit / Fee**| Included in Free | Shared compute included | Baseline operations | **$0.00** | ₹0.00 |
| **AI Inference: Gemini API** | **Free Tier (Developer)** | 15 RPM, 1M TPM (`gemini-3.8-flash`) | <2,000 prompt calls | **$0.00** | ₹0.00 |
| **Domain Registrar (Prorated)** | Default Subdomains | `*.vercel.app`, `*.onrender.com` | No custom domain | **$0.00** | ₹0.00 |
| **Bandwidth & Overages** | N/A | Included in base quotas | Zero overages | **$0.00** | ₹0.00 |
| **Total Baseline Monthly Cost** | — | — | — | **$0.00 / month** | **₹0.00 / month** |

#### Recommended Prototype Demo-Week Enhancement ($7.00)
- **The Cold-Start Vulnerability:** Render Free tier web services spin down after 15 minutes of inactivity. Official documentation notes an **"approximately one minute"** delay on the initial incoming request when spinning up from sleep. When a hackathon judge clicks the demo link, this latency creates an undesirable first impression.
- **The Recommended Upgrade:** For the active evaluation week, upgrade Render compute to the **Starter Plan ($7.00 / month)**. This ensures the backend remains 100% awake 24/7 with zero cold starts.
- **Total Demo-Week Budget:** **$7.00 / month (≈ ₹591.50 INR)**.

---

### 2.2 Scenario 2: Moderate Pilot Launch (1,000 MAU)

**Context:** Public pilot launch across two residential wards in Chennai (Velachery & Adyar) with active community clean-air reporting.

#### Traffic & Infrastructure Sizing
- Registered Users: 1,000
- Monthly Active Users (MAUs): 1,000
- Daily Active Users (DAUs): ~350
- Daily API Requests: ~5,000 requests / day (150,000 requests / month)
- Frontend Monthly Bandwidth (Egress): ~25.0 GB
- Backend Compute Hours: 730 hours (24/7 continuous operation)
- Database Storage Volume: ~420 MB (approaching Free 500 MB limit)
- File Storage (Photos): ~1.8 GB (exceeds Free 1 GB limit)
- Peak Concurrent Realtime Connections: ~120 connections

#### Itemized Monthly Cost Breakdown
| Infrastructure Component | Selected Tier | Included Quota | Estimated Usage | Monthly Cost (USD) | Monthly Cost (INR) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend: Vercel** | **Pro Plan (1 seat)** | 1,000 GB egress, 300s timeout | 25 GB egress (2.5%) | **$20.00** | ₹1,690.00 |
| **Backend Workspace: Render** | **Individual Workspace** | Team seats: 1 | 1 developer | **$0.00** | ₹0.00 |
| **Backend Compute: Render** | **Starter Plan** | 512 MB RAM, 0.5 CPU, 1 worker, 24/7 | 730 hrs (100%) | **$7.00** | ₹591.50 |
| **Database: Supabase (Base)** | **Pro Tier (Base)** | 8 GB DB, 100 GB files, 500 conns | 420 MB DB, 1.8 GB files | **$25.00** | ₹2,112.50 |
| **Database Compute Credit** | Included in Pro | $10/mo credit (covers Micro) | Micro compute instance | **-$10.00** | -₹845.00 |
| **Database Compute Instance** | Micro Instance | 2-core shared, 1 GB RAM | 730 hrs | **+$10.00** | +₹845.00 |
| **AI Inference: Gemini API** | Paid Standard Tier | `gemini-3.8-flash` Standard rates | ~40,000 calls (~20M in / 4M out)| **$5.50** | ₹464.75 |
| **Domain Registrar (Cloudflare)** | Prorated Annual | ~$10.00 / year (.org / .ai / .com) | 1 domain | **$0.85** | ₹71.83 |
| **Platform Custom Domain Fees** | Vercel & Render | $0.00 platform fee for custom domain | Included | **$0.00** | ₹0.00 |
| **Bandwidth & Overages** | N/A | Covered by plan allocations | Zero overages | **$0.00** | ₹0.00 |
| **Total Itemized Monthly Cost** | — | — | Exact mathematical sum | **$58.35 / month** | **₹4,930.58 / month** |

*Exact Arithmetic Check:*  
`$20.00 + $0.00 + $7.00 + $25.00 + (-$10.00 + $10.00) + $5.50 + $0.85 + $0.00 = $58.35 / month` (₹4,930.58 INR).

*Key Justifications:*
1. Vercel Pro ($20/mo) provides commercial authorization, 1 TB bandwidth, and 300s function timeouts.
2. Render Starter ($7/mo) ensures 24/7 continuous uptime with zero sleeping for Chennai residents.
3. Supabase Pro ($25/mo) accommodates 1.8 GB of citizen hazard report photos (exceeding the Free 1 GB limit) and eliminates project pausing.
4. Cloudflare Registrar domain fee ($0.85/mo prorated) provides dedicated community branding.

---

### 2.3 Scenario 3: Production-Scale Municipal Growth (10,000 MAU)

**Context:** Municipal expansion across Greater Chennai Corporation wards, handling peak traffic surges during severe air pollution inversion events (e.g. winter smog / Diwali).

#### Traffic & Infrastructure Sizing
- Registered Users: 12,000
- Monthly Active Users (MAUs): 10,000
- Daily Active Users (DAUs): ~3,500
- Daily API Requests: ~80,000 requests / day (2,400,000 requests / month)
- Frontend Monthly Bandwidth (Egress): ~180.0 GB
- Backend Compute Hours: 730 hours (continuous multi-worker operation)
- Database Storage Volume: ~4.5 GB (1 year of historical telemetry, schedules, and AI plans)
- File Storage (Photos): ~22.0 GB (~7,500 verified community hazard reports)
- Peak Concurrent Realtime Connections: ~450 connections (approaches 500 connection limit)

#### Itemized Monthly Cost Breakdown (Baseline Production Sizing)
| Infrastructure Component | Selected Tier | Quota Allocation | Estimated Usage | Monthly Cost (USD) | Monthly Cost (INR) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend: Vercel** | **Pro Plan (1 seat)** | 1,000 GB egress, commercial use | 180 GB egress (18.0%) | **$20.00** | ₹1,690.00 |
| **Backend Workspace: Render** | **Individual Workspace** | Team seats: 1 | 1 developer | **$0.00** | ₹0.00 |
| **Backend Compute: Render** | **Standard Plan** | 2 GB RAM, 1 CPU core | High concurrency handling | **$25.00** | ₹2,112.50 |
| **Database: Supabase (Base)** | **Pro Tier (Base)** | 8 GB DB, 100 GB files, 250 GB egress | 4.5 GB DB, 22 GB files | **$25.00** | ₹2,112.50 |
| **Database Compute Credit** | Included in Pro | $10/mo credit | Covers Micro compute | **-$10.00** | -₹845.00 |
| **Database Compute Sizing** | Micro Compute | 2-core shared, 1 GB RAM | Baseline operations | **+$10.00** | +₹845.00 |
| **AI Inference: Gemini API** | Paid Standard Tier | `gemini-3.8-flash` Standard rates | ~350,000 calls (~175M in / 35M out)| **$42.00** | ₹3,549.00 |
| **Domain Registrar (Cloudflare)** | Prorated Annual | ~$10.00 / year (.org / .ai / .com) | 1 domain | **$0.85** | ₹71.83 |
| **Supabase Custom Domain Add-on**| Platform Add-on | Dedicated custom domain on Auth/API | Dedicated municipal branding | **$10.00** | ₹845.00 |
| **Platform Custom Domain Fees** | Vercel & Render | $0.00 platform fee for custom domain | Included | **$0.00** | ₹0.00 |
| **Overages & Extra Bandwidth** | N/A | Covered by plan quotas | Zero overages | **$0.00** | ₹0.00 |
| **Total Baseline Production Cost**| — | — | Exact mathematical sum | **$122.85 / month** | **₹10,380.83 / month** |

*Exact Arithmetic Check:*  
`$20.00 + $0.00 + $25.00 + $25.00 + (-$10.00 + $10.00) + $42.00 + $0.85 + $10.00 + $0.00 = $122.85 / month` (₹10,380.83 INR).

#### Illustrative Production Cost Spectrum ($70.85 – $182.85 / month)
The final monthly invoice varies depending on operational scaling choices and traffic surges:
1. **Low-End Infrastructure Baseline ($70.85 / month):** Vercel Pro ($20.00) + Render Standard ($25.00) + Supabase Pro ($25.00) + Domain Registrar ($0.85) = **$70.85 / month** (₹5,986.83 INR, excluding variable AI tokens and optional platform add-ons).
2. **Compute Scaling Upgrade (+$50.00 / month net):** If staging workload benchmarks show that complex PostGIS spatial corridor buffering saturates the Micro instance, upgrading to Medium compute ($60.00 minus $10.00 credit) adds **$50.00 / month**, raising total monthly spend to **$172.85 / month** (₹14,605.83 INR).
3. **Realtime Surge Buffer (+$10.00 / month):** If peak concurrent pollution event connections exceed the 500-connection tier limit up to 1,500 connections, Supabase bills **$10.00 per 1,000 additional connections**, bringing the upper bound to **$182.85 / month** (₹15,450.83 INR).

---

## 3. Financial Comparison Across Providers for Production Backend

If VAYUNEX AI migrates its backend to a local Indian data center for production latency optimization, the comparative monthly compute costs compare as follows:

| Provider & Tier | Configuration | Estimated Monthly Cost | Supabase Network Path & Latency Classification |
| :--- | :--- | :--- | :--- |
| **Render Standard** | 1 CPU, 2 GB RAM (Singapore `singapore`) | **$25.00 / month** | Cross-border undersea cable (~55–75 ms `ESTIMATED_NOT_MEASURED`) |
| **Fly.io Micro-VMs** | 2 shared CPUs, 2 GB RAM (Mumbai `bom`) | **~$22.00 – $28.00 / month** | Potential Regional Proximity Advantage (`ESTIMATED_NOT_MEASURED`; Staging benchmarks required) |
| **Amazon ECS Express Mode / Fargate** | 0.25 vCPU, 0.5 GB RAM + Application Load Balancer (Mumbai `ap-south-1`) | **~$25.00 – $38.00 / month** | Public HTTPS in Same AWS Region (`ESTIMATED_NOT_MEASURED`; Note: AWS App Runner CLOSED to new customers; same AWS region does NOT provide private VPC to Supabase) |

---

## 4. FinOps Recommendations & Cost Control Checklist

1. **Spend Cap Enforcement:** Enable the Supabase Spend Cap and Vercel Spend Limits in project settings to prevent unexpected overages during traffic surges.
2. **Cache Headers on Community Photos:** Enforce `Cache-Control: public, max-age=31536000, immutable` on all citizen hazard report photos served from Supabase Storage via CDN, minimizing database storage egress.
3. **Stateless Backend Hygiene:** Ensure FastAPI container instances require zero persistent disks, keeping Render or Fly.io compute costs minimal.
4. **Separate Registrar and Platform Fees:** Manage the root custom domain via an at-cost registrar (e.g. Cloudflare Registrar at ~$0.85/mo prorated) rather than paying marked-up registrar bundles.
