"use client";

import React, { useState } from "react";
import { StationInfo } from "../types";
import { MapPinIcon, InfoIcon, ShieldCheckIcon, AlertCircleIcon } from "./Icons";

interface StationExplorerProps {
  stations: StationInfo[];
  onSelectStation: (station: StationInfo) => void;
}

export function StationExplorer({ stations, onSelectStation }: StationExplorerProps) {
  const [activeZone, setActiveZone] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const zones = [
    { id: "ALL", label: `All Stations (${stations.length})` },
    { id: "South", label: "South Chennai & OMR" },
    { id: "North", label: "North Industrial Zone" },
    { id: "Central", label: "Central Urban" },
    { id: "Transit", label: "Transit Corridor" },
  ];

  const filteredStations = stations.filter((st) => {
    const matchesZone =
      activeZone === "ALL" ||
      st.zone.toLowerCase().includes(activeZone.toLowerCase()) ||
      (activeZone === "South" && (st.zone.includes("South") || st.neighborhood.includes("Perungudi") || st.neighborhood.includes("Velachery"))) ||
      (activeZone === "North" && (st.zone.includes("North") || st.neighborhood.includes("Manali") || st.neighborhood.includes("Royapuram") || st.neighborhood.includes("Kodungaiyur"))) ||
      (activeZone === "Central" && (st.zone.includes("Central") || st.neighborhood.includes("Arumbakkam"))) ||
      (activeZone === "Transit" && (st.zone.includes("Transit") || st.neighborhood.includes("Alandur")));

    const matchesQuery =
      searchQuery.trim() === "" ||
      st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.neighborhood.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.authority.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesZone && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header & Scientific Notice */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white tracking-tight">
              Verified Chennai CAAQMS Physical Station Network
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              9 Stations Audited
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Official Continuous Ambient Air Quality Monitoring Stations (CAAQMS) deployed across Chennai by CPCB, TNPCB, and Research Institutions.
          </p>
        </div>

        {/* Regulatory Truth Banner */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-200/90 max-w-md">
          <AlertCircleIcon className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-amber-300">Data Integrity Policy:</strong> Physical CAAQMS analyzers publish via government CCR portals without public developer REST APIs. VAYUNEX AI strictly refuses to fabricate or project unverified station readings.
          </p>
        </div>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {zones.map((zone) => (
            <button
              key={zone.id}
              onClick={() => setActiveZone(zone.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeZone === zone.id
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {zone.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Search station or neighborhood..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Spatial Schematic Matrix & Station Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStations.map((station) => (
          <div
            key={station.id}
            onClick={() => onSelectStation(station)}
            className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 transition-all cursor-pointer flex flex-col justify-between group shadow-sm"
          >
            <div>
              {/* Card Header: Neighborhood & Distance */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {station.neighborhood}
                  </h4>
                  <p className="text-[11px] text-slate-400">{station.zone}</p>
                </div>
                {station.distance_km !== undefined && station.distance_km !== null && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-800 text-emerald-400 border border-slate-700/80 shrink-0">
                    {station.distance_km.toFixed(1)} km
                  </span>
                )}
              </div>

              {/* Authority & Coordinates */}
              <div className="mt-3 flex flex-col space-y-1 text-xs">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="truncate">{station.authority}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                  <MapPinIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{station.latitude.toFixed(4)}°N, {station.longitude.toFixed(4)}°E</span>
                </div>
              </div>

              {/* Monitored Pollutants Chips */}
              <div className="mt-3 flex flex-wrap gap-1">
                {station.pollutants_monitored.map((p) => (
                  <span
                    key={p}
                    className="px-1.5 py-0.5 text-[9px] font-mono font-medium rounded bg-slate-800 text-slate-400 border border-slate-700/60"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>

            {/* Strict Scientific Ground Reality Badge */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20">
                Live station reading unavailable
              </span>
              <span className="text-[11px] text-emerald-400 group-hover:underline font-medium">
                Audit Details →
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredStations.length === 0 && (
        <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-slate-400 text-xs">
          No monitoring stations match your search query or filter.
        </div>
      )}
    </div>
  );
}
