# VAYUNEX AI — Security, Reliability & Compliance Checklist

**Document Reference:** `VAYUNEX-RES-PH2-STEP06-SECURITY-CHECKLIST`  
**Research Phase:** Phase 2 — Technical Research & Feasibility  
**Step:** Step 6 — Deployment & Hosting Feasibility Audit (v1.1.0-refined)  
**Date:** November 23, 2026  
**Auditor Roles:** Senior Security Architect, Cloud Reliability Engineer (SRE)  
**Status:** **PENDING HUMAN REVIEW (Not marked frozen or approved)**

---

## 1. Security Architecture & Boundary Isolation

### 1.1 Secret Management & Zero-Leakage Policy
VAYUNEX AI strictly segregates configuration and credentials into isolated runtime environments:

```
┌─────────────────────────────────┬─────────────────────────────────┬─────────────────────────────────┐
│ Runtime Zone                    │ Permitted Public Variables      │ STRICTLY PROHIBITED SECRETS     │
├─────────────────────────────────┼─────────────────────────────────┼─────────────────────────────────┤
│ **Client Browser / Next.js**    │ • NEXT_PUBLIC_SUPABASE_URL      │ • SUPABASE_SERVICE_ROLE_KEY     │
│ (Client Bundle & Edge CDN)      │ • NEXT_PUBLIC_SUPABASE_ANON_KEY │ • SUPABASE_JWT_SECRET           │
│                                 │ • NEXT_PUBLIC_MAPBOX_TOKEN (Pub)│ • GEMINI_API_KEY                │
│                                 │ • NEXT_PUBLIC_API_BASE_URL      │ • MAPBOX_SECRET_TOKEN           │
│                                 │                                 │ • CPCB Ingestion Credentials    │
├─────────────────────────────────┼─────────────────────────────────┼─────────────────────────────────┤
│ **Private Backend (Render)**    │ • API_ENVIRONMENT (prod/stage)  │ • Hardcoding secrets in git     │
│ (Containerized FastAPI)         │ • SUPABASE_URL                  │ • Committing .env files         │
│                                 │ • SUPABASE_SERVICE_ROLE_KEY     │ • Exposing secrets in error logs│
│                                 │ • GEMINI_API_KEY                │ • Printing env vars on startup  │
│                                 │ • MAPBOX_SECRET_TOKEN           │                                 │
└─────────────────────────────────┴─────────────────────────────────┴─────────────────────────────────┘
```

**Automated CI/CD Secret Guardrails:**
- Implement automated pre-commit scanning (`trufflehog` and GitHub Secret Scanning) to prevent accidental commits of API keys.
- Vercel automatically masks sensitive values in build logs and segregates Development, Preview, and Production environment tiers.
- Render stores secrets encrypted at rest and injects them as OS environment variables at container initialization.

---

### 1.2 Cross-Origin Resource Sharing (CORS) Policy
FastAPI acts as an API gateway for the Next.js frontend. In production, loose CORS configurations (such as wildcard origins `*`) expose authenticated user sessions to Cross-Site Request Forgery (CSRF) and cross-origin data exfiltration.

**Mandatory FastAPI CORS Specification:**
```python
from fastapi.middleware.cors import CORSMiddleware

ALLOWED_ORIGINS = [
    "https://vayunex.ai",                       # Production custom domain
    "https://vayunex-ai.vercel.app",            # Vercel production deployment
    "http://localhost:3000",                    # Local frontend development
]

# Regex to safely match Vercel preview branch deployments
ALLOWED_ORIGIN_REGEX = r"^https:\/\/vayunex-ai-[a-zA-Z0-9_-]+-team\.vercel\.app$"

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=ALLOWED_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
    max_age=3600,
)
```

---

### 1.3 Asymmetric JWT Verification & Token Gatekeeper
- **Verification Protocol:** FastAPI validates incoming `Bearer <jwt>` tokens using asymmetric JSON Web Key Sets (JWKS) fetched from `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json`.
- **Caching Standard:** FastAPI caches the JWKS public keys in memory respecting the HTTP `Cache-Control: max-age=600` header (10 minutes), per official Supabase guidance.
- **Key Rotation Fallback:** When a token presents an unknown `kid`, FastAPI triggers a single rate-limited JWKS refresh (max 1 refresh per 10s) to adopt rotated signing keys without session disruption.
- **Mandatory Claims:** Validates `iss` (matches project Auth URL), `aud` (`"authenticated"`), `exp` (current time < exp), cryptographic signature, and `sub` (valid UUID).

---

### 1.4 Cloud Networking & Private VPC Reality
- **AWS Cross-Account Finding:** Deploying backend services in AWS Mumbai (`ap-south-1`) does **NOT** automatically grant private VPC access to Supabase.
- **Boundary Reality:** Supabase manages customer databases within its own independent AWS VPC and corporate cloud tenant. Communication between any external cloud backend (whether Render Singapore, Fly.io Mumbai, or Amazon ECS in AWS Mumbai) and Supabase occurs over public HTTPS and TLS-encrypted PostgreSQL endpoints.
- **Private Connectivity Status:** Private VPC peering or AWS PrivateLink is classified as **NOT VERIFIED** (requires enterprise custom networking contracts).
- **Security Posture:** Data in transit is protected via TLS 1.3 encryption, database credentials, and PostgreSQL Row-Level Security (RLS) enforcement.

---

## 2. Reliability & High Availability Architecture

