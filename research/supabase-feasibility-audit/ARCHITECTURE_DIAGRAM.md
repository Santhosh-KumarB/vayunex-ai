# VAYUNEX AI — System Architecture & Integration Diagrams

**Document:** VAYUNEX AI Integration & Data Flow Architecture  
**Audit Step:** Phase 2, Step 5 (Supabase Technical Feasibility Audit)  
**Hosting Topology:** Vercel (Frontend) + Render (FastAPI Backend) + Supabase (AWS Mumbai `ap-south-1`) + Google Gemini API  
**Authentication Standard:** **Asymmetric JWKS Verification Preferred** (Legacy HS256 not unconditional default)  
**Deletion Status:** **DATABASE CASCADE DELETION DESIGNED — COMPLETE ERASURE NOT VERIFIED**  
**Date:** November 23, 2026 (Updated with Audit Review Corrections)

---

## 1. High-Level System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client_Tier [Client & Presentation Layer - Vercel]
        Browser([User Browser / Mobile Device])
        NextApp[Next.js 15+ Frontend<br>App Router, React 19, Tailwind]
        Browser <-->|HTTPS / TLS 1.3| NextApp
    end

    subgraph Auth_Storage_Tier [Identity, Database & Storage - Supabase Mumbai ap-south-1]
        SupaAuth[Supabase Auth / GoTrue<br>Email, Google OAuth, Asymmetric JWT, MFA]
        JWKSEndpoint[/.well-known/jwks.json<br>Public Signing Keys]
        Postgres[(Supabase PostgreSQL 15/16<br>17 Tables with Native RLS)]
        SupaRealtime[Supabase Realtime Engine<br>WebSockets: CDC, Broadcast, Presence]
        SupaStorage[Supabase Storage<br>S3 Buckets: Community Photos]
        Supavisor[Supavisor Pooler<br>Port 6543 Transaction Mode]
    end

    subgraph Backend_Tier [Intelligence & Processing - Render]
        FastAPI[Python FastAPI Backend<br>Uvicorn Async Workers]
        JWKSCache[JWKS In-Memory Key Cache<br>10-minute TTL per Supabase Guidance]
        JWTAuthGate[JWT Security Gatekeeper<br>Asymmetric Signature, iss, aud, exp, sub]
        ContextEngine[Environmental Context Engine]
        ReplanEngine[Adaptive Replanner Engine]
        PollWorker[Background Ingestion Worker]
    end

    subgraph AI_Intelligence [AI Reasoning Layer - Google Cloud]
        Gemini[Google Gemini Developer API<br>gemini-3.8-flash & gemini-4-argon]
    end

    subgraph External_Providers [External Environmental Telemetry]
        CPCB[CPCB / TNPCB CAAQMS Stations]
        OpenMeteo[Open-Meteo Air Quality & Weather API]
        Mapbox[Mapbox Directions & Maps GL JS]
    end

    %% Client Interactions
    NextApp <-->|1. Login / OAuth / Session Refresh| SupaAuth
    NextApp -->|2. Public Reads via anon key & RLS| Postgres
    NextApp <-->|3. Live WebSockets Subscriptions| SupaRealtime
    NextApp -->|4. Photo Uploads via Storage RLS| SupaStorage
    NextApp -->|5. Authenticated AI Requests<br>Bearer JWT| FastAPI

    %% Backend Processing & Key Verification
    JWKSEndpoint -.->|Fetch Public Keys periodically| JWKSCache
    FastAPI --> JWTAuthGate
    JWKSCache --> JWTAuthGate
    JWTAuthGate --> ContextEngine
    ContextEngine -->|6. Query Verified Ground Truth<br>via Supavisor Pooler| Supavisor
    Supavisor --> Postgres
    
    ContextEngine -->|7. Formatted Context & Schemas| Gemini
    Gemini -->|8. Structured Pydantic Recommendation| ReplanEngine

    %% External Ingestion Loop
    PollWorker -->|9. Scheduled Poll 15-30m| CPCB
    PollWorker -->|10. Scheduled Forecast Poll| OpenMeteo
    PollWorker -->|11. Ingest via service_role key| Supavisor
```

---

## 2. Authentication & AI Request Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as Urban Resident
    participant NextClient as Next.js Client (Vercel)
    participant GoTrue as Supabase Auth (Mumbai)
    participant JWKS as Supabase JWKS Endpoint
    participant FastAPIServer as FastAPI Backend (Render)
    participant SupaDB as PostgreSQL (Supavisor)
    participant GeminiAPI as Gemini Developer API

    %% Step 1: User Signs In
    User->>NextClient: Click "Sign in with Google / Email"
    NextClient->>GoTrue: Authenticate credentials
    GoTrue-->>NextClient: Return Asymmetric JWT (1h) + HttpOnly Refresh Cookie

    %% Step 2: Request AI Day Plan
    User->>NextClient: Request "AI Adaptive Day Replanner"
    NextClient->>FastAPIServer: POST /api/v1/replan/day<br>Header: Authorization: Bearer <jwt>

    %% Step 3: Asymmetric Cryptographic Validation
    critical JWT Validation Gate
        Note over FastAPIServer,JWKS: Fetches & caches public keys from JWKS
        FastAPIServer->>FastAPIServer: Verify RS256/ES256 signature using cached JWKS
        FastAPIServer->>FastAPIServer: Validate iss, aud, exp, and extract sub (UUID)
    end

    %% Step 4: Fetch Context & Generate AI Guidance
    FastAPIServer->>SupaDB: SELECT schedules, vulnerability, AQI<br>via Supavisor (:6543)
    SupaDB-->>FastAPIServer: Return user context & local observations
    FastAPIServer->>GeminiAPI: Prompt with Context + Pydantic Schema (gemini-3.8-flash)
    GeminiAPI-->>FastAPIServer: Return validated structured DayPlan JSON
    FastAPIServer->>SupaDB: INSERT INTO adaptive_day_plans (user_id, plan)
    FastAPIServer-->>NextClient: Return 200 OK + Replanned Schedule
    NextClient-->>User: Display optimized clean-air day schedule
```

