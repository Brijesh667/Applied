/**
 * StatusBreakdown
 * Application status as a CSS donut plus a text legend. No SVG, no icon
 * chips: a colour dot and a label per row.
 */
import React from "react";
import { Link } from "react-router-dom";
import { useCardFx } from "../../hooks/useCardFx.js";
import { STATUSES, STATUS_LABELS } from "../../lib/constants.js";
import { getStatusColorVar } from "../../lib/applications.js";
import { cn } from "../../lib/cn.js";

export function StatusBreakdown({
  byStatus = {},
  total = 0,
  className = "",
  showHeading = true,
}) {
  const { cardRef, handlers } = useCardFx({ tilt: true, glow: true });

  const items = STATUSES.map((status) => ({
    status,
    label: STATUS_LABELS[status] || status,
    count: byStatus[status] || 0,
    color: getStatusColorVar(status),
  }));

  let cursor = 0;
  const stops = items
    .filter((item) => item.count > 0)
    .map((item) => {
      const start = cursor;
      cursor += (item.count / total) * 100;
      return `${item.color} ${start}% ${cursor}%`;
    });

  return (
    <div
      ref={cardRef}
      {...handlers}
      className={cn(
        "card-fx card-fx-tilt rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 select-none",
        className
      )}
      role="region"
      aria-label="Application status"
    >
      <div className="relative z-10">
        {showHeading && (
          <h2 className="mb-5 text-[20px] font-bold leading-[1.2] text-ink">
            Application status
          </h2>
        )}

        {total === 0 ? (
          <p className="py-4 text-[14px] leading-[20px] text-ink-soft">
            Appears after your first application.
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-6">
            <div
              className="relative h-[148px] w-[148px] shrink-0 rounded-full"
              style={{
                background: `conic-gradient(${stops.join(", ") || "var(--color-rule)"})`,
              }}
              role="img"
              aria-label={`${total} applications by status`}
            >
              <div className="absolute inset-[22px] flex flex-col items-center justify-center rounded-full bg-surface">
                <span className="text-[28px] font-bold leading-none text-ink tnum">
                  {total}
                </span>
                <span className="mt-1 text-[12px] font-medium text-ink-soft">
                  Total
                </span>
              </div>
            </div>

            <ul className="w-full min-w-[100px] flex-1 list-none space-y-1 p-0">
              {items.map((item) => (
                <li key={item.status}>
                  <Link
                    to={`/applications?status=${item.status}`}
                    className="flex items-center justify-between gap-3 rounded-[6px] px-2 py-1.5 text-[13px] transition-colors hover:bg-sunken/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-ink-soft">{item.label}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-ink tnum">
                      {item.count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default StatusBreakdown;
