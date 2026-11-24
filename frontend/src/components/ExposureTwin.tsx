"use client";

import React, { useState, useEffect } from "react";
import {
  EnvironmentalOverview,
  ExposureActivityInput,
  ExposureEstimateResponse,
  FamilyRole,
} from "../types";
import { fetchExposureEstimate } from "../lib/api";
import {
  ActivityIcon,
  SparklesIcon,
  InfoIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  ThermometerIcon,
  WindIcon,
  DropletIcon,
  ArrowRightIcon,
} from "./Icons";

interface ExposureTwinProps {
  overview: EnvironmentalOverview;
}

const DEFAULT_TWIN_ACTIVITIES: ExposureActivityInput[] = [
  {
    id: "tw-1",
    activity_name: "Morning Cardio Running (Marina Promenade)",
    start_time: "07:00",
    duration_minutes: 60,
    is_outdoor: true,
    intensity: "high", // High cardiac ventilation: ~2.5 m³/h
    location: "Marina Beach Coastal Corridor",
  },
  {
    id: "tw-2",
    activity_name: "Roadside Transit Commute (Bus / Auto-rickshaw)",
    start_time: "08:30",
    duration_minutes: 45,
    is_outdoor: true,
    intensity: "moderate", // ~1.2 m³/h
    location: "Anna Salai Arterial Corridor",
  },
  {
    id: "tw-3",
    activity_name: "Office Work (Air-conditioned indoor building)",
    start_time: "09:30",
    duration_minutes: 360,
    is_outdoor: false,
    intensity: "low", // ~0.55 m³/h, ~50% building envelope attenuation
    location: "Commercial Complex",
  },
  {
    id: "tw-4",
    activity_name: "Evening Residential Walk",
    start_time: "17:30",
    duration_minutes: 45,
    is_outdoor: true,
    intensity: "moderate", // ~1.2 m³/h
    location: "Neighbourhood Park",
  },
];

