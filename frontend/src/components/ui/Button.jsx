/**
 * Button
 * Compatibility wrapper around the StashUI/shadcn button so every action in
 * the product is rendered by the catalogue primitive. The app's historical
 * variant and size names are mapped onto the StashUI API.
 */
import * as React from "react";
import { Button as StashButton } from "./stash-button.jsx";
import { Spinner } from "./Spinner.jsx";
import { cn } from "../../lib/cn.js";

const VARIANT_MAP = {
  primary: "default",
  secondary: "outline",
  ghost: "ghost",
  danger: "default",
  dangerOutline: "destructive",
};

const SIZE_MAP = {
  sm: "sm",
  md: "default",
  lg: "lg",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-[14px]",
  md: "h-10 px-4 text-[16px]",
  lg: "h-12 px-6 text-[16px] font-bold",
};

export const Button = React.forwardRef(function Button(
  {
    children,
    variant = "primary",
    size = "md",
    loading = false,
    showLabelOnLoading = false,
    disabled = false,
    className = "",
    type = "button",
    ...props
  },
  ref
) {
  const mappedVariant = VARIANT_MAP[variant] || "default";
  const isDanger = variant === "danger";

  return (
    <StashButton
      ref={ref}
      type={type}
      variant={mappedVariant}
      size={SIZE_MAP[size] || "default"}
      disabled={disabled || loading}
      data-loading={loading ? "true" : undefined}
      className={cn(
        "relative select-none",
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        variant === "secondary" && "bg-surface",
        isDanger &&
          "border-transparent bg-destructive text-on-primary hover:bg-destructive/90",
        className
      )}
      {...props}
    >
      {loading ? (
        showLabelOnLoading ? (
          <span className="inline-flex items-center gap-2">
            <Spinner size={size === "sm" ? "sm" : "md"} />
            <span>{children}</span>
          </span>
        ) : (
          <>
            <span className="invisible">{children}</span>
            <span className="absolute inset-0 flex items-center justify-center">
              <Spinner size={size === "sm" ? "sm" : "md"} />
            </span>
          </>
        )
      ) : (
        children
      )}
    </StashButton>
  );
});

Button.displayName = "Button";

export default Button;
