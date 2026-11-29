/**
 * Main application routing and providers.
 * - Public landing page at "/"
 * - Dedicated /login and /register pages with a legacy `?auth=login` dialog fallback
 * - Route-level code splitting via React.lazy and Suspense
 * - Top-level and per-route ErrorBoundary protection
 * - Offline / online network status monitoring
 */
import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ProtectedRoute } from "./components/layout/ProtectedRoute.jsx";
import { AppShell } from "./components/layout/AppShell.jsx";
import { PageFallback } from "./components/layout/PageFallback.jsx";
import { ErrorBoundary } from "./components/layout/ErrorBoundary.jsx";
import { NetworkStatus } from "./components/layout/NetworkStatus.jsx";

const Landing = lazy(() => import("./pages/Landing.jsx"));
const AuthPage = lazy(() => import("./pages/AuthPage.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Applications = lazy(() => import("./pages/Applications.jsx"));
const Jobs = lazy(() => import("./pages/Jobs.jsx"));
const ApplicationForm = lazy(() => import("./pages/ApplicationForm.jsx"));
const ApplicationDetail = lazy(() => import("./pages/ApplicationDetail.jsx"));
const ApplicationReplies = lazy(() => import("./pages/ApplicationReplies.jsx"));
const Resumes = lazy(() => import("./pages/Resumes.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const Styleguide = import.meta.env.DEV
  ? lazy(() => import("./pages/Styleguide.jsx"))
  : null;

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NetworkStatus />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Public Landing page at root */}
            <Route
              path="/"
              element={
                <ErrorBoundary>
                  <Landing />
                </ErrorBoundary>
              }
            />

            {/* Dedicated auth pages */}
            <Route
              path="/login"
              element={
                <ErrorBoundary>
                  <AuthPage mode="login" />
                </ErrorBoundary>
              }
            />
            <Route
              path="/register"
              element={
                <ErrorBoundary>
                  <AuthPage mode="register" />
                </ErrorBoundary>
              }
            />
            <Route path="/signin" element={<Navigate to="/login" replace />} />
            <Route path="/signup" element={<Navigate to="/register" replace />} />

            {/* Protected routes wrapped in ProtectedRoute > AppShell */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route
                  path="/dashboard"
                  element={
                    <ErrorBoundary>
                      <Dashboard />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/applications"
                  element={
                    <ErrorBoundary>
                      <Applications />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/jobs"
                  element={
                    <ErrorBoundary>
                      <Jobs />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/resumes"
                  element={
                    <ErrorBoundary>
                      <Resumes />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/applications/new"
                  element={
                    <ErrorBoundary>
                      <ApplicationForm />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/applications/:id"
                  element={
                    <ErrorBoundary>
                      <ApplicationDetail />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/applications/:id/replies"
                  element={
                    <ErrorBoundary>
                      <ApplicationReplies />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/applications/:id/edit"
                  element={
                    <ErrorBoundary>
                      <ApplicationForm />
                    </ErrorBoundary>
                  }
                />
              </Route>
            </Route>

            {/* Dev-only styleguide */}
            {import.meta.env.DEV && Styleguide && (
              <Route
                path="/styleguide"
                element={
                  <ErrorBoundary>
                    <Styleguide />
                  </ErrorBoundary>
                }
              />
            )}

            {/* 404 Catch-all */}
            <Route
              path="*"
              element={
                <ErrorBoundary>
                  <NotFound />
                </ErrorBoundary>
              }
            />
          </Routes>
        </Suspense>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
