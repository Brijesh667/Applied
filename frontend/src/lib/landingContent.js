/**
 * landingContent.js
 * Copy for the public landing page. Sentence case, no filler, no unbuilt
 * features. Each fact appears once.
 */

export const navContent = {
  links: [
    { link: "#features", name: "Features" },
    { link: "#why", name: "Why a tracker" },
    { link: "#faq", name: "FAQ" },
  ],
  signIn: "Sign in",
  cta: "Start tracking",
};

export const heroContent = {
  headlineLead: "Every application. Every deadline.",
  headlineAccent: "One place",
  subtext:
    "Applied replaces the spreadsheet with one list, a reply timeline and a 14-day deadline ruler. Know exactly what is due next.",
  cta: "Start tracking",
  secondaryCta: "Explore features",
};

export const featuresContent = {
  heading: "One list, one ruler, every reply",
  cards: [
    {
      title: "The 14-day ruler",
      description:
        "Every pending reply sits on the day it is due. Pick a day, read the agenda, mark it done.",
    },
    {
      title: "Every application, one list",
      description:
        "Company, role, platform, pay and skills. Search it, filter it, and stop rebuilding the same spreadsheet.",
    },
    {
      title: "Replies that set the status",
      description:
        "Log an assessment, interview or offer. The application status follows your latest reply.",
    },
    {
      title: "Every detail in reach",
      description:
        "Pay, duration, job link, skills and notes stay attached to the application, not buried in a doc.",
    },
  ],
};

export const whyContent = {
  title: "The spreadsheet was never the problem.",
  accentTitle: "The scatter was.",
  stats: [
    { value: "1", label: "list for every application" },
    { value: "14", label: "days on the deadline ruler" },
    { value: "6", label: "job boards searched at once" },
    { value: "0", label: "spreadsheets to maintain" },
  ],
  paragraphs: [
    "A job hunt breaks into dozens of small facts: the platform, the pay, the reply, the deadline, the next step. When they live in five tabs and a notes app, the deadline is the first thing to disappear.",
    "Applied keeps those facts on one application and puts the next 14 days on the dashboard. No reminders to configure. No calendar sync. Just a list that tells you what needs attention.",
  ],
  footnote:
    "Built for students tracking internships and new-grad roles, and for anyone running a search without a recruiter.",
};
