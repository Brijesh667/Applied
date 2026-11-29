"use client";
import React from "react";
import { ArrowUpRight, Code2, MessageSquareText, Tag } from "lucide-react";
import { Button } from "@/components/ui/stash-button";
import { Logo } from "./Logo.jsx";
import { GITHUB_URL } from "@/lib/brand.js";

/**
 * Bento Footer (StashUI: footer-bento)
 * A closing call to action, product links, project links and the licence.
 * Rewritten around Applied's auth actions and dark stage tokens.
 */
export const BentoFooter = ({ onOpenRegister, onOpenAuth }) => {
  const productLinks = [
    { label: "Features", href: "#features" },
    { label: "Why a tracker", href: "#why" },
    { label: "FAQ", href: "#faq" },
  ];

  const elsewhere = [
    { label: "GitHub", href: GITHUB_URL, icon: Code2 },
    { label: "Report an issue", href: `${GITHUB_URL}/issues`, icon: MessageSquareText },
    { label: "Releases", href: `${GITHUB_URL}/releases`, icon: Tag },
  ];

  return (
    <footer id="start" className="relative border-t border-rule">
      <div className="relative mx-auto w-full max-w-[1180px] px-4 pt-20 pb-8 sm:px-6 md:px-8 md:pt-28">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-rule bg-surface p-7 sm:p-9 md:col-span-2 lg:row-span-2 md:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary/10 blur-3xl"
            />
            <div className="relative">
              <Logo size="lg" className="text-ink" />
              <h2 className="landing-title mt-8 max-w-[14ch]">
                Start your first list tonight.
              </h2>
              <p className="mt-4 max-w-[42ch] text-[15px] leading-[1.65] text-ink-soft">
                Replace the spreadsheet with one list, a reply timeline and a
                14-day deadline ruler.
              </p>
            </div>

            <div className="relative mt-10">
              <div className="flex flex-wrap gap-3">
                <Button
                  className="h-11 rounded-xl px-5 text-[15px] font-semibold"
                  onClick={onOpenRegister}
                >
                  Create a free account
                </Button>
                <Button
                  className="h-11 rounded-xl border-rule bg-transparent px-5 text-[15px] font-semibold text-ink hover:bg-sunken"
                  onClick={onOpenAuth}
                  variant="outline"
                >
                  Sign in
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-col rounded-[20px] border border-rule bg-surface/70 p-6">
            <span className="text-[12px] font-semibold tracking-[0.01em] text-ink-soft">
              Elsewhere
            </span>
            <p className="mt-2 text-[13px] leading-[1.55] text-ink-soft/75">
              The source, the issues and the releases.
            </p>
            <div className="mt-4 flex flex-col gap-1">
              {elsewhere.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-md py-1.5 text-[15px] font-medium text-ink transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                  >
                    <Icon className="size-4 text-ink-soft transition-colors group-hover:text-primary" />
                    {link.label}
                    <ArrowUpRight className="size-3.5 text-ink-soft/60 opacity-0 transition-opacity group-hover:opacity-100" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col rounded-[20px] border border-rule bg-surface/70 p-6">
            <span className="text-[12px] font-semibold tracking-[0.01em] text-ink-soft">
              Product
            </span>
            <p className="mt-2 text-[13px] leading-[1.55] text-ink-soft/75">
              One list, one ruler, one dashboard.
            </p>
            <div className="mt-4 flex flex-col gap-1">
              {productLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-md py-1.5 text-[15px] font-medium text-ink transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-[20px] border border-rule bg-surface/70 p-6 sm:flex-row sm:items-center sm:justify-between md:col-span-2">
            <p className="text-[13px] leading-[1.5] text-ink-soft">
              © 2026 Applied. MIT licensed.
            </p>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              Back to top
              <ArrowUpRight className="size-3.5 -rotate-45" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
