"use client";

import React from "react";
import { EnvironmentalOverview } from "../types";
import {
  MapPinIcon,
  ShieldCheckIcon,
  ShieldAlertIcon,
  SparklesIcon,
  CalendarIcon,
  UsersIcon,
  InfoIcon,
} from "./Icons";

interface EnvironmentalHeroProps {
  overview: EnvironmentalOverview;
  onExploreStations: () => void;
  onOpenFamilyModal: () => void;
  onOpenReplanModal: () => void;
}

export function EnvironmentalHero({
  overview,
  onExploreStations,
  onOpenFamilyModal,
  onOpenReplanModal,
}: EnvironmentalHeroProps) {
  const dataStatus = overview.data_status ?? (overview.cached ? "CACHED" : "LIVE");
  const aqStatus = overview.air_quality_data_status;
  const isOfflineFallback = dataStatus === "OFFLINE_FALLBACK" || aqStatus === "OFFLINE_FALLBACK";
  const pm25Raw = overview.air_quality.pm2_5 ?? null;
  // Treat OFFLINE_FALLBACK, AQ-specific UPSTREAM_UNAVAILABLE, or null PM2.5 as unavailable.
  // If aggregate data_status is UPSTREAM_UNAVAILABLE (e.g. weather failed) while AQ has a valid reading,
  // do not hide the valid PM2.5 reading.
  const isAqUnavailable =
    isOfflineFallback ||
    aqStatus === "UPSTREAM_UNAVAILABLE" ||
    pm25Raw === null;
  const pm25 = isAqUnavailable ? 0 : pm25Raw;
  const rawBand = isAqUnavailable
    ? "Unavailable"
    : overview.air_quality.cpcb_category_estimate || "Moderate";
  const isSevere = !isAqUnavailable && overview.safety_trigger.is_severe_protocol_active;
  const cacheAge = overview.cache_age_seconds;

  const formatAge = (secs?: number | null) => {
    if (secs === null || secs === undefined) return "";
    if (secs < 60) return `${secs}s`;
    return `${Math.round(secs / 60)}m`;
  };

  const getStatusBadge = () => {
    switch (dataStatus) {
      case "LIVE":
        return {
          label: "LIVE",
          classes: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
          dot: "bg-emerald-400 animate-pulse",
        };
      case "CACHED":
        return {
          label: `CACHED${cacheAge != null ? ` (${formatAge(cacheAge)})` : " (15m TTL)"}`,
          classes: "bg-slate-800 text-cyan-300 border-cyan-500/30",
          dot: "bg-cyan-400",
        };
      case "STALE":
        return {
          label: `STALE CACHE${cacheAge != null ? ` (${formatAge(cacheAge)})` : ""}`,
          classes: "bg-amber-500/15 text-amber-300 border-amber-500/30",
          dot: "bg-amber-400",
        };
      case "UPSTREAM_UNAVAILABLE":
        return {
          label: "UNAVAILABLE (UPSTREAM)",
          classes: "bg-rose-500/15 text-rose-300 border-rose-500/30",
          dot: "bg-rose-400",
        };
      case "OFFLINE_FALLBACK":
      default:
        return {
          label: "FALLBACK (OFFLINE)",
          classes: "bg-amber-500/15 text-amber-300 border-amber-500/30",
          dot: "bg-amber-400",
        };
    }
  };

  const statusBadge = getStatusBadge();

  // Derive visual indicator styles based on particulate load
  const getBandStyles = (value: number) => {
    if (value <= 30) {
      return {
        label: "Good (CAMS Model)",
        textColor: "text-emerald-400",
        bgColor: "bg-emerald-500/10",
        borderColor: "border-emerald-500/30",
        barColor: "bg-emerald-400",
        summary: "Atmospheric particulate concentration is minimal. Favorable dispersion for outdoor activity.",
      };
    } else if (value <= 60) {
      return {
        label: "Satisfactory (CAMS Model)",
        textColor: "text-teal-400",
        bgColor: "bg-teal-500/10",
        borderColor: "border-teal-500/30",
        barColor: "bg-teal-400",
        summary: "Minor particulate presence. Normal outdoor activities suitable for healthy individuals.",
      };
    } else if (value <= 90) {
      return {
        label: "Moderate (CAMS Model)",
        textColor: "text-amber-400",
        bgColor: "bg-amber-500/10",
        borderColor: "border-amber-500/30",
        barColor: "bg-amber-400",
        summary: "May cause breathing discomfort to sensitive individuals, pediatric groups, and asthmatics.",
      };
    } else if (value <= 120) {
      return {
        label: "Poor (CAMS Model)",
        textColor: "text-orange-400",
        bgColor: "bg-orange-500/10",
        borderColor: "border-orange-500/30",
        barColor: "bg-orange-400",
        summary: "Breathing discomfort to most people on prolonged exposure. Sensitive groups should wear N95.",
      };
    } else {
      return {
        label: "Very Poor / Severe (CAMS Model)",
        textColor: "text-red-400",
        bgColor: "bg-red-500/10",
        borderColor: "border-red-500/30",
        barColor: "bg-red-400",
        summary: "Respiratory illness on prolonged exposure. Pronounced effects on individuals with heart/lung disease.",
      };
    }
  };

  const bandStyles = getBandStyles(pm25);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/80 to-slate-950 border border-slate-800 shadow-2xl p-6 md:p-8">
      {/* Background ambient light */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Location & Classification Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <MapPinIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">Chennai Metropolitan Region</h2>
              <span className="text-xs text-slate-400 font-mono">13.0827°N, 80.2707°E</span>
            </div>
            <p className="text-xs text-slate-400">
              Tamil Nadu, India • Grid Reanalysis: ECMWF CAMS Global (~40km resolution)
            </p>
          </div>
        </div>

        {/* Rigorous Data Classification Badge */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 text-cyan-300 border border-cyan-500/30 text-xs font-mono"
            title="Data is generated via ECMWF CAMS atmospheric dispersion model, not from an in-situ ground analyzer."
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-semibold">MODEL_DERIVED_ESTIMATE</span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-300">Open-Meteo CAMS</span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] rounded-xl border font-mono font-semibold ${statusBadge.classes}`}
            title={overview.status_message || `Telemetry status: ${dataStatus}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
            <span>{statusBadge.label}</span>
          </span>
        </div>
      </div>

      {/* Main Metric Hero Section */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Left Column: Big PM2.5 Readout & Band */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
                Primary Atmospheric Particulate Indicator
              </span>
              <span className="px-2 py-0.5 text-[10px] rounded bg-slate-800 text-slate-300 border border-slate-700">
                Model Reanalysis
              </span>
            </div>

            <div className="flex items-baseline gap-4">
              <div className="text-6xl md:text-7xl font-extrabold tracking-tight text-white font-mono">
                {isAqUnavailable ? "--" : pm25.toFixed(1)}
              </div>
              <div className="flex flex-col">
                <span className="text-xl md:text-2xl font-bold text-slate-300">µg/m³</span>
                <span className="text-xs text-slate-400 font-medium">
                  {isAqUnavailable ? "Live PM2.5 Temporarily Unavailable" : "PM2.5 Concentration"}
                </span>
              </div>
            </div>

            {/* Model-Derived Air Quality Band (COMPLIANCE: Never labeled as official CPCB AQI) */}
            {isAqUnavailable ? (
              <>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border bg-slate-800/80 text-slate-300 border-slate-700">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    Air Quality Band: Unavailable
                  </div>
                  <span className="text-xs text-slate-400">
                    US EPA AQI Equivalent: <strong className="text-slate-300">Unavailable</strong>
                  </span>
                </div>

                <p className="mt-3 text-sm text-amber-200/90 max-w-xl leading-relaxed">
                  {isOfflineFallback
                    ? "Backend telemetry is unreachable. Client-side fallback PM2.5 values are suppressed so offline estimates are never presented as live readings."
                    : "Live air-quality telemetry is temporarily unavailable from Open-Meteo. Model-derived air-quality bands and normal-condition summaries are suppressed."}
                </p>
              </>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${bandStyles.bgColor} ${bandStyles.textColor} ${bandStyles.borderColor}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${bandStyles.barColor}`} />
                    Model-Derived Air Quality Band: {rawBand}
                  </div>

                  <span className="text-xs text-slate-400">
                    US EPA AQI Equivalent: <strong className="text-slate-200">{overview.air_quality.us_aqi ?? "N/A"}</strong>
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-300 max-w-xl leading-relaxed">
                  {bandStyles.summary}
                </p>
              </>
            )}
          </div>

          {/* Nearest Physical Station Callout (COMPLIANCE: Explicitly unavailable live reading) */}
          {overview.nearest_monitoring_station && (
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="text-slate-400 font-medium flex items-center gap-1.5">
                  <span>Nearest Physical CAAQMS Station:</span>
                  <strong className="text-white">
                    {overview.nearest_monitoring_station.neighborhood}
                  </strong>
                  <span className="text-slate-400 font-mono">
                    ({overview.nearest_monitoring_station.distance_km?.toFixed(1) ?? "9.2"} km)
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Authority: {overview.nearest_monitoring_station.authority}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  Live station reading unavailable
                </span>
                <button
                  onClick={onExploreStations}
                  className="text-emerald-400 hover:text-emerald-300 underline font-medium cursor-pointer"
                >
                  View Details
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Safety Protocol Banner & Interactive Triggers */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          {/* Severe Protocol Status Card */}
          <div
            className={`p-5 rounded-2xl border transition-all ${
              isAqUnavailable
                ? "bg-amber-500/10 border-amber-500/30 text-amber-200"
                : isSevere
                ? "bg-red-500/10 border-red-500/30 text-red-200"
                : "bg-emerald-500/5 border-emerald-500/20 text-slate-200"
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {isAqUnavailable ? (
                <ShieldAlertIcon className="w-5 h-5 text-amber-400" />
              ) : isSevere ? (
                <ShieldAlertIcon className="w-5 h-5 text-red-400" />
              ) : (
                <ShieldCheckIcon className="w-5 h-5 text-emerald-400" />
              )}
              <span className="text-xs font-bold uppercase tracking-wider">
                {isAqUnavailable
                  ? "Environmental Protocol Status Unavailable"
                  : isSevere
                  ? "Severe Pollution Protocol Active"
                  : "Nominal Urban Environmental Protocol"}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isAqUnavailable
                ? "Live conditions cannot currently be assessed because air-quality telemetry is unavailable. Follow standard conservative urban precautions until live telemetry resumes."
                : isSevere
                ? overview.safety_trigger.reason ||
                  "Acute particulate thresholds exceeded. Restrict outdoor physical activities for vulnerable family members."
                : "Atmospheric boundary layer conditions within manageable baseline parameters. Standard diurnal planning precautions recommended."}
            </p>
          </div>

          {/* Quick Interactive Demo Actions */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
              AI Decision-Support Engines
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                onClick={onOpenFamilyModal}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-white font-medium text-xs transition-colors shadow-sm group"
              >
                <UsersIcon className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span>Simulate Family Advisor</span>
              </button>

              <button
                onClick={onOpenReplanModal}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-white font-medium text-xs transition-colors shadow-sm group"
              >
                <CalendarIcon className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span>Optimize Daily Replan</span>
              </button>
            </div>

            <button
              onClick={onExploreStations}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-medium text-xs transition-colors"
            >
              <SparklesIcon className="w-4 h-4 text-emerald-400" />
              <span>Explore 9 Verified Chennai CAAQMS Physical Stations</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
