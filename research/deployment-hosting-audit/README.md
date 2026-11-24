# VAYUNEX AI — Deployment & Hosting Feasibility Audit

This directory contains the technical feasibility audit, provider comparisons, network latency modeling, cost scenarios, and security architecture for deploying **VAYUNEX AI** (Phase 2, Step 6, v1.1.0-refined).

---

## 1. Audit Overview

- **Project:** VAYUNEX AI — *Intelligence for a Breathable Future*
- **Challenge:** Google PromptWars: Virtual 2026, Main Challenge 06
- **Research Date:** November 23, 2026
- **Audit Phase:** Phase 2, Step 6 — Deployment & Hosting Feasibility Audit (v1.1.0-refined)
- **Auditors:** Senior DevOps Architect, Cloud Solutions Designer, SRE & FinOps Specialist
- **Approved Tech Stack Integration:**
  - **Frontend:** Next.js 15+ + React 19 + TypeScript + Tailwind CSS (hosted on Vercel)
  - **Backend:** Python FastAPI (hosted on Render)
  - **AI Layer:** Google Gemini Developer API (`gemini-3.8-flash` primary, `gemini-4-argon` secondary, `gemini-3.5-flash-lite` utility)
  - **Database, Auth & Realtime:** Supabase managed platform pinned to **AWS Mumbai (`ap-south-1`)**
  - **Source Control:** GitHub
- **Evaluation Status:** **FEASIBILITY HIGH** (Verified across Next.js Vercel support, Render FastAPI deployment, regional latency modeling, security boundaries, and itemized FinOps cost projections).
- **Review Status:** **PENDING HUMAN REVIEW (Not marked frozen or approved)**.

---

## 2. Directory Structure

```text
research/deployment-hosting-audit/
├── README.md                                  # Operational overview, directory guide & summary (this file)
├── REVIEW_CORRECTIONS.md                      # Comprehensive 11-point audit review correction matrix & evidence log
├── CHANGELOG.md                               # Version changelog & audit refinement history (v1.0.0 -> v1.1.0)
├── DEPLOYMENT_HOSTING_FEASIBILITY_REPORT.md   # Comprehensive 10-section technical feasibility audit report
├── PROVIDER_COMPARISON.md                     # Deep technical comparison: Render vs Railway vs Fly.io vs Amazon ECS
├── COST_SCENARIOS.md                          # Itemized pricing models across 3 tiers ($0.00, $58.35, $122.85/mo)
├── SECURITY_AND_RELIABILITY_CHECKLIST.md      # Secret boundaries, CORS, JWKS, health checks & sleeping backend mitigations
├── ARCHITECTURE_DIAGRAM.md                    # Mermaid topology diagrams, latency sequence, staging plan & CI/CD workflow
├── deployment_audit.py                        # Safe, credential-free validation runner and latency modeler
└── results.json                               # Structured audit findings, provider catalogs & itemized cost scenarios
```

---

## 3. Executive Feasibility Matrix

| Infrastructure Tier | Selected Provider | Configured Region | Feasibility Assessment | Critical Finding / Operational Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend** | **Vercel** | **Mumbai (`bom1`)** | **OPTIMAL / NATIVE** | Serverless functions configured to Mumbai (`bom1`) via `vercel.json` (default is `iad1`). Hobby tier restricted to personal/non-commercial use; commercial status depends on project purpose, monetization, or entity structure. Pro ($20/mo) appropriate if commercialized. Dynamic latency classified as `ESTIMATED_NOT_MEASURED`. |
| **Backend (Prototype)** | **Render** | **Singapore (`singapore`)** | **FEASIBLE / SIMPLE** | Nearest available region is Singapore (cross-border hop to Mumbai DB est: ~55–75 ms `ESTIMATED_NOT_MEASURED`). Free tier spins down after 15m; official cold start is **"approximately one minute"** (duration `NOT MEASURED`). Conservative **`--workers 1`** recommended for 512 MB instances to prevent OOM. Upgrading to **Starter ($7/mo)** during demo week eliminates sleeping. |
| **Backend (Production Candidates)** | **Render / Fly.io / Amazon ECS** | **Singapore / Mumbai (`bom` / `ap-south-1`)** | **BENCHMARK REQUIRED** | AWS App Runner is **officially CLOSED to new customers**; replacement is Amazon ECS Express Mode / Fargate ($25–$38/mo baseline). Deploying in AWS Mumbai does **NOT** provide private VPC connectivity to Supabase (public HTTPS). Fly.io Mumbai offers a **potential regional proximity advantage**. Production selection deferred to 5-step staging benchmark plan. |
| **Database & Auth** | **Supabase** | **AWS Mumbai (`ap-south-1`)** | **OPTIMAL / PINNED** | Guarantees Indian sovereign data residency. Supavisor pooler (port 6543) prevents serverless connection exhaustion. Free tier ($0) for prototype; Pro ($25/mo base) for pilot/production. |
| **AI Intelligence** | **Google Gemini API** | **Singapore / Global** | **OPTIMAL / GA** | High-throughput structured outputs via `gemini-3.8-flash`. Private API key stored strictly in Render backend environment; zero secrets in client bundle. |

