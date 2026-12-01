/**
 * NeedsAttention
 * One quiet table of pending deadlines. Company and reply type are plain text,
 * the due state is coloured text, and the action is the StashUI button.
 */
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { applicationsApi } from "../../api/endpoints.js";
import { queryKeys } from "../../api/queryKeys.js";
import { useCardFx } from "../../hooks/useCardFx.js";
import { Button } from "../ui/Button.jsx";
import { REPLY_LABELS } from "../../lib/constants.js";
import { daysUntil, dueText } from "../../lib/format.js";
import { cn } from "../../lib/cn.js";

export function NeedsAttention({
  attention = [],
  attentionTotal = 0,
  deadlines = {},
  className = "",
}) {
  const queryClient = useQueryClient();
  const { cardRef, handlers } = useCardFx({ tilt: false, glow: true });
  const [pendingIds, setPendingIds] = useState(() => new Set());

  const items = useMemo(
    () => [...attention].sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 6),
    [attention]
  );

  const markAsDoneMutation = useMutation({
    mutationFn: ({ applicationId, replyId }) =>
      applicationsApi.updateReply(applicationId, replyId, { completed: true }),

    onMutate: async ({ replyId }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.stats });
      const previousStats = queryClient.getQueryData(queryKeys.stats);

      if (previousStats) {
        const removed = (previousStats.attention || []).find(
          (item) => item.replyId === replyId
        );
        const newDeadlines = { ...previousStats.deadlines };
        newDeadlines.pending = Math.max(0, (newDeadlines.pending || 0) - 1);
        if (removed?.deadline) {
          const days = daysUntil(removed.deadline);
          if (days < 0) {
            newDeadlines.overdue = Math.max(0, (newDeadlines.overdue || 0) - 1);
          } else if (days <= 7) {
            newDeadlines.dueSoon = Math.max(0, (newDeadlines.dueSoon || 0) - 1);
          }
        }
        newDeadlines.next14 = (newDeadlines.next14 || []).filter(
          (item) => item.replyId !== replyId
        );

        queryClient.setQueryData(queryKeys.stats, {
          ...previousStats,
          attention: (previousStats.attention || []).filter(
            (item) => item.replyId !== replyId
          ),
          attentionTotal: Math.max(0, (previousStats.attentionTotal || 0) - 1),
          deadlines: newDeadlines,
        });
      }

      return { previousStats };
    },

    onError: (_err, { replyId }, context) => {
      if (context?.previousStats) {
        queryClient.setQueryData(queryKeys.stats, context.previousStats);
      }
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(replyId);
        return next;
      });
      toast.error("Couldn't update the reply. Try again.");
    },

    onSuccess: (updatedApp, { applicationId, replyId }) => {
      if (updatedApp) {
        queryClient.setQueryData(
          queryKeys.applications.detail(applicationId),
          updatedApp
        );
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.applications.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.stats });
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(replyId);
        return next;
      });
      toast.success("Marked as done");
    },
  });

  const handleMarkAsDone = (item) => {
    if (pendingIds.has(item.replyId)) return;
    setPendingIds((prev) => new Set(prev).add(item.replyId));
    markAsDoneMutation.mutate({
      applicationId: item.applicationId,
      replyId: item.replyId,
    });
  };

  return (
    <section
      ref={cardRef}
      {...handlers}
      className={cn(
        "card-fx rounded-[16px] border border-rule/80 bg-surface p-5 sm:p-6 select-none",
        className
      )}
      aria-labelledby="needs-attention-title"
    >
      <div className="relative z-10">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2
            id="needs-attention-title"
            className="text-[20px] font-bold leading-[1.2] text-ink"
          >
            Needs attention
          </h2>
          {attentionTotal > 0 && (
            <Link
              to="/applications?sort=deadline"
              className="text-[13px] font-semibold text-primary hover:underline focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 rounded-[4px]"
            >
              View all ({attentionTotal})
            </Link>
          )}
        </div>

        {items.length === 0 ? (
          <p className="py-8 text-[14px] leading-[20px] text-ink-soft">
            {(deadlines?.pending ?? 0) === 0
              ? "Add a reply with a deadline to see it here."
              : "No missed or upcoming deadlines this week."}
          </p>
        ) : (
          <ul className="m-0 list-none p-0">
            {items.map((item) => {
              const days = daysUntil(item.deadline);
              const due = dueText(item.deadline, { inMissedGroup: days < 0 });
              const isPending = pendingIds.has(item.replyId);

              return (
                <li
                  key={item.replyId}
                  className="flex flex-col gap-2 border-b border-rule/60 py-3.5 last:border-b-0 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/applications/${item.applicationId}/replies`}
                      title={`${item.companyName} — ${
                        REPLY_LABELS[item.type] || item.type
                      }`}
                      className="block truncate text-[14px] font-semibold text-ink hover:underline focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 rounded-[4px]"
                    >
                      {item.companyName}
                      <span className="font-normal text-[13px] text-ink-soft">
                        {" "}
                        — {REPLY_LABELS[item.type] || item.type}
                      </span>
                    </Link>
                    <p className="mt-0.5 truncate text-[12px] text-ink-soft">
                      {item.role}
                    </p>
                  </div>

                  <span
                    className={cn(
                      "shrink-0 text-[13px] font-medium tnum sm:text-right",
                      days < 0
                        ? "text-danger"
                        : days <= 7
                        ? "text-primary"
                        : "text-ink-soft"
                    )}
                  >
                    {due}
                  </span>

                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={isPending}
                    onClick={() => handleMarkAsDone(item)}
                    className="h-8 shrink-0 px-3 text-[12px] sm:justify-self-end"
                    aria-label={`Mark as done for ${item.companyName}`}
                  >
                    Mark as done
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

export default NeedsAttention;
