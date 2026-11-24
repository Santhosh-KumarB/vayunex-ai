"use client";

import React, { useState } from "react";
import {
  ActivityItem,
  DayReplanResponse,
  EnvironmentalOverview,
  FamilyMemberProfile,
} from "../types";
import { fetchDayReplan } from "../lib/api";
import {
  CalendarIcon,
  SparklesIcon,
  PlusIcon,
  TrashIcon,
  LockIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  InfoIcon,
  CloseIcon,
  RefreshIcon,
} from "./Icons";

interface AdaptiveReplannerProps {
  overview: EnvironmentalOverview;
}

const DEFAULT_SCHEDULE: ActivityItem[] = [
  {
    id: "act-1",
    activity_name: "Morning Cardio Jog (Marina Promenade)",
    start_time: "07:00",
    duration_minutes: 60,
    location: "Marina Beach Coastal Road",
    is_outdoor: true,
    is_fixed: false, // Flexible: should be shifted away from 07:00 inversion peak
  },
  {
    id: "act-2",
    activity_name: "School Drop-off Commute (Auto-rickshaw)",
    start_time: "08:15",
    duration_minutes: 30,
    location: "Mylapore to Cathedral Road",
    is_outdoor: true,
    is_fixed: true, // Fixed commitment: MUST be preserved
  },
  {
    id: "act-3",
    activity_name: "Indoor Office Desk Work",
    start_time: "09:30",
    duration_minutes: 270,
    location: "T. Nagar Tech Park",
    is_outdoor: false,
    is_fixed: true, // Fixed indoor hours
  },
  {
    id: "act-4",
    activity_name: "Grocery & Street Market Errands",
    start_time: "17:30",
    duration_minutes: 45,
    location: "Pondy Bazaar",
    is_outdoor: true,
    is_fixed: false, // Flexible
  },
];

const DEMO_PROFILE: FamilyMemberProfile = {
  id: "profile-replan-demo",
  name: "Chennai Commuter",
  role: "adult",
  age: 32,
  vulnerability_tags: ["active_runner", "daily_transit"],
  baseline_sensitivity: "moderate",
};

