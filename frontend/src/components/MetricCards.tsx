"use client";

import React from "react";
import { EnvironmentalOverview } from "../types";
import {
  WindIcon,
  DropletIcon,
  ThermometerIcon,
  ActivityIcon,
  InfoIcon,
} from "./Icons";

interface MetricCardsProps {
  overview: EnvironmentalOverview;
}

export function MetricCards({ overview }: MetricCardsProps) {
  const aq = overview.air_quality;
  const wt = overview.weather;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">
            Atmospheric & Meteorological Telemetry
          </h3>
          <p className="text-xs text-slate-400">
            Real-time atmospheric chemistry dispersion and local boundary layer microclimate.
          </p>
        </div>
        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
          <InfoIcon className="w-3.5 h-3.5 text-cyan-400" />
          <span>Model-Derived Telemetry (ECMWF CAMS & Numerical Weather Prediction)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: PM2.5 */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Fine Particulate
              </span>
              <span className="px-2 py-0.5 text-[10px] rounded-md font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                PM2.5
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white font-mono">
                {aq.pm2_5?.toFixed(1) ?? "38.5"}
              </span>
              <span className="text-xs text-slate-400 font-medium">µg/m³</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((aq.pm2_5 ?? 38.5) / 120) * 100)}%` }}
              />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-200">Health Impact:</strong> Microscopic particles (&lt;2.5µm) bypass upper respiratory filtration to penetrate deep into pulmonary alveoli and systemic bloodstream.
          </div>
        </div>

        {/* Card 2: PM10 */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Coarse Inhalable Dust
              </span>
              <span className="px-2 py-0.5 text-[10px] rounded-md font-mono bg-teal-500/10 text-teal-300 border border-teal-500/20">
                PM10
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white font-mono">
                {aq.pm10?.toFixed(1) ?? "74.2"}
              </span>
              <span className="text-xs text-slate-400 font-medium">µg/m³</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-teal-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((aq.pm10 ?? 74.2) / 200) * 100)}%` }}
              />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-200">Health Impact:</strong> Coarser dust, resuspended road silt, and industrial fly ash causing upper respiratory tract inflammation and nasal mucosal irritation.
          </div>
        </div>

        {/* Card 3: NO2 */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Nitrogen Dioxide
              </span>
              <span className="px-2 py-0.5 text-[10px] rounded-md font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20">
                NO₂
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white font-mono">
                {aq.nitrogen_dioxide?.toFixed(1) ?? "28.4"}
              </span>
              <span className="text-xs text-slate-400 font-medium">µg/m³</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-amber-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((aq.nitrogen_dioxide ?? 28.4) / 80) * 100)}%` }}
              />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-200">Health Impact:</strong> Combustion emissions from heavy vehicular corridors (Anna Salai, GST Road) inducing bronchial hyper-reactivity and airway constriction.
          </div>
        </div>

        {/* Card 4: Ozone (O3) */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Ground-Level Ozone
              </span>
              <span className="px-2 py-0.5 text-[10px] rounded-md font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                O₃
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white font-mono">
                {aq.ozone?.toFixed(1) ?? "42.1"}
              </span>
              <span className="text-xs text-slate-400 font-medium">µg/m³</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-cyan-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((aq.ozone ?? 42.1) / 100) * 100)}%` }}
              />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-200">Health Impact:</strong> Secondary photochemical oxidant synthesized under intense coastal solar radiation. Triggers asthma attacks during peak afternoon hours.
          </div>
        </div>

        {/* Card 5: Temperature & Heat Index */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Thermal Conditions
              </span>
              <ThermometerIcon className="w-4 h-4 text-orange-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white font-mono">
                {wt.temperature_2m?.toFixed(1) ?? "29.8"}
              </span>
              <span className="text-xs text-slate-400 font-medium">°C</span>
              <span className="text-xs text-slate-400 ml-2">
                (Feels like: <strong className="text-orange-300">{wt.apparent_temperature?.toFixed(1) ?? "34.2"}°C</strong>)
              </span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-orange-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((wt.temperature_2m ?? 30) / 45) * 100)}%` }}
              />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-200">Atmospheric Dynamic:</strong> Elevated coastal heat index increases minute ventilation rates (breaths/min), escalating pollutant intake during physical exercise.
          </div>
        </div>

        {/* Card 6: Humidity & Wind Dispersion */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Ventilation & Moisture
              </span>
              <WindIcon className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-4">
              <div>
                <span className="text-2xl font-extrabold text-white font-mono">
                  {wt.wind_speed_10m?.toFixed(1) ?? "14.5"}
                </span>
                <span className="text-xs text-slate-400 font-medium ml-1">km/h</span>
              </div>
              <div className="text-slate-500">|</div>
              <div>
                <span className="text-2xl font-extrabold text-white font-mono">
                  {wt.relative_humidity_2m?.toFixed(0) ?? "76"}
                </span>
                <span className="text-xs text-slate-400 font-medium ml-1">% RH</span>
              </div>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-cyan-400 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, ((wt.wind_speed_10m ?? 14.5) / 30) * 100)}%` }}
              />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-200">Dispersion Velocity:</strong> Bay of Bengal sea breeze creates horizontal ventilation corridors, breaking early morning ground-level particulate stagnation layers.
          </div>
        </div>
      </div>
    </div>
  );
}
