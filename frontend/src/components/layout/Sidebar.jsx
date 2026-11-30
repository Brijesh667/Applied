/**
 * Sidebar
 * Fixed desktop rail: wordmark, text-only navigation, the primary action and
 * the user profile. No icons or SVG, matching the dashboard reference.
 */
import React from "react";
import { Link, NavLink } from "react-router-dom";
import { Button } from "../ui/Button.jsx";
import { UserMenu } from "./UserMenu.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useAssistant } from "../../context/AssistantContext.jsx";
import { cn } from "../../lib/cn.js";
import { APP_NAME } from "../../lib/brand.js";

const links = [
  { to: "/dashboard", label: "Dashboard", end: true },
  { to: "/applications", label: "Applications", end: false },
  { to: "/jobs", label: "Jobs", end: false },
  { to: "/resumes", label: "Resumes", end: false },
];

export function Sidebar() {
  const { theme, toggleTheme } = useTheme();
  const { open: openAssistant } = useAssistant();

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-[264px] flex-col border-r border-rule/70 bg-sunken/60 px-5 py-6">
      <Link
        to="/dashboard"
        className="flex items-center gap-2.5 rounded-[10px] px-2 py-1.5 focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      >
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-primary text-[20px] font-bold leading-none text-on-primary">
          A
        </span>
        <span className="text-[22px] font-bold tracking-tight text-ink">
          {APP_NAME}
        </span>
      </Link>

      <nav aria-label="Main" className="mt-12 flex flex-col gap-1.5">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              cn(
                "rounded-[12px] px-4 py-3 text-[15px] font-medium transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
                isActive
                  ? "bg-gradient-to-r from-primary to-primary/55 text-on-primary shadow-[0_8px_24px_-12px_rgb(var(--glow-rgb)/0.8)]"
                  : "text-ink-soft hover:bg-surface hover:text-ink"
              )
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3 pt-6">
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
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          className="h-9 w-full justify-start px-3 text-[12px] font-medium text-ink-soft hover:text-ink"
        >
          {theme === "dark" ? "Light" : "Dark"}
        </Button>

        <UserMenu variant="sidebar" menuSide="top" />
      </div>
    </aside>
  );
}

export default Sidebar;
