# VAYUNEX AI — Cloud Deployment Guide (Vercel & Render)

**Document ID:** `research/implementation/deployment-guide.md`  
**Classification:** DevOps & Production Infrastructure Blueprint  
**Target Environments:**
- Frontend: **Vercel** (Mumbai `bom1` region)
- Backend: **Render** (Singapore `sin` region)
- Database/Auth: **Supabase** (AWS Mumbai `ap-south-1` target)

---

## 1. Overview & Architecture Blueprint

```
┌─────────────────────────────────┐           ┌──────────────────────────────────┐
│         Vercel (Frontend)       │           │        Render (Backend Engine)   │
│  - Next.js 16.4.6 App Router    │  HTTPS    │  - Python FastAPI 0.165.0        │
│  - React 19 + Tailwind CSS 4    │──────────>│  - Uvicorn ASGI Server           │
│  - Region: bom1 (Mumbai)        │  REST API │  - Region: Singapore (singapore) │
│  - URL: https://vayunex.vercel.app          │  - URL: https://vayunex-api.onrender.com
└─────────────────────────────────┘           └──────────────────────────────────┘
                 │                                              │
                 │                                              ▼
                 │                                    ┌──────────────────────────┐
                 │                                    │    Open-Meteo REST API   │
                 │                                    │  - Air Quality (CAMS)    │
                 │                                    │  - Numerical Weather     │
                 │                                    └──────────────────────────┘
                 ▼                                              │
┌─────────────────────────────────┐                             ▼
│    Supabase (Auth & Database)   │                   ┌──────────────────────────┐
│  - AWS Mumbai ap-south-1        │                   │   Google Gemini API SDK  │
│  - PostgREST / GoTrue JWKS      │                   │  - gemini-3.8-flash      │
└─────────────────────────────────┘                   └──────────────────────────┘
```

---

## 2. Deploying the Backend on Render

Render hosts the containerized FastAPI backend using the pre-configured `backend/Dockerfile` and `render.yaml`.

### Step 2.1: Connect GitHub Repository
1. Log in to your [Render Dashboard](https://dashboard.render.com).
2. Click **New +** → **Blueprint** (or **Web Service**).
3. Connect your GitHub repository: `VAYUNEX-AI`.
4. Render will automatically detect `render.yaml` at the root.

### Step 2.2: Configure Web Service Settings (If Manual Creation)
- **Name:** `vayunex-backend`
- **Region:** `Singapore` (Lowest latency for India/Chennai traffic)
- **Branch:** `main`
- **Root Directory:** `backend`
- **Runtime:** `Docker`
- **Dockerfile Path:** `./Dockerfile`
- **Docker Context:** `.`
- **Health Check Path:** `/healthz`
- **Instance Type:** `Free` (or `Starter` to eliminate 60s cold starts)

### Step 2.3: Set Environment Variables in Render Dashboard
| Environment Variable | Required | Recommended Production Value | Description |
| :--- | :--- | :--- | :--- |
| `ENVIRONMENT` | Yes | `production` | Enforces production security checks |
| `PORT` | Yes | `10000` | Port assigned by Render |
| `HOST` | Yes | `0.0.0.0` | Host binding interface |
| `CORS_ORIGINS` | Yes | `["https://vayunex.ai","https://*.vercel.app"]` | Allowed frontend web origins |
| `GEMINI_API_KEY` | Optional | `AIzaSy...` (Your Gemini API Key) | Enables live Gemini LLM recommendations; falls back to deterministic engine if omitted |
| `SUPABASE_URL` | Optional | `https://your-project.supabase.co` | Target Supabase endpoint |
| `SUPABASE_ANON_KEY` | Optional | `eyJhbGci...` | Supabase anonymous API key |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | `eyJhbGci...` | Supabase privileged service role key |

### Step 2.4: Verify Backend Health
Once deployed, verify the public service URL:
```bash
curl -I https://vayunex-backend.onrender.com/healthz
# Expected Response: HTTP/1.1 200 OK
```

---

## 3. Deploying the Frontend on Vercel

Vercel hosts the Next.js application with edge routing and automatic SSR/static generation.

### Step 3.1: Import Project into Vercel
1. Log in to your [Vercel Dashboard](https://vercel.com).
2. Click **Add New...** → **Project**.
3. Select the `VAYUNEX-AI` GitHub repository.
4. Set **Root Directory** to `frontend`.
5. Framework Preset will auto-detect as **Next.js**.

### Step 3.2: Configure Build & Output Settings
- **Build Command:** `npm run build`
- **Output Directory:** `.next`
- **Install Command:** `npm install`

### Step 3.3: Set Frontend Environment Variables
In the Vercel Project Settings → **Environment Variables**:
| Variable Name | Value | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `https://vayunex-backend.onrender.com` | Live deployed Render backend URL (no trailing slash) |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | Public Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGci...` | Public Supabase anon key |

### Step 3.4: Deploy & Verify
Click **Deploy**. Once built:
1. Open the generated Vercel URL (e.g., `https://vayunex-ai.vercel.app`).
2. Verify that the top navbar displays **"FastAPI Live"** with a pulsing green indicator.
3. Test Journey 1 by observing the live Chennai PM2.5 measurement and nearest station.

---

## 4. Operational Considerations & Known Limitations

### 4.1 Render Free-Tier Cold Starts
- **Behavior:** On the free tier, Render spins down inactive web services after 15 minutes of inactivity. The initial incoming request incurs an approximate **50–60 second cold start delay**.
- **Frontend Mitigation:** `frontend/src/lib/api.ts` incorporates resilient fallbacks (`getOfflineOverviewFallback`, `getOfflineStationsFallback`) so that the dashboard displays valid baseline telemetry even during backend container wake-up.
- **Production Solution:** Upgrading to Render Starter ($7/month) keeps the worker permanently warm.

### 4.2 In-Memory Demo Feed Persistence
- **Behavior:** In this release, the Community Clean-Air Radar operates in `LOCAL_IN_MEMORY_DEMO` mode. Citizen-submitted reports and upvote increments are stored in memory.
- **Limitation:** Restarting or redeploying the backend resets the feed back to the 5 standard seeded demonstration scenarios.
- **Future Migration:** In Phase 3, the table `community_reports` authored in `research/supabase-feasibility-audit/schema-ddl.sql` will be linked via PostgREST for permanent storage.

---

## 5. Deployment Verification Checklist

- [ ] Backend responds with HTTP 200 on `GET /healthz`.
- [ ] Backend responds with HTTP 200 on `GET /api/v1/environmental/overview`.
- [ ] Frontend builds without TypeScript or Webpack errors (`Exit 0`).
- [ ] Frontend navbar shows `FastAPI Live` (or clean `Fallback Mode` during cold start).
- [ ] Judge scenario buttons execute correctly on the live URL.
- [ ] CORS headers allow the production Vercel domain without errors.
