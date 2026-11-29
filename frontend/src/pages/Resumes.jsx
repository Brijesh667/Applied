/**
 * Resumes page component (/resumes)
 * Allows users to manage up to 5 resumes (PDF or DOCX).
 * Displays:
 * - Header with title "Resumes", tabular-nums counter "X of 5", and "Upload resume" button
 * - Limit tooltip / message when 5 of 5 is reached
 * - Loading skeleton, Error with retry, and Empty state
 * - Responsive grid of ResumeCard components
 */
import React, { useState } from "react";
import { Plus, UploadCloud, Target, Sparkles, Lock } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useResumes } from "../hooks/useResumes.js";
import { MAX_RESUMES_PER_USER } from "../lib/constants.js";
import { PageContainer } from "../components/layout/PageContainer.jsx";
import { PageHeader } from "../components/layout/PageHeader.jsx";
import { Button } from "../components/ui/Button.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { ResumeCard } from "../components/resumes/ResumeCard.jsx";
import { ResumeCardSkeleton } from "../components/resumes/ResumeCardSkeleton.jsx";
import { UploadResumeDialog } from "../components/resumes/UploadResumeDialog.jsx";

export default function Resumes() {
  usePageTitle("Resumes");

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const { data, isLoading, isError, error, refetch } = useResumes();

  const resumes = data?.resumes || [];
  const limit = data?.limit || MAX_RESUMES_PER_USER;
  const isAtLimit = resumes.length >= limit;

  return (
    <PageContainer>
      {/* Header with counter & upload action */}
      <PageHeader
        title="Resumes"
        subtitle={
          <span className="text-[14px] leading-[20px] text-ink-soft tabular-nums font-medium">
            {resumes.length} of {limit}
          </span>
        }
        actions={
          <div className="flex flex-col items-end gap-1">
            <Button
              size="md"
              disabled={isAtLimit}
              onClick={() => setIsUploadOpen(true)}
              title={
                isAtLimit
                  ? "You can keep up to 5 resumes. Delete one to add another."
                  : undefined
              }
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Upload resume</span>
              </span>
            </Button>
            {isAtLimit && (
              <p
                role="status"
                className="text-[12px] leading-[16px] text-ink-soft text-right"
              >
                You can keep up to 5 resumes. Delete one to add another.
              </p>
            )}
          </div>
        }
      />

      {/* Main content body */}
      <div className="mt-6">
        {/* Loading skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResumeCardSkeleton />
            <ResumeCardSkeleton />
          </div>
        )}

        {/* Error state */}
        {!isLoading && isError && (
          <ErrorState
            title="Couldn't load resumes"
            message={
              error?.message || "There was a problem loading your resumes."
            }
            onRetry={refetch}
          />
        )}

        {/* Empty state */}
        {!isLoading && !isError && resumes.length === 0 && (
          <div className="space-y-4">
            <EmptyState
              icon={UploadCloud}
              title="No resumes yet"
              description="Upload a PDF or DOCX resume up to 5 MB to use with applications."
              action={
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setIsUploadOpen(true)}
                >
                  <span className="inline-flex items-center gap-2">
                    <UploadCloud className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Upload resume</span>
                  </span>
                </Button>
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  icon: Sparkles,
                  title: "Parsed once",
                  copy: "Skills, target roles and experience are extracted after upload.",
                },
                {
                  icon: Target,
                  title: "Used for matching",
                  copy: "The jobs page ranks openings against the resume you choose.",
                },
                {
                  icon: Lock,
                  title: "Private to you",
                  copy: "Files are stored per account and only you can open them.",
                },
              ].map(({ icon: Icon, title, copy }) => (
                <div
                  key={title}
                  className="rounded-[12px] bg-surface border border-rule p-4"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-primary-soft text-primary border border-primary-tint/60">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-[14px] leading-[20px] font-bold text-ink mt-3">
                    {title}
                  </h3>
                  <p className="text-[13px] leading-[19px] text-ink-soft mt-1">
                    {copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Populated grid of resume cards */}
        {!isLoading && !isError && resumes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumes.map((resume) => (
              <ResumeCard
                key={resume._id || resume.id}
                resume={resume}
                otherResumesCount={resumes.length - 1}
              />
            ))}
          </div>
        )}
      </div>

      {/* Upload Dialog */}
      <UploadResumeDialog
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
      />
    </PageContainer>
  );
}