---

## 3. Realtime Telemetry Ingestion & WebSocket Push Diagram

```mermaid
sequenceDiagram
    autonumber
    participant CPCB as CPCB / TNPCB Stations
    participant OpenMeteo as Open-Meteo API
    participant Worker as FastAPI Background Ingestion Worker
    participant Postgres as Supabase PostgreSQL
    participant Realtime as Supabase Realtime Engine (Phoenix)
    participant Client as Next.js Active Client

    loop Every 15-30 Minutes
        Worker->>CPCB: Fetch CAAQMS ground measurements (Chennai)
        Worker->>OpenMeteo: Fetch CAMS forecast time-steps
        Worker->>Worker: Validate, clean, and structure telemetry records
        Worker->>Postgres: INSERT INTO air_quality_observations<br>(via service_role key)
        Note over Postgres: Trigger Logical Replication / WAL event
        Postgres->>Realtime: Broadcast WAL change event to 'air_quality' channel
        Realtime->>Client: Push WebSocket JSON payload (CDC Event)
        Client->>Client: Update Live AQI Map Marker & Alert Pill
    end
```

---

## 4. Multi-Layer Account Deletion Architecture

### Status: `DATABASE CASCADE DELETION DESIGNED — COMPLETE ERASURE NOT VERIFIED`

```mermaid
flowchart TD
    User([User Requests Account Deletion]) --> AuthAPI[Supabase Auth API: auth.users DELETE]
    
    subgraph Layer1 [1. Relational Database Layer]
        AuthAPI -->|ON DELETE CASCADE| Profiles[public.profiles]
        Profiles -->|CASCADE| FamGrp[family_groups & family_members]
        Profiles -->|CASCADE| Sched[daily_schedules & exposure_estimates]
        Profiles -->|CASCADE| Recs[adaptive_day_plans & ai_recommendations]
        Profiles -->|CASCADE| Prefs[user_preferences & saved_locations]
        Note1[SQL rows deleted immediately inside PostgreSQL]
    end

    subgraph Layer2 [2. Supabase Storage S3 Layer - MANUAL TRIGGER]
        AuthAPI -.->|Storage Webhook / API Call| SupaStorageDel[Supabase Storage API]
        SupaStorageDel --> S3Objects[Purge S3 files in community-reports & user-documents]
        Note2[S3 files NOT deleted by SQL cascade; requires explicit API cleanup]
    end

    subgraph Layer3 [3. Application & Server Logs - LOG ROTATION]
        FastAPILogs[Render / FastAPI Logs]
        SupaAPILogs[Supabase API Gateways]
        Note3[Retained for operational/security audit; purged on log rotation window]
    end

    subgraph Layer4 [4. Automated Database Backups - RETENTION POLICY]
        Backups[(Supabase Daily Backups & WAL)]
        Note4[Historical snapshots retain deleted data for 7-day retention period on Pro]
    end

    subgraph Layer5 [5. External AI Provider Buffers - TRANSIENT CACHE]
        GeminiBuffers[Google Gemini API Logs]
        Note5[Ephemeral logs stored up to 30 days for abuse detection before permanent purge]
    end
```

---

## 5. Credential Security Boundaries

```
┌─────────────────────────────────┬─────────────────────────────────┬─────────────────────────────────┐
│ Zone                            │ Allowed Secrets                 │ STRICTLY PROHIBITED             │
├─────────────────────────────────┼─────────────────────────────────┼─────────────────────────────────┤
│ Client Browser / Next.js Bundle │ • NEXT_PUBLIC_SUPABASE_URL      │ • SUPABASE_SERVICE_ROLE_KEY     │
│                                 │ • NEXT_PUBLIC_SUPABASE_ANON_KEY │ • SUPABASE_JWT_SECRET           │
│                                 │                                 │ • GEMINI_API_KEY                │
│                                 │                                 │ • Database connection strings   │
├─────────────────────────────────┼─────────────────────────────────┼─────────────────────────────────┤
│ Containerized Backend           │ • SUPABASE_URL                  │ • Exposing secrets in logs      │
│ (FastAPI on Render)             │ • SUPABASE_SERVICE_ROLE_KEY     │ • Hardcoded secrets in git      │
│                                 │ • JWKS endpoint URL             │ • Committing .env files         │
│                                 │ • GEMINI_API_KEY                │                                 │
│                                 │ • SUPABASE_JWT_SECRET (legacy)  │                                 │
└─────────────────────────────────┴─────────────────────────────────┴─────────────────────────────────┘
```
