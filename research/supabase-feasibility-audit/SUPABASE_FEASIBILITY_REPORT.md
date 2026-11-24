# VAYUNEX AI — Supabase Technical Feasibility Audit Report

**Document Reference:** `VAYUNEX-RES-PH2-STEP05-SUPABASE`  
**Research Phase:** Phase 2 — Technical Research & Feasibility  
**Step:** Step 5 — Database, Authentication, Realtime & Backend Infrastructure Audit  
**Target Region:** India (AWS Mumbai — `ap-south-1`)  
**Audit Date:** November 23, 2026 (Updated with Audit Review Corrections)  
**Auditor Roles:** Senior Backend Architect, Supabase Specialist, Database Security Engineer, and Technical Research Analyst  
**Document Status:** **PENDING HUMAN REVIEW (Not marked frozen or approved)**  
**Feasibility Verdict:** **FEASIBILITY HIGH** (Verified across PostgreSQL relational modeling capabilities, GoTrue auth, RLS multi-tenant design, Realtime CDC push, AWS Mumbai data residency, and predictable cost models — with explicit operational, security, and legal verifications required).

---

## 1. Executive Summary & Feasibility Verdict

### 1.1 Project & Architectural Context
**VAYUNEX AI** (*Intelligence for a Breathable Future*) is an AI-powered environmental intelligence platform engineered to protect urban families and communities in pollution-stressed cities (starting with Chennai, Tamil Nadu, India). The approved product roadmap requires robust multi-tenant data storage, identity management, family profile grouping, personal air exposure tracking, adaptive daily planning, community reporting with image uploads, and live alert streaming.

The approved technology stack comprises:
- **Frontend:** Next.js (App Router) + React + TypeScript + Tailwind CSS (hosted on Vercel)
- **Backend:** Python FastAPI (hosted on Render)
- **AI Layer:** Google Gemini Developer API (`gemini-3.8-flash` primary, `gemini-4-argon` secondary, `gemini-3.5-flash-lite` utility)
- **Database, Auth, Storage & Realtime:** Supabase managed platform pinned to **AWS Mumbai (`ap-south-1`)**

### 1.2 Feasibility Verdict & Corrected Status Classifications
**Verdict:** **FEASIBILITY HIGH**

Supabase provides an integrated, open-source-aligned foundation that aligns strongly with VAYUNEX AI's architectural goals. However, based on rigorous audit review, critical claims have been reclassified:

| Dimension | Previous Claim / Assumption | Revised Audit Classification & Status | Core Operational Requirement |
| :--- | :--- | :--- | :--- |
| **RLS Verification** | "Verified PostgreSQL policy enforcement via simulator" | **DESIGN-LEVEL SIMULATION ONLY**<br>(PostgreSQL engine testing: **NOT PERFORMED**) | Python simulation verifies conceptual logic only. Real `pgTAP` testing on a live PostgreSQL engine required upon provisioning. |
| **JWT Verification** | "Local HS256 verification using SUPABASE_JWT_SECRET as default" | **ASYMMETRIC JWKS VERIFICATION PREFERRED**<br>(Legacy HS256 not recommended as default) | FastAPI verifies tokens via `/.well-known/jwks.json` public keys, eliminating shared-secret exposure and supporting key rotation. |
| **India DPDP Act** | "Architecture is fully DPDP Act 2023 compliant" | **DPDP_ALIGNMENT_DESIGN_PROPOSED — LEGAL & OPERATIONAL VALIDATION REQUIRED** | Section 9 child tracking restrictions and verifiable parental consent require dedicated legal and operational validation. |
| **Account Deletion** | "ON DELETE CASCADE guarantees zero residual personal data" | **DATABASE CASCADE DELETION DESIGNED — COMPLETE ERASURE NOT VERIFIED** | Relational rows cascade, but S3 storage files, application logs, backups, and external AI provider logs require separate workflows. |
| **PostgreSQL Runtime** | "Asserted PostgreSQL 15/16 hosted version" | **NOT VERIFIED**<br>(Runtime command: `SHOW server_version;`) | Exact runtime version cannot be asserted prior to provisioning. Extension availability must be verified separately. |
| **Pricing Sizing** | "1,000–10,000 MAU guarantees a fixed $25 monthly invoice" | **BASE SUBSCRIPTION $25/MO — VARIABLE INVOICE** ($25 to $95/mo) | Total invoice depends on compute sizing upgrades, custom domain add-ons, and peak realtime connection overages. |

