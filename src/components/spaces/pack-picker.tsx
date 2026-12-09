"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, RotateCcw, Sparkles, X } from "lucide-react";

import { PACKS, type LifePack, type SpaceKey } from "@/lib/catalog/spaces";
import type { NeedKey } from "@/lib/catalog/needs";
import { cn } from "@/lib/utils/cn";

type Option = {
  label: string;
  needs?: NeedKey[];
  minutes?: number;
  space?: SpaceKey | null;
};

type Question = { id: string; title: string; hint?: string; options: Option[] };

const QUESTIONS: Question[] = [
  {
    id: "focus",
    title: "ما الذي تحتاجه أكثر هذا الأسبوع؟",
    hint: "اختر شيئًا واحدًا. لا تختار ما تتمنى أن تكون، بل ما تحتاجه الآن.",
    options: [
      { label: "سكينة ومعنى", needs: ["meaning", "legacy"] },
      { label: "تقدّم وتعلّم", needs: ["growth", "achievement"] },
      { label: "هدوء مالي ووقت", needs: ["safety", "autonomy"] },
      { label: "قرب الناس", needs: ["belonging", "contribution"] },
      { label: "طاقة وصحة", needs: ["health", "achievement"] },
    ],
  },
  {
    id: "time",
    title: "كم دقيقة تستطيع أن تمنحها يوميًا؟",
    hint: "كن واقعيًا. الحزمة الصغيرة التي تنفّذها أفضل من الكبيرة التي تؤجلها.",
    options: [
      { label: "١٠ دقائق أو أقل", minutes: 12 },
      { label: "١٥ إلى ٣٠ دقيقة", minutes: 30 },
      { label: "٤٥ دقيقة أو أكثر", minutes: 90 },
    ],
  },
  {
    id: "space",
    title: "أي مساحة أقرب لك الآن؟",
    hint: "سنرجّح حزم هذه المساحة، دون أن نمنع غيرها.",
    options: [
      { label: "كل المساحات", space: null },
      { label: "الروح والنفس", space: "spirit" },
      { label: "النمو والتعلم", space: "growth" },
      { label: "العمل والإنتاجية", space: "work" },
      { label: "الحياة اليومية", space: "life" },
      { label: "العلاقات", space: "social" },
      { label: "الصحة والتوازن", space: "health" },
    ],
  },
];

/**
 * PackPicker — ثلاثة أسئلة، ثم ثلاث حزم فقط.
 * الهدف: تقليل الحيرة عند أول استخدام بدل عرض ثماني عشرة بطاقة دفعة واحدة.
 */
export function PackPicker({
  adopted,
  pendingKey,
  onAdopt,
  onClose,
}: {
  adopted: string[];
  pendingKey: string | null;
  onAdopt: (pack: LifePack) => void;
  onClose: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answeredCount = QUESTIONS.filter(
    (question) => answers[question.id] !== undefined,
  ).length;
  const isDone = answeredCount === QUESTIONS.length;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const matches = useMemo(() => {
    if (!isDone) {
      return [];
    }

    const needs = new Set<NeedKey>();
    let maxMinutes = 0;
    let space: SpaceKey | null = null;

    for (const question of QUESTIONS) {
      const option = question.options[answers[question.id] ?? -1];
      if (!option) {
        continue;
      }
      option.needs?.forEach((need) => needs.add(need));
      if (option.minutes !== undefined) {
        maxMinutes = option.minutes;
      }
      if (option.space !== undefined) {
        space = option.space;
      }
    }

    return PACKS.map((pack) => {
      const needScore =
        pack.needKeys.filter((need) => needs.has(need)).length * 2;
      const timeScore = pack.minutes <= maxMinutes ? 2 : -2;
      const spaceScore = space && pack.spaceKey === space ? 3 : 0;

      return { pack, score: needScore + timeScore + spaceScore };
    })
      .sort(
        (first, second) =>
          second.score - first.score ||
          first.pack.minutes - second.pack.minutes,
      )
      .slice(0, 3);
  }, [answers, isDone]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مرشد اختيار الحزمة"
      className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-[#03060d]/75 p-0 backdrop-blur-md sm:items-center sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="glass-panel relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] p-5 sm:rounded-[28px] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-emerald">
              <Sparkles className="h-3.5 w-3.5" />
              اختر لي حزمة
            </p>
            <h2 className="mt-1 font-display text-[19px] font-bold text-ink">
              ثلاثة أسئلة، وثلاث اقتراحات
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-ink-muted transition-colors hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {QUESTIONS.map((question, index) => {
            const chosen = answers[question.id];
            return (
              <fieldset key={question.id} className="space-y-2">
                <legend className="text-[13px] font-semibold text-ink">
                  <span className="font-numeric me-1.5 text-emerald">
                    {index + 1}.
                  </span>
                  {question.title}
                </legend>
                {question.hint ? (
                  <p className="text-[11.5px] leading-5 text-ink-faint">
                    {question.hint}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-1.5">
                  {question.options.map((option, optionIndex) => {
                    const active = chosen === optionIndex;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setAnswers((state) => ({
                            ...state,
                            [question.id]: optionIndex,
                          }))
                        }
                        className={cn(
                          "rounded-xl border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-300",
                          active
                            ? "border-emerald/45 bg-emerald/[0.14] text-emerald"
                            : "border-white/[0.07] bg-white/[0.02] text-ink-muted hover:border-white/15 hover:text-ink",
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>

        <div className="mt-5 border-t border-white/[0.06] pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12.5px] font-semibold text-ink">
              {isDone ? "أقرب ثلاث حزم لك" : `أجبنا على ${answeredCount} من ٣`}
            </p>
            {isDone ? (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="flex items-center gap-1 text-[11.5px] text-ink-faint transition-colors hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" />
                ابدأ من جديد
              </button>
            ) : null}
          </div>

          <AnimatePresence mode="wait">
            {isDone ? (
              <motion.ul
                key="results"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 space-y-2"
              >
                {matches.map(({ pack, score }) => {
                  const isAdopted = adopted.includes(pack.key);
                  const isPending = pendingKey === pack.key;
                  return (
                    <li
                      key={pack.key}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-ink">
                          {pack.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11.5px] text-ink-faint">
                          {pack.tagline} · {pack.minutes} دقيقة · توافق{" "}
                          <span className="font-numeric">{score}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isAdopted || isPending}
                        onClick={() => onAdopt(pack)}
                        className={cn(
                          "flex h-8 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[11.5px] font-semibold transition-colors",
                          isAdopted
                            ? "border-emerald/40 bg-emerald/[0.12] text-emerald"
                            : "border-white/10 bg-white/[0.04] text-ink-muted hover:border-emerald/40 hover:text-emerald",
                        )}
                      >
                        {isAdopted ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            مفعّلة
                          </>
                        ) : (
                          <>
                            فعّلها
                            <ArrowLeft className="h-3 w-3" />
                          </>
                        )}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            ) : (
              <motion.p
                key="waiting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-2 text-[11.5px] leading-5 text-ink-faint"
              >
                أجب على الأسئلة الثلاثة، وسنقترح حزمًا تناسب وقتك وما تحتاجه.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