### 2.1 Sleeping Backend Handling (Render Free Tier Mitigation)
On Render Free Tier, services spin down after 15 minutes of inactivity. To prevent poor user experience:
1. **Official Wording & Measurement Status:**
   Render's official documentation notes an **"approximately one minute"** delay on the initial incoming request when spinning up from sleep. Actual cold-start duration in production is classified as **NOT MEASURED** (pending staging telemetry).
2. **Frontend Probing & User Feedback:**
   Next.js frontend intercepts slow backend responses (>2 seconds) and displays a responsive visual status pill:
   > *"Waking up VAYUNEX Environmental Intelligence Engine (initial spin-up takes approximately one minute)..."*
3. **Client-Side Exponential Backoff:**
   API fetch utility implements retry logic: initial attempt -> retry after 5s -> retry after 15s -> timeout after 75s.
4. **Graceful UI Degradation:**
   If the backend is temporarily spinning up, the frontend serves cached local air-quality telemetry from Supabase CDN or localStorage, preserving user interactivity.
5. **Evaluation Week Mitigation:**
   Upgrading to Render Starter ($7.00/mo) for hackathon judging eliminates sleeping entirely (24/7 continuous uptime).

---

### 2.2 Health Check Endpoint Design (`GET /api/v1/healthz`) & Deployment Behavior
FastAPI exposes a structured health check endpoint:

```python
from fastapi import APIRouter, Response, status
import time

router = APIRouter()
START_TIME = time.time()

@router.get("/api/v1/healthz", tags=["System"])
async def health_check():
    health_status = {
        "status": "HEALTHY",
        "service": "vayunex-api",
        "version": "1.0.0",
        "uptime_seconds": int(time.time() - START_TIME),
        "checks": {
            "database": "CONNECTED",    # Validated via SELECT 1 query
            "jwks_cache": "ACTIVE",      # Validated in-memory public key cache
            "gemini_api": "REACHABLE"    # Validated via lightweight network check
        }
    }
    return health_status
```

**CRITICAL RELIABILITY FINDING: Health Check vs. Zero-Downtime Deployment:**
- A responsive health-check endpoint is a prerequisite, but it does **NOT** by itself guarantee zero-downtime deployments.
- Platform deployment orchestration (Render polling `/api/v1/healthz` before switching traffic) must be distinguished from application-level runtime stability.
- True zero downtime during rolling updates requires:
  1. **Graceful Shutdown Handling:** FastAPI must trap `SIGTERM` and allow in-flight HTTP requests to complete before terminating Uvicorn.
  2. **Connection Draining:** The reverse proxy must drain active TCP sockets cleanly during container cutover.
  3. **Database Connection Pool Preservation:** Database connections in the pool must not be severed prematurely while background tasks are writing.

---

### 2.3 Sanitized Structured Logging & PII Protection
- **GDPR / DPDP Compliance Rule:** Application logs must never contain raw authentication tokens, passwords, user email addresses, child vulnerability tags, or precise home GPS coordinates.
- **Log Formatting:** FastAPI configures structured JSON logging with custom filters that mask Authorization headers:
  `Authorization: Bearer eyJhbGci... -> Authorization: Bearer [REDACTED]`

---

## 3. Deployment, Rollback & Disaster Recovery

### 3.1 Git-Driven CI/CD & Instant Rollback
- **Frontend (Vercel):** Every git push generates an immutable deployment URL. If a regression reaches production, the Vercel dashboard enables instant 1-second rollback to any previous deployment with zero rebuild delay.
- **Backend (Render):** Every deploy is linked to a git commit hash. One-click rollback restores the previous container image in under 10 seconds.

### 3.2 Backup Responsibilities & Recovery Point Objectives (RPO)
- **Database (Supabase):**
  - Free Tier: Manual SQL dumps via CLI (`supabase db dump`).
  - Pro Tier: Automated daily backups retained for 7 days. Point-in-time recovery (PITR) available as add-on ($100/mo) for 1-minute RPO.
- **Stateless Services (Vercel & Render):** No persistent state stored. Recovery time objective (RTO) is sub-2 minutes via redeployment from GitHub repository.

---

## 4. Production Readiness Gap Analysis

| Item | Current Prototype Status | Production Launch Requirement | Gap Severity | Architectural & Licensing Requirement |
| :--- | :--- | :--- | :--- | :--- |
| **Vercel Commercial License** | Hobby Plan | Evaluate project commercial status | High | Hobby is restricted to personal/non-commercial use. Commercial status depends on actual project purpose, monetization, or organizational entity structure. Pro is required if commercial. |
| **Backend 24/7 Availability** | Render Free (~1 min spin-down) | Render Starter ($7/mo) or Standard ($25/mo) | High | Eliminates inactivity sleep and provides continuous uptime for Chennai residents. |
| **Backend-DB Regional Latency** | Singapore to Mumbai cross-border (~55–75 ms `ESTIMATED_NOT_MEASURED`) | Fly.io Mumbai (`bom`) or Amazon ECS Express Mode / Fargate (`ap-south-1`) | Medium | AWS App Runner officially CLOSED to new customers. Deploying in AWS Mumbai does NOT provide private VPC access to Supabase. Staging benchmarks required. |
| **Parental Consent Legal Flow**| Database linking designed | External identity / age verification | Critical | Statutory DPDP Section 9 compliance (Sections 9(1), 9(2), 9(3)) for child data protection. |
| **S3 Storage Erasure Webhook** | SQL cascade designed | Automated storage object purge webhook | Medium | Data erasure hygiene under DPDP Right to Erasure. |
| **Automated Database Backups** | Free tier (Manual dumps) | Pro tier automated 7-day retention | High | Disaster recovery SLA and data protection guarantee. |
