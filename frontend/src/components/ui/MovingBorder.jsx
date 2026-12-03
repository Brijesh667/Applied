import React, { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { cn } from "../../lib/cn.js";

/**
 * StashUI Moving Border Button.
 *
 * A token-coloured beam travels around the button edge. Falls back to a
 * static border when the user prefers reduced motion.
 */
export function MovingBorderButton({
  borderRadius = "1.75rem",
  children,
  as: Component = "button",
  containerClassName,
  borderClassName,
  duration = 3000,
  className,
  ...otherProps
}) {
  return (
    <Component
      className={cn(
        "relative h-9 w-40 overflow-hidden bg-transparent p-[1px] text-sm select-none",
        otherProps.disabled && "opacity-50 pointer-events-none cursor-not-allowed",
        containerClassName
      )}
      style={{ borderRadius }}
      {...otherProps}
    >
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ borderRadius: `calc(${borderRadius} * 0.96)` }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-100%] animate-[spin_4s_linear_infinite] opacity-70 motion-reduce:hidden"
          style={{
            background:
              "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 260deg, var(--color-primary) 330deg, var(--color-status-in-process-fg) 360deg)",
          }}
        />

        <MovingBorder duration={duration} rx="30%" ry="30%">
          <div
            aria-hidden="true"
            className={cn("h-20 w-20 opacity-85", borderClassName)}
            style={{
              background:
                "radial-gradient(var(--color-primary) 35%, transparent 65%)",
            }}
          />
        </MovingBorder>
      </div>

      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center border border-rule bg-surface/90 text-sm text-ink antialiased backdrop-blur-xl",
          className
        )}
        style={{ borderRadius: `calc(${borderRadius} * 0.96)` }}
      >
        {children}
      </div>
    </Component>
  );
}

export const MovingBorder = ({
  children,
  duration = 3000,
  rx = "30%",
  ry = "30%",
  ...otherProps
}) => {
  const pathRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const safeDuration =
    typeof duration === "number" && duration > 0 ? duration : 3000;

  useAnimationFrame((time) => {
    if (shouldReduceMotion) return;
    try {
      if (!pathRef.current || typeof pathRef.current.getTotalLength !== "function")
        return;
      const length = pathRef.current.getTotalLength();
      if (typeof length === "number" && isFinite(length) && length > 0) {
        const pxPerMillisecond = length / safeDuration;
        const currentPos = (time * pxPerMillisecond) % length;
        if (isFinite(currentPos) && currentPos >= 0) {
          progress.set(currentPos);
        }
      }
    } catch {
      // Safe fallback: never throw
    }
  });

  const x = useTransform(progress, (val) => {
    try {
      if (!pathRef.current || typeof pathRef.current.getPointAtLength !== "function")
        return 0;
      if (typeof val !== "number" || isNaN(val) || !isFinite(val) || val < 0)
        return 0;
      const pt = pathRef.current.getPointAtLength(val);
      return typeof pt?.x === "number" && isFinite(pt.x) ? pt.x : 0;
    } catch {
      return 0;
    }
  });

  const y = useTransform(progress, (val) => {
    try {
      if (!pathRef.current || typeof pathRef.current.getPointAtLength !== "function")
        return 0;
      if (typeof val !== "number" || isNaN(val) || !isFinite(val) || val < 0)
        return 0;
      const pt = pathRef.current.getPointAtLength(val);
      return typeof pt?.y === "number" && isFinite(pt.y) ? pt.y : 0;
    } catch {
      return 0;
    }
  });

  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;

  return (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="pointer-events-none absolute h-full w-full"
        width="100%"
        height="100%"
        {...otherProps}
      >
        <rect
          fill="none"
          width="100%"
          height="100%"
          rx={rx}
          ry={ry}
          ref={pathRef}
        />
      </svg>
      <motion.div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          display: "inline-block",
          transform,
        }}
        className="pointer-events-none"
      >
        {children}
      </motion.div>
    </>
  );
};

export default MovingBorderButton;
