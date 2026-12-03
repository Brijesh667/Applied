/**
 * Input component
 * App-facing wrapper around the installed StashUI input primitive.
 */
import React, { forwardRef } from "react";
import { Input as StashInput } from "./stash-input.jsx";
import { cn } from "../../lib/cn.js";

export const Input = forwardRef(function Input(
  { className = "", type = "text", ...props },
  ref
) {
  return (
    <StashInput
      ref={ref}
      type={type}
      className={cn(
        "h-10 rounded-[8px] border-rule bg-sunken px-3 text-[16px] leading-[24px] placeholder:text-placeholder focus-visible:border-primary focus-visible:ring-primary/25 dark:bg-sunken",
        className
      )}
      {...props}
    />
  );
});

export default Input;