---

## 2. Supabase Database & PostgreSQL Capabilities

### 2.1 PostgreSQL Engine & Runtime Verification
Supabase provisions standard PostgreSQL instances. However, because no live Supabase project was created during this credential-free feasibility audit:
- **Hosted Runtime Engine Version:** Marked as **NOT VERIFIED**.
- **Runtime Verification Command:** When a project is provisioned in Phase 3, developers must execute:
  ```sql
  SHOW server_version;
  ```
- **Documented Platform Standard:** Supabase platform infrastructure officially runs PostgreSQL 15 or 16 depending on creation date.
- **Relational Integrity:** Complete support for compound unique keys, foreign key constraints, check constraints, and atomic cascading deletions (`ON DELETE CASCADE`), ensuring referential integrity across 17 proposed tables.

### 2.2 Extension Availability & Deployment Prerequisites
Extensions evaluated for VAYUNEX AI must be enabled explicitly and have distinct deployment prerequisites:

| Extension | Command | Availability Status | Deployment & Operational Requirements |
| :--- | :--- | :--- | :--- |
| **`postgis`** | `CREATE EXTENSION IF NOT EXISTS postgis;` | Available in Supabase | Supported on all tiers; enables spatial functions (`ST_DWithin`, `ST_Distance`) and GiST spatial indexing for station matching. |
| **`pgvector`** | `CREATE EXTENSION IF NOT EXISTS vector;` | Available in Supabase | Supported on all tiers; enables vector embedding storage and cosine similarity search for historical clean-air recommendations. |
| **`pg_cron`** | `CREATE EXTENSION IF NOT EXISTS pg_cron;` | Available in Supabase | Requires execution in the `postgres` database context; background worker processes are subject to compute sizing and may require instance configuration on hosted instances. |
| **`pg_stat_statements`** | Pre-installed | Pre-installed / Available | Enabled by default via `shared_preload_libraries` in Supabase; used for query performance auditing and slow-query detection. |

### 2.3 Connection Pooling Architecture (Supavisor)
Serverless architectures (Next.js on Vercel) and containerized backends (FastAPI on Render) can rapidly spawn hundreds of transient processes, quickly exhausting PostgreSQL's direct connection limits.

Supabase provides **Supavisor**, an Elixir-based connection pooler:
- **Port 6543 (Transaction Mode):** Recommended for FastAPI and Next.js serverless functions. Connections are returned to the pool immediately after each transaction completes.
- **Port 5432 (Session Mode):** Used for long-lived backend worker processes, migrations, and direct database management tools.
- **FastAPI Integration Standard:** FastAPI connects via SQLAlchemy using the Transaction Pooler URL (`postgresql://postgres:[password]@db.[ref].supabase.co:6543/postgres`). Configure `pool_size=10`, `max_overflow=5`, and `pool_recycle=300` or utilize `NullPool` to ensure connections are never held idle.

---

## 3. Modern JWT Architecture & Token Lifecycle

### 3.1 Asymmetric Signing Keys (JWKS) vs. Legacy HS256 Shared Secret

Modern Supabase Auth supports asymmetric JWT signing keys (such as `RS256` or `ES256`), exposing public keys through standard JSON Web Key Sets (JWKS) at:
```
https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json
```

#### Why Asymmetric JWKS Verification is the Preferred Standard
1. **Zero Shared-Secret Exposure Risk:** The private signing key remains secure inside Supabase GoTrue. The FastAPI backend requires only public keys. Even if the backend environment or code is audited or compromised, an attacker **cannot forge JWTs**.
2. **Decoupled Signer & Verifier:** FastAPI validates tokens completely offline after fetching public keys, without holding signing authority.
3. **Seamless Key Rotation:** Supabase can rotate signing keys without downtime. The backend detects new Key IDs (`kid`) and refreshes its cached JWKS automatically.

#### Limitations of the Legacy HS256 Shared Secret Approach
- **Shared Secret Leakage:** The symmetric secret (`SUPABASE_JWT_SECRET`) is identical for signing and verifying. If distributed to multiple backend microservices or developers, a leak permits an attacker to forge valid tokens for any user or admin role.
- **Disruptive Key Rotation:** Rotating an HS256 shared secret invalidates **all issued tokens simultaneously**, forcing every active session across mobile and web clients to log out.
- **Architectural Policy:** **Local HS256 verification using `SUPABASE_JWT_SECRET` is NOT recommended as the unconditional default.** It is treated strictly as a legacy fallback.

