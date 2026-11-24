# VAYUNEX AI — Hosting Provider Technical Comparison

**Document Reference:** `VAYUNEX-RES-PH2-STEP06-PROVIDER-COMP`  
**Research Phase:** Phase 2 — Technical Research & Feasibility  
**Step:** Step 6 — Deployment & Hosting Feasibility Audit (v1.1.0-refined)  
**Target User City:** Chennai, Tamil Nadu, India (13.0827° N, 80.2707° E)  
**Date:** November 23, 2026  
**Auditor Roles:** Senior DevOps Architect, Cloud Infrastructure Engineer, Backend Systems Engineer  
**Status:** **PENDING HUMAN REVIEW (Not marked frozen or approved)**

---

## 1. Frontend Hosting: Vercel Deep Dive

Vercel is the primary evaluated frontend hosting candidate for VAYUNEX AI's Next.js 15+ App Router application.

### 1.1 Next.js Native Integration & Build Pipeline
- **Zero-Configuration Build:** Automatically recognizes Next.js App Router, TypeScript, and Tailwind CSS.
- **Build Requirements:**
  - Build Command: `next build` (standard npm/pnpm script)
  - Output Directory: `.next` (automatically detected)
  - Install Command: `npm install` or `pnpm install`
  - Node.js Runtime: Node.js 20.x or 22.x LTS (configurable in Project Settings)
- **Static vs. Dynamic Execution Separation:**
  - Static Pages and Assets (SSG/ISR): Deployed globally to Vercel's global Edge Network CDN. Static assets are served from geographically distributed points of presence.
  - Dynamic Server Components & Server Actions: Bundled into Serverless Functions executed on-demand in the configured compute region (`bom1`).

### 1.2 Plan Comparison & Commercial Constraints

| Dimension | Hobby Plan ($0 / month) | Pro Plan ($20 / user / month) | Architectural Implication for VAYUNEX AI |
| :--- | :--- | :--- | :--- |
| **Commercial Terms** | **RESTRICTED TO PERSONAL / NON-COMMERCIAL USE** | **COMMERCIAL USE PERMITTED** | Commercial status depends on actual project purpose, monetization, or organizational entity structure. Hobby tier is appropriate for educational/hackathon prototype. If the project transitions to a commercial service or paid municipal offering, Pro tier is required. |
| **Bandwidth (Egress)** | **100 GB / month** included | **1,000 GB (1 TB) / month** included | 100 GB easily covers 100 prototype users (~2.5 GB estimated). |
| **Function Execution Limit** | Default: **10 seconds**<br>Max: **60 seconds** | Default: **15 seconds**<br>Max: **300 seconds (5 minutes)** | Hobby 10s default requires setting `export const maxDuration = 60;` in route handlers for streaming Gemini responses. |
| **Function Memory** | 1,024 MB RAM (Serverless)<br>128 MB RAM (Edge) | Up to 3,008 MB RAM | Default 1,024 MB is sufficient for Next.js SSR/rendering. |
| **Build Concurrency** | 1 concurrent build | 12 concurrent builds | Prototype is unaffected; Pro accelerates team CI/CD. |
| **Custom Domain Platform Fee** | **$0.00** (Included) | **$0.00** (Included) | Custom domains incur $0 platform fees on Vercel (registrar domain purchase fee is separate). |
| **Preview Deployments** | Included (unlimited previews) | Included + password protection, collaborative comments | Essential for staging and pull request verification. |

### 1.3 Regional Compute Configuration & Mumbai (`bom1`)
By default, Vercel deploys Serverless Functions to `iad1` (Washington, D.C., USA). For Indian users in Chennai, this introduces substantial transatlantic latency on dynamic server renders.

**Configuration to Mumbai (`bom1`):**
1. **Via `vercel.json` (Recommended for Infrastructure as Code):**
   ```json
   {
     "framework": "nextjs",
     "regions": ["bom1"]
   }
   ```
