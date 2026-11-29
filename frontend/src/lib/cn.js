import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge conditional class names, resolving conflicting Tailwind utilities so
 * a component's `className` prop reliably overrides its defaults.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default cn;
