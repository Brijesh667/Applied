import React from "react";
import { ExternalLink } from "lucide-react";
import { cn } from "../../lib/cn.js";

/**
 * ApplyButton component
 * Opens the external job posting in a new tab with security attributes.
 * Primary blue action, matching every other primary control in the app.
 * Strictly validates http:// or https:// prefix; if invalid, renders nothing.
 */
export function ApplyButton({
  job,
  applyUrl,
  resumeId,
  className = "",
  size = "sm",
}) {
  const url = (job?.applyUrl || applyUrl || "").trim();

  // Validate http/https prefix
  if (!url || (!url.startsWith("http://") && !url.startsWith("https://"))) {
    return null;
  }

  const company = job?.company || "";
  const title = job?.title || "";
  const accessibleLabel =
    company && title
      ? `Apply for ${title} at ${company} (opens in new tab)`
      : "Apply for job (opens in new tab)";

  const handleClick = () => {
    if (job?.id && resumeId && typeof window !== "undefined" && window.sessionStorage) {
      try {
        window.sessionStorage.setItem(
          "applied_pending_apply",
          JSON.stringify({
            jobId: job.id,
            resumeId,
            at: Date.now(),
          })
        );
      } catch {}
    }
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-label={accessibleLabel}
      className={cn(
        "btn-interactive btn-lift inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[8px] bg-primary px-3 text-[14px] font-medium text-on-primary transition-colors hover:bg-[var(--color-primary-hover)] focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 select-none",
        size === "md" ? "h-10 px-4" : "h-8",
        className
      )}
    >
      <span>Apply</span>
      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
    </a>
  );
}

export default ApplyButton;