2. **Via Project Settings:** Navigate to **Vercel Dashboard > Project Settings > Functions > Function Region**, select **Mumbai, India (`bom1`)**, and redeploy.
3. **Performance Clarification:** Configuring `bom1` ensures dynamic functions execute inside AWS Mumbai infrastructure. Global static CDN caching provides edge distribution, but dynamic execution latency depends on backend round-trips. Specific runtime latency from Chennai is classified as `NOT MEASURED` (theoretical transit estimate: 25–35 ms).

### 1.4 Environment Variable Management
Vercel enforces strict environment tier separation:
- **Development:** Loaded locally via `vercel env pull .env.local`.
- **Preview:** Applied to staging deployments generated on git pull requests.
- **Production:** Applied exclusively to the `main` git branch deployment.
- **Client vs. Server Variable Hygiene:**
  - Variables prefixed with `NEXT_PUBLIC_*` (e.g. `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are baked into the client JS bundle.
  - Server-only variables (e.g. `FASTAPI_BACKEND_URL`, `INTERNAL_SERVICE_KEY`) are never exposed to browsers.

---

## 2. Backend Hosting: Primary Candidate — Render

Render is the evaluated primary backend candidate for VAYUNEX AI's Python FastAPI application.

### 2.1 FastAPI Deployment & Runtime Specifications
- **Build Command:**
  ```bash
  pip install --upgrade pip && pip install -r requirements.txt
  ```
- **Start Command (Production ASGI Server):**
  ```bash
  uvicorn main:app --host 0.0.0.0 --port $PORT --workers 1
  ```
- **Worker Configuration Recommendation:**
  A conservative single-worker configuration (`--workers 1`) is strongly recommended for 512 MB RAM instances (Free and Starter tiers) to prevent Out-Of-Memory (OOM) crashes. Python FastAPI processes with dependencies (Pydantic, Supabase client, Google GenAI SDK, httpx) typically consume 180–280 MB baseline RAM. Running 2 workers under concurrent load risks exceeding the 512 MB hard container limit. Scaling to multiple workers should only occur on instances with 1 GB+ RAM (e.g., Standard plan with 2 GB RAM) or following empirical memory profiling under simulated load.
- **Python Version Pinning:** Specified via a `.python-version` file in repository root (e.g. `3.11.9`) or `PYTHON_VERSION` environment variable.
- **Containerization Support:** Render can deploy directly from a root `Dockerfile`, enabling local-to-cloud container parity.

### 2.2 Regional Availability & Nearest Region to Chennai
- **Available Regions:** Oregon (US West), Ohio (US East), Virginia (US East), Frankfurt (EU Central), **Singapore (`singapore`)**.
- **Indian Local Region:** **NOT AVAILABLE.** Render does not operate a data center in India.
- **Nearest Region:** **Singapore (`singapore`)**. Traffic from Chennai routes across the Bay of Bengal via undersea fiber cables. Latency is classified as `ESTIMATED_NOT_MEASURED` (theoretical estimate: ~55–75 ms).

### 2.3 Workspace Pricing vs. Compute Pricing
Render separates account/workspace subscription fees from instance compute fees:
- **Individual Workspace:** **$0.00 / month** (Free forever for single developers).
- **Team Workspace:** **$19.00 / user / month** (Adds team collaboration, centralized billing, and user access management).
- *For VAYUNEX AI Prototype & MVP:* An Individual Workspace ($0/mo) is used, meaning total Render costs equal the compute fees only.

### 2.4 Free Tier Limitations & Sleeping Behavior
- **Instance Sizing:** 512 MB RAM, 0.1 shared vCPU core.
- **Monthly Usage Quota:** 750 free instance hours per calendar month across all free web services in an account.
- **Inactivity Spin-Down Threshold:** Free web services automatically spin down (sleep) after **15 minutes of inactivity** (zero incoming HTTP traffic).
- **Cold-Start Duration:** Render's official documentation states an **"approximately one minute"** delay on the initial incoming request when spinning up an instance from sleep. Actual cold-start duration is classified as `NOT MEASURED` (empirical measurements pending staging deployment).
- **Persistent Disks:** Not supported on the Free tier (storage is ephemeral). Stateless FastAPI requires no persistent disk.
- **Custom Domain Platform Fee:** **$0.00** on all tiers.

### 2.5 Paid Compute Tiers & Scaling
- **Starter Plan ($7.00 / month):** 512 MB RAM, 0.5 shared CPU core. **Never sleeps** (24/7 continuous uptime). Zero cold starts.
- **Standard Plan ($25.00 / month):** 2,048 MB (2 GB) RAM, 1 CPU core. Permits multiple Uvicorn workers (`--workers 2` to `4`) and memory-intensive exposure modeling.
- **Pro Plan ($85.00 / month):** 4,096 MB (4 GB) RAM, 2 dedicated CPU cores.
- **Auto-Scaling:** Horizontal auto-scaling is available on Standard plans and above.

### 2.6 Operational & Monitoring Features
- **Health Check Endpoint:** Render supports defining a health check path (`/api/v1/healthz`). During zero-downtime deploys, Render starts the new container, polls the health check endpoint, and waits for HTTP 200 OK before routing incoming traffic away from the previous container.
- **Reliability Caveat:** Having a health-check endpoint does not itself guarantee zero downtime during deployment. If database connection pools are closed abruptly, stateful background tasks are interrupted, or reverse proxy connections are dropped prematurely during container cutover, brief request errors can still occur. Application-level graceful shutdown handling (`SIGTERM`) is essential.
- **Deployment Rollbacks:** One-click rollback to any previous successful git commit hash.
- **Secret Management:** Encrypted at rest; masked in build logs; supports virtual secret files.
- **Background Workers & Scheduled Jobs:** Native support for continuous background workers ($7/mo Starter min) and scheduled Cron Jobs ($1/mo base + compute time).

---

## 3. Alternative Backend Providers Comparison

To validate Render's feasibility, three alternative container and application platforms were evaluated: **Railway**, **Fly.io**, and **Amazon ECS Express Mode / AWS Fargate** (AWS App Runner replacement).

### 3.1 Comprehensive Provider Feature & Regional Matrix

| Evaluation Dimension | Render (Primary) | Railway (Alternative A) | Fly.io (Alternative B) | Amazon ECS Express Mode / Fargate (AWS Candidate) |
| :--- | :--- | :--- | :--- | :--- |
| **Official Documentation** | [render.com/docs](https://render.com/docs) | [docs.railway.app](https://docs.railway.app) | [fly.io/docs](https://fly.io/docs) | [aws.amazon.com/ecs](https://aws.amazon.com/ecs/) |
| **Current Product Status** | Active & GA | Active & GA | Active & GA | Active & GA (**AWS App Runner officially CLOSED to new customers**) |
| **Pricing Model** | Tiered instance pricing ($0 free, $7 starter, $25 standard) | Subscription + metered resource usage ($0.000231/GB-hr RAM, $0.000463/vCPU-hr) | Usage-based micro-VMs (Firecracker); pay-per-second compute | Granular AWS components: vCPU ($0.04048/hr) + RAM ($0.004445/GB-hr) + ALB ($0.0225/hr + LCU) + CloudWatch |
| **Plan Tiers** | Free ($0/mo), Starter ($7/mo), Standard ($25/mo) | **Free ($0/mo with $1 credit)**, **Hobby ($5/mo with $5 included usage)**, **Pro ($20/mo with $20 included usage)** | Pay-as-you-go micro-VMs | AWS standard billing |
| **Perpetual Free Tier** | **YES** (750 hrs/mo, 15-min spin-down) | **YES** (Free plan provides $1 monthly resource credit; services sleep when idle) | **NO** (Credit card required; pay-as-you-go billing) | **NO** (12-month AWS Free Tier only; ALB is not free indefinitely) |
| **Cheapest 24/7 Running Instance** | **$7.00 / month** (Starter plan) | **~$5.00 / month** (Hobby plan base covers minimal usage) | **~$3.00 – $5.00 / month** (1 shared CPU, 256–512 MB micro-VM) | **~$25.00 – $38.00 / month** (0.25 vCPU, 0.5 GB RAM + ALB baseline) |
| **Indian Region Availability** | **NO** (Nearest: Singapore `singapore`) | **NO** (Nearest: Singapore `asia-southeast`) | **YES (Mumbai `bom`)** *(Delhi `del` removed)* | **YES (AWS Mumbai `ap-south-1`)** |
| **FastAPI Deployment** | Native Git buildpack or Dockerfile | Native Nixpacks or Dockerfile | Dockerfile via `flyctl` & `fly.toml` | Container image via ECR or automated ECS task |
| **Cold-Start Behavior** | Free: ~1 min (NOT MEASURED).<br>Starter+: 0s (always on). | Free: sleeps when idle.<br>Hobby/Pro: persistent. | Auto-stop/start machines resume in 300–800 ms. | Continuous Fargate tasks run 24/7 (0s cold start). |
| **Supabase Network Path** | **Cross-Border (Singapore -> Mumbai)** | **Cross-Border (Singapore -> Mumbai)** | **Regional Proximity Advantage (Mumbai -> Mumbai)** | **Public HTTPS in Same Region (Mumbai -> Mumbai)** |
| **Private VPC to Supabase** | **NO** (Public HTTPS over Internet) | **NO** (Public HTTPS over Internet) | **NO** (Public HTTPS over Internet) | **NOT VERIFIED / NO** (Supabase operates in its own AWS account/VPC; default is public HTTPS) |
| **Operational Complexity** | **LOW** (Zero DevOps overhead, simple dashboard) | **LOW TO MEDIUM** (Canvas UI, rapid staging) | **MEDIUM TO HIGH** (CLI-driven, requires Dockerfile & Fly config tuning) | **HIGH** (Requires AWS IAM roles, VPC subnets, security groups, ALB, CloudWatch) |

### 3.2 Detailed Provider Breakdown & Review Findings

#### 1. AWS App Runner Closure & Amazon ECS Express Mode / Fargate
- **App Runner Status:** AWS officially states that **AWS App Runner is closed to new customers**. Existing customers may continue using the service, but it cannot be recommended for new application architectures.
- **Replacement Candidate:** **Amazon ECS Express Mode** (or Amazon ECS on AWS Fargate).
- **Cost & Complexity Reality:** ECS on Fargate does not offer the flat, single-click simplicity or low cost of PaaS platforms:
  - Fargate compute: 0.25 vCPU ($0.04048/hr × 730 hrs ≈ $7.39) + 0.5 GB RAM ($0.004445/GB-hr × 730 hrs × 0.5 ≈ $1.62) = ~$9.01/mo.
  - Application Load Balancer (ALB): Mandatory for ingress; $0.0225/hr × 730 hrs ≈ $16.43/mo + LCU usage fees (~$2.00) = ~$18.43/mo.
  - AWS CloudWatch Logging & Egress: ~$2.00–$5.00/mo.
  - **Total Baseline Cost:** **$25.00 to $38.00 / month** before processing any significant production traffic.
- **VPC Networking Finding:** Deploying FastAPI inside AWS Mumbai (`ap-south-1`) does **NOT** automatically provide private VPC connectivity to Supabase. Supabase manages databases within its own independent AWS VPC and AWS organization. Communication occurs over the public Internet via Supabase's public HTTPS/REST and pooled database endpoints unless custom AWS PrivateLink or VPC peering is established (which requires enterprise-tier networking and is unverified). Private connectivity status: **NOT VERIFIED**.

#### 2. Railway Pricing Structure
- Official pricing documentation (`https://railway.com/pricing`) defines a three-tier model:
  - **Free Plan ($0.00 / month):** Includes **$1.00 monthly resource credit**. Services sleep when idle. Suitable for minimal personal experiments.
  - **Hobby Plan ($5.00 / month platform fee):** Includes **$5.00 of usage**. Unlocks persistent uptime, continuous deployments, and custom domains.
  - **Pro Plan ($20.00 / user / month):** Includes **$20.00 of usage**, team seats, shared variables, and increased execution limits.
  - **Resource Metering:** Billed per second at $0.000231/GB-hr RAM and $0.000463/vCPU-hr.
- **Regional Limitation:** Like Render, Railway operates in Singapore (`asia-southeast`) without an Indian region, offering no latency advantage over Render while introducing a metered billing structure.

#### 3. Fly.io Regional Proximity & Latency Reclassification
- **Target Region:** Mumbai (`bom`) is retained as a valid candidate. Delhi (`del`) has been removed from the candidate scope.
- **Latency Reclassification:** Previous claims of guaranteed "<3 ms" backend-to-database latency to Supabase Mumbai are **REMOVED**. Supabase and Fly.io operate in distinct data centers and autonomous systems within the Mumbai metropolitan area. While co-locating both services in Mumbai offers a clear **POTENTIAL REGIONAL PROXIMITY ADVANTAGE** over Singapore, actual transit latency is subject to inter-datacenter peering, BGP routing, and TLS handshakes.
- **Verification Status:** Backend-to-database latency is classified as `ESTIMATED_NOT_MEASURED`. Empirical staging benchmarks are required before making verified latency assertions.

---

## 4. Final Architecture Recommendations

Architecture choices are explicitly divided between the near-term competition demo and future production scaling.

### 4.1 Competition Demo Architecture (PromptWars Hackathon)
- **Frontend:** **Vercel Hobby Tier ($0.00 / month)** configured to Mumbai (`bom1`).
- **Backend:** **Render Free Tier ($0.00 / month)** in Singapore (or **Render Starter at $7.00 / month** during evaluation week).
- **Database / Auth:** **Supabase Free Tier ($0.00 / month)** in AWS Mumbai (`ap-south-1`).
- **AI Engine:** **Google Gemini API** (Pay-as-you-go Developer API).
- **Rationale & Trade-Offs:**
  - Delivers a complete, functional cloud deployment at **$0.00 baseline cost**.
  - **Starter Plan Recommendation:** Upgrading Render to the Starter Plan ($7.00/mo) for the single week of hackathon judging is strongly recommended. This completely eliminates the ~1-minute cold start, ensuring judges experience instant responses without an automated warm-up script.
  - The ~55–75 ms cross-border round-trip between Render (Singapore) and Supabase (Mumbai) is fully acceptable for competition evaluation and interactive judging.

### 4.2 Future Production Architecture (10,000+ MAU Scaling)
- **Premature Selection Caution:** Do **NOT** prematurely lock in a production backend provider prior to running empirical staging benchmarks.
- **Evaluation Framework:** Once the platform moves toward production deployment, conduct rigorous multi-region staging benchmarks comparing:
  1. **Render Standard ($25.00 / month) in Singapore:** Evaluate whether optimized async batching and connection pooling offset the cross-border network overhead.
  2. **Fly.io in Mumbai (`bom`):** Measure whether physical co-location in Mumbai delivers statistically significant end-to-end latency reductions under production concurrency.
  3. **Amazon ECS Express Mode / Fargate in AWS Mumbai (`ap-south-1`):** Benchmark if enterprise compliance, SLA guarantees, and AWS ecosystem integration justify the higher operational complexity and baseline costs ($25–$38+/mo).
- **Frontend Scaling:** Migrate to **Vercel Pro ($20.00 / month)** to unlock full commercial rights, 1 TB egress bandwidth, and 300-second execution timeouts for complex AI agent workflows.
- **Database Scaling:** Upgrade to **Supabase Pro ($25.00 / month)** to unlock automated daily backups, 8 GB database storage, 100,000 monthly active users, and no inactivity project pausing.
