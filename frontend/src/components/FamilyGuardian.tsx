"use client";

import React, { useState } from "react";
import {
  FamilyMemberProfile,
  AIRecommendationResponse,
  EnvironmentalOverview,
  FamilyRole,
  SensitivityLevel,
} from "../types";
import { fetchFamilyAdvice } from "../lib/api";
import {
  UsersIcon,
  ShieldCheckIcon,
  ShieldAlertIcon,
  SparklesIcon,
  PlusIcon,
  TrashIcon,
  EditIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  InfoIcon,
  CloseIcon,
} from "./Icons";

interface FamilyGuardianProps {
  overview: EnvironmentalOverview;
}

const DEFAULT_MEMBERS: FamilyMemberProfile[] = [
  {
    id: "mem-aarav",
    name: "Aarav",
    role: "child",
    age: 7,
    vulnerability_tags: ["asthma", "developing_lungs"],
    baseline_sensitivity: "high",
    activity_preference: "Morning school playground & soccer (08:30 AM)",
  },
  {
    id: "mem-priya",
    name: "Priya",
    role: "adult",
    age: 34,
    vulnerability_tags: ["active_runner", "daily_transit"],
    baseline_sensitivity: "moderate",
    activity_preference: "Early morning cardio running on Marina promenade (06:45 AM)",
  },
  {
    id: "mem-ramanathan",
    name: "Ramanathan",
    role: "elderly",
    age: 68,
    vulnerability_tags: ["cardiovascular_sensitivity", "hypertension"],
    baseline_sensitivity: "high",
    activity_preference: "Neighbourhood garden morning walk (07:15 AM)",
  },
];

