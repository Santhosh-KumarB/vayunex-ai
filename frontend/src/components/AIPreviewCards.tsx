"use client";

import React from "react";
import { ActiveTab } from "../types";
import {
  UsersIcon,
  CalendarIcon,
  ActivityIcon,
  RadioIcon,
  SparklesIcon,
  ArrowRightIcon,
} from "./Icons";

interface AIPreviewCardsProps {
  onTabChange: (tab: ActiveTab) => void;
  onOpenFamilyModal?: () => void;
  onOpenReplanModal?: () => void;
}

export function AIPreviewCards({
  onTabChange,
  onOpenFamilyModal,
  onOpenReplanModal,
}: AIPreviewCardsProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">
            AI Environmental Decision Engines &amp; Community Intelligence
          </h3>
          <p className="text-xs text-slate-400">
            Four interactive environmental intelligence capabilities engineered for Chennai families.
          </p>
        </div>
        <div className="px-2.5 py-1 rounded-md text-[10px] font-semibold tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          Task 4 Active Modules
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Family Guardian */}
        <div className="p-5 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between group shadow-lg">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-105 transition-transform">
              <UsersIcon className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5 mb-1">
              <h4 className="text-sm font-bold text-white">Family Guardian</h4>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-emerald-500/20 text-emerald-300">
                Live
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
              Vulnerability-weighted exposure analysis for pediatric, geriatric, and asthmatic family profiles.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <button
              onClick={() => onTabChange("family")}
              className="w-full py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>Manage Family</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 2: Adaptive Replanner */}
        <div className="p-5 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between group shadow-lg">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3 group-hover:scale-105 transition-transform">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5 mb-1">
              <h4 className="text-sm font-bold text-white">Daily Replanner</h4>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-cyan-500/20 text-cyan-300">
                Live
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
              Shifts outdoor routines to bypass Chennai&apos;s morning thermal inversion. Preserves fixed commitments.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <button
              onClick={() => onTabChange("replanner")}
              className="w-full py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>Replan Schedule</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 3: Personal Exposure Twin */}
        <div className="p-5 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 hover:border-purple-500/40 transition-all flex flex-col justify-between group shadow-lg">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-105 transition-transform">
              <ActivityIcon className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5 mb-1">
              <h4 className="text-sm font-bold text-white">Exposure Twin</h4>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-purple-500/20 text-purple-300">
                Live
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
              Inhaled dose estimator based on minute ventilation (m³/h), exertion intensity, and indoor attenuation.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <button
              onClick={() => onTabChange("exposure")}
              className="w-full py-2 px-3 rounded-xl bg-purple-500 hover:bg-purple-600 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>View Inhaled Dose</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 4: Community Clean-Air Radar */}
        <div className="p-5 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between group shadow-lg">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-3 group-hover:scale-105 transition-transform">
              <RadioIcon className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-1.5 mb-1">
              <h4 className="text-sm font-bold text-white">Community Radar</h4>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-amber-500/20 text-amber-300">
                Live
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
              Citizen-reported incident feed for waste burning, construction dust, and industrial stack emissions.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <button
              onClick={() => onTabChange("community")}
              className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>Open Radar Feed</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