export function AdaptiveReplanner({ overview }: AdaptiveReplannerProps) {
  const [schedule, setSchedule] = useState<ActivityItem[]>(DEFAULT_SCHEDULE);
  const [replanResult, setReplanResult] = useState<DayReplanResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState<string>("");
  const [formTime, setFormTime] = useState<string>("07:00");
  const [formDuration, setFormDuration] = useState<number>(45);
  const [formLocation, setFormLocation] = useState<string>("Chennai");
  const [formIsOutdoor, setFormIsOutdoor] = useState<boolean>(true);
  const [formIsFixed, setFormIsFixed] = useState<boolean>(false);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormName("");
    setFormTime("08:00");
    setFormDuration(45);
    setFormLocation("Chennai Central Corridor");
    setFormIsOutdoor(true);
    setFormIsFixed(false);
    setIsModalOpen(true);
  };

  const handleSaveActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingId) {
      setSchedule((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                activity_name: formName.trim(),
                start_time: formTime,
                duration_minutes: formDuration,
                location: formLocation.trim(),
                is_outdoor: formIsOutdoor,
                is_fixed: formIsFixed,
              }
            : item
        )
      );
    } else {
      const newItem: ActivityItem = {
        id: `act-${Date.now()}`,
        activity_name: formName.trim(),
        start_time: formTime,
        duration_minutes: formDuration,
        location: formLocation.trim(),
        is_outdoor: formIsOutdoor,
        is_fixed: formIsFixed,
      };
      setSchedule((prev) => [...prev, newItem]);
    }

    setIsModalOpen(false);
    setReplanResult(null); // Clear previous replan to prompt re-optimization
  };

  const handleDeleteActivity = (id?: string) => {
    if (!id || schedule.length <= 1) return;
    setSchedule((prev) => prev.filter((item) => item.id !== id));
    setReplanResult(null);
  };

  const handleToggleFixed = (id?: string) => {
    if (!id) return;
    setSchedule((prev) =>
      prev.map((item) => (item.id === id ? { ...item, is_fixed: !item.is_fixed } : item))
    );
    setReplanResult(null);
  };

  const handleResetSchedule = () => {
    setSchedule(DEFAULT_SCHEDULE);
    setReplanResult(null);
  };

  const handleRunOptimization = async () => {
    setIsLoading(true);
    try {
      const res = await fetchDayReplan({
        profile: DEMO_PROFILE,
        original_schedule: schedule,
        constraints: [
          "Preserve all activities with is_fixed=true at original time",
          "Shift flexible outdoor activities away from morning thermal inversion (06:00 - 08:30 IST)",
          "Utilize coastal sea breeze dispersion window (14:30 - 17:30 IST)",
        ],
        target_date: new Date().toISOString().split("T")[0],
      });
      setReplanResult(res);
    } catch (err) {
      console.error("Adaptive replan failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-2">
            <CalendarIcon className="w-4 h-4" />
            <span>AI Adaptive Day Replanner</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Diurnal Inversion Avoidance &amp; Schedule Optimizer
          </h2>
          <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Re-sequences outdoor cardio, commutes, and recreation away from Chennai&apos;s morning ground-level thermal inversion peak (06:00 – 08:30 IST) into coastal sea breeze dispersion windows.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetSchedule}
            className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs transition-colors flex items-center gap-1.5"
            title="Reset to default baseline itinerary"
          >
            <RefreshIcon className="w-3.5 h-3.5" />
            <span>Reset Baseline</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add Activity</span>
          </button>
        </div>
      </div>

      {/* Atmospheric Coastal Context Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20 text-slate-300 space-y-1">
          <div className="text-red-400 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-400" />
            <span>06:00 – 08:30 IST: Morning Inversion Peak</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Shallow nocturnal ground boundary layer traps heavy traffic exhaust and road dust. Peak alveolar deposition window.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 text-slate-300 space-y-1">
          <div className="text-cyan-400 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>11:00 – 14:00 IST: Convective Solar Mixing</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Solar heating expands vertical boundary layer height. Moderate dilution of surface particulates.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-slate-300 space-y-1">
          <div className="text-emerald-400 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>15:00 – 18:00 IST: Sea Breeze Dispersion</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Onshore Bay of Bengal breezes accelerate horizontal ventilation, creating the lowest fine particulate intake corridor.
          </p>
        </div>
      </div>

      {/* Schedule Configuration Table / Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white uppercase tracking-wider">
            Current Daily Itinerary ({schedule.length} Activities)
          </h3>
          <span className="text-xs text-slate-400">
            Toggle <LockIcon className="w-3.5 h-3.5 inline text-amber-400" /> to lock fixed commitments (e.g. school/office)
          </span>
        </div>

        <div className="space-y-2.5">
          {schedule.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                item.is_fixed
                  ? "bg-slate-900/90 border-slate-700/80"
                  : "bg-slate-900/60 border-slate-800"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center justify-center w-14 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                  <span className="text-emerald-400 font-bold">{item.start_time}</span>
                  <span className="text-[10px] text-slate-500">{item.duration_minutes}m</span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{item.activity_name}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        item.is_outdoor
                          ? "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                          : "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20"
                      }`}
                    >
                      {item.is_outdoor ? "Outdoor" : "Indoor"}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.location}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => handleToggleFixed(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                    item.is_fixed
                      ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
                  }`}
                  title={item.is_fixed ? "Activity is fixed (cannot be rescheduled)" : "Activity is flexible (can be moved to clean air window)"}
                >
                  <LockIcon className="w-3.5 h-3.5" />
                  <span>{item.is_fixed ? "Fixed Slot" : "Flexible"}</span>
                </button>

                {schedule.length > 1 && (
                  <button
                    onClick={() => handleDeleteActivity(item.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition-colors"
                    title="Remove activity"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Execute Replan CTA */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleRunOptimization}
            disabled={isLoading}
            className="w-full sm:w-auto py-3 px-6 rounded-2xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            <SparklesIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>{isLoading ? "Analyzing Boundary Layer Dispersion..." : "Execute AI Day Replanning"}</span>
          </button>
        </div>
      </div>

      {/* Recommended Schedule Optimization Results */}
      {replanResult && (
        <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 animate-in fade-in duration-300 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Optimization Outcome
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  Engine: {replanResult.engine_type}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Recommended Low-Exposure Routine</h3>
            </div>

            {/* Exposure Reduction Banner (Scientifically verified from backend output) */}
            <div className="flex items-baseline gap-2 px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
              <span className="text-2xl font-extrabold text-emerald-400 font-mono">
                -{replanResult.exposure_reduction_percentage.toFixed(1)}%
              </span>
              <span className="text-xs text-emerald-300 font-medium">Estimated Particulate Intake Cut</span>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            {replanResult.rationale}
          </p>

          {/* Clean Air Windows Identified */}
          {replanResult.clean_air_windows_identified && replanResult.clean_air_windows_identified.length > 0 && (
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1.5">
              <div className="text-xs font-bold text-slate-300">Identified Atmospheric Clean-Air Windows:</div>
              <div className="flex flex-wrap gap-2">
                {replanResult.clean_air_windows_identified.map((win, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-xl text-xs bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-mono"
                  >
                    ✓ {win}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Schedule Comparison Grid */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Activity Shift &amp; Preservation Breakdown
            </div>

            <div className="space-y-2">
              {replanResult.optimized_schedule.map((opt, idx) => {
                const wasShifted = opt.status === "shifted_to_clean_window";
                const wasFixed = opt.status === "preserved_fixed";

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${
                      wasShifted
                        ? "bg-cyan-500/5 border-cyan-500/30 text-cyan-200"
                        : wasFixed
                        ? "bg-amber-500/5 border-amber-500/20 text-slate-300"
                        : "bg-slate-950/60 border-slate-800 text-slate-300"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{opt.activity_name}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                            wasShifted
                              ? "bg-cyan-500/20 text-cyan-300"
                              : wasFixed
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {wasShifted ? "Shifted to Clean Air Window" : wasFixed ? "Fixed Slot Preserved" : "As Scheduled"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{opt.exposure_mitigation_note}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex items-center gap-2 font-mono">
                        <span className={`line-through ${wasShifted ? "text-slate-500" : "text-transparent hidden"}`}>
                          {opt.original_start_time}
                        </span>
                        {wasShifted && <ArrowRightIcon className="w-3.5 h-3.5 text-cyan-400" />}
                        <span className="font-bold text-white text-sm bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                          {opt.recommended_start_time}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 text-[10px] text-slate-500 italic space-y-1">
            <p>
              * <strong>Scientific Truthfulness:</strong> Exposure reduction percentage is a relative atmospheric dispersion model calculation based on ambient PM2.5 and boundary layer mixing. It does not measure personal inhaled dose or biological absorption.
            </p>
            <p>{replanResult.medical_disclaimer}</p>
          </div>
        </div>
      )}

      {/* Add / Edit Activity Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <CloseIcon className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white">Add Planned Activity</h3>
            <p className="text-xs text-slate-400">
              Specify activity time, environment, and whether the timing is fixed or flexible.
            </p>

            <form onSubmit={handleSaveActivity} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">Activity Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Marina Jog, School Run, Grocery"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase text-slate-400 mb-1">Start Time (HH:MM)</label>
                  <input
                    type="time"
                    required
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-slate-400 mb-1">Duration (minutes)</label>
                  <input
                    type="number"
                    min={5}
                    max={720}
                    value={formDuration}
                    onChange={(e) => setFormDuration(parseInt(e.target.value) || 30)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">Location / Corridor</label>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="e.g. Marina Beach, Anna Nagar, T. Nagar"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="pt-2 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsOutdoor}
                    onChange={(e) => setFormIsOutdoor(e.target.checked)}
                    className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-slate-300">Activity takes place outdoors (exposed to ambient air)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsFixed}
                    onChange={(e) => setFormIsFixed(e.target.checked)}
                    className="rounded bg-slate-800 border-slate-700 text-amber-500 focus:ring-0"
                  />
                  <span className="text-slate-300">
                    <strong className="text-amber-400">Fixed time slot:</strong> Cannot be rescheduled (e.g. work or school commitment)
                  </span>
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold"
                >
                  Add to Itinerary
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
