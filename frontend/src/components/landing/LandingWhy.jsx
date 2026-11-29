/**
 * LandingWhy
 * StashUI "stats-section": four product facts beside the reasoning.
 */
import React from "react";
import { StatsSection } from "../ui/stats-section.jsx";
import { whyContent } from "../../lib/landingContent.js";

export function LandingWhy() {
  return (
    <StatsSection
      id="why"
      title={whyContent.title}
      accentTitle={whyContent.accentTitle}
      stats={whyContent.stats}
      paragraphs={whyContent.paragraphs}
      footnote={whyContent.footnote}
    />
  );
}
