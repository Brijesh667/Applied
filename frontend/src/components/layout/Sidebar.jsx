/**
 * Sidebar
 * Desktop rail built from the StashUI sidebar primitive. It starts as a
 * compact text rail and widens on hover to reveal the route names.
 */
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../ui/Button.jsx";
import { UserMenu } from "./UserMenu.jsx";
import {
  Sidebar as SidebarShell,
  DesktopSidebar,
  SidebarLink,
  useSidebar,
} from "../ui/sidebar.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useAssistant } from "../../context/AssistantContext.jsx";
import { cn } from "../../lib/cn.js";
import { APP_NAME } from "../../lib/brand.js";

const links = [
  { to: "/dashboard", label: "Dashboard", token: "D", end: true },
  { to: "/applications", label: "Applications", token: "A", end: false },
  { to: "/jobs", label: "Jobs", token: "J", end: false },
  { to: "/resumes", label: "Resumes", token: "R", end: false },
];

function NavToken({ letter, active }) {
  return (
    <span
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-[9px] border text-[11px] font-semibold",
        active
          ? "border-primary bg-primary text-on-primary"
          : "border-rule bg-surface text-ink-soft",
      )}
    >
      {letter}
    </span>
  );
}

function SidebarContent() {
  const { open } = useSidebar();
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { open: openAssistant } = useAssistant();

  const isApplicationsActive = pathname.startsWith("/applications");
  const isJobsActive = pathname.startsWith("/jobs");
  const isResumesActive = pathname.startsWith("/resumes");
  const isDashboardActive = pathname === "/dashboard" || pathname === "/";

  const activeByHref = {
    "/dashboard": isDashboardActive,
    "/applications": isApplicationsActive,
    "/jobs": isJobsActive,
    "/resumes": isResumesActive,
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <Link
        to="/dashboard"
        className={cn(
          "flex h-10 items-center rounded-[10px] outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
          open ? "gap-2.5 px-1.5" : "justify-center",
        )}
      >
        <span
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary text-[19px] font-bold leading-none text-on-primary"
        >
          A
        </span>
        <span className="sr-only">Applied dashboard</span>
        {open && (
          <span className="truncate text-[21px] font-bold tracking-tight text-ink">
            {APP_NAME}
          </span>
        )}
      </Link>

      <nav aria-label="Main" className="mt-9 flex flex-col gap-1">
        {links.map((link) => (
          <SidebarLink
            key={link.to}
            link={{
              href: link.to,
              label: link.label,
              active: activeByHref[link.to],
              icon: (
                <NavToken
                  letter={link.token}
                  active={activeByHref[link.to]}
                />
              ),
            }}
          />
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-2 pt-6">
        {open ? (
          <>
            <Button
              className="h-10 w-full text-[14px] font-medium"
              onClick={openAssistant}
              variant="secondary"
            >
              Ask Applied
            </Button>

            <Link to="/applications/new" className="block">
              <Button className="h-11 w-full text-[15px] font-semibold">
                Add application
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              className="h-9 w-full justify-start px-3 text-[12px] font-medium text-ink-soft hover:text-ink"
            >
              {theme === "dark" ? "Light" : "Dark"}
            </Button>

            <UserMenu variant="sidebar" menuSide="top" />
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={openAssistant}
              aria-label="Ask Applied"
              title="Ask Applied"
              className="flex h-10 w-full items-center justify-center rounded-[9px] border border-rule bg-surface text-[10px] font-medium text-ink transition-colors hover:bg-sunken focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              Ask
            </button>

            <Link
              to="/applications/new"
              aria-label="Add application"
              title="Add application"
              className="flex h-10 w-full items-center justify-center rounded-[9px] bg-primary text-[10px] font-semibold text-on-primary transition-colors hover:bg-primary-hover focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              Add
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              title={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              className="flex h-9 w-full items-center justify-center rounded-[9px] text-[10px] font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>

            <div className="flex justify-center">
              <UserMenu variant="compact" menuSide="top" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(true);

  return (
    <SidebarShell open={open} setOpen={setOpen}>
      <DesktopSidebar>
        <SidebarContent />
      </DesktopSidebar>
    </SidebarShell>
  );
}

export default Sidebar;
