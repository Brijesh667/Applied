/**
 * RecentApplications component
 * Shows the latest 5 applications on the Dashboard:
 * - Header: "Recent applications" with "View all" link -> /applications
 * - Each row links to /applications/:id with hover state
 * - Left: company name and role in one line
 * - Right: plain coloured status text (no chip)
 * - Empty state: "Start your first application." + "Add application" button
 */
import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { applicationsApi } from "../../api/endpoints.js";
import { queryKeys } from "../../api/queryKeys.js";
import { useCardFx } from "../../hooks/useCardFx.js";
import { STATUS_LABELS } from "../../lib/constants.js";
import { Skeleton } from "../ui/Skeleton.jsx";
import { Button } from "../ui/Button.jsx";
import { cn } from "../../lib/cn.js";

export function RecentApplications({ className = "" }) {
  const { cardRef, handlers } = useCardFx({ tilt: true, glow: true });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.applications.list({ limit: 5, sort: "latest" }),
    queryFn: () => applicationsApi.list({ limit: 5, sort: "latest" }),
  });

  const applications = data?.applications || [];

  return (
    <div
      ref={cardRef}
      {...handlers}
      className={cn(
        "card-fx card-fx-tilt rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 select-none flex flex-col",
        className
      )}
      role="region"
      aria-label="Recent applications"
    >
      <div className="relative z-10 flex flex-col h-full">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-rule/60 pb-3">
        <h2 className="min-w-0 text-[20px] leading-[26px] font-bold text-ink sm:text-[22px] sm:leading-[28px]">
          Recent applications
        </h2>
        <Link
          to="/applications"
          className="ml-auto shrink-0 rounded-[4px] text-[14px] leading-[20px] font-semibold text-ink hover:underline focus:outline-none focus-visible:outline-2 focus-visible:outline-ink"
        >
          View all
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3 py-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 py-2.5 border-b border-rule/40 last:border-b-0"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="h-4 w-16 shrink-0" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="py-6 text-center text-ink-soft text-[14px]">
          <p>Couldn&apos;t load recent applications.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 text-ink underline font-medium hover:opacity-80 cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : applications.length === 0 ? (
        <div className="py-8 sm:py-10 text-center flex flex-col items-center justify-center">
          <p className="text-[14px] leading-[20px] text-ink-soft mb-4">
            Start your first application.
          </p>
          <Link
            to="/applications/new"
            className="inline-flex"
          >
            <Button size="sm">Add application</Button>
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-rule/60 list-none p-0 m-0">
          {applications.map((app) => (
            <li key={app._id}>
              <Link
                to={`/applications/${app._id}`}
                title={`${app.companyName} — ${app.role}`}
                className="group flex min-w-0 items-center justify-between gap-4 rounded-[8px] px-2 py-3 -mx-2 transition-colors hover:bg-sunken/40 focus:outline-none focus-visible:outline-2 focus-visible:outline-ink"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold leading-[20px] text-ink group-hover:underline">
                    {app.companyName}
                  </p>
                  <p className="mt-0.5 truncate text-[13px] leading-[18px] text-ink-soft">
                    {app.role}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-[12px] font-medium",
                    app.status === "offer"
                      ? "text-status-offer-fg"
                      : app.status === "rejected"
                      ? "text-status-rejected-fg"
                      : app.status === "in-process"
                      ? "text-status-in-process-fg"
                      : "text-status-applied-fg"
                  )}
                >
                  {STATUS_LABELS[app.status] || app.status}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  );
}

export default RecentApplications;
