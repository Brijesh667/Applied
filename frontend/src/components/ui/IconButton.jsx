/**
 * IconButton
 * Square icon action rendered by the StashUI button primitive.
 * A visible aria-label is required.
 */
import React, { forwardRef } from "react";
import { cn } from "../../lib/cn.js";
import { Button } from "./stash-button.jsx";

export const IconButton = forwardRef(function IconButton(
  {
    "aria-label": ariaLabel,
    variant = "ghost",
    children,
    className = "",
    type = "button",
    disabled = false,
    ...props
  },
  ref
) {
  if (!ariaLabel) {
    console.warn("IconButton: 'aria-label' is required for accessibility.");
  }

  return (
    <Button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      disabled={disabled}
      variant={variant === "secondary" ? "outline" : "ghost"}
      size="icon"
      className={cn(
        "size-10 min-h-10 min-w-10 rounded-[8px]",
        variant === "secondary" && "bg-surface",
        className
      )}
      {...props}
    >
      <span className="inline-flex items-center justify-center text-[13px] font-medium">
        {children}
      </span>
    </Button>
  );
});

export default IconButton;
