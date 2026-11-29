/**
 * RepliesByType
 * Plain labels, a thin track and a count. No badges, no icons.
 */
import React from "react";
import { useCardFx } from "../../hooks/useCardFx.js";
import { REPLY_TYPES, REPLY_LABELS } from "../../lib/constants.js";
import { cn } from "../../lib/cn.js";

export function RepliesByType({ repliesByType = {}, className = "" }) {
  const { cardRef, handlers } = useCardFx({ tilt: true, glow: true });

  const items = REPLY_TYPES.map((type) => ({
    type,
    label: REPLY_LABELS[type] || type,
    count: repliesByType[type] || 0,
  }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  const maxCount = items.length > 0 ? Math.max(...items.map((x) => x.count)) : 1;

  return (
    <div
      ref={cardRef}
      {...handlers}
      className={cn(
        "card-fx card-fx-tilt rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 select-none",
        className
      )}
      role="region"
      aria-label="Replies by type"
    >
      <div className="relative z-10">
        <h2 className="mb-4 text-[20px] font-bold leading-[1.2] text-ink">
          Replies by type
        </h2>

        {items.length === 0 ? (
          <p className="py-4 text-[14px] leading-[20px] text-ink-soft">
            Appears after your first reply.
          </p>
        ) : (
          <ul className="m-0 list-none space-y-1 p-0">
            {items.map((item) => {
              const widthPercent = Math.max(8, (item.count / maxCount) * 100);

              return (
                <li
                  key={item.type}
                  className="flex h-10 items-center gap-3 text-[13px]"
                >
                  <span className="w-[92px] shrink-0 truncate text-ink-soft">
                    {item.label}
                  </span>
                  <div
                    className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-sunken"
                    aria-hidden="true"
                  >
                    <div
                      style={{ width: `${widthPercent}%` }}
                      className="h-full rounded-full bg-primary/80 transition-all duration-300"
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right font-semibold text-ink tnum">
                    {item.count}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default RepliesByType;
