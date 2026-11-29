"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Container Scroll Animation (StashUI: container-scroll-animation)
 * The product screen starts tilted back and straightens as the page scrolls.
 * Reworked with Applied's stage tokens, a browser chrome, a real reduced-motion
 * fallback and a shorter mobile footprint.
 */
export const ContainerScroll = ({
  titleComponent,
  children,
  className,
  id,
}) => {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: containerRef });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const scaleDimensions = isMobile ? [0.94, 1] : [0.96, 1];
  const rotate = useTransform(scrollYProgress, [0, 0.65], [14, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.65], scaleDimensions);
  const translate = useTransform(scrollYProgress, [0, 0.65], [0, -56]);

  return (
    <section
      ref={containerRef}
      id={id}
      className={cn(
        "relative flex h-[70rem] items-start justify-center overflow-hidden pt-24 sm:h-[72rem] md:h-[78rem] md:pt-28 lg:h-[88rem]",
        className,
      )}
    >
      <div
        className="relative w-full max-w-[1180px] px-4 sm:px-6 md:px-8"
        style={{ perspective: "1200px" }}
      >
        <Header
          translate={reduceMotion ? 0 : translate}
          titleComponent={titleComponent}
        />
        <Card
          rotate={reduceMotion ? 0 : rotate}
          scale={reduceMotion ? 1 : scale}
        >
          {children}
        </Card>
      </div>
    </section>
  );
};

export const Header = ({ translate, titleComponent }) => {
  return (
    <motion.div
      style={{ y: translate }}
      className="relative z-10 mx-auto max-w-3xl text-center"
    >
      {titleComponent}
    </motion.div>
  );
};

export const Card = ({ rotate, scale, children }) => {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        transformOrigin: "top center",
        boxShadow:
          "0 1px 0 0 rgb(255 255 255 / 0.06) inset, 0 60px 120px -40px rgb(0 0 0 / 0.9)",
      }}
      className="relative mx-auto mt-10 w-full max-w-[1080px] rounded-[20px] border border-rule bg-surface p-2 md:mt-14 md:p-3"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-16 -top-px h-px bg-primary/35"
      />
      <div className="h-[23rem] overflow-hidden rounded-[14px] border border-rule bg-paper sm:h-[29rem] md:h-[38rem]">
        <div className="flex h-9 items-center gap-2 border-b border-rule bg-sunken/70 px-3">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-rule" />
            <span className="size-2 rounded-full bg-rule" />
            <span className="size-2 rounded-full bg-rule" />
          </span>
        </div>
        <div className="h-[calc(100%-2.25rem)] w-full overflow-hidden">{children}</div>
      </div>
    </motion.div>
  );
};
