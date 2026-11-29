/**
 * DeadlineRuler
 * The signature 14-day deadline view for the dashboard.
 *
 * Interaction model adapted from StashUI's "mini-calendar" (Kibo UI, q3):
 * a horizontal strip of days with the selected day's agenda underneath.
 * Rebuilt with native Date and the project's tokens so it adds no dependencies
 * and stays inside the navy/blue design system.
 *
 * - 14 consecutive days starting today, one column per day on desktop,
 *   horizontally scrollable on narrow screens.
 * - Every day is a real button (radiogroup semantics) with full date labels.
 * - Selecting a day lists every pending deadline on it.
 * - Today is outlined, the selected day is filled with primary.
 */
import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCardFx } from "../../hooks/useCardFx.js";
import { REPLY_LABELS } from "../../lib/constants.js";
import { dueText, daysUntil } from "../../lib/format.js";
import { cn } from "../../lib/cn.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const addDays = (date, days) =>
  new Date(date.getTime() + days * DAY_MS);

const dayKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const weekdayShort = new Intl.DateTimeFormat("en-IN", { weekday: "short" });
const weekdayLong = new Intl.DateTimeFormat("en-IN", { weekday: "long" });
const dayNumber = new Intl.DateTimeFormat("en-IN", { day: "numeric" });
const monthShort = new Intl.DateTimeFormat("en-IN", { month: "short" });
const fullDate = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

