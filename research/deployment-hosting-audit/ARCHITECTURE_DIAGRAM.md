# VAYUNEX AI — Deployment & Hosting Architecture Diagrams

**Document Reference:** `VAYUNEX-RES-PH2-STEP06-ARCH-DIAGRAMS`  
**Research Phase:** Phase 2 — Technical Research & Feasibility  
**Step:** Step 6 — Deployment & Hosting Feasibility Audit (v1.1.0-refined)  
**Target User Location:** Chennai, Tamil Nadu, India (13.0827° N, 80.2707° E)  
**Date:** November 23, 2026  
**Auditor Roles:** Senior Cloud Architect, Solutions Designer  
**Status:** **PENDING HUMAN REVIEW (Not marked frozen or approved)**

---

## 1. End-to-End Deployment & Hosting Topology

```mermaid
flowchart TD
    subgraph Client_Zone [Urban Resident / Client Device]
        UserDevice([User Browser / Mobile Device<br>Location: Chennai, Tamil Nadu])
    end

    subgraph Vercel_Cloud [Frontend Tier: Vercel Cloud Platform]
        VercelCDN[Vercel Global Edge Network<br>Static Assets, CSS, Client JS]
        VercelFunc[Next.js Serverless Functions<br>Configured Region: Mumbai bom1]
        VercelEdge[Edge Middleware<br>Cookie Auth & Route Guarding]
    end

    subgraph Render_Cloud [Backend Tier: Render Cloud Platform - Singapore]
        FastAPIApp[Python FastAPI Application<br>Uvicorn ASGI Container on Linux<br>--workers 1 recommended for 512 MB]
        JWKSCache[In-Memory JWKS Key Cache<br>10-minute TTL per Supabase Guidance]
        AuthGate[JWT Security Gatekeeper<br>RS256/ES256 Asymmetric Verification]
        WorkerProcess[Background Telemetry Worker<br>Async Ingestion Loop 15-30m]
    end

    subgraph Supabase_Cloud [Database & Auth Tier: AWS Mumbai ap-south-1]
        GoTrueAuth[Supabase GoTrue Auth<br>JWKS Endpoint: /.well-known/jwks.json]
        PostgresDB[(PostgreSQL 15/16 Database<br>17 Tables with Native RLS)]
        SupavisorPool[Supavisor Connection Pooler<br>Port 6543 Transaction Mode]
        SupaRealtime[Realtime Engine<br>WebSocket CDC Logical Replication]
        SupaStorage[Supabase Storage<br>S3 S3-Compatible Buckets]
    end

    subgraph External_AI_Services [AI Intelligence & External APIs]
        GeminiAPI[Google Gemini Developer API<br>gemini-3.8-flash & gemini-4-argon]
        CPCBStation[CPCB / TNPCB CAAQMS Stations]
        OpenMeteoAPI[Open-Meteo Air Quality & Weather API]
        MapboxAPI[Mapbox Directions & Maps GL JS]
    end

    %% Client Traffic
    UserDevice <-->|1. HTTPS / DNS<br>25-35 ms ESTIMATED_NOT_MEASURED| VercelCDN
    VercelCDN <-->|2. Internal Forwarding| VercelEdge
    VercelEdge <-->|3. Dynamic SSR / Actions| VercelFunc

    %% Frontend to Backend Cross-Border Link
    VercelFunc <-->|4. HTTPS REST API + Bearer JWT<br>Undersea Fiber RTT ~55-75 ms ESTIMATED_NOT_MEASURED| FastAPIApp

    %% Direct Client to Supabase Links
    UserDevice <-->|5. Auth Login / Refresh Cookie| GoTrueAuth
    UserDevice <-->|6. WebSockets CDC Live Alerts| SupaRealtime
    UserDevice -->|7. Image Uploads via RLS| SupaStorage

    %% Backend Validation & Queries
    GoTrueAuth -.->|8. Periodic JWKS Fetch max-age=600| JWKSCache
    JWKSCache --> AuthGate
    FastAPIApp --> AuthGate
    AuthGate -->|9. Authorized Queries via Supavisor<br>Public HTTPS RTT ~55-75 ms ESTIMATED_NOT_MEASURED| SupavisorPool
    SupavisorPool --> PostgresDB

    %% External API Ingestion & AI Reasoning
    WorkerProcess -->|10. Scheduled Ingestion Poll| CPCBStation
    WorkerProcess -->|11. Scheduled Forecast Poll| OpenMeteoAPI
    WorkerProcess -->|12. Write Telemetry via service_role| SupavisorPool
    FastAPIApp <-->|13. Reasoning & Structured Outputs| GeminiAPI
    VercelCDN <-->|14. Vector Map Tiles & Routing| MapboxAPI
```

---

## 2. Geographic Network Round-Trip Sequence

The diagram below illustrates the network hops for a dynamic AI day-replanning request initiated from **Chennai**, with all transit times explicitly classified as **ESTIMATED_NOT_MEASURED**:

