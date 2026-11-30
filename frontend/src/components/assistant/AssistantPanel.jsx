import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, RotateCcw, Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet.jsx";
import { Button } from "../ui/stash-button.jsx";
import { Spinner } from "../ui/Spinner.jsx";
import { Bubble, BubbleContent, BubbleGroup } from "../ui/bubble.jsx";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "../ui/input-group.jsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../ui/faq-search-empty.jsx";
import { useAssistant } from "../../context/AssistantContext.jsx";

const ACTION_LABELS = {
  application_created: "Application saved",
  application_exists: "Already in your list",
  application_updated: "Application updated",
  reply_added: "Reply added",
  reply_completed: "Reply completed",
};

const EXAMPLES = [
  "What's due this week?",
  "Show my offers.",
  "How many applications came from LinkedIn?",
];

function ActionBubble({ action, onNavigate }) {
  const label = ACTION_LABELS[action.type] || "Application updated";
  const company = action.companyName;
  const role = action.role;

  return (
    <Bubble align="start" variant="outline" className="w-full max-w-full">
      <BubbleContent className="w-full">
        <p className="text-[12px] font-medium text-ink">{label}</p>
        {company || role ? (
          <p className="mt-0.5 text-[13px] leading-[1.45] text-ink-soft">
            {[company, role].filter(Boolean).join(" — ")}
          </p>
        ) : null}
        {action.applicationId ? (
          <Button
            asChild
            className="mt-1.5 h-auto p-0 text-[12px]"
            size="sm"
            variant="link"
          >
            <Link
              to={`/applications/${action.applicationId}`}
              onClick={onNavigate}
            >
              Open application
            </Link>
          </Button>
        ) : null}
      </BubbleContent>
    </Bubble>
  );
}

function MessageRow({ message, onNavigate }) {
  if (message.role === "user") {
    const isLong = message.text.length > 600;
    return (
      <BubbleGroup>
        <Bubble align="end" variant="default">
          <BubbleContent className="whitespace-pre-wrap">
            {isLong ? (
              <>
                <span className="mb-1.5 block text-[11px] font-medium opacity-75">
                  Pasted text · {message.text.length.toLocaleString()} characters
                </span>
                <span className="block max-h-40 overflow-hidden">
                  {message.text.slice(0, 420).trim()}…
                </span>
              </>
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
      <BubbleGroup>
        <Bubble align="start" variant="destructive">
          <BubbleContent className="whitespace-pre-wrap">
            {message.text}
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <BubbleGroup>
        <Bubble align="start" variant="muted">
          <BubbleContent className="whitespace-pre-wrap text-[13.5px] leading-[1.6]">
            {message.text}
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
      {Array.isArray(message.actions)
        ? message.actions.map((action, index) => (
            <ActionBubble
              key={`${message.id}-action-${index}`}
              action={action}
              onNavigate={onNavigate}
            />
          ))
        : null}
    </div>
  );
}

function TypingBubble() {
  return (
    <BubbleGroup>
      <Bubble align="start" variant="muted">
        <BubbleContent className="flex items-center gap-2 text-[13px] text-ink-soft">
          <Spinner size="sm" className="text-ink-soft" />
          Reading your request
        </BubbleContent>
      </Bubble>
    </BubbleGroup>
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
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages, isSending]);

  const submit = () => {
    const text = input.trim();
    if (!text || !available || isSending) return;
    setInput("");
    sendMessage(text);
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(nextOpen) => (nextOpen ? open() : close())}
    >
      <SheetContent
        className="w-full gap-0 p-0 sm:max-w-[440px]"
        aria-describedby="assistant-description"
      >
        <SheetHeader className="shrink-0 border-b border-rule p-4 pr-12">
          <div className="flex items-start justify-between gap-3">
            <div>
              <SheetTitle className="whitespace-nowrap">
                Applied Assistant
              </SheetTitle>
              <SheetDescription id="assistant-description">
                Paste a job post or ask about your applications.
              </SheetDescription>
            </div>
            <Button
              className="h-8 shrink-0 gap-1.5 px-2 text-[12px] text-ink-soft"
              disabled={isSending}
              onClick={reset}
              size="sm"
              variant="ghost"
            >
              <RotateCcw className="size-3.5" />
              New
            </Button>
          </div>
        </SheetHeader>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-label="Assistant conversation"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5"
        >
          {messages.length === 0 ? (
            <Empty className="border-0 p-0">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Sparkles className="size-5" />
                </EmptyMedia>
                <EmptyTitle>
                  {available
                    ? "What are we working on?"
                    : "Assistant is not configured"}
                </EmptyTitle>
                <EmptyDescription>
                  {available
                    ? "Paste a job or internship post and I'll save it. You can also ask about deadlines, replies, offers or your resume."
                    : "Add GOOGLE_API_KEY to the backend environment to turn on the assistant."}
                </EmptyDescription>
              </EmptyHeader>
              {available ? (
                <EmptyContent>
                  <div className="flex w-full flex-col gap-2">
                    {EXAMPLES.map((example) => (
                      <Button
                        key={example}
                        className="h-auto justify-start whitespace-normal px-3 py-2 text-left text-[13px] font-normal text-ink"
                        onClick={() => sendMessage(example)}
                        variant="outline"
                      >
                        {example}
                      </Button>
                    ))}
                  </div>
                </EmptyContent>
              ) : null}
            </Empty>
          ) : (
            <div className="flex flex-col gap-4">
              {messages.map((message) => (
                <MessageRow
                  key={message.id}
                  message={message}
                  onNavigate={close}
                />
              ))}
              {isSending ? <TypingBubble /> : null}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-rule bg-surface p-3">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <InputGroup className="min-h-12 items-end rounded-xl border-rule bg-paper">
              <InputGroupTextarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    submit();
                  }
                }}
                placeholder="Paste a job post or ask a question"
                rows={1}
                disabled={!available || isSending}
                aria-label="Message Applied Assistant"
                className="max-h-32 min-h-10 text-[14px] leading-[1.5]"
              />
              <InputGroupAddon align="inline-end" className="self-end pb-1.5">
                <InputGroupButton
                  aria-label="Send message"
                  disabled={!available || isSending || !input.trim()}
                  size="icon-sm"
                  type="submit"
                  variant="default"
                >
                  <ArrowUp className="size-4" />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
          <p className="mt-2 text-[11px] leading-[1.45] text-ink-soft/75">
            Pasted text is sent to Google Gemini to extract the application.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default AssistantPanel;