export function DeadlineRuler({ deadlines = [], className = "" }) {
  const { cardRef, handlers } = useCardFx({ tilt: false, glow: true });
  const dayRefs = useRef([]);

  const today = useMemo(() => startOfDay(new Date()), []);
  const days = useMemo(
    () =>
      Array.from({ length: 14 }, (_, index) => {
        const date = addDays(today, index);
        return {
          date,
          key: dayKey(date),
          isToday: index === 0,
          isWeekend: date.getDay() === 0 || date.getDay() === 6,
        };
      }),
    [today]
  );

  const eventsByDay = useMemo(() => {
    const map = new Map();
    for (const deadline of deadlines) {
      if (!deadline?.deadline) continue;
      const key = dayKey(deadline.deadline);
      const list = map.get(key) || [];
      list.push(deadline);
      map.set(key, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    }
    return map;
  }, [deadlines]);

  const firstDayWithEvents = useMemo(
    () => days.find((day) => eventsByDay.has(day.key)),
    [days, eventsByDay]
  );

  const [selectedKey, setSelectedKey] = useState(
    () => firstDayWithEvents?.key || days[0].key
  );

  const selectedDay = days.find((day) => day.key === selectedKey) || days[0];
  const selectedEvents = eventsByDay.get(selectedDay.key) || [];
  const total = deadlines.length;

  const rangeLabel = `${monthShort.format(days[0].date)} ${dayNumber.format(
    days[0].date
  )} – ${monthShort.format(days[13].date)} ${dayNumber.format(days[13].date)}`;

  const focusDay = (index) => {
    const next = dayRefs.current[index];
    if (next) next.focus();
  };

  const handleDayKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = Math.min(index + 1, days.length - 1);
    if (event.key === "ArrowLeft") nextIndex = Math.max(index - 1, 0);
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = days.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    setSelectedKey(days[nextIndex].key);
    focusDay(nextIndex);
  };

  return (
    <section
      ref={cardRef}
      {...handlers}
      aria-labelledby="deadline-ruler-title"
      className={cn(
        "card-fx rounded-[12px] bg-surface border border-rule p-5 sm:p-6 select-none min-w-0",
        className
      )}
    >
      <div className="relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-rule/60">
          <div className="min-w-0">
            <h2
              id="deadline-ruler-title"
              className="text-[20px] sm:text-[22px] leading-[26px] sm:leading-[28px] font-bold text-ink"
            >
              Deadline ruler
            </h2>
            <p className="text-[13px] leading-[18px] text-ink-soft mt-1">
              {total === 0
                ? "No deadlines in the next 14 days."
                : `${total} ${
                    total === 1 ? "deadline" : "deadlines"
                  } in the next 14 days.`}
            </p>
          </div>
          <span className="text-[12px] font-medium text-ink-soft tnum">
            {rangeLabel}
          </span>
        </div>

        {/* Day strip */}
        <div
          role="radiogroup"
          aria-label="Choose a day to see its deadlines"
          className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2 scrollbar-none md:grid md:grid-cols-[repeat(14,minmax(0,1fr))] md:gap-1.5 md:overflow-visible"
        >
          {days.map((day, index) => {
            const isSelected = day.key === selectedKey;
            const count = (eventsByDay.get(day.key) || []).length;
            return (
              <button
                key={day.key}
                ref={(node) => {
                  dayRefs.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${fullDate.format(day.date)}, ${count} ${
                  count === 1 ? "deadline" : "deadlines"
                }`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelectedKey(day.key)}
                onKeyDown={(event) => handleDayKeyDown(event, index)}
                className={cn(
                  "relative shrink-0 min-w-[46px] md:min-w-0 rounded-[8px] border px-1 py-2 text-center transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
                  isSelected
                    ? "bg-primary border-primary text-on-primary"
                    : day.isToday
                    ? "bg-primary-soft/50 border-primary text-primary hover:bg-primary-soft"
                    : "bg-paper border-rule/70 text-ink hover:bg-sunken"
                )}
              >
                <span
                  className={cn(
                    "block text-[10px] leading-[14px] font-medium",
                    isSelected
                      ? "text-on-primary/75"
                      : day.isWeekend
                      ? "text-placeholder"
                      : "text-ink-soft"
                  )}
                >
                  {day.isToday ? "Today" : weekdayShort.format(day.date)}
                </span>
                <span className="block text-[16px] leading-[20px] font-bold tnum mt-0.5">
                  {dayNumber.format(day.date)}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mx-auto mt-1 block h-[5px] w-[5px] rounded-full",
                    count === 0
                      ? "bg-transparent"
                      : isSelected
                      ? "bg-on-primary"
                      : "bg-primary"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Selected day agenda */}
        <div className="mt-4 rounded-[10px] border border-rule/70 bg-paper/60 p-3 sm:p-4 min-h-[132px]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-[14px] leading-[20px] font-bold text-ink">
              {selectedDay.isToday ? "Today" : weekdayLong.format(selectedDay.date)}
              <span className="font-medium text-ink-soft">
                {" · "}
                {dayNumber.format(selectedDay.date)}{" "}
                {monthShort.format(selectedDay.date)}
              </span>
            </h3>
            <span className="text-[12px] leading-[16px] font-semibold text-ink-soft tnum">
              {selectedEvents.length}{" "}
              {selectedEvents.length === 1 ? "deadline" : "deadlines"}
            </span>
          </div>

          {selectedEvents.length === 0 ? (
            <div className="py-5 text-center">
              <p className="text-[14px] leading-[20px] text-ink-soft">
                Nothing due on this day.
              </p>
              {firstDayWithEvents && firstDayWithEvents.key !== selectedKey && (
                <button
                  type="button"
                  onClick={() => setSelectedKey(firstDayWithEvents.key)}
                  className="mt-2 text-[13px] font-semibold text-primary hover:underline focus:outline-none focus-visible:outline-2 focus-visible:outline-primary rounded-[4px] cursor-pointer"
                >
                  Jump to {weekdayShort.format(firstDayWithEvents.date)}{" "}
                  {dayNumber.format(firstDayWithEvents.date)}{" "}
                  {monthShort.format(firstDayWithEvents.date)}
                </button>
              )}
            </div>
          ) : (
            <ul className="list-none p-0 m-0 space-y-1.5">
              {selectedEvents.map((item) => (
                <li
                  key={item.replyId}
                  className="group relative rounded-[8px] border border-rule/50 bg-surface hover:bg-sunken/40 transition-colors p-2.5 sm:px-3 sm:py-2.5"
                >
                  <Link
                    to={`/applications/${item.applicationId}/replies`}
                    className="absolute inset-0 z-0 rounded-[8px] focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                    aria-label={`${item.companyName}, ${item.role} - view replies`}
                  />
                  <div className="relative z-10 pointer-events-none flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                    <div className="min-w-0 flex-1">
                      <span className="block text-[14px] leading-[18px] font-bold text-ink truncate">
                        {item.companyName}
                      </span>
                      <span className="block text-[12px] leading-[16px] text-ink-soft truncate mt-0.5">
                        {item.role}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 sm:shrink-0">
                      <span className="text-[12px] text-ink-soft">
                        {REPLY_LABELS[item.type] || item.type}
                      </span>
                      <span
                        className={cn(
                          "text-[12px] font-medium tnum",
                          daysUntil(item.deadline) < 0
                            ? "text-danger"
                            : daysUntil(item.deadline) <= 7
                            ? "text-primary"
                            : "text-ink-soft"
                        )}
                      >
                        {dueText(item.deadline)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <Link
            to="/applications?sort=deadline"
            className="text-[13px] leading-[18px] font-semibold text-ink hover:underline focus:outline-none focus-visible:outline-2 focus-visible:outline-primary rounded-[4px]"
          >
            View every pending deadline
          </Link>
          <span className="hidden sm:inline text-[12px] leading-[16px] text-ink-soft">
            Use arrow keys to move between days
          </span>
        </div>
      </div>
    </section>
  );
}

export default DeadlineRuler;