export function ExposureTwin({ overview }: ExposureTwinProps) {
  const [activities, setActivities] = useState<ExposureActivityInput[]>(DEFAULT_TWIN_ACTIVITIES);
  const [role, setRole] = useState<FamilyRole>("adult");
  const [age, setAge] = useState<number>(32);
  const [result, setResult] = useState<ExposureEstimateResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Before / After Routine Comparison Simulation State
  const [showComparison, setShowComparison] = useState<boolean>(false);

  useEffect(() => {
    async function loadInitialEstimate() {
      setIsLoading(true);
      try {
        const res = await fetchExposureEstimate({
          member_name: "Demo Commuter",
          member_role: role,
          member_age: age,
          activities,
          latitude: overview.target_coordinates.latitude,
          longitude: overview.target_coordinates.longitude,
        });
        setResult(res);
      } catch (err) {
        console.error("Exposure twin error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialEstimate();
  }, [activities, role, age, overview.target_coordinates]);

  const handleSimulateOptimizedRoutine = () => {
    // Shifts morning 07:00 cardio to 16:30 sea breeze window
    const shifted = activities.map((act) => {
      if (act.id === "tw-1") {
        return {
          ...act,
          start_time: "16:30",
          location: "Coastal Park (Sea Breeze Corridor)",
        };
      }
      return act;
    });
    setActivities(shifted);
    setShowComparison(true);
  };

  const handleResetBaseline = () => {
    setActivities(DEFAULT_TWIN_ACTIVITIES);
    setShowComparison(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-2">
            <ActivityIcon className="w-4 h-4" />
            <span>Personal Air Exposure Twin</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Modeled Particulate Intake &amp; Activity Dose Intelligence
          </h2>
          <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Estimates cumulative fine particulate inhalation (micrograms, µg) by synthesizing minute ventilation rates (m³/h), exertion intensity, and Chennai boundary-layer diurnal dispersion dynamics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {showComparison ? (
            <button
              onClick={handleResetBaseline}
              className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
            >
              Reset Baseline Routine
            </button>
          ) : (
            <button
              onClick={handleSimulateOptimizedRoutine}
              className="py-2.5 px-4 rounded-xl bg-purple-500 hover:bg-purple-600 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <SparklesIcon className="w-4 h-4" />
              <span>Simulate Optimized Routine</span>
            </button>
          )}
        </div>
      </div>

      {/* Critical Scientific Guardrail Notice */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3 text-xs text-slate-300">
        <InfoIcon className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-white">Mathematical Modeling Scope &amp; Non-Clinical Boundary:</div>
          <p className="leading-relaxed text-slate-400">
            Calculations represent an environmental physical inhalation index based on ECMWF CAMS atmospheric reanalysis and ICRP minute ventilation guidelines. This estimate models ambient inhalation dynamics and does <strong>NOT</strong> constitute an in-vivo biological measurement, blood biomarker reading, or clinical diagnosis.
          </p>
        </div>
      </div>

      {result && (
        <>
          {/* Cumulative Intake Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Total Estimated Intake
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white font-mono">
                  {result.total_estimated_intake_ug.toFixed(1)}
                </span>
                <span className="text-sm text-purple-400 font-bold">µg PM2.5</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Modeled across {result.total_duration_hours.toFixed(1)} hours of daily activity.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Outdoor Exposure Share
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-amber-400 font-mono">
                  {result.outdoor_intake_pct.toFixed(1)}%
                </span>
                <span className="text-xs text-slate-400">of daily intake</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Accounts for {result.outdoor_duration_hours.toFixed(1)}h ({result.outdoor_time_pct.toFixed(0)}% of total daily time).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Indoor Attenuation Share
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-cyan-400 font-mono">
                  {result.indoor_intake_pct.toFixed(1)}%
                </span>
                <span className="text-xs text-slate-400">of daily intake</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Protected by ~50% natural building envelope attenuation.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Environmental Conditions
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-emerald-400 font-mono">
                  {(overview.air_quality.pm2_5 ?? 38.5).toFixed(1)}
                </span>
                <span className="text-xs text-slate-400">µg/m³ baseline</span>
              </div>
              <p className="text-[11px] text-slate-400">
                {overview.weather.temperature_2m?.toFixed(1) ?? "30"}°C • {overview.weather.relative_humidity_2m?.toFixed(0) ?? "75"}% RH • {overview.weather.wind_speed_10m?.toFixed(1) ?? "14"} km/h
              </p>
            </div>
          </div>

          {/* Time vs Exposure Asymmetry (The "Golden Insight" of Environmental Intelligence) */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Time Spent vs. Particulate Inhaled Asymmetry
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              While outdoor activities represent only <strong className="text-amber-300">{result.outdoor_time_pct.toFixed(0)}%</strong> of daily time, they contribute <strong className="text-amber-400">{result.outdoor_intake_pct.toFixed(0)}%</strong> of total particulate intake. This highlights how minute-by-minute exertion on arterial roads disproportionately drives pulmonary risk.
            </p>

            <div className="space-y-2 pt-2">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Daily Time Allocation</span>
                  <span>Indoor {result.indoor_time_pct.toFixed(0)}% vs Outdoor {result.outdoor_time_pct.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden flex">
                  <div className="bg-cyan-500 h-full" style={{ width: `${result.indoor_time_pct}%` }} />
                  <div className="bg-amber-400 h-full" style={{ width: `${result.outdoor_time_pct}%` }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Particulate Intake Allocation</span>
                  <span>Indoor {result.indoor_intake_pct.toFixed(0)}% vs Outdoor {result.outdoor_intake_pct.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden flex">
                  <div className="bg-cyan-500 h-full" style={{ width: `${result.indoor_intake_pct}%` }} />
                  <div className="bg-amber-400 h-full" style={{ width: `${result.outdoor_intake_pct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Activity-wise Inhaled Dose Breakdown Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <span>Activity-wise Inhaled Dose Contributions</span>
              <span>Formula: Intake (µg) = C_pm2.5 × V_e × Duration</span>
            </div>

            <div className="space-y-2.5">
              {result.activity_breakdown.map((act, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">{act.activity_name}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                          act.is_outdoor
                            ? "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                            : "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                        }`}
                      >
                        {act.is_outdoor ? "Outdoor" : "Indoor (50% Attenuated)"}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-400">
                        {act.intensity.toUpperCase()} Exertion ({act.ventilation_rate_m3_h} m³/h)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{act.mitigation_tip}</p>
                  </div>

                  <div className="flex items-center gap-6 shrink-0 self-end md:self-center font-mono">
                    <div className="text-right">
                      <div className="text-sm font-bold text-white">{act.estimated_intake_ug.toFixed(1)} µg</div>
                      <div className="text-[10px] text-slate-400">{act.percentage_of_daily_exposure.toFixed(1)}% of total</div>
                    </div>

                    <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-purple-400 h-full rounded-full"
                        style={{ width: `${Math.min(100, act.percentage_of_daily_exposure)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Estimated 24-Hour Diurnal Dispersion Curve */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Chennai 24-Hour Coastal Diurnal Dispersion Curve
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                Model: ECMWF CAMS Atmospheric Chemistry Diurnal Scaling
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 text-center text-xs">
              {result.hourly_trend.slice(0, 24).map((pt) => {
                const isHighlight = pt.hour === 7 || pt.hour === 16;
                return (
                  <div
                    key={pt.hour}
                    className={`p-2 rounded-xl border flex flex-col justify-between h-28 transition-all ${
                      isHighlight
                        ? "bg-slate-800 border-purple-500/50 shadow-md ring-1 ring-purple-500/40"
                        : "bg-slate-950/60 border-slate-800"
                    }`}
                    title={`${pt.time_label} IST: ${pt.ambient_pm25} µg/m³ (${pt.dispersion_regime})`}
                  >
                    <span className="text-[10px] text-slate-400 font-mono">{pt.time_label}</span>
                    <div className="my-auto">
                      <div
                        className={`text-xs font-bold font-mono ${
                          pt.exposure_risk_level === "severe"
                            ? "text-red-400"
                            : pt.exposure_risk_level === "high"
                            ? "text-amber-400"
                            : pt.exposure_risk_level === "moderate"
                            ? "text-teal-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {pt.ambient_pm25.toFixed(0)}
                      </div>
                      <span className="text-[9px] text-slate-500">µg/m³</span>
                    </div>
                    <span
                      className={`text-[8px] font-mono uppercase px-1 py-0.5 rounded truncate ${
                        pt.exposure_risk_level === "high" || pt.exposure_risk_level === "severe"
                          ? "bg-red-500/10 text-red-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {pt.hour === 7 ? "Peak" : pt.hour === 16 ? "Breeze" : pt.exposure_risk_level}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed pt-2">
              * The curve highlights the pronounced early morning inversion peak (06:00 – 08:30 IST) followed by boundary-layer height expansion at midday and horizontal sea-breeze ventilation corridors between 15:00 and 18:00 IST.
            </p>
          </div>

          {/* Scientific Methodology, Assumptions & Limitations Card */}
          <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <InfoIcon className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Scientific Modeling Assumptions, Parameter Sources &amp; Uncertainty Disclosures
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <span className="font-bold text-purple-300">1. Mathematical Formula &amp; Units</span>
                <p className="text-slate-300 leading-relaxed font-mono text-[11px]">
                  Inhaled Mass (µg) = C_pm25 (µg/m³) × V_e (m³/h) × Duration Δt (h)
                </p>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Computes instantaneous particulate entry based on time-averaged ambient micro-environment concentrations.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <span className="font-bold text-purple-300">2. Physiological Ventilation Rates (V_e)</span>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Supported by the <strong>US EPA Exposure Factors Handbook (2011, Tables 6-1 &amp; 6-23)</strong> and <strong>ICRP Publication 66</strong> human respiratory tract parameters:
                </p>
                <ul className="list-disc list-inside text-slate-400 text-[11px] space-y-0.5">
                  <li>Sedentary / Indoor: 0.35 – 0.55 m³/h</li>
                  <li>Moderate Walking / Commute: 0.85 – 1.20 m³/h</li>
                  <li>Vigorous Cardio / Running: 1.80 – 2.50 m³/h</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <span className="font-bold text-purple-300">3. Indoor Attenuation Assumption</span>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Indoor spaces model an assumed baseline of <strong>50% natural building attenuation</strong> (<code className="text-purple-300">f_indoor = 0.50</code>) with closed windows. Real-world residential infiltration varies from 20% to 80% depending on building airtightness, HVAC filtration rating, and room air cleaner operation.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <span className="font-bold text-purple-300">4. Inhaled Mass vs. Biological Deposited Dose</span>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  This service calculates <strong>inhaled particulate mass</strong> entering the upper airways. It does <em>not</em> compute internalized or absorbed biological dose (fractional deposition in tracheobronchial or alveolar regions, or systemic translocation).
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 italic space-y-1">
              <p>
                * <strong>Uncertainty Disclosure:</strong> Modeled estimates carry an expected uncertainty range of ±35% to 50% due to micro-scale traffic plumes, spatial street canyon effects, wind eddies, and individual breathing differences.
              </p>
              <p>
                * <strong>Non-Medical Boundary:</strong> Calculations are decision-support estimates for lifestyle awareness. They do not constitute clinical measurements or medical diagnosis.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
