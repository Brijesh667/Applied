/**
 * Dashboard
 * Violet command center:
 * - Greeting
 * - 5 KPI cards (no icons)
 * - Deadline ruler (2/3) + status donut & reply bars (1/3)
 * - Needs attention (2/3) + recent applications (1/3)
 */
import React from "react";
import { useStats } from "../hooks/useStats.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useAuth } from "../context/AuthContext.jsx";
import { PageContainer } from "../components/layout/PageContainer.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { DashboardSkeleton } from "../components/dashboard/DashboardSkeleton.jsx";
import { OverviewStrip } from "../components/dashboard/OverviewStrip.jsx";
import { DeadlineRuler } from "../components/dashboard/DeadlineRuler.jsx";
import { NeedsAttention } from "../components/dashboard/NeedsAttention.jsx";
import { StatusBreakdown } from "../components/dashboard/StatusBreakdown.jsx";
import { RepliesByType } from "../components/dashboard/RepliesByType.jsx";
import { RecentApplications } from "../components/dashboard/RecentApplications.jsx";

function greetingForHour(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  usePageTitle("Dashboard");
  const { user } = useAuth();
  const { data: stats, isLoading, isError, error, refetch } = useStats();
  const firstName = user?.name?.split(" ")[0] || "there";
  const greeting = greetingForHour(new Date().getHours());

  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink md:text-[36px]">
          {greeting}, {firstName}
        </h1>
        <p className="mt-2 text-[15px] leading-[1.5] text-ink-soft">
          Here is what needs your attention today.
        </p>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError ? (
        <div className="py-12">
          <ErrorState
            title="Couldn't load dashboard"
            message={error?.message || "An unexpected error occurred."}
            onRetry={refetch}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <OverviewStrip stats={stats} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 min-w-0">
              <DeadlineRuler deadlines={stats?.deadlines?.next14 || []} />
            </div>

            <div className="space-y-6 min-w-0">
              <StatusBreakdown
                byStatus={stats?.byStatus}
                total={stats?.total ?? 0}
              />
              <RepliesByType repliesByType={stats?.repliesByType} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 min-w-0">
              <NeedsAttention
                attention={stats?.attention}
                attentionTotal={stats?.attentionTotal}
                deadlines={stats?.deadlines}
              />
            </div>
            <div className="min-w-0">
              <RecentApplications />
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
