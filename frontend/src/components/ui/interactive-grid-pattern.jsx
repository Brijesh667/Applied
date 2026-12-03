import React, { useState } from "react";

import { cn } from "@/lib/utils";

/**
 * StashUI Interactive Grid Pattern.
 *
 * A faint token-coloured grid that lights the hovered cell. The parent must be
 * sized; this component fills it.
 */
export function InteractiveGridPattern({
  width = 40,
  height = 40,
  squares = [24, 24],
  className,
  squaresClassName,
  ...props
}) {
  const [horizontal, vertical] = squares;
  const [hoveredSquare, setHoveredSquare] = useState(null);

  return (
    <svg
      width={width * horizontal}
      height={height * vertical}
      aria-hidden="true"
      focusable="false"
      className={cn("absolute inset-0 h-full w-full", className)}
      {...props}
    >
      {Array.from({ length: horizontal * vertical }).map((_, index) => {
        const x = (index % horizontal) * width;
        const y = Math.floor(index / horizontal) * height;
        return (
          <rect
            key={index}
            x={x}
            y={y}
            width={width}
            height={height}
            className={cn(
              "stroke-rule/40 transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-100 ease-in-out not-[&:hover]:duration-1000 motion-reduce:transition-none",
              hoveredSquare === index ? "fill-ink/10" : "fill-transparent",
              squaresClassName,
            )}
            onMouseEnter={() => setHoveredSquare(index)}
            onMouseLeave={() => setHoveredSquare(null)}
          />
        );
      })}
    </svg>
  );
}