```mermaid
sequenceDiagram
    autonumber
    actor Resident as Resident (Chennai, India)
    participant Vercel as Vercel Edge / Functions (Mumbai bom1)
    participant Render as Render FastAPI (Singapore)
    participant Supabase as Supabase PostgreSQL (AWS Mumbai)
    participant Gemini as Google Gemini API (Global / Singapore)

    %% Step 1: Client to Frontend
    Note over Resident,Vercel: Domestic Terrestrial Fiber (Est: 25-35 ms ESTIMATED_NOT_MEASURED)
    Resident->>Vercel: 1. User clicks "AI Replanning" (Next.js Request)
    
    %% Step 2: Frontend to Backend
    Note over Vercel,Render: International Undersea Cable: Mumbai -> Singapore (Est: 55-75 ms ESTIMATED_NOT_MEASURED)
    Vercel->>Render: 2. Forward request: POST /api/v1/replan/day (Bearer JWT)

    %% Step 3: Backend to Database (Sequential Queries Concern)
    Note over Render,Supabase: Cross-Border Round-Trip: Singapore -> Mumbai (Est: 55-75 ms ESTIMATED_NOT_MEASURED)
    critical Backend-Database Round-Trip
        Render->>Supabase: 3. Query User Schedules & Vulnerabilities (SQL SELECT over Public HTTPS)
        Supabase-->>Render: 4. Return User Context Data
    end

    %% Step 4: Backend to AI
    Note over Render,Gemini: Google Regional Peering (Est: 15-40 ms ESTIMATED_NOT_MEASURED)
    Render->>Gemini: 5. Generate Structured Plan (gemini-3.8-flash)
    Gemini-->>Render: 6. Return Structured DayPlan JSON

    %% Step 5: Save & Return
    Render->>Supabase: 7. Save Plan: INSERT INTO adaptive_day_plans (Est: 55-75 ms ESTIMATED_NOT_MEASURED)
    Supabase-->>Render: 8. Confirm Insert
    Render-->>Vercel: 9. Return 200 OK + Replanned Schedule (Est: 55-75 ms ESTIMATED_NOT_MEASURED)
    Vercel-->>Resident: 10. Display Optimized Schedule to User (Est: 25-35 ms ESTIMATED_NOT_MEASURED)
    
    Note over Resident,Gemini: Total Network Transit: ~270-370 ms ESTIMATED_NOT_MEASURED (Excluding DB & AI execution)
```

---

## 3. Production Architecture Evolution & Regional Staging Comparison

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ PROTOTYPE TOPOLOGY (Current Baseline for Competition Evaluation):                               │
│ [User in Chennai] ──(25-35ms*)──> [Vercel Mumbai] ──(55-75ms*)──> [Render Singapore]            │
│                                                                        │                        │
│                                                                        └──(55-75ms*)──> [Supabase Mumbai] │
│ *All transit latencies classified as ESTIMATED_NOT_MEASURED                                     │
├─────────────────────────────────────────────────────────────────────────────────────────────────┤
│ PRODUCTION CANDIDATE TOPOLOGIES (Subject to Staging Benchmarks):                                │
│ Candidate A: Render Standard in Singapore (Established PaaS baseline, cross-border database)   │
│ Candidate B: Fly.io in Mumbai (bom) (Potential Regional Proximity Advantage; pay-per-second)     │
│ Candidate C: Amazon ECS Express Mode / Fargate in AWS Mumbai (ap-south-1) (Enterprise AWS,     │
│              ALB ingress, public HTTPS to Supabase; App Runner officially CLOSED to new users)  │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Five-Step Staging Benchmark Plan

To validate production backend selection before live municipal rollout, the engineering team will execute the following 5-step benchmark:

```mermaid
flowchart TD
    Step1["Step 1: Deploy Identical Staging Endpoints<br>Deploy FastAPI test harness on Render (Singapore),<br>Fly.io (Mumbai bom), and Amazon ECS (AWS Mumbai)"]
    Step2["Step 2: Measure Client-to-Backend Transit<br>Execute 1,000 automated ping, traceroute, and HTTP probes<br>from Chennai test clients across Indian ISPs (Airtel, Jio)"]
    Step3["Step 3: Measure Backend-to-Supabase Query Latency<br>Run synthetic database benchmark (100 single SELECTs vs<br>batched CTE queries) to record true network RTT"]
    Step4["Step 4: Memory & Concurrency Stress Testing<br>Profile FastAPI memory footprint and worker stability under load<br>(test --workers 1 vs --workers 2 on 512 MB to detect OOM risk)"]
    Step5["Step 5: Synthesize Production Decision Matrix<br>Tabulate empirical p50/p95/p99 latency, crash rates, and total FinOps costs<br>before freezing production backend architecture"]

    Step1 --> Step2 --> Step3 --> Step4 --> Step5
```

---

## 5. Git-Driven Continuous Deployment (CI/CD) Workflow

```mermaid
flowchart LR
    Developer([Engineer / Contributor]) -->|1. git push to branch| GitHub[(GitHub Repository)]

    subgraph CI_CD_Pipelines [Automated Cloud Build Pipelines]
        GitHub -->|2. Webhook Event: PR Created| VercelPreview[Vercel Preview Engine<br>Generates Branch Preview URL]
        GitHub -->|3. Webhook Event: Merge to Main| VercelProd[Vercel Production Engine<br>Atomic Deploy to bom1 Edge]
        GitHub -->|4. Deploy Webhook: Merge to Main| RenderAuto[Render Build Pipeline<br>Pulls repo, runs pip install,<br>Polls /api/v1/healthz endpoint]
    end

    subgraph Live_Environments [Live Endpoints]
        VercelProd --> ProdFrontend[https://vayunex.ai]
        RenderAuto --> ProdBackend[https://api.vayunex.ai]
    end

    VercelPreview --> StagingReview([Reviewers & QA Test Staging URL])
    RenderAuto -.->|Instant 1-Click Rollback| PreviousCommit[Restore Previous Commit]
    VercelProd -.->|Instant 1-Click Rollback| PreviousDeploy[Restore Previous Build]
```
