/**
 * DashboardSkeleton
 * Matches the violet dashboard: KPI strip, ruler + status/replies, attention
 * table and recent applications.
 */
import React from "react";
import { Skeleton } from "../ui/Skeleton.jsx";
import { cn } from "../../lib/cn.js";

export function DashboardSkeleton({ className = "" }) {
  return (
    <div className={cn("space-y-6", className)} aria-label="Loading dashboard">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "relative overflow-hidden rounded-[16px] border border-rule/80 bg-surface p-5 min-h-[128px] flex flex-col justify-between",
              i === 4 && "col-span-2 md:col-span-1"
            )}
          >
            <Skeleton className="h-9 w-16" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-4 w-56" />
            </div>
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 14 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-[8px]" />
            ))}
          </div>
          <Skeleton className="h-[132px] w-full rounded-[10px]" />
        </div>

        <div className="space-y-6">
          <div className="rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 space-y-4">
            <Skeleton className="h-6 w-40" />
            <div className="flex items-center gap-5">
              <Skeleton className="size-[132px] rounded-full" />
              <div className="flex-1 space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </div>
            </div>
          </div>
          <div className="rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 space-y-3">
            <Skeleton className="h-6 w-36" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-2 flex-1 rounded-full" />
                <Skeleton className="h-4 w-6" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 space-y-2">
          <div className="flex items-center justify-between pb-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-20" />
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 py-3 border-b border-rule/50 last:border-0">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-8 w-28 rounded-lg" />
            </div>
          ))}
        </div>
        <div className="rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 space-y-3">
          <Skeleton className="h-6 w-40" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-3 py-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-14" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DashboardSkeleton;
