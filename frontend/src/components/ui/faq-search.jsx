"use client";
import React from "react";
import { SearchIcon, SearchSlashIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/stash-button";
import {
  Empty,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./faq-search-empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { FullWidthDivider } from "./faq-search-divider";
import { GITHUB_URL } from "@/lib/brand.js";

const categories = [
  { id: "all", label: "All" },
  { id: "tracking", label: "Tracking" },
  { id: "replies", label: "Replies" },
  { id: "data", label: "Data" },
];

const faqs = [
  {
    id: 1,
    category: "tracking",
    title: "Is Applied free?",
    content:
      "Yes. Applied is open source and free to use. Create an account, add your first application and keep the list for as long as you need it.",
  },
  {
    id: 2,
    category: "tracking",
    title: "Can I track internships and full-time roles?",
    content:
      "Yes. Use the same list for internships, new-grad roles and full-time jobs. Pay can be per year, per month or one-time, so every listing fits.",
  },
  {
    id: 3,
    category: "tracking",
    title: "Where does job search data come from?",
    content:
      "Applied searches Adzuna, JSearch, Jooble, Careerjet, Himalayas and RemoteOK at once, removes duplicates and ranks results against the resume you choose.",
  },
  {
    id: 4,
    category: "replies",
    title: "What is the deadline ruler?",
    content:
      "It is a 14-day strip on the dashboard. Every pending reply deadline sits on its day; pick a day to read the agenda, and mark a deadline done when it passes.",
  },
  {
    id: 5,
    category: "replies",
    title: "Does the status update automatically?",
    content:
      "Yes. After every reply, the application status follows your latest reply: applied, in process, offer or rejected. You can still edit it yourself.",
  },
  {
    id: 6,
    category: "replies",
    title: "Does it send reminders?",
    content:
      "No. Missed and this-week deadlines stay in Needs attention on the dashboard and in the applications list, so nothing depends on email or push.",
  },
  {
    id: 7,
    category: "data",
    title: "Who can see my data?",
    content:
      "Only you. Each account has its own applications, replies and resumes. Passwords are stored hashed and the session lives in an HttpOnly cookie.",
  },
  {
    id: 8,
    category: "data",
    title: "Can I delete an application or resume?",
    content:
      "Yes. Delete any application, reply or resume from its page. Deleting a resume also removes the parsed profile attached to it.",
  },
];

export function FaqsSection() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("all");

  const filtered = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch =
      faq.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="faq" className="relative py-24 md:py-32">
      <div className="mx-auto w-full max-w-[1180px] px-4 sm:px-6 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="self-start lg:sticky lg:top-28">
            <h2 className="landing-title max-w-[12ch]">
              Questions, answered.
            </h2>
            <p className="landing-lede mt-5 max-w-[38ch]">
              The short answers about tracking, replies and your data. If
              something is missing, the source is on GitHub.
            </p>

            <div className="mt-8">
              <label htmlFor="faq-search" className="sr-only">
                Search questions
              </label>
              <InputGroup className="max-w-sm border-rule bg-surface/70">
                <InputGroupAddon>
                  <SearchIcon data-icon="inline-start" />
                </InputGroupAddon>
                <InputGroupInput
                  id="faq-search"
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search questions"
                  value={searchTerm}
                />
              </InputGroup>
            </div>

            <p className="mt-6 text-[13px] leading-[1.6] text-ink-soft">
              Still stuck?{" "}
              <a
                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                href={`${GITHUB_URL}/issues`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open an issue on GitHub
              </a>
              .
            </p>
          </div>

          <div className="min-w-0">
            <FullWidthDivider contained />

            <div
              className="flex flex-wrap gap-1 border-b border-rule"
              role="group"
              aria-label="Filter questions by topic"
            >
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={activeCategory === cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "relative px-3 py-3 text-[14px] font-medium text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 md:px-4",
                    activeCategory === cat.id && "text-ink",
                  )}
                >
                  {cat.label}
                  {activeCategory === cat.id ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary md:inset-x-4"
                    />
                  ) : null}
                </button>
              ))}
            </div>

            <Accordion
              className="border-0! px-0 pt-4"
              collapsible
              type="single"
            >
              {filtered.map((faq) => (
                <AccordionItem
                  key={faq.id}
                  value={faq.id.toString()}
                  className="border-b border-rule px-1 last:border-b-0"
                >
                  <AccordionTrigger className="py-5 text-left text-[16px] font-semibold text-ink hover:no-underline md:text-[17px]">
                    {faq.title}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-[15px] leading-[1.7] text-ink-soft">
                    {faq.content}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {filtered.length === 0 && (
              <Empty className="py-16">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <SearchIcon />
                  </EmptyMedia>
                  <EmptyTitle>No questions match that search.</EmptyTitle>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    onClick={() => {
                      setSearchTerm("");
                      setActiveCategory("all");
                    }}
                    variant="outline"
                  >
                    <SearchSlashIcon data-icon="inline-start" />
                    Clear filters
                  </Button>
                </EmptyContent>
              </Empty>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
