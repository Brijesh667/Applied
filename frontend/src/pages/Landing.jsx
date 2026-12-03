/**
 * Landing page (Landing v5)
 * Public front door for Applied, rebuilt on the StashUI catalogue:
 * - resizable-navbar: full-width bar that contracts into a floating capsule
 * - container-scroll-animation: hero with a real dashboard capture
 * - bento-grid: four product surfaces
 * - stats-section: the reasoning behind the tracker
 * - faq-search: searchable questions with topic filters
 * - footer-bento: closing call to action, links and licence
 * The marketing page is always dark; the signed-in app keeps its own theme.
 */
import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { usePageMeta } from "../hooks/usePageMeta.js";
import { Logo } from "../components/ui/Logo.jsx";
import { Spinner } from "../components/ui/Spinner.jsx";
import { FaqsSection } from "../components/ui/faq-search.jsx";
import { LandingNavbar } from "../components/landing/LandingNavbar.jsx";
import { LandingHero } from "../components/landing/LandingHero.jsx";
import { LandingFeatures } from "../components/landing/LandingFeatures.jsx";
import { LandingWhy } from "../components/landing/LandingWhy.jsx";
import { LandingFooter } from "../components/landing/LandingFooter.jsx";
import { AuthDialog } from "../components/auth/AuthDialog.jsx";

export default function Landing() {
  usePageTitle("Every application. Every deadline. One place");
  usePageMeta({
    description:
      "Track job and internship applications, replies and deadlines in one list, with a 14-day deadline ruler and a dashboard that shows what needs attention.",
  });

  const { user, isLoading, isError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const hasSessionHint =
    typeof window !== "undefined" &&
    localStorage.getItem("session-hint") === "1";

  // Redirect authenticated users directly to /dashboard
  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleOpenAuth = () => {
    navigate("/login", { state: location.state });
  };

  const handleOpenRegister = () => {
    navigate("/register", { state: location.state });
  };

  // If user has a session hint and auth status is pending, show splash screen.
  // If the request fails (server down/offline), fall back to the landing page.
  if (hasSessionHint && isLoading && !isError) {
    return (
      <div
        data-theme="dark"
        className="landing-shell flex min-h-dvh flex-col items-center justify-center gap-4 bg-paper p-6 select-none"
      >
        <Logo size="lg" className="text-ink" />
        <Spinner size="md" />
      </div>
    );
  }

  return (
    <div
      id="top"
      data-theme="dark"
      className="landing-shell flex min-h-dvh flex-col bg-paper text-ink antialiased"
    >
      {/* Skip to content link */}
      <a
        href="#main"
        onClick={() => {
          const el = document.getElementById("main");
          if (el) {
            el.focus();
          }
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-primary focus:px-4 focus:py-2 focus:text-[14px] focus:font-medium focus:text-on-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:ring-offset-2 focus:select-none"
      >
        Skip to content
      </a>

      <LandingNavbar
        onOpenAuth={handleOpenAuth}
        onOpenRegister={handleOpenRegister}
      />

      <main id="main" tabIndex={-1} className="w-full flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
        <LandingHero onOpenRegister={handleOpenRegister} />
        <LandingFeatures />
        <LandingWhy />
        <FaqsSection />
      </main>

      <LandingFooter
        onOpenAuth={handleOpenAuth}
        onOpenRegister={handleOpenRegister}
      />

      <AuthDialog />
    </div>
  );
}
