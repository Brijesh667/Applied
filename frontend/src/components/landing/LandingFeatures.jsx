/**
 * LandingFeatures
 * StashUI "bento-grid" with four product surfaces. The signature deadline
 * ruler leads, followed by the application list, reply timeline and details.
 * Headers are real captures of the app, framed like a small window.
 */
import React from "react";
import {
  CalendarRange,
  FileText,
  ListChecks,
  MessageSquareText,
} from "lucide-react";
import { BentoGrid, BentoGridItem } from "../ui/bento-grid.jsx";
import { featuresContent } from "../../lib/landingContent.js";
import { cn } from "../../lib/cn.js";

function BrowserShot({
  src,
  alt,
  position = "object-left-top md:object-top",
}) {
  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex h-7 shrink-0 items-center gap-1.5 border-b border-rule bg-sunken/90 px-3">
        <span className="size-1.5 rounded-full bg-rule" aria-hidden="true" />
        <span className="size-1.5 rounded-full bg-rule" aria-hidden="true" />
        <span className="size-1.5 rounded-full bg-rule" aria-hidden="true" />
      </div>
      <div className="landing-shot relative min-h-0 flex-1 overflow-hidden">
        <img
          src={src}
          alt={alt}
          className={cn("h-full w-full object-cover", position)}
        />
      </div>
    </div>
  );
}

export function LandingFeatures() {
  const [ruler, list, replies, details] = featuresContent.cards;

  return (
    <section id="features" className="relative py-24 md:py-32">
      <div className="mx-auto w-full max-w-[1180px] px-4 sm:px-6 md:px-8">
        <div className="mx-auto max-w-[820px] text-center">
          <h2 className="landing-title">
            {featuresContent.heading}
          </h2>
        </div>

        <BentoGrid className="mt-12 md:mt-16">
          <BentoGridItem
            className="md:col-span-2"
            title={ruler.title}
            description={ruler.description}
            icon={<CalendarRange className="size-4" />}
            headerClassName="h-44 md:h-52"
            header={
              <BrowserShot
                src="/landing/ruler.webp"
                alt="The 14-day deadline ruler with today's agenda"
              />
            }
          />

          <BentoGridItem
            title={list.title}
            description={list.description}
            icon={<ListChecks className="size-4" />}
            headerClassName="h-44"
            header={
              <BrowserShot
                src="/landing/applications.webp"
                alt="Applied applications list with status, reply type and deadline chips"
              />
            }
          />

          <BentoGridItem
            title={replies.title}
            description={replies.description}
            icon={<MessageSquareText className="size-4" />}
            headerClassName="h-44"
            header={
              <BrowserShot
                src="/landing/replies.webp"
                alt="A reply timeline showing an interview and an assessment with due dates"
              />
            }
          />

          <BentoGridItem
            className="md:col-span-2"
            title={details.title}
            description={details.description}
            icon={<FileText className="size-4" />}
            headerClassName="h-44 md:h-52"
            header={
              <BrowserShot
                src="/landing/details.webp"
                alt="Application details panel with pay, duration, job link, skills and notes"
                position="object-left-top md:object-top"
              />
            }
          />
        </BentoGrid>
      </div>
    </section>
  );
}
