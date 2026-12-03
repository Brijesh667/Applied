/**
 * Sidebar
 * Desktop rail built from the StashUI sidebar component. The order follows
 * the reference: wordmark, Add application, routes, Ask Applied, profile.
 */
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  FileText,
  LayoutDashboard,
  Plus,
  Search,
} from "lucide-react";
import { AssistantIcon } from "../assistant/AssistantIcon.jsx";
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
  {
    to: "/dashboard",
    label: "Dashboard",
    Icon: LayoutDashboard,
  },
  {
    to: "/applications",
    label: "Applications",
    Icon: BriefcaseBusiness,
  },
  {
    to: "/jobs",
    label: "Jobs",
    Icon: Search,
  },
  {
    to: "/resumes",
    label: "Resumes",
    Icon: FileText,
  },
];

function SidebarContent() {
  const { open } = useSidebar();
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { open: openAssistant } = useAssistant();
  const navigate = useNavigate();

  const activeByHref = {
    "/dashboard": pathname === "/dashboard" || pathname === "/",
    "/applications": pathname.startsWith("/applications"),
    "/jobs": pathname.startsWith("/jobs"),
    "/resumes": pathname.startsWith("/resumes"),
  };

  const addApplication = () => navigate("/applications/new");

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

      <div className={cn("mt-6", open ? "" : "flex justify-center")}>
        <Button
          type="button"
          variant="secondary"
          onClick={addApplication}
          aria-label="Add application"
          title="Add application"
          className={cn(
            "h-10 gap-1.5 text-[13px] font-medium",
            open ? "w-full justify-center" : "size-10 p-0",
          )}
        >
          <Plus className="size-4" aria-hidden="true" />
          {open ? "Add application" : null}
        </Button>
      </div>

      <nav aria-label="Main" className="mt-5 flex flex-col gap-1">
        {links.map(({ to, label, Icon }) => {
          const isActive = activeByHref[to];
          return (
            <SidebarLink
              key={to}
              className={cn(
                isActive &&
                  "border-l-2 border-primary bg-surface/70 pl-1",
              )}
              link={{
                href: to,
                label,
                active: isActive,
                icon: (
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-[18px] shrink-0",
                      isActive ? "text-primary" : "text-ink-soft",
                    )}
                  />
                ),
              }}
            />
          );
        })}
      </nav>

      <div className="mt-3 border-t border-rule/70 pt-3">
        <Button
          type="button"
          variant="ghost"
          onClick={openAssistant}
          aria-label="Ask Applied"
          title="Ask Applied"
          className={cn(
            "h-10 gap-2.5 text-[14px] font-medium text-ink-soft hover:text-ink",
            open
              ? "w-full justify-start px-2"
              : "mx-auto flex size-10 justify-center p-0",
          )}
        >
          <AssistantIcon className="size-4" />
          {open ? "Ask Applied" : null}
        </Button>
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-6">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
          }
          title={
            theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
          }
          className={cn(
            "h-9 text-[12px] font-medium text-ink-soft hover:text-ink",
            open ? "w-full justify-start px-3" : "mx-auto w-10 justify-center px-0",
          )}
        >
          {theme === "dark" ? "Light" : "Dark"}
        </Button>

        <div className={open ? "" : "flex justify-center"}>
          <UserMenu
            variant={open ? "sidebar" : "compact"}
            menuSide="top"
          />
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(true);

  return (
    <SidebarShell open={open} setOpen={setOpen}>
      <DesktopSidebar className="relative z-10">
        <SidebarContent />
      </DesktopSidebar>
    </SidebarShell>
  );
}

export default Sidebar;
