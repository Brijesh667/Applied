/**
 * AppShell
 * Desktop: fixed text-only sidebar with the primary action and profile.
 * Mobile: the existing top bar and bottom navigation.
 */
import React, { lazy, Suspense, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { TopBar } from "./TopBar.jsx";
import { Sidebar } from "./Sidebar.jsx";
import { BottomNav } from "./BottomNav.jsx";
import { RouteEffects } from "./RouteEffects.jsx";
import { InteractiveGridPattern } from "../ui/interactive-grid-pattern.jsx";
import { usePageMeta } from "../../hooks/usePageMeta.js";
import {
  AssistantProvider,
  useAssistant,
} from "../../context/AssistantContext.jsx";
import { AssistantLauncher } from "../assistant/AssistantLauncher.jsx";

const AssistantPanel = lazy(() =>
  import("../assistant/AssistantPanel.jsx").then((module) => ({
    default: module.AssistantPanel,
  })),
);

function AssistantPanelHost() {
  const { isOpen } = useAssistant();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (isOpen) setLoaded(true);
  }, [isOpen]);

  // Keep the sheet mounted after the first open so its closing animation can
  // finish instead of disappearing on the same frame.
  if (!loaded) return null;

  return (
    <Suspense fallback={null}>
      <AssistantPanel />
    </Suspense>
  );
}

export function AppShell() {
  usePageMeta({ noindex: true });
  const location = useLocation();

  return (
    <AssistantProvider>
      <div className="relative flex min-h-dvh bg-paper text-ink antialiased">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden dark:block"
        >
          <InteractiveGridPattern
            width={56}
            height={56}
            squares={[40, 24]}
            className="opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_78%)]"
          />
        </div>

        <a
          href="#main"
          onClick={() => {
            const el = document.getElementById("main");
            if (el) el.focus();
          }}
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-ink focus:px-4 focus:py-2 focus:text-[14px] focus:font-medium focus:text-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus:select-none"
        >
          Skip to content
        </a>

        <RouteEffects />
        <Sidebar />

        <div className="relative z-10 flex min-h-dvh min-w-0 flex-1 flex-col">
          <div className="lg:hidden">
            <TopBar />
          </div>

          <main
            id="main"
            tabIndex={-1}
            className="page-viewport flex-1 overflow-x-clip pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0"
          >
            <div key={location.pathname} className="page-enter">
              <Outlet />
            </div>
          </main>
        </div>

        <BottomNav />
      </div>
      <AssistantPanelHost />
      <AssistantLauncher />
    </AssistantProvider>
  );
}

export default AppShell;
