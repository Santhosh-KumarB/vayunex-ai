"use client";

import React from "react";

export function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Hero Skeleton */}
      <div className="h-72 rounded-3xl bg-slate-900 border border-slate-800 p-8 flex flex-col justify-between">
        <div className="flex justify-between items-center">
          <div className="h-6 w-48 bg-slate-800 rounded-lg" />
          <div className="h-6 w-32 bg-slate-800 rounded-lg" />
        </div>
        <div className="space-y-3">
          <div className="h-16 w-36 bg-slate-800 rounded-xl" />
          <div className="h-4 w-72 bg-slate-800 rounded-lg" />
        </div>
        <div className="h-10 w-full bg-slate-800/60 rounded-xl" />
      </div>

      {/* Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-48 rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-4">
            <div className="flex justify-between">
              <div className="h-4 w-20 bg-slate-800 rounded" />
              <div className="h-4 w-12 bg-slate-800 rounded" />
            </div>
            <div className="h-10 w-24 bg-slate-800 rounded-lg" />
            <div className="h-12 w-full bg-slate-800/40 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
