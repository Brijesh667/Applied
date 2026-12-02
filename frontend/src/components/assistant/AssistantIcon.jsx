/**
 * AssistantIcon
 * A small speech-bubble mark with an A inside. Used instead of the
 * four-point sparkle so the assistant has its own identity.
 */
import React from "react";

export function AssistantIcon({ className = "size-4", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M6.5 4.5h11A3.5 3.5 0 0 1 21 8v6a3.5 3.5 0 0 1-3.5 3.5H12L7.5 20.5v-3H6.5A3.5 3.5 0 0 1 3 14V8a3.5 3.5 0 0 1 3.5-3.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.1 13.3 12 7.6l2.9 5.7M10.3 11.5h3.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default AssistantIcon;
