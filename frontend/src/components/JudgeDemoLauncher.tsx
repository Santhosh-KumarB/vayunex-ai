"use client";

import React, { useState } from "react";
import { ActiveTab } from "../types";
import { SparklesIcon, ShieldCheckIcon, CalendarIcon, ShieldAlertIcon } from "./Icons";

interface JudgeDemoLauncherProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onResetState: () => void;
}

export type DemoScenarioId = "morning_inversion" | "school_run" | "community_incident" | null;

export function JudgeDemoLauncher({
  activeTab,
  onTabChange,
  onResetState,
}: JudgeDemoLauncherProps) {
  const [activeScenario, setActiveScenario] = useState<DemoScenarioId>(null);
  const [isExplainerExpanded, setIsExplainerExpanded] = useState<boolean>(false);

  const handleLaunchScenario = (scenario: DemoScenarioId) => {
    setActiveScenario(scenario);
    if (scenario === "morning_inversion") {
      onTabChange("replanner");
    } else if (scenario === "school_run") {
      onTabChange("family");
    } else if (scenario === "community_incident") {
      onTabChange("community");
    }
  };

  const handleReset = () => {
    setActiveScenario(null);
    onResetState();
    onTabChange("overview");
  };

  return (
    <div className="w-full space-y-4">
      {/* Top Judge Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 border border-emerald-500/30 p-4 sm:p-5 shadow-xl shadow-emerald-950/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Header & Demo Badge */}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <SparklesIcon className="w-3 h-3 text-emerald-400" />
                PromptWars 2026 Judge Testbench
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Synthetic Demo Mode Active
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
              One-Click Competition Evaluation Scenarios
            </h2>
            <p className="text-xs text-slate-400">
              Launch pre-calibrated environmental intelligence scenarios to evaluate deterministic math, fixed-schedule invariants, and verified radar governance.
            </p>
          </div>

          {/* Action Buttons: 3 Scenarios & Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleLaunchScenario("morning_inversion")}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeScenario === "morning_inversion"
                  ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30 font-bold"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600"
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5 text-cyan-400" />
              <span>1. Smog Inversion</span>
            </button>

            <button
              onClick={() => handleLaunchScenario("school_run")}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeScenario === "school_run"
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30 font-bold"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600"
              }`}
            >
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>2. Velachery School Run</span>
            </button>

            <button
              onClick={() => handleLaunchScenario("community_incident")}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeScenario === "community_incident"
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30 font-bold"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600"
              }`}
            >
              <ShieldAlertIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>3. Waste Burning Incident</span>
            </button>

            <button
              onClick={handleReset}
              title="Reset all demo states to live Chennai baseline"
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-800/40 transition-all"
            >
              Reset Demo
            </button>

            <button
              onClick={() => setIsExplainerExpanded(!isExplainerExpanded)}
              className="px-2.5 py-2 rounded-xl text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors"
            >
              {isExplainerExpanded ? "Hide Architecture ▲" : "Platform Architecture ▼"}
            </button>
          </div>
        </div>

        {/* Active Scenario Guidance Card */}
        {activeScenario && (
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-950/60 rounded-xl p-3 border border-slate-800">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Scenario In Progress
                </span>
                <span className="text-xs font-bold text-white">
                  {activeScenario === "morning_inversion" && "Scenario 1: Thermal Inversion Schedule Shift"}
                  {activeScenario === "school_run" && "Scenario 2: Velachery Pediatric Commute Shield"}
                  {activeScenario === "community_incident" && "Scenario 3: Citizen Waste Burning Corroboration"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {activeScenario === "morning_inversion" &&
                  "Notice how flexible outdoor cardio shifts from 07:00 (peak nocturnal trapping) to 16:30 (sea-breeze dispersion), while mandatory commitments remain anchored."}
                {activeScenario === "school_run" &&
                  "Evaluates pediatric vulnerability (Aarav, 7, asthmatic) with DPDP Section 9 notice and discloses local physical monitoring station limitations."}
                {activeScenario === "community_incident" &&
                  "Synthetic demo scenario: Demonstrates community confirmation upvoting. Confirm that 11 upvotes promote to UNDER_REVIEW but NEVER auto-VERIFIED."}
              </p>
            </div>
            <button
              onClick={() => {
                if (activeScenario === "morning_inversion") onTabChange("replanner");
                if (activeScenario === "school_run") onTabChange("family");
                if (activeScenario === "community_incident") onTabChange("community");
              }}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold border border-emerald-500/30"
            >
              View Active Screen →
            </button>
          </div>
        )}

        {/* Collapsible Architecture Explainer: 5 Questions */}
        {isExplainerExpanded && (
          <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
              <div className="font-bold text-emerald-400 flex items-center gap-1">
                <span>1. What VAYUNEX AI Does</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Hyper-local environmental intelligence and exposure mitigation platform designed for families in polluted coastal megacities like Chennai.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
              <div className="font-bold text-cyan-400 flex items-center gap-1">
                <span>2. Why It Is Different</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Separates atmospheric reanalysis models from physical station gaps. Never fabricates unverified data; respects non-negotiable family schedules.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
              <div className="font-bold text-emerald-400 flex items-center gap-1">
                <span>3. How AI Recommendations Work</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Dual-engine bridge: Live Gemini 3.8 Flash SDK with deterministic heuristic fallback, explicit engine provenance, urgency tiers, and non-clinical disclaimers.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
              <div className="font-bold text-cyan-400 flex items-center gap-1">
                <span>4. Personal Air Exposure Twin</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Deterministic intake formula: Intake = C × V_e × Δt × f_indoor. Calibrated with US EPA Exposure Factors Handbook & ICRP 66 ventilation rates.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
              <div className="font-bold text-amber-400 flex items-center gap-1">
                <span>5. Helping Families Decide</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Leverages Chennai's coastal sea-breeze micro-meteorology to shift flexible exertion to clean dispersion windows without disrupting school or work.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
