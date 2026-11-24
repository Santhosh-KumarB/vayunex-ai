"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  ActiveTab,
  EnvironmentalOverview,
  StationInfo,
  HealthCheckResponse,
} from "../types";
import {
  fetchHealth,
  fetchEnvironmentalOverview,
  fetchStations,
} from "../lib/api";
import { Navbar } from "../components/Navbar";
import { EnvironmentalHero } from "../components/EnvironmentalHero";
import { MetricCards } from "../components/MetricCards";
import { StationExplorer } from "../components/StationExplorer";
import { AIPreviewCards } from "../components/AIPreviewCards";
import { FamilyGuardian } from "../components/FamilyGuardian";
import { AdaptiveReplanner } from "../components/AdaptiveReplanner";
import { ExposureTwin } from "../components/ExposureTwin";
import { CommunityRadar } from "../components/CommunityRadar";
import { DataFooter } from "../components/DataFooter";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { StationModal } from "../components/InteractiveModals";
import { JudgeDemoLauncher } from "../components/JudgeDemoLauncher";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [overview, setOverview] = useState<EnvironmentalOverview | null>(null);
  const [stations, setStations] = useState<StationInfo[]>([]);
  const [health, setHealth] = useState<HealthCheckResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Selected station modal state
  const [selectedStation, setSelectedStation] = useState<StationInfo | null>(null);

  const loadAllData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const [healthData, overviewData, stationsData] = await Promise.all([
        fetchHealth(),
        fetchEnvironmentalOverview(13.0827, 80.2707),
        fetchStations(),
      ]);

      setHealth(healthData);
      setOverview(overviewData);
      setStations(stationsData);
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAllData(false);
  }, [loadAllData]);

  const handleRefresh = () => {
    loadAllData(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Sticky Navigation */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        health={health}
        isLoading={isRefreshing || isLoading}
        onRefresh={handleRefresh}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Judge Demonstration Bar & Architecture Explainer */}
        <JudgeDemoLauncher
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onResetState={handleRefresh}
        />

        {isLoading && !overview ? (
          <LoadingSkeleton />
        ) : overview ? (
          <>
            {/* TAB: LIVE OVERVIEW (PRIMARY DASHBOARD) */}
            {activeTab === "overview" && (
              <div className="space-y-10 animate-in fade-in duration-300">
                {/* Hero Section */}
                <EnvironmentalHero
                  overview={overview}
                  onExploreStations={() => setActiveTab("stations")}
                  onOpenFamilyModal={() => setActiveTab("family")}
                  onOpenReplanModal={() => setActiveTab("replanner")}
                />

                {/* Telemetry Metric Cards */}
                <MetricCards overview={overview} />

                {/* AI Decision-Support Feature Previews with direct tab navigation */}
                <AIPreviewCards
                  onTabChange={setActiveTab}
                />

                {/* Ground Station Physical Network Explorer */}
                <StationExplorer
                  stations={stations}
                  onSelectStation={(st) => setSelectedStation(st)}
                />
              </div>
            )}

            {/* TAB: CAAQMS STATIONS */}
            {activeTab === "stations" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <StationExplorer
                  stations={stations}
                  onSelectStation={(st) => setSelectedStation(st)}
                />
              </div>
            )}

            {/* TAB: FAMILY GUARDIAN (FEATURE 1) */}
            {activeTab === "family" && (
              <FamilyGuardian overview={overview} />
            )}

            {/* TAB: ADAPTIVE REPLANNER (FEATURE 2) */}
            {activeTab === "replanner" && (
              <AdaptiveReplanner overview={overview} />
            )}

            {/* TAB: PERSONAL AIR EXPOSURE TWIN (FEATURE 3) */}
            {activeTab === "exposure" && (
              <ExposureTwin overview={overview} />
            )}

            {/* TAB: COMMUNITY CLEAN-AIR RADAR (FEATURE 4) */}
            {activeTab === "community" && (
              <CommunityRadar />
            )}
          </>
        ) : (
          <div className="p-12 text-center rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="text-lg font-bold text-white">Data Connection Initializing</div>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Connecting to VAYUNEX AI environmental telemetry backend. Click retry if telemetry is taking longer than expected.
            </p>
            <button
              onClick={() => loadAllData(false)}
              className="py-2.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs"
            >
              Retry Connection
            </button>
          </div>
        )}
      </main>

      {/* Global Transparent Data Footer */}
      <DataFooter />

      {/* Station Audit Modal */}
      <StationModal
        station={selectedStation}
        onClose={() => setSelectedStation(null)}
      />
    </div>
  );
}
