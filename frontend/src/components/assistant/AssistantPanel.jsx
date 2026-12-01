import React, { useEffect, useMemo, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  ChartPie,
  CheckCircle2,
  ClipboardPaste,
  FileText,
  IndianRupee,
  Info,
  Mail,
  MessageSquarePlus,
  PencilLine,
  Plus,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet.jsx";
import { Button } from "../ui/stash-button.jsx";
import { Bubble, BubbleContent, BubbleGroup } from "../ui/bubble.jsx";
import { PredictiveText } from "../ui/predictive-text.jsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../ui/faq-search-empty.jsx";
import LatticeLoader from "../ui/lattice-loader.jsx";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../ui/tooltip.jsx";
import { useAssistant } from "../../context/AssistantContext.jsx";

const ACTION_META = {
  application_created: {
    label: "Application saved",
    icon: CheckCircle2,
  },
  application_exists: {
    label: "Already in your tracker",
    icon: Info,
  },
  application_updated: {
    label: "Application updated",
    icon: PencilLine,
  },
  reply_added: {
    label: "Reply added",
    icon: MessageSquarePlus,
  },
  reply_completed: {
    label: "Reply completed",
    icon: CheckCircle2,
  },
};

const PROMPTS = {
  dashboard: {
    items: [
      { text: "What's due this week?", icon: CalendarClock },
      { text: "Show my offers.", icon: Trophy },
      { text: "Where did I apply most?", icon: ChartPie },
      { text: "Which applications have no reply?", icon: Mail },
    ],
  },
  applications: {
    items: [
      { text: "What's due this week?", icon: CalendarClock },
      { text: "Which applications have no reply?", icon: Mail },
      { text: "Show my offers.", icon: Trophy },
      { text: "Where did I apply most?", icon: ChartPie },
    ],
  },
  application: {
    items: [
      { text: "Summarize this application.", icon: FileText },
      { text: "When is the next reply due?", icon: CalendarClock },
      { text: "Has this company replied?", icon: Mail },
      { text: "What's the pay and duration?", icon: IndianRupee },
    ],
  },
  jobs: {
    items: [
      { text: "What's due this week?", icon: CalendarClock },
      { text: "Show my offers.", icon: Trophy },
      { text: "Where did I apply most?", icon: ChartPie },
      { text: "Which applications have no reply?", icon: Mail },
    ],
  },
  resumes: {
    items: [
      { text: "What's on my resume?", icon: FileText },
      { text: "What skills stand out?", icon: Sparkles },
      { text: "What's due this week?", icon: CalendarClock },
      { text: "Show my offers.", icon: Trophy },
    ],
  },
};

const ASSISTANT_DICTIONARY = [
  "application",
  "applications",
  "applied",
  "apply",
  "interview",
  "interviews",
  "offer",
  "offers",
  "rejected",
  "rejection",
  "reply",
  "replies",
  "deadline",
  "deadlines",
  "due",
  "today",
  "tomorrow",
  "week",
  "month",
  "company",
  "role",
  "resume",
  "skills",
  "recruiter",
  "linkedin",
  "naukri",
  "indeed",
  "remote",
  "salary",
  "pay",
  "pending",
  "completed",
  "done",
  "save",
  "add",
  "update",
  "show",
  "find",
  "summarize",
  "paste",
  "job",
  "post",
  "next",
  "what",
  "when",
  "where",
  "which",
  "who",
  "how",
  "has",
  "have",
  "the",
  "my",
  "any",
];

function getPagePrompts(pathname) {
  if (/^\/applications\/[a-f0-9]{24}(?:\/|$)/i.test(pathname)) {
    return PROMPTS.application;
  }
  if (pathname.startsWith("/applications")) return PROMPTS.applications;
  if (pathname.startsWith("/jobs")) return PROMPTS.jobs;
  if (pathname.startsWith("/resumes")) return PROMPTS.resumes;
  return PROMPTS.dashboard;
}

function AssistantMark({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-7 shrink-0 items-center justify-center rounded-[9px] border border-primary-tint/40 bg-primary-soft text-primary ${className}`}
    >
      <Sparkles className="size-3.5" />
    </span>
  );
}

function ActionCard({ action, onNavigate }) {
  const meta = ACTION_META[action.type] || {
    label: "Application updated",
    icon: CheckCircle2,
  };
  const Icon = meta.icon;
  const company = action.companyName;
  const role = action.role;

  return (
    <div className="w-full max-w-full rounded-[14px] border border-rule bg-surface p-3">
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-primary-soft text-primary">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-semibold leading-[1.3] text-ink">
            {meta.label}
          </p>
          {company || role ? (
            <p className="mt-0.5 truncate text-[12px] leading-[1.4] text-ink-soft">
              {[company, role].filter(Boolean).join(" — ")}
            </p>
          ) : null}
        </div>
      </div>
      {action.applicationId ? (
        <Link
          to={`/applications/${action.applicationId}`}
          onClick={onNavigate}
          className="mt-2.5 flex items-center justify-between border-t border-rule/60 pt-2 text-[11.5px] font-medium text-ink underline decoration-primary/60 underline-offset-2 outline-none transition-colors hover:text-primary-hover hover:decoration-primary focus-visible:rounded-[4px] focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          Open application
          <ArrowRight className="size-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

function MessageRow({ message, onNavigate }) {
  if (message.role === "user") {
    const isLong = message.text.length > 600;
    return (
      <BubbleGroup>
        <Bubble
          align="end"
          variant="default"
          className="max-w-[86%] [&>[data-slot=bubble-content]]:rounded-[16px] [&>[data-slot=bubble-content]]:rounded-br-[6px]"
        >
          <BubbleContent className="px-3.5 py-2.5 text-[13.5px] leading-[1.55] shadow-[0_1px_0_rgb(0_0_0_/_0.04)]">
            {isLong ? (
              <span className="block max-h-40 overflow-hidden">
                {message.text.slice(0, 420).trim()}…
              </span>
            ) : (
              message.text
            )}
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
    );
  }

  if (message.role === "error") {
    return (
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[9px] border border-danger-tint/50 bg-danger-bg text-danger">
          <AlertCircle className="size-3.5" />
        </span>
        <Bubble align="start" variant="destructive" className="max-w-full">
          <BubbleContent className="whitespace-pre-wrap px-3.5 py-2.5 text-[13px] leading-[1.55]">
            {message.text}
          </BubbleContent>
        </Bubble>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5">
      <AssistantMark className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Bubble
          align="start"
          variant="muted"
          className="max-w-full [&>[data-slot=bubble-content]]:rounded-bl-[6px]"
        >
          <BubbleContent className="whitespace-pre-wrap border-rule/70 px-3.5 py-2.5 text-[13.5px] leading-[1.6] text-ink">
            {message.text}
          </BubbleContent>
        </Bubble>
        {Array.isArray(message.actions) && message.actions.length > 0 ? (
          <div className="flex flex-col gap-2">
            {message.actions.map((action, index) => (
              <ActionCard
                key={`${message.id}-action-${index}`}
                action={action}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function TypingRow() {
  return (
    <div className="flex items-start gap-2.5" aria-live="polite">
      <AssistantMark className="mt-0.5" />
      <div className="flex min-h-10 items-center rounded-[16px] rounded-bl-[6px] border border-rule/70 bg-sunken/70 px-3.5 py-2.5">
        <LatticeLoader
          label="Reading your request"
          showTimer={false}
          cellSize={5}
          gap={2}
          fontSize={12.5}
          idleOpacity={0.22}
          color="var(--color-primary)"
          className="text-ink-soft"
        />
      </div>
    </div>
  );
}

function WelcomePrompts({ available, isSending, onPaste, onAsk, page }) {
  return (
    <div className="flex min-h-full flex-col justify-center px-4 py-8">
      <Empty className="border-0 p-0">
        <EmptyHeader className="max-w-none gap-0">
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute -inset-2 rounded-[22px] border border-primary-tint/25"
            />
            <EmptyMedia
              variant="icon"
              className="relative mb-0 size-14 rounded-[18px] border border-primary-tint/40 bg-primary-soft text-primary"
            >
              <Sparkles className="size-6" />
            </EmptyMedia>
          </div>
          <EmptyTitle className="mt-5 max-w-[17ch] text-[21px] font-semibold leading-[1.2] tracking-[-0.015em] text-ink">
            {available
              ? "Start with a job post or a question."
              : "The assistant is offline."}
          </EmptyTitle>
          {available ? null : (
            <EmptyDescription className="mt-2 max-w-[34ch] text-[13px] leading-[1.55] text-ink-soft">
              It needs a Google API key on the server. Everything else in
              Applied keeps working.
            </EmptyDescription>
          )}
        </EmptyHeader>

        {available ? (
          <EmptyContent className="mt-6 max-w-none gap-0">
            <Button
              type="button"
              variant="outline"
              disabled={isSending}
              onClick={onPaste}
              className="group h-auto w-full items-center justify-start gap-3 whitespace-normal rounded-[14px] border-primary-tint/50 bg-primary-soft/50 p-3 text-left hover:border-primary/50 hover:bg-primary-soft active:translate-y-px dark:bg-primary-soft/50 dark:hover:bg-primary-soft"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary text-on-primary">
                <ClipboardPaste className="size-4" />
              </span>
              <span className="text-[13px] font-semibold leading-[1.3] text-ink">
                Paste a job post
              </span>
            </Button>

            <div className="mt-3 grid w-full grid-cols-2 gap-2">
              {page.items.map(({ text, icon: Icon }) => (
                <Button
                  key={text}
                  type="button"
                  variant="outline"
                  disabled={isSending}
                  onClick={() => onAsk(text)}
                  className="group h-auto min-h-[68px] flex-col items-start justify-start gap-2 whitespace-normal rounded-[12px] border-rule bg-surface px-3 py-2.5 text-left hover:border-primary/40 hover:bg-primary-soft/30 dark:bg-surface dark:hover:bg-primary-soft/30"
                >
                  <span className="flex size-6 items-center justify-center rounded-[7px] bg-primary-soft text-primary">
                    <Icon className="size-3.5" />
                  </span>
                  <span className="text-[12px] font-medium leading-[1.35] text-ink">
                    {text}
                  </span>
                </Button>
              ))}
            </div>
          </EmptyContent>
        ) : null}
      </Empty>
    </div>
  );
}

export function AssistantPanel() {
  const {
    isOpen,
    open,
    close,
    messages,
    isSending,
    sendMessage,
    reset,
    available,
  } = useAssistant();
  const scrollRef = useRef(null);
  const predictiveRef = useRef(null);
  const location = useLocation();
  const page = useMemo(
    () => getPagePrompts(location.pathname),
    [location.pathname],
  );

  useEffect(() => {
    if (!isOpen) return;
    const frame = window.requestAnimationFrame(() => {
      predictiveRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages, isSending]);

  const focusComposer = () => {
    predictiveRef.current?.focus();
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(nextOpen) => (nextOpen ? open() : close())}
    >
      <SheetContent
        showCloseButton={false}
        className="left-0! w-screen! gap-0 overflow-hidden bg-surface p-0 max-sm:right-auto! sm:inset-y-3! sm:right-3! sm:left-auto! sm:h-auto! sm:w-[460px]! sm:max-w-[460px]! sm:rounded-[20px] sm:border sm:border-rule sm:shadow-[0_30px_80px_-30px_rgb(0_0_0_/_0.7)]"
        style={{ outline: "none" }}
        aria-describedby="assistant-description"
      >
        <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-surface">
          <SheetHeader className="shrink-0 gap-0 border-b border-rule/60 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-3.5 sm:pt-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-[11px] border border-primary-tint/40 bg-primary text-on-primary shadow-[0_8px_20px_-10px_rgb(var(--glow-rgb)/0.8)]"
              >
                <Sparkles className="size-4" />
              </span>

              <SheetTitle className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-[-0.01em] text-ink sm:text-[16px]">
                Applied Assistant
              </SheetTitle>

              <div className="flex shrink-0 items-center gap-0.5">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-lg"
                      disabled={isSending || messages.length === 0}
                      onClick={() => {
                        predictiveRef.current?.clear();
                        reset();
                      }}
                      aria-label="Start a new chat"
                      className="size-10 rounded-full text-ink-soft hover:text-ink"
                    >
                      <Plus className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    className="border-rule bg-surface text-[11px] text-ink"
                  >
                    New chat
                  </TooltipContent>
                </Tooltip>
                <SheetClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-lg"
                    aria-label="Close assistant"
                    className="size-10 rounded-full text-ink-soft hover:text-ink"
                  >
                    <X className="size-4" />
                  </Button>
                </SheetClose>
              </div>
            </div>
            <SheetDescription
              id="assistant-description"
              className="sr-only"
            >
              Paste a job post or ask about your applications.
            </SheetDescription>
          </SheetHeader>

          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-label="Assistant conversation"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-paper/40 [scrollbar-color:var(--color-rule)_transparent] [scrollbar-width:thin]"
          >
            {messages.length === 0 ? (
              <WelcomePrompts
                available={available}
                isSending={isSending}
                onPaste={focusComposer}
                onAsk={(text) => {
                  if (
                    window.matchMedia("(hover: hover) and (pointer: fine)")
                      .matches
                  ) {
                    predictiveRef.current?.focus();
                  }
                  sendMessage(text);
                }}
                page={page}
              />
            ) : (
              <div className="flex flex-col gap-5 px-4 py-5">
                {messages.map((message) => (
                  <MessageRow
                    key={message.id}
                    message={message}
                    onNavigate={close}
                  />
                ))}
                {isSending ? <TypingRow /> : null}
              </div>
            )}
          </div>

          <div className="shrink-0 bg-surface px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">
            <PredictiveText
              ref={predictiveRef}
              dictionary={ASSISTANT_DICTIONARY}
              placeholder={
                available
                  ? "Ask or paste a job post"
                  : "Assistant unavailable"
              }
              onSend={sendMessage}
              disabled={!available}
              busy={isSending}
              ariaLabel="Message Applied Assistant"
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default AssistantPanel;
