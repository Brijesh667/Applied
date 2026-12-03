/**
 * AuthPage
 * Dedicated login / signup page (not the in-app dialog).
 * Left: form on the violet stage with a way back to the landing page.
 * Right: a branded gradient panel with the product promise and three facts.
 * The old URL-driven AuthDialog remains for session-expiry prompts and legacy
 * `/?auth=login` links.
 */
import React, { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { Logo } from "../components/ui/Logo.jsx";
import { Spinner } from "../components/ui/Spinner.jsx";
import { InteractiveGridPattern } from "../components/ui/interactive-grid-pattern.jsx";
import { LoginForm } from "../components/auth/LoginForm.jsx";
import { RegisterForm } from "../components/auth/RegisterForm.jsx";

const BENEFITS = [
  {
    title: "The 14-day ruler",
    copy: "Every pending deadline on one timeline. Pick a day and see the agenda.",
  },
  {
    title: "One list, no spreadsheet",
    copy: "Company, role, pay, platform and replies stay in one record.",
  },
  {
    title: "Status follows replies",
    copy: "Log an assessment, interview or offer — the application updates itself.",
  },
];

export default function AuthPage({ mode = "login" }) {
  const isLogin = mode === "login";
  usePageTitle(isLogin ? "Sign in" : "Create account");

  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const hasSessionHint =
    typeof window !== "undefined" &&
    localStorage.getItem("session-hint") === "1";
  const from = location.state?.from?.pathname || "/dashboard";
  const initialEmail = location.state?.email || "";

  useEffect(() => {
    if (user) navigate(from, { replace: true });
  }, [user, navigate, from]);

  const handleSuccess = () => {
    navigate(from, { replace: true });
  };

  const switchMode = (email = "") => {
    navigate(isLogin ? "/register" : "/login", {
      state: { email },
      replace: false,
    });
  };

  if (isLoading && hasSessionHint) {
    return (
      <div
        data-theme="dark"
        className="flex min-h-dvh items-center justify-center gap-4 bg-paper p-6 text-ink"
      >
        <Logo size="lg" />
        <Spinner size="md" />
      </div>
    );
  }

  return (
    <div
      data-theme="dark"
      className="auth-page min-h-dvh bg-paper text-ink antialiased"
    >
      <div className="grid min-h-dvh lg:grid-cols-[1.06fr_0.94fr]">
        <main
          id="main"
          className="auth-form-panel relative flex min-h-dvh flex-col px-5 py-6 sm:px-10 lg:px-14 lg:py-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <InteractiveGridPattern
              width={48}
              height={48}
              squares={[32, 32]}
              className="opacity-50 [mask-image:radial-gradient(ellipse_at_top_left,black_10%,transparent_75%)]"
            />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-[6px] text-[13px] font-medium text-ink-soft transition-colors hover:text-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              <span aria-hidden="true">←</span>
              Back
            </Link>
            <Link
              to="/"
              className="lg:hidden"
              aria-label="Applied landing page"
            >
              <Logo size="md" />
            </Link>
          </div>

          <div className="relative z-10 flex flex-1 items-start pt-14 pb-10 sm:pt-20 lg:pt-24">
            <div className="page-enter mx-auto w-full max-w-[440px]">
              <h1 className="font-display text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[46px]">
                {isLogin ? "Welcome back" : "Create your account"}
              </h1>
              <p className="mt-4 text-[15px] leading-[1.6] text-ink-soft">
                {isLogin
                  ? "Sign in to continue to your applications, replies and deadlines."
                  : "Log your first application and put the next 14 days on one ruler."}
              </p>

              <div className="mt-8">
                {isLogin ? (
                  <LoginForm
                    initialEmail={initialEmail}
                    onSuccess={handleSuccess}
                    onSwitchToRegister={() => switchMode()}
                    switchHref="/register"
                  />
                ) : (
                  <RegisterForm
                    onSuccess={handleSuccess}
                    onSwitchToLogin={(email) => switchMode(email)}
                    switchHref="/login"
                  />
                )}
              </div>
            </div>
          </div>
        </main>

        <aside className="auth-panel relative m-3 hidden overflow-hidden rounded-[26px] border border-rule/30 p-9 lg:flex lg:flex-col lg:p-11">
          <div aria-hidden="true" className="auth-dots absolute inset-0" />

          <Link
            to="/"
            className="relative z-10 inline-flex w-fit items-center gap-2.5 rounded-[8px] text-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-4"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-ink/15 text-[18px] font-bold leading-none text-ink backdrop-blur-sm">
              A
            </span>
            <span className="text-[20px] font-bold tracking-tight">Applied</span>
          </Link>

          <div className="relative z-10 mt-20">
            <h2 className="font-display max-w-[15ch] text-[38px] font-semibold leading-[1.04] tracking-[-0.03em] text-ink xl:text-[46px]">
              Every application. Every deadline.{" "}
              <span className="text-ink/55">One place</span>
            </h2>
            <p className="mt-5 max-w-[42ch] text-[14px] leading-[1.65] text-ink/70">
              Applied replaces the spreadsheet with one list, a reply timeline
              and a 14-day deadline ruler.
            </p>
          </div>

          <div className="relative z-10 mt-auto">
            <ul className="space-y-5">
              {BENEFITS.map((benefit) => (
                <li key={benefit.title} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/70"
                  />
                  <div>
                    <h3 className="text-[14px] font-semibold text-ink">
                      {benefit.title}
                    </h3>
                    <p className="mt-1 max-w-[38ch] text-[13px] leading-[1.55] text-ink/60">
                      {benefit.copy}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-8 text-[11px] font-medium tracking-[0.01em] text-ink/45">
              Built for students tracking internships and new-grad roles.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
