# VAYUNEX AI
### Intelligence for a Breathable Future

**VAYUNEX AI** is an urban air-quality intelligence platform prototype that translates environmental data into practical, explainable guidance for everyday decisions. It helps people understand air-quality conditions, consider family and activity context, review estimated particulate exposure, and explore community pollution reports.

<p align="center">
  <a href="https://vayunex-ai.vercel.app"><strong>🌐 Live Application</strong></a> ·
  <a href="https://vayunex-backend.onrender.com/docs"><strong>📚 API Documentation</strong></a> ·
  <a href="https://github.com/Santhosh-KumarB/vayunex-ai"><strong>💻 Source Code</strong></a>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker&logoColor=white">
  <img alt="Vercel" src="https://img.shields.io/badge/Frontend-Vercel-black?logo=vercel">
  <img alt="Render" src="https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=black">
</p>

<p align="center"><sub>Built for Hack2skill × Google for Developers — PromptWars: Virtual 2026, Main Challenge 06: Urban Air Quality Assistant.</sub></p>

---

## Table of Contents

- [The Idea](#the-idea)
- [The Problem](#the-problem)
- [How VAYUNEX AI Helps](#how-vayunex-ai-helps)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Environmental Data and Transparency](#environmental-data-and-transparency)
- [AI Recommendation Engine](#ai-recommendation-engine)
- [Personal Air Exposure Twin](#personal-air-exposure-twin)
- [Reliability and Failure Handling](#reliability-and-failure-handling)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Run Locally](#run-locally)
- [Environment Configuration](#environment-configuration)
- [Testing and CI](#testing-and-ci)
- [Deployment](#deployment)
- [Limitations and Responsible Use](#limitations-and-responsible-use)
- [Demo Scenarios](#demo-scenarios)
- [Roadmap](#roadmap)
- [Author](#author)

## The Idea

Air-quality information is most useful when people can connect it to their daily lives. A pollution value on its own does not explain whether a family should reconsider an outdoor activity, whether a flexible errand can be moved to another time, or how a person's activity duration affects an estimated exposure.

VAYUNEX AI is designed around that gap: **environmental data → contextual interpretation → explainable options → informed decisions.**

The current prototype is configured for **Chennai, Tamil Nadu, India**. The application combines model-derived environmental information with family profiles and activity schedules to generate practical guidance.

## The Problem

- Environmental information is distributed across different sources and can be difficult to interpret.
- A single city-level number does not describe every neighbourhood or person's activity.
- Families need understandable explanations, not just charts and technical pollutant names.
- External data providers can be delayed, rate-limited or temporarily unavailable.
- Users should be able to distinguish current provider data, cached data, stale data and unavailable data.

VAYUNEX addresses these needs with a dashboard, contextual recommendation workflows and explicit data-quality indicators.

## How VAYUNEX AI Helps

1. **Understand conditions:** view air-quality estimates and weather context in one dashboard.
2. **Consider family context:** request guidance using a family-member profile and planned activity.
3. **Reconsider a schedule:** explore a suggested order or timing for flexible activities.
4. **Understand estimated exposure:** compare activity contributions using a transparent calculation model.
5. **Share local observations:** submit and explore community pollution reports.
6. **Know the data status:** see whether telemetry is live, cached, stale or unavailable.

## Key Features

| Feature | Description | Implementation status |
|---|---|---|
| Live Air Quality Dashboard | Chennai environmental overview with pollutant, weather and telemetry information | Implemented; provider data is model-derived |
| Chennai Station Explorer | Browse the configured Chennai monitoring-station catalogue | Metadata catalogue only; not a live station feed |
| Family Guardian | Contextual environmental guidance based on a submitted family profile | Implemented with deterministic heuristic fallback |
| Adaptive Day Replanner | Suggest changes to flexible activities while respecting fixed commitments | Implemented with deterministic heuristic fallback |
| Personal Air Exposure Twin | Estimate particulate intake from concentration, activity and duration assumptions | Implemented as an estimate, not a personal measurement |
| Community Clean-Air Radar | Browse, filter, submit and upvote community reports | Demo implementation; in-memory state and synthetic seed records |
| Judge Demo Launcher | Launch preset scenarios for a guided product walkthrough | Implemented |
| Gemini Pollution Assistant | Optional LLM-assisted recommendation path | Requires a Gemini API key; fallback is used when not configured |
| Clean-Air Window / Indoor Guidance | Prototype guidance and feature-preview experiences | Not an independently validated forecast or sensor system |
| Clean Route Advisor | Route and exposure decision-support concept | Partial prototype; not turn-by-turn navigation |
| Green Missions / What-if / Impact views | Demonstration-oriented engagement and scenario experiences | Prototype; no real-world impact measurement |
| Persistent Accounts and History | Durable user identity, profiles and cloud history | Not configured; Supabase is not connected |

## System Architecture

VAYUNEX uses a separate frontend and backend. The browser communicates with a FastAPI service over HTTPS. The backend retrieves environmental information from Open-Meteo, normalises the response, maintains a short-lived in-memory cache and passes available context to recommendation and exposure services.

```mermaid
flowchart TB
    USER["User"] --> WEB["Next.js / React frontend"]
    WEB -->|"HTTPS JSON API"| API["FastAPI backend"]
    API --> ROUTER["Versioned API routes"]
    ROUTER --> ENV["Environmental service"]
    ROUTER --> AI["Family advisor / replanner"]
    ROUTER --> EXP["Exposure estimator"]
    ROUTER --> COMMUNITY["Community reports"]
    ENV --> CACHE["Async cache + request coalescing"]
    CACHE --> AQ["Open-Meteo Air Quality API"]
    CACHE --> WX["Open-Meteo Weather API"]
    AI --> ENGINE["Deterministic heuristic engine"]
    AI -. "optional configured integration" .-> GEMINI["Google Gemini API"]
    EXP --> ENGINE
    COMMUNITY --> MEMORY["In-memory demo state"]
    ENV --> STATIONS["Chennai station metadata"]
    WEB --> HOST1["Vercel"]
    API --> HOST2["Render / Docker"]
```

### Request lifecycle

1. The frontend API client sends a request to the configured backend.
2. FastAPI validates the request and routes it to the relevant service.
3. The environmental service checks its cache before contacting the provider.
4. Provider responses are normalised and labelled with freshness and availability metadata.
5. The family advisor, replanner or exposure estimator uses the available context.
6. The API returns structured JSON, including limitations and telemetry status where applicable.
7. The frontend displays the result and its status to the user.

### Recommendation flow

```mermaid
flowchart TD
    A["User requests advice or a revised plan"] --> B["Load available environmental context"]
    B --> C{"Gemini configured and usable?"}
    C -->|"Yes"| D["Attempt Gemini response"]
    C -->|"No"| E["Deterministic heuristic engine"]
    D --> F{"Valid response?"}
    F -->|"Yes"| G["Return structured recommendation"]
    F -->|"No"| E
    E --> G
    B --> H["Attach telemetry freshness / availability"]
    H --> G
```

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend framework | Next.js 16 | Application framework and production build |
| UI library | React 19 | Component-based user interface |
| Language | TypeScript | Typed frontend code and API models |
| Styling | Tailwind CSS 4 | Responsive interface styling |
| Backend framework | Python FastAPI | REST API and application services |
| Data validation | Pydantic | Request and response validation |
| HTTP client | HTTPX | Asynchronous provider requests |
| ASGI server | Uvicorn | Backend application server |
| Environmental data | Open-Meteo Air Quality and Weather APIs | Model-based air-quality and weather context |
| Optional AI | Google Gemini API | Optional LLM recommendation path |
| Container | Docker | Backend packaging |
| Frontend hosting | Vercel | Web application deployment |
| Backend hosting | Render | API deployment |
| CI | GitHub Actions | Linux backend regression validation |

Exact package versions and dependency ranges are maintained in `frontend/package.json` and `backend/requirements.txt`.

## Environmental Data and Transparency

### Data provider

The backend uses the following Open-Meteo services:

- Air Quality API: `https://air-quality-api.open-meteo.com/v1/air-quality`
- Weather API: `https://api.open-meteo.com/v1/forecast`

The default location is Chennai:

- Latitude: `13.0827`
- Longitude: `80.2707`
- Time zone: `Asia/Kolkata`

### What the data represents

Open-Meteo air-quality values are model-derived estimates. They are **not direct measurements from a nearby physical monitoring station**. Model resolution, local conditions, provider availability and forecast uncertainty can affect how closely the values represent a specific street or location.

The project includes a local catalogue of nine Chennai CAAQMS station records. This is station metadata for exploration; it does not mean the application is connected to live CPCB/TNPCB station readings. The public station-data API connection was not verified as part of this implementation.

| Information shown | Current source / meaning |
|---|---|
| Air-quality pollutants | Open-Meteo model-derived estimates |
| Weather | Open-Meteo weather response |
| Chennai station list | Local station metadata catalogue |
| Official live CPCB/TNPCB station readings | Not integrated |
| CPCB-style PM2.5 band in the prototype | Internal estimate; not an official CPCB AQI calculation |

The UI and API should preserve these distinctions. VAYUNEX does not claim that model estimates are official government station observations.

## AI Recommendation Engine

The recommendation service supports two execution paths:

### 1. Deterministic heuristic fallback

When Gemini credentials are absent or the optional AI call cannot be used, the backend returns recommendations using deterministic application logic. This is the currently available fallback and is suitable for repeatable demonstrations and tests.

### 2. Optional Gemini integration

The backend can use Google Gemini when a valid `GEMINI_API_KEY` is configured and the corresponding SDK is available. Without that key, the application must be described as using the deterministic fallback—not as live Gemini-powered AI.

The recommendation responses are intended to be explainable and should disclose environmental context, assumptions and limitations. They are not medical diagnosis, treatment instructions or emergency alerts.

## Personal Air Exposure Twin

The Exposure Twin estimates particulate intake for a set of user-provided activities. Its simplified calculation is:

```text
Estimated particulate intake (µg) =
    Adjusted PM2.5 concentration (µg/m³)
    × Estimated ventilation rate (m³/hour)
    × Activity duration (hours)
```

The implementation uses activity and intensity assumptions to estimate ventilation rate. It applies an hour-of-day dispersion adjustment and, for indoor activity, a default ambient attenuation multiplier of **0.50**.

The estimate is sensitive to the selected activity, duration, assumed breathing rate, indoor attenuation and environmental input. It is **not** a measurement of inhaled or absorbed dose, a biological dose, a medical risk score, or a clinical assessment. The model should be interpreted as an educational decision-support estimate only.

## Reliability and Failure Handling

External APIs may rate-limit requests or become temporarily unavailable. The backend includes resilience mechanisms so a provider failure does not automatically turn the dashboard into a misleading or unusable experience.

- Asynchronous HTTP requests with configured timeouts.
- Bounded retry handling for retryable failures.
- Numeric `Retry-After` handling for HTTP 429, with a maximum wait bound.
- Exponential retry delay for eligible transient failures.
- Configurable in-memory cache TTL (default: 900 seconds).
- Per-provider/location async locks and double-checking to coalesce concurrent cache misses.
- Stale-cache fallback when a provider fails but an older response exists.
- Structured unavailable responses with numeric readings set to null when no valid data exists.
- Independent air-quality and weather status so partial provider availability can be represented.
- AI and exposure services disclose degraded or stale environmental context rather than claiming unavailable data is live.

### Telemetry status values

| Status | Meaning |
|---|---|
| `LIVE` | Successfully retrieved from the upstream provider |
| `CACHED` | Returned from a fresh in-memory cache entry |
| `STALE` | Older cached data returned after an upstream failure |
| `UPSTREAM_UNAVAILABLE` | No usable provider response or cached value is available |
| `OFFLINE_FALLBACK` | Frontend fallback state when the backend cannot be used |

The cache and community state are process-local memory. They are not a distributed cache or durable database and may reset when the service restarts.

## API Reference

**Backend base URL:** [https://vayunex-backend.onrender.com](https://vayunex-backend.onrender.com)  
**Interactive Swagger documentation:** [https://vayunex-backend.onrender.com/docs](https://vayunex-backend.onrender.com/docs)  
**ReDoc:** [https://vayunex-backend.onrender.com/redoc](https://vayunex-backend.onrender.com/redoc)  
**Health check:** [https://vayunex-backend.onrender.com/healthz](https://vayunex-backend.onrender.com/healthz)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/healthz` | Render-compatible health check |
| GET | `/api/v1/healthz` | Versioned health endpoint |
| GET | `/api/v1/air-quality/chennai` | Air-quality data; supports location and refresh query parameters |
| GET | `/api/v1/weather/chennai` | Weather data; supports location and refresh query parameters |
| GET | `/api/v1/environmental/overview` | Combined environmental overview |
| GET | `/api/v1/air-quality/stations` | Chennai station metadata catalogue |
| POST | `/api/v1/ai/family-advisor` | Family-context recommendation |
| POST | `/api/v1/ai/replan` | Adaptive daily schedule recommendation |
| POST | `/api/v1/exposure/estimate` | Activity-based exposure estimate |
| GET | `/api/v1/community/reports` | List community reports; supports filters |
| POST | `/api/v1/community/reports` | Create a community report |
| POST | `/api/v1/community/reports/{report_id}/upvote` | Upvote a report |

For exact request bodies, query parameters and response schemas, use the live Swagger documentation at `/docs`.

### Quick API checks

```bash
# Service health
curl https://vayunex-backend.onrender.com/healthz

# Environmental overview
curl https://vayunex-backend.onrender.com/api/v1/environmental/overview

# Chennai station metadata
curl https://vayunex-backend.onrender.com/api/v1/air-quality/stations

# Community report feed
curl https://vayunex-backend.onrender.com/api/v1/community/reports
```

## Project Structure

```text
vayunex-ai/
├── .github/
│   └── workflows/
│       └── backend-reliability-validation.yml
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/
│   │   │   ├── ai.py
│   │   │   ├── community.py
│   │   │   ├── environmental.py
│   │   │   ├── exposure.py
│   │   │   └── health.py
│   │   ├── core/
│   │   ├── data/
│   │   │   └── stations.json
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── test_resilience_429.py
│   ├── test_task2.py
│   ├── test_task4.py
│   └── test_task5_e2e.py
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── types/
│   │   └── __tests__/
│   ├── .env.example
│   └── package.json
├── research/
├── render.yaml
├── vercel.json
└── README.md
```

### Key frontend components

| Component | Responsibility |
|---|---|
| `EnvironmentalHero.tsx` | Main environmental summary and telemetry status |
| `MetricCards.tsx` | Environmental metric cards |
| `StationExplorer.tsx` | Chennai station metadata explorer |
| `FamilyGuardian.tsx` | Family guidance interface |
| `AdaptiveReplanner.tsx` | Daily schedule replanning interface |
| `ExposureTwin.tsx` | Exposure estimate interface |
| `CommunityRadar.tsx` | Community report experience |
| `JudgeDemoLauncher.tsx` | Preset judge demonstration scenarios |
| `src/lib/api.ts` | Frontend API client |
| `src/types/index.ts` | Frontend API types |

## Run Locally

### Prerequisites

- Git
- Node.js 20.9 or later (recommended for Next.js 16)
- npm
- Python 3.12 (matches the backend Docker and CI runtime)

### 1. Clone the repository

```bash
git clone https://github.com/Santhosh-KumarB/vayunex-ai.git
cd vayunex-ai
```

### 2. Configure and start the backend

**Windows PowerShell**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**macOS / Linux**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at:

- API: http://localhost:8000
- Health: http://localhost:8000/healthz
- Swagger: http://localhost:8000/docs

### 3. Configure and start the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Environment Configuration

Use the checked-in `.env.example` files as templates. Do not commit credentials or production secrets.

### Frontend

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the FastAPI backend |

### Backend

| Variable | Purpose |
|---|---|
| `ENVIRONMENT` | Runtime environment, such as development or production |
| `PORT` | Port provided by the hosting platform |
| `HOST` | Server bind host |
| `CORS_ORIGINS` | Allowed frontend origins |
| `ENVIRONMENTAL_CACHE_TTL_SECONDS` | Environmental cache lifetime in seconds |
| `GEMINI_API_KEY` | Optional Gemini credential; omit to use deterministic fallback |
| `SUPABASE_URL` | Reserved for future Supabase integration |
| `SUPABASE_ANON_KEY` | Reserved for future Supabase integration |
| `SUPABASE_SERVICE_ROLE_KEY` | Reserved for future server-side Supabase integration |

Supabase variables are placeholders for future integration. Supabase is not currently connected to the deployed application. Keep service-role keys server-side and never expose them through a `NEXT_PUBLIC_` variable.

## Testing and CI

Backend regression validation is automated with GitHub Actions on Ubuntu and Python 3.12. The workflow runs the following suites:

| Suite | Coverage |
|---|---|
| `test_resilience_429.py` | Rate limits, retry behaviour, stale cache, unavailable data, concurrent request coalescing and partial provider availability |
| `test_task2.py` | Environmental service and API regression checks |
| `test_task4.py` | Family guidance, replanning, exposure and feature regression checks |
| `test_task5_e2e.py` | End-to-end API and demo scenario checks |

The reliability CI workflow is configured for the dedicated validation branch and manual dispatch; it does not itself deploy the application.

Frontend validation performed during implementation included:

- TypeScript compilation.
- Frontend component tests (including telemetry status presentation).
- Next.js production build.

To run the backend suites locally from the backend directory:

```bash
python -m pytest test_resilience_429.py test_task2.py test_task4.py test_task5_e2e.py -v
```

If the local Python environment is restricted by Windows Application Control, use the repository's GitHub Actions workflow as the supported Linux validation environment.

## Deployment

### Frontend — Vercel

- Project: `vayunex-ai`
- Live URL: [https://vayunex-ai.vercel.app](https://vayunex-ai.vercel.app)
- Root directory: `frontend`
- Framework: Next.js
- Required environment variable: `NEXT_PUBLIC_API_URL=https://vayunex-backend.onrender.com`
- Region configuration: Mumbai (`bom1`)

### Backend — Render

- Service: `vayunex-backend`
- Live URL: [https://vayunex-backend.onrender.com](https://vayunex-backend.onrender.com)
- Runtime: Docker
- Dockerfile: `backend/Dockerfile`
- Health check path: `/healthz`
- Region: Singapore

The Render free service may spin down after inactivity, so the first request after a period without traffic can take longer while the service starts.

### Deployment notes

The repository contains `render.yaml` and `vercel.json` deployment configuration. Hosting dashboards remain the source of truth for the latest deployment state and environment-variable configuration. A successful GitHub merge does not, by itself, prove that a new production deployment has completed.

## Limitations and Responsible Use

VAYUNEX is a prototype and has important limitations:

1. **Model-derived air quality:** Open-Meteo values are estimates, not street-level sensor observations.
2. **No live CPCB/TNPCB feed:** the Chennai station list is metadata only; live official station readings are not integrated.
3. **No medical advice:** recommendations are general environmental guidance and should not replace professional medical or official public-health advice.
4. **Exposure is estimated:** the Exposure Twin uses simplified assumptions and is not a personal sensor or biological-dose calculation.
5. **Gemini is optional:** without a configured key, recommendations use deterministic heuristic logic.
6. **No persistent user database:** Supabase is not connected; current community and cache state is in memory and can reset.
7. **Community reports are not automatically verified:** upvotes are not proof. Demo seed reports are synthetic and must remain labelled as such. A report reaching a confirmation threshold can be moved to review; it must not be represented as verified without independent corroboration or authorised review.
8. **Prototype impact values:** scenario outputs and displayed impact percentages are illustrative demo results, not independently measured real-world outcomes.
9. **Route functionality is partial:** do not rely on the prototype as a navigation or emergency-routing service.

The application should communicate unavailable, stale, synthetic and estimated data clearly. It must not invent readings when providers fail or imply that an unverified community report is confirmed.

## Demo Scenarios

The Judge Demo Launcher includes three prepared walkthroughs:

1. **Morning Smog Inversion** — demonstrate how environmental context can influence suggested timing for flexible outdoor activities.
2. **Velachery School Run** — demonstrate family- and schedule-aware guidance for a school commute scenario.
3. **Community Pollution Incident** — demonstrate the community report workflow, including the distinction between submitted, under-review and verified reports.

These are guided demonstration scenarios. Any synthetic reports or illustrative scenario values should be identified as demo data and not presented as live observations.

## Roadmap

Potential next steps, subject to provider access and validation:

- Integrate verified official monitoring-station feeds when reliable access is available.
- Add persistent storage and authentication with tested database access controls.
- Complete and validate Gemini integration with observable provider provenance.
- Improve route guidance with a verified routing provider and explicit route-data limitations.
- Validate clean-air window logic against historical and observed environmental data.
- Add stronger monitoring, structured logging and production service observability.
- Expand geographic coverage after validating data availability and local assumptions.
- Improve accessibility, multilingual guidance and user testing.

## Author

**Santhosh Kumar B**  
Final-year B.Tech — Artificial Intelligence and Data Science  
C. Abdul Hakeem College of Engineering & Technology

- GitHub: [Santhosh-KumarB](https://github.com/Santhosh-KumarB)
- LinkedIn: [Santhosh Kumar B](https://www.linkedin.com/in/santhosh-kumar-b-a092662a6/)

---

<p align="center"><strong>VAYUNEX AI — Intelligence for a Breathable Future</strong><br>Built with care for clearer environmental decisions.</p>