export function FamilyGuardian({ overview }: FamilyGuardianProps) {
  const [members, setMembers] = useState<FamilyMemberProfile[]>(DEFAULT_MEMBERS);
  const [selectedMemberId, setSelectedMemberId] = useState<string>(DEFAULT_MEMBERS[0].id);
  const [plannedActivity, setPlannedActivity] = useState<string>(DEFAULT_MEMBERS[0].activity_preference || "Outdoor activity");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [advisory, setAdvisory] = useState<AIRecommendationResponse | null>(null);

  // Modal state for Add/Edit Member
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingMember, setEditingMember] = useState<FamilyMemberProfile | null>(null);

  // Form fields
  const [formName, setFormName] = useState<string>("");
  const [formRole, setFormRole] = useState<FamilyRole>("child");
  const [formAge, setFormAge] = useState<number>(8);
  const [formTags, setFormTags] = useState<string>("asthma, seasonal_allergy");
  const [formSensitivity, setFormSensitivity] = useState<SensitivityLevel>("moderate");
  const [formActivity, setFormActivity] = useState<string>("School sports");

  const selectedMember = members.find((m) => m.id === selectedMemberId) || members[0];
  const pm25 = overview.air_quality.pm2_5 ?? 38.5;
  const isHighRiskHousehold = members.some((m) => m.baseline_sensitivity === "high" || m.baseline_sensitivity === "critical");

  const handleOpenAddModal = () => {
    setEditingMember(null);
    setFormName("");
    setFormRole("child");
    setFormAge(8);
    setFormTags("asthma, developing_lungs");
    setFormSensitivity("moderate");
    setFormActivity("Outdoor park play");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (member: FamilyMemberProfile) => {
    setEditingMember(member);
    setFormName(member.name);
    setFormRole(member.role);
    setFormAge(member.age || 30);
    setFormTags(member.vulnerability_tags.join(", "));
    setFormSensitivity(member.baseline_sensitivity);
    setFormActivity(member.activity_preference || "Outdoor activity");
    setIsModalOpen(true);
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const tags = formTags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);

    if (editingMember) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingMember.id
            ? {
                ...m,
                name: formName.trim(),
                role: formRole,
                age: formAge,
                vulnerability_tags: tags,
                baseline_sensitivity: formSensitivity,
                activity_preference: formActivity.trim(),
              }
            : m
        )
      );
    } else {
      const newMember: FamilyMemberProfile = {
        id: `mem-${Date.now()}`,
        name: formName.trim(),
        role: formRole,
        age: formAge,
        vulnerability_tags: tags,
        baseline_sensitivity: formSensitivity,
        activity_preference: formActivity.trim(),
      };
      setMembers((prev) => [...prev, newMember]);
      setSelectedMemberId(newMember.id);
      setPlannedActivity(newMember.activity_preference || "Outdoor activity");
    }

    setIsModalOpen(false);
  };

  const handleDeleteMember = (id: string) => {
    if (members.length <= 1) return; // Retain at least 1 member
    const updated = members.filter((m) => m.id !== id);
    setMembers(updated);
    if (selectedMemberId === id) {
      setSelectedMemberId(updated[0].id);
      setPlannedActivity(updated[0].activity_preference || "Outdoor activity");
    }
  };

  const handleMemberSelect = (member: FamilyMemberProfile) => {
    setSelectedMemberId(member.id);
    setPlannedActivity(member.activity_preference || "Outdoor activity");
    setAdvisory(null);
  };

  const handleGenerateAdvisory = async () => {
    if (!selectedMember) return;
    setIsLoading(true);
    try {
      const res = await fetchFamilyAdvice({
        family_member: selectedMember,
        location: "Chennai",
        latitude: overview.target_coordinates.latitude,
        longitude: overview.target_coordinates.longitude,
        planned_activity: plannedActivity,
        time_of_day: "morning",
      });
      setAdvisory(res);
    } catch (err) {
      console.error("Family advisory request failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
            <UsersIcon className="w-4 h-4" />
            <span>Family Guardian Intelligence</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Household Environmental Protection Plan
          </h2>
          <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Multi-profile vulnerability modeling tailored for Chennai families. Protects developing pediatric lung tissue and sensitive cardiovascular systems against diurnal particulate peaks.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add Family Member</span>
        </button>
      </div>

      {/* Household-Level Air Defense Shield Plan */}
      <div className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheckIcon className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Household Protection Status: {isHighRiskHousehold ? "Active Shield Mode" : "Standard Guidance"}
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Current Chennai Model PM2.5: <strong className="text-emerald-400">{pm25.toFixed(1)} µg/m³</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold">1. Window Management</span>
            <p className="text-slate-300">
              Seal street-facing windows during morning inversion (06:00 – 08:30 IST).
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold">2. Clean Air Window</span>
            <p className="text-slate-300">
              Optimal cross-ventilation corridor: 14:30 – 17:30 IST (Sea breeze mixing).
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold">3. HEPA Circulation</span>
            <p className="text-slate-300">
              Run air filtration units on medium in children&apos;s and seniors&apos; bedrooms.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold">4. Transit Masking</span>
            <p className="text-slate-300">
              N95 / FFP2 respirators recommended on arterial roads (Anna Salai, GST Road).
            </p>
          </div>
        </div>
      </div>

      {/* Data Privacy & Synthetic Profile Disclosure */}
      <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <InfoIcon className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            <strong>Synthetic Demonstration Profiles:</strong> All pre-loaded profiles (Aarav, Priya, Ramanathan) are synthetic placeholders. No real health diagnoses are required or stored in browser storage.
          </span>
        </div>
        <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-emerald-400 border border-slate-700">
          DPDP Aligned
        </span>
      </div>

      {/* Main Grid: Family Member Profiles + Active Member Advisor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Member Profile Cards */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            <span>Household Profiles ({members.length})</span>
            <span className="text-[11px] text-slate-500">Click to focus advisory</span>
          </div>

          {members.map((member) => {
            const isSelected = member.id === selectedMemberId;
            return (
              <div
                key={member.id}
                onClick={() => handleMemberSelect(member)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-slate-900 border-emerald-500/50 shadow-md ring-1 ring-emerald-500/30"
                    : "bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/90"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        member.role === "child"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : member.role === "elderly"
                          ? "bg-cyan-500/20 text-cyan-300"
                          : "bg-purple-500/20 text-purple-300"
                      }`}
                    >
                      {member.name.slice(0, 1)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{member.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono bg-slate-800 text-slate-400 border border-slate-700">
                          {member.role} ({member.age || "?"}y)
                        </span>
                        <span className="px-1.5 py-0.2 text-[9px] font-mono rounded bg-slate-800 text-emerald-400 border border-slate-700/80">
                          DEMO
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Sensitivity: <strong className="text-slate-300 capitalize">{member.baseline_sensitivity}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEditModal(member);
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                      title="Edit member"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </button>
                    {members.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMember(member.id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition-colors"
                        title="Remove member"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {member.vulnerability_tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded text-[10px] bg-slate-950/80 text-emerald-400 border border-slate-800 font-mono"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                {member.activity_preference && (
                  <p className="text-[11px] text-slate-400 italic mt-2 truncate">
                    &ldquo;{member.activity_preference}&rdquo;
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Member-Specific Environmental Advisory */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Target Profile
                </span>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>{selectedMember.name}</span>
                  <span className="text-xs font-mono font-normal text-emerald-400">
                    ({selectedMember.role.toUpperCase()})
                  </span>
                </h3>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  selectedMember.baseline_sensitivity === "high" || selectedMember.baseline_sensitivity === "critical"
                    ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                    : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                }`}
              >
                Sensitivity: {selectedMember.baseline_sensitivity.toUpperCase()}
              </span>
            </div>

            {/* Planned Activity Input */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Planned Activity / Exposure Scenario
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={plannedActivity}
                  onChange={(e) => setPlannedActivity(e.target.value)}
                  placeholder="e.g. Morning school run, cycling, evening jog..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                />
                <button
                  onClick={handleGenerateAdvisory}
                  disabled={isLoading}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 disabled:opacity-50 shrink-0"
                >
                  <SparklesIcon className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                  <span>{isLoading ? "Consulting Engine..." : "Analyze Exposure"}</span>
                </button>
              </div>
            </div>

            {/* Advisory Display */}
            {advisory ? (
              <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-4 animate-in fade-in duration-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        advisory.urgency === "critical"
                          ? "bg-red-500/20 text-red-300 border border-red-500/30"
                          : advisory.urgency === "high"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      }`}
                    >
                      Urgency: {advisory.urgency}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      Confidence: {Math.round(advisory.confidence * 100)}%
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                      advisory.engine_type === "GEMINI_LIVE"
                        ? "bg-purple-500/10 text-purple-300 border border-purple-500/30"
                        : "bg-cyan-500/10 text-cyan-300 border border-cyan-500/30"
                    }`}
                  >
                    Engine: {advisory.engine_type}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-white">{advisory.title}</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{advisory.summary}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                  <span className="text-xs font-bold text-emerald-400">Recommended Action:</span>
                  <p className="text-xs text-slate-200 leading-relaxed">{advisory.recommended_action}</p>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-slate-400 font-semibold">Scientific & Meteorological Rationale:</span>
                  <p className="text-slate-300 leading-relaxed text-[11px]">{advisory.scientific_reason}</p>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-slate-400 font-semibold">Anticipated Protection Benefit:</span>
                  <p className="text-emerald-400/90 text-[11px] font-medium">{advisory.expected_benefit}</p>
                </div>

                {advisory.assumptions && advisory.assumptions.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Modeling Assumptions:</span>
                    <ul className="list-disc list-inside text-[10px] text-slate-400 space-y-0.5">
                      {advisory.assumptions.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {advisory.limitations && advisory.limitations.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Known Limitations:</span>
                    <ul className="list-disc list-inside text-[10px] text-slate-400 space-y-0.5">
                      {advisory.limitations.map((l, idx) => (
                        <li key={idx}>{l}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 italic space-y-1">
                  <p>
                    * <strong>Non-Guaranteed Health Notice:</strong> Environmental decision-support recommendations aim to reduce ambient inhalation windows; they do not guarantee clinical health protection or eliminate biological respiratory risks.
                  </p>
                  <p>{advisory.medical_disclaimer}</p>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-slate-950/40 border border-slate-800 text-slate-400 space-y-2">
                <SparklesIcon className="w-6 h-6 text-emerald-400 mx-auto" />
                <p className="text-xs">
                  Click &ldquo;Analyze Exposure&rdquo; to evaluate real-time pollution risk and atmospheric mixing for {selectedMember.name}.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Family Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <CloseIcon className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white">
              {editingMember ? "Edit Family Profile" : "Add Demo Family Member"}
            </h3>
            <p className="text-xs text-slate-400">
              Profiles are synthetic and stored in session memory. Do not enter real medical diagnoses.
            </p>

            <form onSubmit={handleSaveMember} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Aarav, Meera"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase text-slate-400 mb-1">Role Tier</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as FamilyRole)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                  >
                    <option value="child">Child (0-17)</option>
                    <option value="adult">Adult (18-64)</option>
                    <option value="elderly">Elderly (65+)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-slate-400 mb-1">Age</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={formAge}
                    onChange={(e) => setFormAge(parseInt(e.target.value) || 0)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">
                  Vulnerability Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="e.g. asthma, developing_lungs, active_runner"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">Baseline Sensitivity</label>
                <select
                  value={formSensitivity}
                  onChange={(e) => setFormSensitivity(e.target.value as SensitivityLevel)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                >
                  <option value="low">Low (General healthy resistance)</option>
                  <option value="moderate">Moderate (Standard urban sensitivity)</option>
                  <option value="high">High (Elevated respiratory risk)</option>
                  <option value="critical">Critical (Severe pre-existing condition)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">Activity Preference</label>
                <input
                  type="text"
                  value={formActivity}
                  onChange={(e) => setFormActivity(e.target.value)}
                  placeholder="e.g. Morning playground, cycling, office commute"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold"
                >
                  {editingMember ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
