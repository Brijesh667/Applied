"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";

import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/Spinner.jsx";

const DEFAULT_WORDS = [
  "what",
  "whatever",
  "what's",
  "when",
  "where",
  "which",
  "bright",
  "brighter",
  "brigade",
  "sunny",
  "sunset",
  "sun",
  "day",
  "dance",
  "data",
  "a",
  "an",
  "any",
];

export const PredictiveText = forwardRef(function PredictiveText(
  {
    dictionary = DEFAULT_WORDS,
    placeholder = "Write a message",
    onSend,
    className = "",
    ariaLabel = "Message",
    maxLength = 20000,
    disabled = false,
    busy = false,
  },
  ref,
) {
  const [text, setText] = useState("");
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [wordFrequency, setWordFrequency] = useState({});
  const inputRef = useRef(null);
  const suggestionId = useId();
  const reduceMotion = useReducedMotion();

  const enrichedDictionary = useCallback(() => {
    const frequentWords = Object.keys(wordFrequency).sort(
      (a, b) => wordFrequency[b] - wordFrequency[a],
    );
    return Array.from(new Set([...frequentWords, ...dictionary]));
  }, [dictionary, wordFrequency]);

  const lastWord = useMemo(() => {
    const words = text.split(/\s+/);
    return words[words.length - 1].toLowerCase();
  }, [text]);

  const suggestions = useMemo(() => {
    if (disabled || busy || lastWord.length === 0) return [];
    const dict = enrichedDictionary();
    return dict
      .filter(
        (word) =>
          word.toLowerCase().startsWith(lastWord) &&
          word.toLowerCase() !== lastWord,
      )
      .slice(0, 3);
  }, [lastWord, enrichedDictionary, disabled, busy]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setActiveSuggestionIndex(-1));
    return () => cancelAnimationFrame(frame);
  }, [text]);

  useLayoutEffect(() => {
    const element = inputRef.current;
    if (!element) return;
    element.style.height = "0px";
    element.style.height = `${Math.min(Math.max(element.scrollHeight, 48), 160)}px`;
  }, [text]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => inputRef.current?.focus({ preventScroll: true }),
      clear: () => {
        setText("");
        setActiveSuggestionIndex(-1);
        window.requestAnimationFrame(() => {
          inputRef.current?.focus({ preventScroll: true });
        });
      },
    }),
    [],
  );

  const applySuggestion = useCallback(
    (suggestion) => {
      const words = text.split(/\s+/);
      words[words.length - 1] = suggestion;
      setText(`${words.join(" ")} `);
      setActiveSuggestionIndex(-1);
      inputRef.current?.focus({ preventScroll: true });
    },
    [text],
  );

  const handleSend = useCallback(() => {
    const message = text.trim();
    if (!message || disabled || busy) return;

    const usedWords = message.toLowerCase().split(/\s+/);
    setWordFrequency((previous) => {
      const updated = { ...previous };
      usedWords.forEach((word) => {
        updated[word] = (updated[word] ?? 0) + 1;
      });
      return updated;
    });

    onSend?.(message);
    setText("");
    setActiveSuggestionIndex(-1);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
  }, [text, onSend, disabled, busy]);

  const handleKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return;

    switch (event.key) {
      case "Enter": {
        if (event.shiftKey) return;
        if (
          activeSuggestionIndex >= 0 &&
          suggestions[activeSuggestionIndex]
        ) {
          event.preventDefault();
          applySuggestion(suggestions[activeSuggestionIndex]);
        } else {
          event.preventDefault();
          handleSend();
        }
        break;
      }

      case "Tab": {
        if (!event.shiftKey && suggestions.length > 0) {
          event.preventDefault();
          const next = (activeSuggestionIndex + 1) % suggestions.length;
          setActiveSuggestionIndex(next);
        }
        break;
      }

      case "ArrowRight": {
        const input = inputRef.current;
        if (
          suggestions.length > 0 &&
          input &&
          input.selectionStart === input.selectionEnd &&
          input.selectionStart === text.length
        ) {
          event.preventDefault();
          applySuggestion(suggestions[0]);
        }
        break;
      }

      case "Escape": {
        if (text.length > 0) {
          event.preventDefault();
          setText("");
        }
        break;
      }

      default:
        break;
    }
  };

  const showSuggestions = suggestions.length > 0 && !disabled && !busy;

  return (
    <div className={cn("relative w-full", className)}>
      <AnimatePresence>
        {showSuggestions ? (
          <motion.div
            initial={
              reduceMotion ? false : { opacity: 0, y: 6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.98 }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 500, damping: 32 }
            }
            id={suggestionId}
            className="absolute bottom-[calc(100%+8px)] left-0 z-20 flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-rule bg-surface p-1 shadow-[0_10px_24px_-18px_rgb(0_0_0_/_0.6)] [scrollbar-width:none]"
            role="listbox"
            aria-label="Word suggestions"
          >
            {suggestions.map((word, index) => (
              <button
                key={word}
                type="button"
                role="option"
                aria-selected={index === activeSuggestionIndex}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => applySuggestion(word)}
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-medium leading-[16px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
                  index === activeSuggestionIndex
                    ? "bg-primary-soft text-primary-hover"
                    : "text-ink-soft hover:bg-primary-soft/60 hover:text-ink",
                )}
              >
                {word}
              </button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="relative w-full">
        <textarea
          ref={inputRef}
          rows={1}
          value={text}
          maxLength={maxLength}
          disabled={disabled}
          readOnly={busy}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-autocomplete="list"
          aria-controls={showSuggestions ? suggestionId : undefined}
          autoComplete="off"
          spellCheck
          className="block max-h-40 min-h-12 w-full resize-none overflow-y-auto rounded-[14px] border border-rule bg-surface py-3 pr-14 pl-4 text-[14px] leading-[1.5] text-ink transition-[border-color,box-shadow] placeholder:text-ink-soft focus-visible:outline-none! focus-visible:border-primary/35 focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || busy || !text.trim()}
          aria-label="Send message"
          className="absolute right-2 bottom-2 inline-grid size-9 place-items-center rounded-full bg-primary text-on-primary shadow-[0_8px_18px_-8px_rgb(var(--glow-rgb)/0.8)] transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:bg-sunken disabled:text-ink-soft disabled:opacity-100 disabled:shadow-none"
        >
          {busy ? (
            <Spinner className="size-4" />
          ) : (
            <ArrowUp className="size-[18px]" />
          )}
        </button>
      </div>
    </div>
  );
});

export default PredictiveText;
