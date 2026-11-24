"use client";

import React, { useState, useEffect } from "react";
import {
  CommunityFeedResponse,
  CommunityReportItem,
  CommunityCategory,
  ReportStatus,
} from "../types";
import {
  fetchCommunityReports,
  submitCommunityReport,
  upvoteCommunityReport,
} from "../lib/api";
import {
  RadioIcon,
  PlusIcon,
  ThumbsUpIcon,
  ShieldCheckIcon,
  ShieldAlertIcon,
  MapPinIcon,
  InfoIcon,
  CloseIcon,
  SparklesIcon,
} from "./Icons";

export function CommunityRadar() {
  const [feed, setFeed] = useState<CommunityFeedResponse | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CommunityCategory | "ALL">("ALL");
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | "ALL">("ALL");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Report modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [formTitle, setFormTitle] = useState<string>("");
  const [formCategory, setFormCategory] = useState<CommunityCategory>("waste_burning");
  const [formNeighborhood, setFormNeighborhood] = useState<string>("");
  const [formDescription, setFormDescription] = useState<string>("");
  const [formAlias, setFormAlias] = useState<string>("Chennai Resident");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmationNotice, setConfirmationNotice] = useState<string | null>(null);

  const loadFeed = async (categoryFilter?: CommunityCategory, statusFilter?: ReportStatus) => {
    setIsLoading(true);
    try {
      const res = await fetchCommunityReports(categoryFilter, statusFilter);
      setFeed(res);
    } catch (err) {
      console.error("Community feed load error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const cat = selectedCategory === "ALL" ? undefined : selectedCategory;
    const stat = selectedStatus === "ALL" ? undefined : selectedStatus;
    loadFeed(cat, stat);
  }, [selectedCategory, selectedStatus]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formNeighborhood.trim() || !formDescription.trim()) return;

    setIsSubmitting(true);
    try {
      const newReport = await submitCommunityReport({
        title: formTitle.trim(),
        category: formCategory,
        neighborhood: formNeighborhood.trim(),
        description: formDescription.trim(),
        reporter_alias: formAlias.trim() || "Anonymous Citizen",
      });

      setConfirmationNotice(`Report submitted successfully! Assigned ID ${newReport.id} with status UNVERIFIED.`);
      setIsModalOpen(false);
      // Reset form
      setFormTitle("");
      setFormNeighborhood("");
      setFormDescription("");

      // Reload feed
      const cat = selectedCategory === "ALL" ? undefined : selectedCategory;
      const stat = selectedStatus === "ALL" ? undefined : selectedStatus;
      await loadFeed(cat, stat);
    } catch (err) {
      console.error("Failed to submit report:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpvote = async (reportId: string) => {
    const updated = await upvoteCommunityReport(reportId);
    if (updated && feed) {
      setFeed({
        ...feed,
        reports: feed.reports.map((r) => (r.id === reportId ? updated : r)),
      });
    }
  };

  const categories: { id: CommunityCategory | "ALL"; label: string }[] = [
    { id: "ALL", label: "All Categories" },
    { id: "waste_burning", label: "Waste Burning" },
    { id: "industrial_emission", label: "Industrial Stacks" },
    { id: "construction_dust", label: "Construction Dust" },
    { id: "smoke_biomass", label: "Biomass Smoke" },
    { id: "traffic_congestion", label: "Traffic Soot" },
  ];

  const statuses: { id: ReportStatus | "ALL"; label: string }[] = [
    { id: "ALL", label: "All Statuses" },
    { id: "VERIFIED", label: "Verified (Official / Sensor)" },
    { id: "UNDER_REVIEW", label: "Under Review" },
    { id: "UNVERIFIED", label: "Unverified (Citizen)" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
            <RadioIcon className="w-4 h-4" />
            <span>Community Clean-Air Radar</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Citizen Ground-Level Incident Radar
          </h2>
          <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Hyper-local crowd-sourced pollution intelligence across Chennai. Log and track unauthorized waste burning, industrial fugitive emissions, and construction dust plumes in your neighborhood.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Report Pollution Incident</span>
        </button>
      </div>

      {/* Confirmation Toast */}
      {confirmationNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <ShieldCheckIcon className="w-4 h-4 text-emerald-400" />
            <span>{confirmationNotice}</span>
          </div>
          <button
            onClick={() => setConfirmationNotice(null)}
            className="text-emerald-400 hover:text-white"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Data Source & Status Integrity Callout */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3 text-xs text-slate-300">
        <InfoIcon className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <strong className="text-white">Community Data Mode:</strong>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-cyan-300 border border-slate-700">
              LOCAL_IN_MEMORY_DEMO
            </span>
          </div>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            Reports submitted by citizens are initially designated <strong className="text-amber-400">UNVERIFIED</strong>. Reports transition to <strong className="text-cyan-400">UNDER_REVIEW</strong> once corroborated by multiple nearby resident upvotes, and to <strong className="text-emerald-400">VERIFIED</strong> only when aligned with regulatory CAAQMS analyzer spikes or official inspections.
          </p>
        </div>
      </div>

      {/* Filters: Category & Status */}
      <div className="space-y-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-medium transition-colors ${
                selectedCategory === c.id
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {statuses.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedStatus(s.id)}
              className={`px-3 py-1 rounded-lg whitespace-nowrap text-[11px] font-medium transition-colors ${
                selectedStatus === s.id
                  ? "bg-slate-800 text-white border border-slate-700 font-semibold"
                  : "text-slate-500 hover:text-slate-400"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Incident Reports Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <span>Active Incident Feed ({feed?.reports.length ?? 0} Reports)</span>
          <span className="text-slate-500">Sorted by recency</span>
        </div>

        {isLoading ? (
          <div className="p-8 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400 text-xs">
            Loading incident feed...
          </div>
        ) : feed && feed.reports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {feed.reports.map((item) => {
              const isVerified = item.status === "VERIFIED";
              const isUnderReview = item.status === "UNDER_REVIEW";

              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group shadow-sm"
                >
                  <div>
                    {/* Header: Neighborhood & Status Badge */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <MapPinIcon className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="font-semibold text-slate-300">{item.neighborhood}</span>
                          {item.is_synthetic_demo && (
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                              DEMO SCENARIO
                            </span>
                          )}
                          {!item.is_synthetic_demo && (
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              CITIZEN SUBMITTED
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-white mt-1.5 group-hover:text-emerald-300 transition-colors">
                          {item.title}
                        </h4>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider shrink-0 ${
                          isVerified
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : isUnderReview
                            ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                            : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mt-2">{item.description}</p>

                    {item.verification_evidence && (
                      <div className="mt-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-emerald-400">
                        <strong>Verification Evidence:</strong> {item.verification_evidence}
                      </div>
                    )}

                    {item.status_history && item.status_history.length > 0 && (
                      <div className="mt-2 text-[10px] text-slate-500 font-mono space-y-0.5">
                        <span className="font-semibold text-slate-400">Status History:</span>
                        {item.status_history.map((hist, hIdx) => (
                          <div key={hIdx}>• {hist}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Attribution, Category, Upvotes */}
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                        {item.category_label}
                      </span>
                      <span className="text-[11px] text-slate-500">by {item.reporter_alias}</span>
                    </div>

                    <button
                      onClick={() => handleUpvote(item.id)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Confirm this incident"
                    >
                      <ThumbsUpIcon className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="font-mono text-[11px] font-semibold">{item.upvotes}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400 text-xs">
            No incident reports found matching this filter.
          </div>
        )}
      </div>

      {/* Incident Reporting Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 space-y-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <CloseIcon className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <RadioIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Report Environmental Incident</h3>
                <p className="text-xs text-slate-400">Citizen alert for Chennai clean-air awareness.</p>
              </div>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">
                  Incident Headline
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Open plastic burning behind market, dense black smoke"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase text-slate-400 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CommunityCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                  >
                    <option value="waste_burning">Municipal / Waste Burning</option>
                    <option value="industrial_emission">Industrial Stack / Odor</option>
                    <option value="construction_dust">Construction &amp; Demolition Dust</option>
                    <option value="smoke_biomass">Biomass / Leaf Burning</option>
                    <option value="traffic_congestion">Heavy Traffic Soot</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-slate-400 mb-1">
                    Locality / Landmark
                  </label>
                  <input
                    type="text"
                    required
                    value={formNeighborhood}
                    onChange={(e) => setFormNeighborhood(e.target.value)}
                    placeholder="e.g. Kodungaiyur, Velachery Bypass"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe smoke color, odor, duration, and proximity to schools, hospitals or residences..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-400 mb-1">
                  Reporter Alias (Optional)
                </label>
                <input
                  type="text"
                  value={formAlias}
                  onChange={(e) => setFormAlias(e.target.value)}
                  placeholder="e.g. Concerned Resident, Area Volunteer"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-emerald-500/50"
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
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Submit Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
