"use client";

import {
  Check,
  Clock3,
  Hash,
  Pencil,
  Plus,
  ShieldCheck,
  ShieldOff,
  Undo2,
} from "lucide-react";

import type { SectionSpaceView } from "@/lib/data/sections";
import { formatNumber } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";

import { FREQUENCY_LABELS, TIME_OF_DAY_LABELS } from "./section-styles";

export function SectionSpaceCard({
  space,
  busy,
  onEdit,
  onProgress,
}: {
  space: SectionSpaceView;
  busy: boolean;
  onEdit: () => void;
  onProgress: (mode: "add" | "reset", delta?: number) => void;
}) {
  const progress = Math.min(
    100,
    Math.round((space.currentValue / space.targetValue) * 100),
  );
  const isComplete = space.isComplete;
  const isAvoid = space.kind === "avoid";
  const isCounter = space.kind === "counter";
  const quickDelta = space.targetValue >= 50 ? 10 : 5;
  const showQuickAdd = isCounter && space.targetValue >= 10;

  return (
    <article
      data-space-id={space.id}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[22px] border p-4 transition-all duration-300",
        isComplete
          ? "border-emerald/25 bg-emerald/[0.045]"
          : isAvoid
            ? "border-gold/15 bg-gold/[0.025]"
            : "border-white/[0.07] bg-white/[0.025]",
        "hover:border-white/15 hover:bg-white/[0.04]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            className={cn(
              "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl border",
              isComplete
                ? "border-emerald/30 bg-emerald/15 text-emerald"
                : isAvoid
                  ? "border-gold/25 bg-gold/10 text-gold"
                  : isCounter
                    ? "border-sky/25 bg-sky/10 text-sky"
                    : "border-white/10 bg-white/[0.04] text-ink-muted",
            )}
          >
            {isComplete ? (
              <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            ) : isAvoid ? (
              <ShieldOff className="h-4 w-4" aria-hidden="true" />
            ) : isCounter ? (
              <Hash className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0">
            <h3 className="text-[13.5px] font-semibold leading-6 text-ink">
              {space.title}
            </h3>
            {space.description ? (
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-ink-faint">
                {space.description}
              </p>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          disabled={busy}
          aria-label={`تعديل ${space.title}`}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-faint opacity-60 transition-all hover:bg-white/[0.06] hover:text-ink group-hover:opacity-100 disabled:opacity-30"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[9.5px] text-ink-faint">
          {FREQUENCY_LABELS[space.frequency]} · {space.periodLabel}
        </span>
        {space.timeOfDay ? (
          <span className="flex items-center gap-1 rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[9.5px] text-ink-faint">
            <Clock3 className="h-2.5 w-2.5" aria-hidden="true" />
            {TIME_OF_DAY_LABELS[space.timeOfDay]}
          </span>
        ) : null}
        {isAvoid ? (
          <span className="rounded-full border border-gold/20 bg-gold/[0.07] px-2 py-0.5 text-[9.5px] text-gold">
            امتناع
          </span>
        ) : null}
      </div>

      <div className="mt-4">
        <div className="flex items-end justify-between gap-2">
          <p className="font-numeric text-lg font-semibold leading-none text-ink">
            {formatNumber(space.currentValue)}
            <span className="text-[11px] font-normal text-ink-faint">
              {" "}
              من {formatNumber(space.targetValue)}
            </span>
          </p>
          <p className="text-[10px] text-ink-faint">
            {isComplete
              ? isAvoid
                ? "التزمت بالترك"
                : "اكتملت"
              : `${formatNumber(progress)}٪`}
          </p>
        </div>

        {space.targetValue <= 12 ? (
          <div className="mt-2 flex flex-wrap gap-1" aria-hidden="true">
            {Array.from({ length: space.targetValue }).map((_, index) => (
              <span
                key={index}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  index < space.currentValue
                    ? isAvoid
                      ? "bg-gold"
                      : "bg-emerald"
                    : "bg-white/[0.08]",
                )}
              />
            ))}
          </div>
        ) : (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                isComplete ? "bg-emerald" : isAvoid ? "bg-gold" : "bg-sky",
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {space.unit ? (
          <p className="mt-1.5 text-[9.5px] text-ink-faint">
            الوحدة: {space.unit}
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/[0.05] pt-3">
        {isComplete ? (
          <>
            <span className="flex h-8 items-center gap-1 rounded-lg border border-emerald/20 bg-emerald/10 px-2.5 text-[10.5px] font-medium text-emerald">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {isAvoid ? "التزمت" : "تم"}
            </span>
            <button
              type="button"
              onClick={() => onProgress("reset")}
              disabled={busy}
              aria-label={`تراجع عن ${space.title}`}
              className="flex h-8 items-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 text-[10.5px] text-ink-faint transition-colors hover:text-ink disabled:opacity-40"
            >
              <Undo2 className="h-3 w-3" aria-hidden="true" />
              تراجع
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onProgress("add", 1)}
              disabled={busy}
              aria-label={
                isAvoid
                  ? `التزمت بترك ${space.title}`
                  : isCounter
                    ? `سجّل واحدًا من ${space.title}`
                    : `أنجز ${space.title}`
              }
              className={cn(
                "flex h-8 items-center gap-1 rounded-lg px-3 text-[10.5px] font-semibold transition-all disabled:opacity-40",
                isAvoid
                  ? "bg-gold text-[#1a1204] hover:bg-gold-deep"
                  : "bg-emerald text-[#04140d] hover:bg-emerald-deep",
              )}
            >
              {isCounter ? (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              ) : isAvoid ? (
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isCounter ? "سجّل +1" : isAvoid ? "التزمت بالترك" : "أنجزت"}
            </button>

            {showQuickAdd ? (
              <button
                type="button"
                onClick={() => onProgress("add", quickDelta)}
                disabled={busy}
                aria-label={`أضف ${quickDelta} إلى ${space.title}`}
                className="flex h-8 items-center rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 font-numeric text-[10.5px] text-ink-muted transition-colors hover:text-ink disabled:opacity-40"
              >
                +{formatNumber(quickDelta)}
              </button>
            ) : null}

            {space.currentValue > 0 ? (
              <button
                type="button"
                onClick={() => onProgress("reset")}
                disabled={busy}
                aria-label={`تصفير ${space.title}`}
                className="flex h-8 items-center gap-1 rounded-lg px-2 text-[10.5px] text-ink-faint transition-colors hover:text-ink disabled:opacity-40"
              >
                <Undo2 className="h-3 w-3" aria-hidden="true" />
                تصفير
              </button>
            ) : null}
          </>
        )}
      </div>
    </article>
  );
}
