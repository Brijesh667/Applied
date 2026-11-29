/**
 * LandingHero
 * StashUI "container-scroll-animation": the product screen starts tilted back
 * and straightens as the page scrolls. The screen is a real capture of the
 * Applied dashboard in dark mode.
 */
import React from "react";
import { Button } from "../ui/stash-button.jsx";
import { ContainerScroll } from "../ui/container-scroll-animation.jsx";
import { heroContent } from "../../lib/landingContent.js";

function ProductScreen() {
  return (
    <div className="landing-shot h-full w-full overflow-hidden">
      <img
        src="/landing/hero-dashboard.webp"
        alt="Applied dashboard showing five key numbers, the 14-day deadline ruler and a needs-attention queue"
        width="1800"
        height="1125"
        className="h-full w-full object-cover object-left-top md:object-top"
      />
    </div>
  );
}

export function LandingHero({ onOpenRegister }) {
  return (
    <div className="relative" id="product">
      <div
        aria-hidden="true"
        className="landing-glow pointer-events-none absolute inset-x-0 top-0 h-[46rem]"
      />
      <div
        aria-hidden="true"
        className="landing-grid pointer-events-none absolute inset-x-0 top-0 h-[54rem]"
      />
      <div aria-hidden="true" className="landing-wave landing-wave-left" />
      <div aria-hidden="true" className="landing-wave landing-wave-right" />

      <ContainerScroll
        titleComponent={
          <div className="flex flex-col items-center">
            <h1 className="landing-display max-w-[15ch]">
              {heroContent.headlineLead}{" "}
              <span className="landing-accent">{heroContent.headlineAccent}</span>
            </h1>

            <p className="landing-lede mt-6 max-w-[54ch]">
              {heroContent.subtext}
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Button
                className="h-12 rounded-xl px-6 text-[15px] font-semibold"
                onClick={onOpenRegister}
              >
                {heroContent.cta}
              </Button>
              <Button
                asChild
                className="h-12 rounded-xl border-rule bg-ink/[0.03] px-6 text-[15px] font-semibold text-ink hover:bg-ink/[0.06]"
                variant="outline"
              >
                <a href="#features">{heroContent.secondaryCta}</a>
              </Button>
            </div>
          </div>
        }
      >
        <ProductScreen />
      </ContainerScroll>
    </div>
  );
}
