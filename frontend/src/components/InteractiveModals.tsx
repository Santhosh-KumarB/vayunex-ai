"use client";

import React, { useState } from "react";
import {
  StationInfo,
  EnvironmentalOverview,
  AIRecommendationResponse,
  DayReplanResponse,
  FamilyMemberProfile,
  FamilyRole,
  SensitivityLevel,
} from "../types";
import { fetchFamilyAdvice, fetchDayReplan } from "../lib/api";
import {
  CloseIcon,
  SparklesIcon,
  UsersIcon,
  CalendarIcon,
  CheckCircleIcon,
  MapPinIcon,
  InfoIcon,
} from "./Icons";

interface FamilyModalProps {
  isOpen: boolean;
  onClose: () => void;
  overview: EnvironmentalOverview;
}

export function FamilyModal({ isOpen, onClose, overview }: FamilyModalProps) {
  const [selectedMember, setSelectedMember] = useState<FamilyMemberProfile>({
    id: "mem-modal-aarav",
    name: "Aarav",
    role: "child",
    age: 7,
    vulnerability_tags: ["asthma", "developing_lungs"],
    baseline_sensitivity: "high",
  });
  const [activity, setActivity] = useState<string>("Morning School Playground (08:30 AM)");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<AIRecommendationResponse | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const res = await fetchFamilyAdvice({
        family_member: selectedMember,
        location: "Chennai",
        latitude: overview.target_coordinates.latitude,
        longitude: overview.target_coordinates.longitude,
        planned_activity: activity,
        time_of_day: "morning",
      });
      setResult(res);
    } catch (err) {
      console.error("Family advisor error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <UsersIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Family Guardian Quick Advisor</h3>
            <p className="text-xs text-slate-400">
              Vulnerability-weighted particulate mitigation for pediatric &amp; sensitive family members.
            </p>
          </div>
        </div>

        {/* Member Selector */}
        <div className="space-y-4 my-6">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">
              Select Family Profile
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { name: "Aarav (Age 7)", role: "child" as FamilyRole, sensitivity: "high" as SensitivityLevel, tags: ["asthma", "developing_lungs"], desc: "Pediatric lungs" },
                { name: "Grandmother (Age 68)", role: "elderly" as FamilyRole, sensitivity: "high" as SensitivityLevel, tags: ["cardio"], desc: "Geriatric / Cardiac" },
                { name: "Priya (Age 34)", role: "adult" as FamilyRole, sensitivity: "moderate" as SensitivityLevel, tags: ["active_runner"], desc: "Adult commuter" },
              ].map((m) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() =>
                    setSelectedMember({
                      id: `modal-${m.name}`,
                      name: m.name.split(" ")[0],
                      role: m.role,
                      age: m.role === "child" ? 7 : m.role === "elderly" ? 68 : 34,
                      vulnerability_tags: m.tags,
                      baseline_sensitivity: m.sensitivity,
                    })
                  }
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedMember.role === m.role
                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                      : "bg-slate-800/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="text-xs font-bold text-white">{m.name}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">
              Planned Outdoor Activity
            </label>
            <input
              type="text"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <SparklesIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>{isLoading ? "Consulting AI Engine..." : "Generate Exposure Guidance"}</span>
          </button>
        </div>

        {/* Results Section */}
        {result && (
          <div className="mt-6 pt-6 border-t border-slate-800 space-y-4 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                AI Guidance Synthesis
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                Engine: {result.engine_type}
              </span>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white">{result.title}</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{result.summary}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
              <span className="text-xs font-bold text-emerald-400">Action:</span>
              <p className="text-xs text-slate-200">{result.recommended_action}</p>
            </div>

            <p className="text-[10px] text-slate-500 italic mt-3">{result.medical_disclaimer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

interface ReplanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReplanModal({ isOpen, onClose }: ReplanModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DayReplanResponse | null>(null);

  if (!isOpen) return null;

  const handleRunReplan = async () => {
    setIsLoading(true);
    try {
      const res = await fetchDayReplan({
        profile: {
          id: "modal-commuter",
          name: "Chennai Commuter",
          role: "adult",
          vulnerability_tags: ["active_runner"],
          baseline_sensitivity: "moderate",
        },
        target_date: new Date().toISOString().split("T")[0],
        original_schedule: [
          {
            id: "act-1",
            activity_name: "Morning Cardio Jog (Marina Beach)",
            start_time: "07:00",
            duration_minutes: 60,
            location: "Marina Promenade",
            is_outdoor: true,
            is_fixed: false,
          },
          {
            id: "act-2",
            activity_name: "School Commute (Auto-rickshaw)",
            start_time: "08:15",
            duration_minutes: 30,
            location: "Mylapore",
            is_outdoor: true,
            is_fixed: true,
          },
          {
            id: "act-3",
            activity_name: "Outdoor Market Errands",
            start_time: "17:30",
            duration_minutes: 45,
            location: "T. Nagar",
            is_outdoor: true,
            is_fixed: false,
          },
        ],
      });
      setResult(res);
    } catch (err) {
      console.error("Replan error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Adaptive Daily Schedule Replanner</h3>
            <p className="text-xs text-slate-400">
              Shift daily outdoor routines away from morning thermal inversion particulate peaks.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="my-6 space-y-4">
          <button
            onClick={handleRunReplan}
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <SparklesIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>{isLoading ? "Optimizing Atmospheric Windows..." : "Execute AI Day Optimization"}</span>
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="mt-6 pt-6 border-t border-slate-800 space-y-4 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Optimized Schedule Result
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                -{result.exposure_reduction_percentage.toFixed(1)}% Particulate Intake Cut
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{result.rationale}</p>

            <div className="space-y-2 mt-3">
              {result.optimized_schedule.map((slot, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white">{slot.activity_name}</span>
                    <div className="flex items-center gap-2">
                      <span className="line-through text-slate-500 font-mono">{slot.original_start_time}</span>
                      <span className="text-emerald-400 font-mono font-bold">→ {slot.recommended_start_time}</span>
                    </div>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">{slot.exposure_mitigation_note}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface StationModalProps {
  station: StationInfo | null;
  onClose: () => void;
}

export function StationModal({ station, onClose }: StationModalProps) {
  if (!station) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <MapPinIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{station.neighborhood}</h3>
            <p className="text-xs text-slate-400">{station.zone}</p>
          </div>
        </div>

        <div className="space-y-3 my-5 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Operating Authority:</span>
              <span className="text-white font-medium">{station.authority}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Station Type:</span>
              <span className="text-white font-medium">{station.station_type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Coordinates:</span>
              <span className="text-cyan-400 font-mono">
                {station.latitude.toFixed(4)}°N, {station.longitude.toFixed(4)}°E
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Verification Status:</span>
              <span className="text-emerald-400 font-mono font-semibold">{station.verification_status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Data Source:</span>
              <span className="text-slate-300">{station.data_source}</span>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-400 mb-1.5 uppercase">Monitored Pollutants:</div>
            <div className="flex flex-wrap gap-1.5">
              {station.pollutants_monitored.map((p) => (
                <span
                  key={p}
                  className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono text-[10px] border border-slate-700"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          {/* Explicit Ground Reality Box */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200/90 text-xs leading-relaxed space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-amber-300">
              <InfoIcon className="w-4 h-4 shrink-0" />
              <span>Live Station Reading Unavailable</span>
            </div>
            <p className="text-[11px]">
              This CAAQMS facility transmits data exclusively to official CPCB/TNPCB Central Control Room servers. No authenticated developer REST API is provided by the regulatory authorities.
            </p>
            <p className="text-[11px] text-amber-300/80">
              VAYUNEX AI adheres to strict scientific integrity and does NOT fabricate live ground station numbers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
