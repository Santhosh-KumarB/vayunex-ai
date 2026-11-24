"use client";

import React from "react";
import { InfoIcon, ShieldCheckIcon } from "./Icons";

export function DataFooter() {
  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-slate-950/60 py-12 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Core Disclaimer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Source Attribution */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>Data Provider & Attribution</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">
              Atmospheric chemistry and weather telemetry provided by{" "}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:underline"
              >
                Open-Meteo
              </a>{" "}
              under Creative Commons Attribution 4.0 International (CC BY 4.0). Atmospheric dispersion reanalysis powered by ECMWF Copernicus Atmosphere Monitoring Service (CAMS) Global (~40km spatial resolution).
            </p>
          </div>

          {/* Regulatory Boundary */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Regulatory Boundary Notice</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">
              Model-estimated values reflect numerical atmospheric simulations. They do not constitute official 24-hour Continuous Ambient Air Quality Monitoring (CAAQMS) regulatory station averages published by the Central Pollution Control Board (CPCB) or Tamil Nadu Pollution Control Board (TNPCB).
            </p>
          </div>

          {/* Medical Disclaimer */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Non-Clinical Medical Boundary</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">
              VAYUNEX AI provides decision-support intelligence for lifestyle and daily planning. It does not provide medical diagnosis, treatment prescriptions, or clinical therapy. Individuals with respiratory conditions or asthma must consult a licensed healthcare professional.
            </p>
          </div>
        </div>

        {/* Brand Bottom Bar */}
        <div className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">VAYUNEX AI</span>
            <span>—</span>
            <span>Intelligence for a Breathable Future</span>
            <span className="hidden md:inline">• Google PromptWars: Virtual 2026</span>
          </div>

          <div className="flex items-center gap-4 font-mono">
            <span>Next.js 15 (React 19)</span>
            <span>•</span>
            <span>FastAPI 1.0.0</span>
            <span>•</span>
            <span>Gemini 3.8 Flash</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
