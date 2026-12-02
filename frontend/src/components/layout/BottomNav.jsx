/**
 * BottomNav
 * Mobile / tablet navigation built from the StashUI bottom-navigation
 * primitive. Text-only items, no central accessory or icon button.
 */
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "../../lib/cn.js";
import {
  BottomNavigation,
  BottomNavigationHighlight,
  BottomNavigationHighlightItem,
  BottomNavigationItem,
  BottomNavigationLabel,
} from "../ui/bottom-navigation.jsx";

const ITEMS = [
  {
    value: "dashboard",
    to: "/dashboard",
    label: "Dashboard",
    prefetch: () => import("../../pages/Dashboard.jsx"),
  },
  {
    value: "add",
    to: "/applications/new",
    label: "Add",
    prefetch: () => import("../../pages/ApplicationForm.jsx"),
  },
  {
    value: "applications",
    to: "/applications",
    label: "Applications",
    prefetch: () => import("../../pages/Applications.jsx"),
  },
  {
    value: "jobs",
    to: "/jobs",
    label: "Jobs",
    prefetch: () => import("../../pages/Jobs.jsx"),
  },
  {
    value: "resumes",
    to: "/resumes",
    label: "Resumes",
    prefetch: () => import("../../pages/Resumes.jsx"),
  },
];

export function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const activeValue =
    pathname === "/dashboard" || pathname === "/"
      ? "dashboard"
      : pathname === "/applications/new"
        ? "add"
        : pathname.startsWith("/applications")
          ? "applications"
          : pathname.startsWith("/jobs")
            ? "jobs"
            : pathname.startsWith("/resumes")
              ? "resumes"
              : "";

  return (
    <BottomNavigation
      value={activeValue}
      scrollBehavior="none"
      aria-label="Mobile navigation"
      className="fixed right-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 z-40 rounded-[18px] border border-rule bg-surface p-1 shadow-[0_16px_36px_-24px_rgb(0_0_0_/_0.65)] md:hidden"
    >
      <BottomNavigationHighlight className="absolute inset-0 rounded-[13px] bg-primary-soft">
        <div className="flex w-full items-stretch gap-0.5">
          {ITEMS.map((item) => {
            const isActive = activeValue === item.value;
            return (
              <BottomNavigationItem
                key={item.value}
                value={item.value}
                href={item.to}
                onMouseEnter={item.prefetch}
                onTouchStart={item.prefetch}
                onFocus={item.prefetch}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  ) {
                    return;
                  }
                  event.preventDefault();
                  navigate(item.to);
                }}
                className="group relative flex h-11 min-w-0 flex-1 items-center justify-center rounded-[13px] px-1 text-center no-underline outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
              >
                <BottomNavigationHighlightItem
                  value={item.value}
                  className="flex h-full w-full items-center justify-center rounded-[13px]"
                >
                  <BottomNavigationLabel
                    className={cn(
                      "whitespace-nowrap text-[9px] leading-[12px] font-medium tracking-[-0.01em] transition-colors sm:text-[10px] sm:leading-[13px]",
                      isActive
                        ? "text-ink"
                        : "text-ink-soft group-hover:text-ink",
                    )}
                  >
                    {item.label}
                  </BottomNavigationLabel>
                </BottomNavigationHighlightItem>
              </BottomNavigationItem>
            );
          })}
        </div>
      </BottomNavigationHighlight>
    </BottomNavigation>
  );
}

export default BottomNav;
