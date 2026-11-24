# VAYUNEX AI — PromptWars 2026 Judge Demonstration Guide

**Project:** VAYUNEX AI — *Intelligence for a Breathable Future*  
**Challenge:** PromptWars: Virtual 2026 (Main Challenge 06: Full-Stack AI Product)  
**Evaluation Target:** Working Full-Stack MVP, Scientific Accuracy & Production Polish

---

## 1. Quickstart: Running the Application Locally (Judge Setup)

Judges can run the complete full-stack platform locally in two terminal commands without configuring API keys:

### Terminal 1: Python FastAPI Backend
```bash
cd backend
# Activate virtual environment
# Windows:
.\.venv\Scripts\activate
# Linux/macOS:
# source .venv/bin/activate

uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*Verification:* Open `http://localhost:8000/docs` to see the interactive Swagger OpenAPI documentation.

### Terminal 2: Next.js Frontend
```bash
cd frontend
npm run dev
```
*Verification:* Open `http://localhost:3000` in any web browser.

---

## 2. Interactive One-Click Demonstration Scenarios

At the top of the dashboard, judges will see the **"PromptWars 2026 Judge Testbench"** bar with three pre-calibrated scenario buttons:

```
[ 1. Smog Inversion ]   [ 2. Velachery School Run ]   [ 3. Waste Burning Incident ]   [ Reset Demo ]
```

---

### Scenario 1: Morning Smog Inversion (Adaptive Day Replanning)

* **Objective:** Demonstrate how VAYUNEX AI shifts flexible physical exertion away from nocturnal thermal inversion trapping without disrupting mandatory commitments.
* **How to Trigger:** Click **"1. Smog Inversion"** in the top testbench bar.
* **What Happens:**
  1. The app navigates to the **Adaptive Replanner** tab.
  2. Loads an itinerary featuring:
     - `06:30` — Outdoor High-Intensity Marina Jog (60 min, Flexible)
     - `08:15` — Mandatory School Drop-off (30 min, Fixed)
     - `10:00` — Executive Office Review (180 min, Fixed)
  3. The AI engine evaluates Chennai's diurnal boundary layer curve. Morning hours (06:00–08:30) have shallow inversion trapping vehicular PM2.5.
  4. The engine **shifts the flexible run to 16:30** (afternoon coastal sea-breeze dispersion window), while **strictly anchoring the 08:15 school run and 10:00 office work** (`preserved_fixed`).
  5. The dashboard calculates a **16.7% to 39.6% net reduction in inhaled particulate mass** derived from the physical intake equations.
* **Judge Evaluation Criteria:**
  - Invariant enforcement: Fixed activities are never rescheduled.
  - Scientific basis: Relies on coastal micro-meteorology rather than arbitrary time shifts.
  - Clear calculation: Exposure reduction is calculated from model output, not fabricated.

---

### Scenario 2: Velachery School Run (Pediatric Family Guardian)

* **Objective:** Demonstrate vulnerability-aware pediatric protection and honest disclosure of physical sensor network gaps.
* **How to Trigger:** Click **"2. Velachery School Run"** in the top testbench bar.
* **What Happens:**
  1. The app navigates to the **Family Guardian** tab.
  2. Selects the synthetic demographic profile **Aarav (Child, 7 years, Asthmatic)** with high sensitivity.
  3. Displays the household air defense shield status and triggers an AI exposure advisory for an auto-rickshaw school commute.
  4. The advisory outputs actionable mitigation:
     - Recommends vehicular cabin ventilation closure and fitted pediatric N95 respirator.
     - Displays explicit engine provenance (`GEMINI_LIVE` or `DETERMINISTIC_HEURISTIC_FALLBACK`).
     - Notes that the nearest physical CAAQMS station (Royapuram / Alandur) is 4–8 km away, highlighting spatial interpolation uncertainty.
  5. Shows the prominent **DPDP Section 9 notice** and non-clinical health protection disclaimer.
* **Judge Evaluation Criteria:**
  - Pediatric vulnerability calibration based on developing lung biology.
  - Transparent data provenance and statutory compliance notices.
  - Honest disclosure of physical monitoring station distance limitations.

---

### Scenario 3: Community Pollution Incident (Clean-Air Radar Governance)

* **Objective:** Demonstrate citizen reporting with strict scientific verification governance (upvotes never auto-verify).
* **How to Trigger:** Click **"3. Waste Burning Incident"** in the top testbench bar.
* **What Happens:**
  1. The app navigates to the **Community Radar** tab.
  2. Automatically filters to `waste_burning`.
  3. Highlights the demonstration incident:
     `[DEMO SCENARIO] Simulated open waste burning near marshland border`
  4. Notice that it starts as `UNVERIFIED` with `is_synthetic_demo = True`.
  5. Click the **"Confirm Incident (+1)"** upvote button. The confirmation count increments.
  6. Explain to judges: Even after 10+ resident confirmations, the status transitions to `UNDER_REVIEW`, **never `VERIFIED`**.
  7. `VERIFIED` status strictly requires documented physical sensor cross-checks (e.g. CPCB station spike) or official inspector review.
* **Judge Evaluation Criteria:**
  - Citizen crowd-sourcing separated from official regulatory verification.
  - All synthetic demo data is visibly and unambiguously labeled `DEMO SCENARIO`.
  - Immutable audit trail tracking status transitions.

---

## 3. Explaining Platform Architecture to Judges

Click **"Platform Architecture ▼"** in the testbench bar to view the five core evaluation pillars:

1. **What VAYUNEX AI Does:** Hyper-local environmental intelligence and exposure mitigation for families in high-risk urban centers like Chennai.
2. **Why It Is Different:** Separates atmospheric numerical reanalysis (ECMWF CAMS) from ground sensor gaps; never fabricates station data; respects non-negotiable family commitments.
3. **How AI Recommendations Work:** Dual-engine bridge (`GEMINI_LIVE` when API key is provided, falling back to deterministic heuristic rules), with explicit urgency, assumptions, and non-clinical disclosures.
4. **How the Exposure Twin Works:** Physics-based deterministic intake formula ($Intake = \sum C \times V_e \times \Delta t \times f_{indoor}$) calibrated with US EPA Exposure Factors Handbook (2011) and ICRP 66 ventilation rates.
5. **How It Helps Families Make Pollution-Aware Decisions:** Identifies natural clean-air dispersion windows (e.g. afternoon coastal sea-breeze) to shift flexible exertion without disrupting fixed school or work obligations.

---

## 4. Resetting the Demonstration

Click the **"Reset Demo"** button at any time. This:
- Clears active scenario filters and states.
- Returns the view to the primary **Live Overview** dashboard.
- Refreshes live Open-Meteo environmental telemetry.
