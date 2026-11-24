# VAYUNEX AI — Deployment & Hosting Feasibility Audit Changelog

All technical evaluations, architectural decisions, and provider comparisons for the **Deployment & Hosting Feasibility Audit** (Phase 2, Step 6) are documented in this changelog.

---

## [v1.1.0] — 2026-11-23 (Human Review Refinements & Evidence Reconciliation)

### 1. Architectural & Provider Corrections (11 Items)
1. **AWS App Runner Officially Closed to New Customers:**
   - Updated audit findings to reflect that AWS App Runner is closed to onboarding new customers (existing customers remain supported).
   - Removed AWS App Runner as a recommended candidate for new production architectures.
   - Identified **Amazon ECS Express Mode** / Amazon ECS on AWS Fargate as the modern AWS replacement, while noting it lacks flat single-click simplicity.
   - Itemized real AWS deployment costs: Fargate compute (~$9.01/mo) + Application Load Balancer (~$18.43/mo) + CloudWatch logging (~$3.00/mo) = **$25.00 to $38.00 / month baseline**.
2. **Render Cold-Start Wording & Measurement Status:**
   - Replaced precise empirical-sounding claim of 50–75s with official Render documentation wording: **"approximately one minute"** delay on initial incoming request when spinning up from sleep.
   - Retained the 15-minute inactivity spin-down rule.
   - Classified actual runtime cold-start duration as **`NOT MEASURED`**.
3. **Vercel Hobby Commercial Use Licensing:**
   - Retained finding that Hobby tier is restricted to personal / non-commercial use.
   - Removed categorical assertion that all public municipal pilots automatically require Pro.
   - Clarified that commercial status depends on actual project purpose, monetization, or organizational entity structure; Hobby is permitted for educational/hackathon prototype, while Pro ($20/seat/mo) is appropriate if commercialized.
4. **Vercel Regional Edge Performance & Latency Reclassification:**
   - Verified serverless function region configuration to Mumbai (`bom1`; default is `iad1`).
   - Removed unsupported claims of guaranteed/sub-15 ms Indian CDN latency across India.
   - Explicitly distinguished global static CDN edge caching from dynamic function execution in `bom1`.
   - Classified runtime latency from Chennai as **`NOT MEASURED`** (theoretical estimate: 25–35 ms).
5. **Railway Pricing & Plan Restructuring:**
   - Corrected pricing models from official documentation (`https://railway.com/pricing`):
     - **Free Plan ($0.00 / month):** Includes $1.00 monthly resource credit; services sleep when idle.
     - **Hobby Plan ($5.00 / month platform fee):** Includes $5.00 of resource usage.
     - **Pro Plan ($20.00 / user / month):** Includes $20.00 of resource usage.
     - Metered per-second compute at $0.000231/GB-hr RAM and $0.000463/vCPU-hr.
6. **Fly.io Regional Scope & Proximity Advantage Reclassification:**
   - Retained Mumbai (`bom`) as a valid regional candidate; removed Delhi (`del`) from candidate scope.
   - Removed claims of guaranteed "<3 ms" latency to Supabase Mumbai without measurements.
   - Reclassified regional co-location as a **POTENTIAL REGIONAL PROXIMITY ADVANTAGE**, subject to staging benchmarks.
7. **Cross-Region Latency Reclassification & Staging Benchmark Plan:**
   - Removed `CROSS_BORDER_OVERHEAD_VERIFIED`.
   - Formally reclassified all latency figures across all providers as **`ESTIMATED_NOT_MEASURED`**.
   - Do not claim co-location guarantees <1 ms or <3 ms without empirical measurements.
   - Detailed influencing factors: ISP routing, BGP peering, undersea cable maintenance, TLS handshakes, TCP connection pooling, and query batching.
   - Formulated a 5-step staging benchmark plan before finalizing production backend architecture.
8. **AWS Cross-Account VPC Networking Reality:**
   - Removed assumption that deploying backend services in AWS Mumbai (`ap-south-1`) automatically provides private VPC peering to Supabase.
   - Clarified that Supabase operates in its own AWS account and VPC; communication flows over public HTTPS endpoints unless custom AWS PrivateLink or VPC peering is established. Private connectivity status: **`NOT VERIFIED`**.
9. **FinOps Itemized Mathematical Recalculation:**
   - Recalculated all 3 scenarios with exact arithmetic rigor (1 USD = 84.50 INR):
     - **Scenario 1 (Competition Prototype / 100 users):** **$0.00 / month** ($7.00 optional Render Starter upgrade for demo week).
     - **Scenario 2 (Moderate Pilot / 1,000 MAU):** Vercel Pro ($20.00) + Render Individual Workspace ($0.00) + Render Starter ($7.00) + Supabase Pro ($25.00 base, -$10 credit + $10 Micro compute = $0 net) + Gemini Standard ($5.50) + Cloudflare Registrar domain prorated ($0.85) = **$58.35 / month** (₹4,930.58 INR).
     - **Scenario 3 (Production Scale / 10,000 MAU):** Vercel Pro ($20.00) + Render Individual Workspace ($0.00) + Render Standard ($25.00) + Supabase Pro ($25.00 base, -$10 credit + $10 Micro compute = $0 net) + Gemini Standard ($42.00) + Cloudflare Registrar domain prorated ($0.85) + Supabase Custom Domain Add-on ($10.00) = **$122.85 / month** (₹10,380.83 INR).
   - Separated Render workspace subscription ($0 on Individual) from compute fees.
   - Separated domain registrar fee (~$0.85/mo prorated) from platform add-on fees (Supabase Custom Domain is $10/mo; Vercel & Render have $0 platform fee).
10. **Render Worker Sizing & Zero-Downtime Deployment Clarification:**
   - Recommended conservative **`--workers 1`** on 512 MB RAM instances (Free and Starter tiers) to prevent Out-Of-Memory (OOM) crashes under concurrent load.
   - Clarified that having a `/api/v1/healthz` endpoint does not alone guarantee zero downtime; platform deployment rollout must be separated from application-level graceful shutdown (`SIGTERM`), connection draining, and database pool handoff.
11. **Final Phased Architecture Recommendations:**
   - Separated recommendations into two distinct phases:
     - **A. Competition Demo Architecture:** Vercel Hobby (Mumbai `bom1`) + Render Free/Starter ($7/mo) + Supabase Free (AWS Mumbai). Explains limitations and why Starter is worth considering for judging.
     - **B. Future Production Architecture:** Compare Render Standard (Singapore), Fly.io Mumbai (`bom`), and Amazon ECS Express Mode / Fargate in AWS Mumbai (`ap-south-1`). Avoids premature backend lock-in prior to empirical staging benchmarks.

---

## [v1.0.0] — 2026-11-23

### 1. Initial Audit Scope & Deliverables
- Evaluated Next.js 15 on Vercel, Python FastAPI on Render, Supabase in AWS Mumbai (`ap-south-1`), and Google Gemini Developer API.
- Created `deployment_audit.py`, `results.json`, `DEPLOYMENT_HOSTING_FEASIBILITY_REPORT.md`, `PROVIDER_COMPARISON.md`, `COST_SCENARIOS.md`, `SECURITY_AND_RELIABILITY_CHECKLIST.md`, and `ARCHITECTURE_DIAGRAM.md`.
