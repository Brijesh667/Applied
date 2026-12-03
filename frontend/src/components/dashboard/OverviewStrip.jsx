/**
 * OverviewStrip
 * Five quiet KPI cards. No icons: a coloured top rule carries the category,
 * the number carries the weight.
 */
import React from "react";
import { Link } from "react-router-dom";
import SpotlightCard from "../ui/SpotlightCard-TS-TW.jsx";
import { cn } from "../../lib/cn.js";
import { DEADLINE_LABELS } from "../../lib/format.js";

function KpiCard({ item }) {
  return (
    <SpotlightCard
      className={cn(
        "flex min-h-[128px] rounded-[16px] border border-rule/80 bg-surface",
        item.gridClass
      )}
    >
      <Link
        to={item.to}
        className="relative z-[1] flex min-h-[128px] flex-1 cursor-pointer select-none flex-col p-5 transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r",
            item.accentClass
          )}
        />
        <div className="relative z-10 flex h-full flex-col justify-between">
          <span
            className={cn(
              "block text-[38px] leading-[1] font-bold tnum tracking-[-0.03em]",
              item.numColor || "text-ink"
            )}
          >
            {item.value}
          </span>
          <div className="mt-4">
            <span className="block text-[14px] leading-[18px] font-semibold text-ink">
              {item.label}
            </span>
            <span className="mt-0.5 block text-[12px] leading-[16px] text-ink-soft truncate">
              {item.subLine}
            </span>
          </div>
        </div>
      </Link>
    </SpotlightCard>
  );
}

export function OverviewStrip({ stats, className = "" }) {
  const total = stats?.total ?? 0;
  const replied = stats?.replied ?? 0;
  const noReply = stats?.noReply ?? 0;
  const overdue = stats?.deadlines?.overdue ?? 0;
  const dueSoon = stats?.deadlines?.dueSoon ?? 0;
  const offers = stats?.byStatus?.offer ?? 0;
  const rejected = stats?.byStatus?.rejected ?? 0;

  const items = [
    {
      id: "applied",
      label: "Applied",
      value: total,
      to: "/applications",
      subLine: total === 0 ? "none yet" : `${noReply} no reply yet`,
      accentClass: "from-primary to-primary/20",
      numColor: total > 0 ? "text-primary" : "text-ink",
    },
    {
      id: "replied",
      label: "Got a reply",
      value: replied,
      to: "/applications?replied=true",
      subLine: replied === 0 ? "none yet" : `of ${total} applications`,
      accentClass: "from-status-in-process-fg to-status-in-process-fg/20",
      numColor: replied > 0 ? "text-status-in-process-fg" : "text-ink",
    },
    {
      id: "missed",
      label: DEADLINE_LABELS.missed,
      value: overdue,
      to: "/applications?deadline=missed",
      subLine: overdue === 0 ? "none yet" : "past deadline",
      accentClass: "from-danger to-danger/20",
      numColor: overdue > 0 ? "text-danger" : "text-ink",
    },
    {
      id: "thisWeek",
      label: DEADLINE_LABELS.thisWeek,
      value: dueSoon,
      to: "/applications?deadline=week",
      subLine: dueSoon === 0 ? "none yet" : "due in 7 days",
      accentClass:
        "from-[var(--color-due-soon)] to-[var(--color-due-soon-soft)]",
      numColor: dueSoon > 0 ? "text-[var(--color-due-soon)]" : "text-ink",
    },
    {
      id: "offers",
      label: "Offers",
      value: offers,
      to: "/applications?status=offer",
      gridClass: "col-span-2 md:col-span-1",
      subLine: offers === 0 ? "none yet" : `${rejected} rejected`,
      accentClass: "from-status-offer-fg to-status-offer-fg/20",
      numColor: offers > 0 ? "text-status-offer-fg" : "text-ink",
    },
  ];

  return (
    <div
      className={cn("grid grid-cols-2 md:grid-cols-5 gap-4 select-none", className)}
      role="region"
      aria-label="Key performance indicators"
    >
      {items.map((item) => (
        <KpiCard key={item.id} item={item} />
      ))}
    </div>
  );
}

export default OverviewStrip;
