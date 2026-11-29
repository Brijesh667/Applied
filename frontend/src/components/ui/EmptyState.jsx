/**
 * EmptyState component
 * A quiet, inviting placeholder when a collection is empty.
 * Optional icon sits in a soft primary-tinted well so empty screens still
 * carry the product's hierarchy instead of a lone sentence on white.
 */
import React from "react";
import { cn } from "../../lib/cn.js";

export function EmptyState({
  title = "No applications yet",
  description = "Add the first one to start your log.",
  icon: Icon = null,
  action,
  className = "",
  headingTag: Heading = "h3",
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center px-6 py-12 sm:py-16 rounded-[12px] bg-surface border border-rule",
        className
      )}
    >
      {Icon && (
        <span
          aria-hidden="true"
          className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary border border-primary-tint/60"
        >
          <Icon className="h-5 w-5" />
        </span>
      )}
      <Heading className="text-[18px] leading-[26px] font-bold text-ink mb-1.5">
        {title}
      </Heading>
      {description && (
        <p className="text-[14px] leading-[21px] text-ink-soft max-w-[420px] mb-6">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}

export default EmptyState;