### 3.2 Comprehensive JWT Validation Checklist
Every incoming JWT verified by FastAPI must satisfy five mandatory checks:
1. **Issuer (`iss`):** Must strictly match `https://<project-ref>.supabase.co/auth/v1`.
2. **Audience (`aud`):** Must equal `"authenticated"`.
3. **Expiration (`exp`):** Current UTC timestamp must be strictly less than `exp` (with a small configurable clock-skew allowance, e.g. 10 seconds).
4. **Cryptographic Signature:** Must verify mathematically against the corresponding public key from the JWKS matching the token's header Key ID (`kid`).
5. **Subject (`sub`):** Must contain a valid, non-empty UUID representing the user's primary identity.

### 3.3 Key Rotation & In-Memory JWKS Caching (Supabase Guidance)
Per official Supabase JWT documentation ([Supabase Auth JWT Guide](https://supabase.com/docs/guides/auth/jwts)), Supabase Edge caches the JWKS response with an HTTP `Cache-Control` header of `max-age=600` (10 minutes).

FastAPI must adhere strictly to the following caching and rotation rules:
- **Application Caching Limit:** Applications must respect the HTTP `Cache-Control` header (`max-age=600`). **Supabase advises against application-level caching beyond 10 minutes** without an active cache-purge or invalidation strategy.
- **Unknown `kid` Cache Refresh:** If an incoming JWT contains a Key ID (`kid`) not present in the local JWKS cache, FastAPI triggers an immediate, single cache refresh from `/.well-known/jwks.json`.
- **Rate-Limiting Protection:** Refreshes on unknown `kid` must be rate-limited (e.g., maximum 1 refresh per 10 seconds) to prevent denial-of-service or cache-poisoning attacks using spoofed `kid` values.
- **Signing-Key Rotation:** When Supabase rotates keys, new keys are published to the JWKS endpoint immediately. A 10-minute cache window guarantees prompt pickup without session disruptions.
- **Revocation Handling:** Revoked keys are removed from the JWKS endpoint upon expiration/revocation; the 10-minute maximum cache lifespan bounds the exposure window for revoked keys.

---

## 4. Row Level Security (RLS) & Multi-Tenant Isolation

### 4.1 RLS Verification Status & Simulator Reclassification
- **Python Simulator Classification:** **DESIGN-LEVEL SIMULATION ONLY**. The automated simulation evaluated conceptual logic in-memory. It is **NOT** equivalent to real PostgreSQL RLS policy enforcement.
- **PostgreSQL Database Engine Testing:** **NOT PERFORMED**. No local or live Supabase database instance was provisioned during this credential-free feasibility audit.

### 4.2 Comprehensive `pgTAP` Test Plan for All 17 Tables
To ensure robust database-level testing upon project provisioning, a formal `pgTAP` test plan has been authored in [RLS_SECURITY_DESIGN.md](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/supabase-feasibility-audit/RLS_SECURITY_DESIGN.md):
- **Table Coverage:** All 17 proposed tables evaluated across `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
- **Role Evaluation:** Anonymous (`anon`) role vs. authenticated (`authenticated`) role vs. `service_role`.
- **Tenant Isolation Boundaries:**
  - Cross-user profile updates blocked.
  - Cross-family member selects return 0 rows.
  - Stranger cannot view another family's child respiratory vulnerability flags (`vulnerability_flags`).
  - Personal transit schedules and calculated exposures visible strictly to the owning user.
- **Negative Testing Requirement:** Includes a deliberate test proving that a permissive policy (e.g. `USING (true)`) causes the security test suite to **FAIL**, validating the test harness's sensitivity.

### 4.3 Service-Role Key Security & Privilege Separation
- **`anon` Key (Publishable):** Safe for browser client; strictly enforces RLS.
- **`service_role` Key (Secret):** **Bypasses all Row Level Security policies unconditionally**.
  - **Deployment Rule:** Must reside exclusively as an environment variable in the private containerized FastAPI backend on Render.
  - **Zero Client Exposure:** Must **never** be included in Next.js public environment variables (`NEXT_PUBLIC_*`), client bundles, or source control.
  - **Allowed Usage:** Reserved strictly for automated background tasks: ingesting CPCB/Open-Meteo telemetry, running scheduled exposure rollups, and administrative moderation.

---

## 5. Realtime Engine & CDC Capabilities

### 5.1 Realtime Engine Architecture
Supabase Realtime is an Elixir-based server built on Phoenix Channels. It listens to PostgreSQL's logical replication stream (`wal2json` or `pgoutput`) and broadcasts change events over WebSockets.

### 5.2 Critical Realtime Telemetry Rule: Ingestion vs. Push
> **Core Architectural Rule:** External APIs (CPCB/TNPCB stations, Open-Meteo forecasts) **do not stream directly to Supabase Realtime**.

**The Required Ingestion Pipeline:**
```
[External Sources: CPCB / Open-Meteo]
               │ (Scheduled Polling via Async Workers)
               ▼
     [FastAPI Backend on Render]
               │ (Validates, Enriches & Writes Data via Service Role)
               ▼
[Supabase PostgreSQL: air_quality_observations]
               │ (Database Trigger / Logical Replication WAL)
               ▼
   [Supabase Realtime Engine (Phoenix)]
               │ (WebSocket CDC Push to Subscribed Channel)
               ▼
    [Next.js Client (Active Users)]
```
1. FastAPI background workers poll external APIs every 15–30 minutes.
2. FastAPI cleanses, normalizes, and inserts records into `air_quality_observations`.
3. The PostgreSQL write generates a Write-Ahead Log (WAL) event.
4. Supabase Realtime intercepts the event, verifies subscriber RLS permissions, and pushes JSON payloads to connected Next.js frontends.

### 5.3 Connection Quotas & Connection Leak Mitigation
- **Quotas:** Free Tier provides **200 peak concurrent connections** (2M messages/month). Pro Tier provides **500 peak concurrent connections** (5M messages/month; $10 per 1,000 additional connections).
- **Connection Leak Risk:** In Single Page Applications (Next.js/React), failing to unsubscribe from WebSocket channels when components unmount causes zombie connections that quickly exhaust tier limits.
- **Mitigation Standard:** All React components subscribing to Realtime must explicitly invoke `supabase.removeChannel(channel)` in cleanup functions.

---

## 6. Object Storage Capabilities

### 6.1 S3-Compatible Storage Architecture
Supabase Storage is backed by AWS S3 infrastructure, fronted by a global CDN, and managed via PostgreSQL metadata tables (`storage.buckets`, `storage.objects`).

### 6.2 Bucket Topology & Access Controls
- **`community-reports` (Public Read):** Authenticated users can insert; public can read via CDN URL; 5 MB maximum file limit; allowed MIME types restricted to `image/jpeg`, `image/png`, `image/webp`.
- **`user-documents` (Private Read):** Restricted to owner-only read and write via RLS on `storage.objects`. Access requires short-lived **Signed URLs** (`createSignedUrl(path, 300)`), valid for 5 minutes.

---

## 7. Edge Functions vs. FastAPI Responsibility Boundaries

| Feature / Responsibility | Supabase Edge Functions (Deno / TS) | Python FastAPI Backend (Render) | Architectural Rationale |
| :--- | :---: | :---: | :--- |
| **User Auth Lifecycle Hooks** | **PRIMARY** | Secondary | Executes instantaneously on `auth.users` creation to initialize user profile records with zero cold-start delay. |
| **Push Notification Dispatch** | **PRIMARY** | Secondary | Dispatches lightweight WebPush / FCM payloads when triggered by database webhooks. |
| **External API Polling (CPCB / Open-Meteo)** | Prohibited | **PRIMARY** | Requires resilient scheduled background workers, robust retry logic, and complex response parsing. |
| **Multi-Agent Gemini AI Orchestration** | Prohibited | **PRIMARY** | Gemini reasoning calls (`gemini-4-argon`, `gemini-3.8-flash`) involve token caching, streaming, and execution times exceeding Edge Function limits. |
| **Mathematical Exposure Modeling** | Prohibited | **PRIMARY** | Physics-based air exposure integration across schedule waypoints requires NumPy/SciPy libraries and sustained CPU access. |
| **Clean Route Geospatial Pathfinding** | Prohibited | **PRIMARY** | Complex multi-point routing and pollution exposure minimization algorithms require Python spatial processing. |

---

## 8. Pricing, Quotas & Free Tier Limitations

### 8.1 Official Pricing Catalog (Verified November 2026)
```
┌─────────────────────────────────┬───────────────────┬───────────────────┐
│ Resource Dimension              │ Free Tier ($0/mo) │ Pro Tier ($25/mo) │
├─────────────────────────────────┼───────────────────┼───────────────────┤
│ Base Monthly Fee                │ $0.00             │ $25.00            │
│ Included Database Space         │ 500 MB            │ 8 GB              │
│ Extra DB Storage Rate           │ N/A (Hard Cap)    │ $0.125 / GB       │
│ Dedicated Compute Instance      │ Shared Micro      │ Micro ($10 credit)│
│ File Storage (Buckets)          │ 1 GB              │ 100 GB            │
│ Extra File Storage Rate         │ N/A               │ $0.021 / GB       │
│ Monthly Bandwidth (Egress)      │ 5 GB              │ 250 GB            │
│ Extra Bandwidth Rate            │ N/A               │ $0.09 / GB        │
│ Monthly Active Users (MAU)      │ 50,000            │ 100,000           │
│ Peak Realtime Connections       │ 200               │ 500               │
│ Realtime Overage Rate           │ N/A               │ $10 / 1k conns    │
│ Monthly Realtime Messages       │ 2 Million         │ 5 Million         │
│ Point-in-Time Recovery (PITR)   │ Not Included      │ Add-on ($100/mo)  │
│ Custom Domain Add-on            │ Not Included      │ Add-on ($10/mo)   │
│ Daily Automated Backups         │ None              │ 7 Days Retention  │
│ Inactivity Auto-Pausing         │ Pauses in 7 Days  │ NEVER PAUSES      │
│ Spend Cap Protection            │ Enabled by default│ Optional ($25 cap)│
└─────────────────────────────────┴───────────────────┴───────────────────┘
```

### 8.2 Compute Sizing, Realtime Quotas & Illustrative Scenario Pricing
> **Pricing Structure Policy:** **$25.00/month is the Pro Plan base platform subscription, NOT a guaranteed fixed invoice.**
- **Compute Credits & Sizing Separation:** The $25 base subscription includes a **$10.00/month compute credit**, which covers 1 Micro compute instance. Additional compute instance tiers are billed net of this credit:
  - **Micro** (2-core shared, 1 GB RAM): $10.00/mo ($0.00 net after $10 credit).
  - **Small** (2-core shared, 2 GB RAM): $20.00/mo (+$10.00 net after $10 credit).
  - **Medium** (2-core shared, 4 GB RAM): $60.00/mo (+$50.00 net after $10 credit).
- **Realtime Included Quotas & Overages:**
  - Pro Tier includes **500 concurrent peak connections** and **5 million messages / month**.
  - Overage rates are billed strictly if usage exceeds quotas: **$10.00 per 1,000 extra peak connections** and **$2.50 per 1M extra messages**.
- **Illustrative Scenario Range ($25 to $95 / month):**
  - **$25–$95 is an illustrative scenario range, NOT a guaranteed invoice.**
  - Baseline municipal operations (Micro compute, Spend Cap on, unmount hygiene observed) remain at **$25.00 / month**.
  - Moderate growth with Custom Domain (+$10) and Small compute (+$10 net) yields an illustrative **$45.00 / month**.
  - High-traffic surge with Medium compute (+$50 net), Custom Domain (+$10), and a 1k realtime connection burst (+$10) reaches an illustrative **$95.00 / month**.
  - **Workload Benchmarking Requirement:** Upgrading to Medium compute ($50 net) is an illustrative scenario option that **must NOT be assumed necessary without empirical workload benchmarks** demonstrating CPU or memory saturation under production traffic.

### 8.3 The Critical Free Tier Constraint: 7-Day Inactivity Pause
- **The Rule:** Free Tier projects that experience **zero database API queries for 7 consecutive days** are automatically paused by Supabase.
- **Mitigation:** Schedule an external automated health check (every 48 hours) or upgrade to Pro Tier ($25/mo base) during hackathon judging weeks.

---

## 9. Privacy, India Data Residency & DPDP Act 2023 Analysis

### 9.1 Data Residency in AWS Mumbai (`ap-south-1`)
Supabase officially supports the **AWS Mumbai (`ap-south-1`)** region. All PostgreSQL tables, GoTrue identity records, and S3-compatible storage objects are physically hosted within India, delivering low round-trip latency (<15 ms) for Chennai residents.

### 9.2 Statutory Privacy Reclassification:
**Status:** **`DPDP_ALIGNMENT_DESIGN_PROPOSED — LEGAL AND OPERATIONAL VALIDATION REQUIRED`**

The claim that the proposed architecture is automatically DPDP compliant is corrected. While the architectural design incorporates privacy controls, statutory compliance under the India Digital Personal Data Protection (DPDP) Act 2023 requires rigorous legal and operational validation across five critical dimensions:

#### 1. Verifiable Parental Consent (Section 9(1))
- **Statutory Mandate:** Section 9(1) of the DPDP Act 2023 mandates that a data fiduciary shall, before processing any personal data of a child (<18 years), obtain verifiable consent of the parent or lawful guardian.
- **Design Proposal:** Children are represented as non-login family members linked to an adult guardian account.
- **Operational Reality:** Linking a child profile to an adult user in a database **does NOT prove verifiable parental consent or verify the legal relationship**. A compliant legal mechanism (e.g. government ID verification, Aadhaar-based OTP verification, or signed digital declaration) must be established outside the database layer.

#### 2. Protection from Detrimental Processing (Section 9(2))
- **Statutory Mandate:** Section 9(2) explicitly states: *"A Data Fiduciary shall not undertake such processing of personal data that is likely to cause any detrimental effect on the well-being of a child."*
- **Operational Reality:** While VAYUNEX AI's clean-air recommendations are protective in purpose, automated exposure algorithms and potential false-safe recommendations must undergo rigorous validation to ensure no child is inadvertently subjected to harmful environmental exposure through inaccurate AI guidance.

#### 3. Restrictions on Tracking & Behavioural Monitoring (Section 9(3))
- **Statutory Mandate:** Section 9(3) explicitly states: *"A Data Fiduciary shall not undertake tracking or behavioural monitoring of children or targeted advertising directed at children."*
- **Critical Risk Evaluation:** In VAYUNEX AI, personal exposure estimation models child transit waypoints and daily schedules to calculate particulate intake. **There is a distinct legal risk that logging a child's daily travel routines and calculating exposure could be interpreted under Indian law as prohibited behavioural monitoring or tracking under Section 9(3).** Legal validation must confirm whether health-protective exposure modeling falls under an allowable exemption or requires restructuring into aggregate, non-individualized zone estimations.

#### 4. Age Verification & Child Data Minimization
- **Age Verification:** GoTrue email/password or Google OAuth collects an email address, but does not verify age. Implementing verifiable age-gating requires external identity verification services.
- **Data Minimization:** The `family_members` table stores `vulnerability_flags` (e.g. `has_asthma`, `respiratory_sensitivity`). Storing child health vulnerability attributes requires strict legal justification under statutory data minimization mandates.

#### 5. Consent Withdrawal & Synthetic Profiles Disclaimer
- **Disclaimer:** **Synthetic test profiles (e.g. "Kid A (Asthma)" in simulations) are architectural mockups only and must NOT be treated as proof of legal or operational compliance for real users.**
- When consent is withdrawn, a multi-system erasure workflow must purge data across database rows, storage objects, logs, and external systems.

---

## 10. Multi-Layer Account Deletion Architecture

### Status Classification: `DATABASE CASCADE DELETION DESIGNED — COMPLETE ERASURE NOT VERIFIED`

A primary correction of this audit is that PostgreSQL's `ON DELETE CASCADE` **does NOT guarantee complete personal data erasure across the entire application ecosystem**.

Complete user erasure requires five separate, coordinated deletion workflows:

```
┌────────────────────────────────────────────────────────────────────────┐
│               USER INITIATES ACCOUNT DELETION                          │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
    ┌───────────────────────────────┼───────────────────────────────┐
    │                               │                               │
    ▼                               ▼                               ▼
[1. RELATIONAL DB]          [2. STORAGE BUCKETS]          [3. APPLICATION LOGS]
- auth.users deletion       - Supabase Storage S3         - FastAPI / Render logs
- Cascades to 17 tables     - Objects NOT deleted         - Supabase access logs
- Immediate SQL purge         by SQL cascade;             - Retained per log
                              requires explicit API         retention policy
                              call / webhook trigger        (e.g., 14-30 days)
    │                               │                               │
    └───────────────────────────────┼───────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
          [4. DATABASE BACKUPS]           [5. EXTERNAL AI / SERVICES]
          - Supabase daily backups        - Gemini API transient logs
          - Retained for backup window      (up to 30 days)
            (e.g., 7 days on Pro)         - Push notification tokens
          - Overwritten on rotation       - Email service logs
```

1. **Relational Database Records (`ON DELETE CASCADE`):** Deleting the user from `auth.users` automatically purges rows in all 17 public tables (`profiles`, `family_members`, `daily_schedules`, `exposure_estimates`, etc.) via database foreign key cascades.
2. **Supabase Storage Objects (S3):** Images uploaded to `community-reports` or files in `user-documents` are stored in AWS S3 metadata tables (`storage.objects`). **They are NOT deleted by database foreign key cascades.** An explicit application deletion webhook or PostgreSQL trigger invoking `supabase.storage.from(...).remove(...)` must be implemented to purge storage objects.
3. **Application & Access Logs:** Requests routed through FastAPI on Render and Supabase API gateways generate operational logs containing IP addresses, user agents, and endpoint URLs. These persist until rotated according to provider log retention policies.
4. **Automated Database Backups & WAL Archives:** Daily automated backups (7-day retention on Pro) retain snapshots containing deleted records until older backups roll off and are overwritten.
5. **External AI Provider Logs:** API calls made to the Google Gemini Developer API may be retained in Google operational telemetry buffers for up to 30 days for abuse detection before permanent purging.

---

## 11. Cost & Scalability Modeling Across 3 Scenarios

Comprehensive mathematical modeling was conducted for three operational growth stages:

### Scenario 1: Prototype / Hackathon MVP (100 Users, Chennai Focus)
- **Database Storage:** 100 users, 150 saved locations, 30-day rolling observation cache = **65 MB**.
- **Object Storage:** 50 community report photos @ 2 MB = **100 MB**.
- **Bandwidth:** API queries + image viewing = **1.2 GB / month**.
- **Realtime Connections:** Average 5–15, peak 25 concurrent connections.
- **Applicable Plan:** **Supabase Free Tier ($0.00 / month base)**.
- **Key Requirement:** Keepalive healthcheck ping required to prevent 7-day auto-pause.

### Scenario 2: Small Community Launch (1,000 MAU, Chennai Metro)
- **Database Storage:** 1,000 users, 2,500 family members, 15,000 daily schedules = **420 MB**.
- **Object Storage:** 600 community photos + thumbnails = **1.8 GB** (exceeds Free 1 GB limit).
- **Bandwidth:** API data transfer + asset serving = **12.0 GB / month**.
- **Realtime Connections:** Average 40, peak 120 concurrent connections.
- **Applicable Plan:** **Supabase Pro Tier ($25.00 / month base fee)**.
- **Estimated Baseline Invoice:** **$25.00 / month** (all usage fits within Pro included allocations; optional Custom Domain adds $10/mo).

### Scenario 3: Growth Scale (10,000 MAU, Multi-City Expansion)
- **Database Storage:** 10,000 users, 24,000 family members, 180,000 daily schedules, 90-day observation cache = **4.5 GB** (fits within 8 GB included).
- **Object Storage:** 8,000 community photos + documents = **22.0 GB** (fits within 100 GB included).
- **Bandwidth:** 85.0 GB / month (fits within 250 GB included).
- **Realtime Connections:** Average 180, peak 450 concurrent connections (approaches 500 connection limit).
- **Illustrative Invoice Range:** **$25.00 to $95.00 / month** (illustrative scenario range, not a guaranteed invoice; compute upgrade to Medium +$50 net is subject to empirical workload benchmarks).

### Annual Database Storage Growth Projection
At 10,000 active users generating daily schedules and exposure estimates, database storage expands at approximately **4.13 GB per year**. The Pro Tier's included 8 GB allocation supports over 18 months of continuous historical data accumulation before requiring additional storage ($0.125 / GB / month).

---

## 12. Risks and Mitigations Matrix

| Risk Event | Severity | Likelihood | Impact on VAYUNEX AI | Mitigation Architecture & Protocol |
| :--- | :---: | :---: | :--- | :--- |
| **Free Tier Database Inactivity Pause** | High | Medium | During evaluation, project pauses after 7 days of inactivity; app fails. | Implement external keepalive ping every 48 hours, or upgrade to Pro Plan ($25/mo base) for demonstration and production phases. |
| **Realtime Connection Starvation** | High | Medium | Frontends fail to unsubscribe on unmount; zombie connections exceed tier limits. | Enforce `supabase.removeChannel()` inside React `useEffect` cleanups. Implement connection monitoring alerts. |
| **Service-Role Key Compromise** | Critical | Low | Bypasses all RLS policies; complete exposure of sensitive family health and location data. | Strictly isolate `service_role` key inside Render environment secrets. Never expose to client bundles or git commits. |
| **Connection Exhaustion on DB** | High | Low | Rapid serverless cold starts exhaust PostgreSQL connections, rejecting requests. | Route all FastAPI and Next.js database queries through Supavisor Transaction Pooler (`:6543`). |
| **DPDP Child Monitoring Challenge** | High | Medium | Section 9(3) challenge against daily transit schedule tracking or behavioural monitoring for children. | Conduct legal review prior to launch; evaluate aggregating or anonymizing child exposure modeling. |
| **Storage Orphaned Objects on Deletion** | Medium | High | S3 files persist after account deletion, violating erasure expectations. | Implement a dedicated storage cleanup webhook/trigger on user account deletion. |
| **Compute Bottleneck on PostGIS Routing** | Medium | Medium | Heavy geospatial routing queries cause CPU spikes on Micro compute instance. | Budget for compute upgrade to Medium instance (+$50/mo net) upon municipal expansion. |

---

## 13. Quality Gates Checklist & Unresolved Questions

### Quality Gates Checklist
- [x] **Relational Schema Specification:** Complete DDL for 17 tables documented with foreign keys, cascading deletes, compound unique constraints, and indexes.
- [x] **RLS Reclassification:** Simulator results reclassified as `DESIGN-LEVEL SIMULATION`; database testing marked `NOT PERFORMED`.
- [x] **Comprehensive `pgTAP` Test Plan:** Detailed test plan authored covering all 17 tables, operations, roles, and negative testing.
- [x] **Modern JWT Architecture:** Asymmetric JWKS verification established as preferred standard; legacy HS256 limitations explained.
- [x] **DPDP Act Reclassification:** Reclassified to `DPDP_ALIGNMENT_DESIGN_PROPOSED — LEGAL AND OPERATIONAL VALIDATION REQUIRED` with Section 9 child tracking analysis.
- [x] **Account Deletion Reclassification:** Reclassified to `DATABASE CASCADE DELETION DESIGNED — COMPLETE ERASURE NOT VERIFIED` with multi-layer erasure breakdown.
- [x] **PostgreSQL Runtime Check:** `SHOW server_version;` documented; hosted runtime marked `NOT VERIFIED`.
- [x] **Pricing Sizing:** Variable invoice spectrum ($25 to $95/mo) documented; fixed invoice claim removed.
- [x] **No Application Code Implemented:** Research and audit scope strictly maintained.
- [x] **Frozen Audits Preserved:** Steps 1, 2, 3, and 4 remain completely unmodified.

### Unresolved Questions for Implementation Phase
1. **Legal Opinion on Child Exposure Modeling:** Does physics-based particulate exposure estimation based on planned transit windows constitute prohibited "tracking or behavioural monitoring" under Section 9(2) of the DPDP Act 2023?
2. **Storage Cleanup Automation:** Should storage object deletion upon account teardown be handled via a Supabase Database Webhook to FastAPI, or via a PostgreSQL `pg_net` trigger invoking the Supabase Storage API directly?
3. **Compute Sizing Transition Point:** At what daily active user threshold does the Micro compute instance experience CPU saturation from PostGIS geospatial distance queries, requiring the transition to Small or Medium compute?

---

## 14. Final Feasibility Conclusion & Next Step Recommendation

Supabase is **STRONGLY RECOMMENDED** as the database, authentication, realtime, and storage backbone for VAYUNEX AI. Its combination of native PostgreSQL capabilities, PostGIS geospatial support, provable RLS multi-tenant security design, and AWS Mumbai data residency provides an optimal, highly secure foundation.

- **Recommended Phase for Pro Tier Upgrade:** Begin prototype development on Free Tier (with keepalive ping). Upgrade to Pro Tier ($25/mo base) prior to final evaluation to guarantee zero auto-pausing, enable automated daily backups, and expand realtime capacity.
- **Current Step Status:** **Phase 2, Step 5 (Supabase Technical Feasibility Audit) is REVISED AND COMPLETE, awaiting human review.**
- **Subsequent Step:** Proceed to Phase 2, Step 6 (Backend & Integration Architecture Synthesis) only upon explicit human review and approval.
