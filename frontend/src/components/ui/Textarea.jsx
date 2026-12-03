/**
 * Textarea component
 * App-facing wrapper around the installed StashUI textarea primitive.
 */
import React, { forwardRef } from "react";
import { Textarea as StashTextarea } from "./stash-textarea.jsx";
import { cn } from "../../lib/cn.js";

export const Textarea = forwardRef(function Textarea(
  { className = "", rows = 3, ...props },
  ref
) {
  return (
    <StashTextarea
      ref={ref}
      rows={rows}
      className={cn(
        "min-h-[96px] rounded-[8px] border-rule bg-sunken px-3 py-2 text-[16px] leading-[24px] placeholder:text-placeholder focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-sunken",
        className
      )}
      {...props}
    />
  );
});

export default Textarea;