---

## 4. Audit Execution & Verification

The feasibility audit includes an automated, credential-free validation script that verifies environment isolation, catalogs official provider specifications, and models regional network round-trip hops:

### Prerequisites
- Python 3.10+
- Standard library only (`json`, `os`, `sys`, `time`, `typing`, `datetime`) — zero external dependencies.

### Running the Audit Runner
```bash
# Execute from the repository root or audit directory
python research/deployment-hosting-audit/deployment_audit.py
```

### Script Execution Summary
- **Credential Safety:** Verifies `CREDENTIAL_FREE_RESEARCH_AUDIT` mode (confirms `VERCEL_TOKEN`, `RENDER_API_KEY`, `RAILWAY_TOKEN`, `FLY_API_TOKEN`, and `AWS_ACCESS_KEY_ID` are unset, ensuring zero cloud mutations).
- **Latency Classification:** Formally classifies all transit latencies as `ESTIMATED_NOT_MEASURED` (theoretical transit estimates: Chennai to Vercel Mumbai ~25–35 ms; Vercel to Render Singapore ~55–75 ms; Render to Supabase Mumbai ~55–75 ms).
- **Itemized FinOps Calculations:** Validates exact mathematical sums for Prototype ($0.00/mo, $7.00 optional demo week), Moderate Pilot ($58.35/mo), and Production Scale ($122.85/mo), distinguishing registrar fees ($0.85/mo) from platform fees.

---

## 5. Summary of Key Architectural Deliverables

1. [DEPLOYMENT_HOSTING_FEASIBILITY_REPORT.md](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/deployment-hosting-audit/DEPLOYMENT_HOSTING_FEASIBILITY_REPORT.md)
   - Comprehensive technical report covering Vercel frontend details, Render backend configuration, alternative cloud platforms, latency topology, itemized FinOps modeling, security boundaries, and phased recommendations.
2. [PROVIDER_COMPARISON.md](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/deployment-hosting-audit/PROVIDER_COMPARISON.md)
   - Exhaustive technical comparison of Render, Railway, Fly.io, and Amazon ECS Express Mode across pricing, cold starts, operational complexity, Indian regional presence, and production suitability.
3. [COST_SCENARIOS.md](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/deployment-hosting-audit/COST_SCENARIOS.md)
   - Itemized financial models for Prototype ($0.00/mo), Moderate Pilot ($58.35/mo), and Production Scale ($122.85/mo) with USD and INR conversions at 1 USD = 84.50 INR.
4. [SECURITY_AND_RELIABILITY_CHECKLIST.md](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/deployment-hosting-audit/SECURITY_AND_RELIABILITY_CHECKLIST.md)
   - Zero-secret client isolation, strict CORS regex rules, asymmetric JWKS validation with 10-minute caching, health-check deployment nuances, and sleeping backend mitigations.
5. [ARCHITECTURE_DIAGRAM.md](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/deployment-hosting-audit/ARCHITECTURE_DIAGRAM.md)
   - Visual Mermaid diagrams depicting system deployment topology, geographic network sequence, 5-step staging benchmark plan, and Git-driven CI/CD pipelines.
6. [REVIEW_CORRECTIONS.md](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/deployment-hosting-audit/REVIEW_CORRECTIONS.md)
   - Complete 11-point audit review correction matrix documenting original claims, revised findings, authoritative evidence, and verification statuses.

---

## 6. Verification & Frozen Boundary Declaration

- **Scope Boundary:** This research step evaluates the feasibility of deployment and hosting options for VAYUNEX AI. No live deployments were created, no accounts were linked, and no production code was modified.
- **Frozen Dependency Notice:** Phase 2, Step 1 ([Air Quality Audit](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/air-quality-api-audit)), Step 2 ([Weather Audit](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/weather-api-audit)), Step 3 ([Geolocation Audit](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/geolocation-maps-routing-audit)), Step 4 ([Gemini Audit](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/gemini-api-audit)), and Step 5 ([Supabase Audit](file:///c:/Users/Santhosh/OneDrive/Desktop/VAYUNEX%20AI/research/supabase-feasibility-audit)) remain **frozen, validated, and unmodified**.
- **Review Notice:** Phase 2, Step 6 is complete in research and documentation, awaiting human review and explicit stakeholder approval before proceeding to any subsequent technical phase.
