"use client";
import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Stats Section (StashUI: stats-section)
 * Editorial split: four product facts on the left, the reasoning on the right.
 * Rewritten as a prop-driven section with Applied's tokens and reduced motion.
 */
export const StatsSection = ({
  id,
  title,
  accentTitle,
  stats = [],
  paragraphs = [],
  footnote,
  className,
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id={id}
      className={cn(
        "relative overflow-hidden border-y border-rule py-24 md:py-32",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="landing-grid pointer-events-none absolute inset-0 opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-18rem] left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-primary/[0.06] blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[1180px] px-4 sm:px-6 md:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-24">
          <div>
            <h2 className="landing-title max-w-[18ch]">
              {title}
              {accentTitle ? (
                <>
                  {" "}
                  <span className="text-ink-soft/55">{accentTitle}</span>
                </>
              ) : null}
            </h2>

            <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-10 md:mt-14">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{
                    duration: 0.35,
                    delay: reduceMotion ? 0 : index * 0.06,
                    ease: "easeOut",
                  }}
                >
                  <div className="text-[42px] leading-none font-bold tracking-[-0.03em] text-ink tnum md:text-[56px]">
                    {stat.value}
                  </div>
                  <div className="mt-3 max-w-[18ch] text-[13px] leading-[1.4] font-medium text-ink-soft">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="relative lg:pt-16">
            <div className="space-y-7">
              {paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={cn(
                    "text-[17px] leading-[1.7] text-ink-soft text-pretty md:text-[18px]",
                    index === 0 && "text-ink/90",
                  )}
                >
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="mt-9 h-px w-24 bg-rule" />
            {footnote ? (
              <p className="mt-6 max-w-[42ch] text-[13px] leading-[1.6] text-ink-soft/80">
                {footnote}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};
