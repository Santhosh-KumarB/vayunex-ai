"use client";

import React from "react";
import { ActiveTab, HealthCheckResponse } from "../types";
import { RefreshIcon } from "./Icons";

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  health: HealthCheckResponse | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export function Navbar({
  activeTab,
  onTabChange,
  health,
  isLoading,
  onRefresh,
}: NavbarProps) {
  const isBackendOnline = Boolean(health && health.status === "healthy");

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Tagline */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onTabChange("overview")}>
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-500 shadow-lg shadow-emerald-500/20">
              <span className="text-white font-extrabold text-lg">V</span>
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white">
                  VAYUNEX <span className="text-emerald-400">AI</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Chennai Intelligence
                </span>
              </div>
              <p className="hidden md:block text-[11px] text-slate-400 -mt-0.5">
                Intelligence for a Breathable Future
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-800/60 text-xs font-medium">
            <button
              onClick={() => onTabChange("overview")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === "overview"
                  ? "bg-emerald-500/20 text-emerald-300 font-semibold shadow-sm border border-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              Live Overview
            </button>
            <button
              onClick={() => onTabChange("stations")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === "stations"
                  ? "bg-emerald-500/20 text-emerald-300 font-semibold shadow-sm border border-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              CAAQMS Stations (9)
            </button>
            <button
              onClick={() => onTabChange("family")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === "family"
                  ? "bg-emerald-500/20 text-emerald-300 font-semibold shadow-sm border border-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              Family Guardian
            </button>
            <button
              onClick={() => onTabChange("replanner")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === "replanner"
                  ? "bg-emerald-500/20 text-emerald-300 font-semibold shadow-sm border border-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              Adaptive Replanner
            </button>
            <button
              onClick={() => onTabChange("exposure")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === "exposure"
                  ? "bg-emerald-500/20 text-emerald-300 font-semibold shadow-sm border border-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              Exposure Twin
            </button>
            <button
              onClick={() => onTabChange("community")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === "community"
                  ? "bg-emerald-500/20 text-emerald-300 font-semibold shadow-sm border border-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              Community Radar
            </button>
          </nav>

          {/* Right Status Indicators & Refresh */}
          <div className="flex items-center gap-3">
            {/* Backend Health Pill */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                isBackendOnline
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-300 border-amber-500/20"
              }`}
              title={
                isBackendOnline
                  ? `Backend healthy (${health?.service} v${health?.version})`
                  : "Backend offline or unreachable; using verified cached fallback data"
              }
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isBackendOnline ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
                }`}
              />
              <span className="hidden sm:inline">
                {isBackendOnline ? "FastAPI Live" : "Fallback Mode"}
              </span>
            </div>

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isLoading}
              title="Refresh live environmental telemetry"
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors disabled:opacity-50"
            >
              <RefreshIcon className={`w-4 h-4 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
            </button>

            {/* PromptWars Pill */}
            <div className="hidden xl:flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-semibold tracking-wide uppercase bg-slate-900 text-slate-400 border border-slate-800">
              <span className="text-emerald-400">PW26</span>
              <span>Finalist</span>
            </div>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto py-2 border-t border-slate-800/50 no-scrollbar text-xs">
          <button
            onClick={() => onTabChange("overview")}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === "overview"
                ? "bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => onTabChange("stations")}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === "stations"
                ? "bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Stations (9)
          </button>
          <button
            onClick={() => onTabChange("family")}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === "family"
                ? "bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Family Guardian
          </button>
          <button
            onClick={() => onTabChange("replanner")}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === "replanner"
                ? "bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Daily Replanner
          </button>
          <button
            onClick={() => onTabChange("exposure")}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === "exposure"
                ? "bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Exposure Twin
          </button>
          <button
            onClick={() => onTabChange("community")}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === "community"
                ? "bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Community Radar
          </button>
        </div>
      </div>
    </header>
  );
}
