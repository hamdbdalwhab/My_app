"use client";

import {
  useCallback,
  useEffect,
  useOptimistic,
  useState,
  useTransition,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Layers, Plus, Sparkles } from "lucide-react";

import { recordSectionSpaceProgressAction } from "@/lib/actions/sections";
import type {
  SectionSpaceView,
  SectionWorkspaceData,
} from "@/lib/data/sections";
import { formatNumber } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";

import { SectionSpaceCard } from "./section-space-card";
import { SectionSpaceEditor } from "./section-space-editor";

type ProgressUpdate = {
  id: string;
  mode: "add" | "reset";
  delta: number;
};

type Toast = {
  id: number;
  text: string;
  tone: "success" | "error";
};

export function SectionWorkspace({ data }: { data: SectionWorkspaceData }) {
  const [optimisticSpaces, applyProgress] = useOptimistic(
    data.spaces,
    (spaces, update: ProgressUpdate) =>
      spaces.map((space) => {
        if (space.id !== update.id) {
          return space;
        }

        const currentValue =
          update.mode === "reset"
            ? 0
            : Math.min(space.targetValue, space.currentValue + update.delta);

        return {
          ...space,
          currentValue,
          isComplete: currentValue >= space.targetValue,
        };
      }),
  );

  const [editing, setEditing] = useState<SectionSpaceView | "new" | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = window.setTimeout(() => setToast(null), 3200);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  const closeEditor = useCallback(() => setEditing(null), []);

  const handleSaved = useCallback((message: string) => {
    setEditing(null);
    setToast({ id: Date.now(), text: message, tone: "success" });
  }, []);

  const handleDeleted = useCallback((message: string) => {
    setEditing(null);
    setToast({ id: Date.now(), text: message, tone: "success" });
  }, []);

  const handleError = useCallback((message: string) => {
    setToast({ id: Date.now(), text: message, tone: "error" });
  }, []);

  const handleProgress = useCallback(
    (space: SectionSpaceView, mode: "add" | "reset", delta = 1) => {
      if (isPending) {
        return;
      }

      startTransition(async () => {
        applyProgress({ id: space.id, mode, delta });

        const result = await recordSectionSpaceProgressAction({
          spaceId: space.id,
          mode,
          delta,
        });

        if (!result.ok) {
          setToast({
            id: Date.now(),
            text: result.message ?? "تعذر تسجيل التقدم. حاول مرة أخرى.",
            tone: "error",
          });
        }
      });
    },
    [applyProgress, isPending],
  );

  const completedCount = optimisticSpaces.filter(
    (space) => space.isComplete,
  ).length;
  const completionPercent =
    optimisticSpaces.length > 0
      ? Math.round((completedCount / optimisticSpaces.length) * 100)
      : 0;

  return (
    <>
      <section aria-labelledby="section-spaces-title" className="space-y-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="section-spaces-title"
                className="font-display text-xl font-bold text-ink"
              >
                مساحات هذا القسم
              </h2>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-numeric text-[10px] text-ink-faint">
                {formatNumber(optimisticSpaces.length)}
              </span>
            </div>
            <p className="mt-1 max-w-xl text-[11.5px] leading-6 text-ink-faint">
              سجّل ما أنجزته اليوم، أو افتح أي مساحة لتعديل اسمها وهدفها
              وتكرارها. كل شيء هنا قابل للتغيير.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 sm:flex">
              <span className="font-numeric text-[11px] text-ink-muted">
                {formatNumber(completedCount)} من{" "}
                {formatNumber(optimisticSpaces.length)}
              </span>
              <span className="h-1 w-16 overflow-hidden rounded-full bg-white/[0.08]">
                <span
                  className="block h-full rounded-full bg-emerald transition-all"
                  style={{ width: `${completionPercent}%` }}
                />
              </span>
            </div>

            <button
              type="button"
              id="section-add-space"
              onClick={() => setEditing("new")}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-emerald px-4 text-[11.5px] font-semibold text-[#04140d] transition-all hover:bg-emerald-deep"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              أضف مساحة
            </button>
          </div>
        </div>

        {optimisticSpaces.length === 0 ? (
          <div className="relative overflow-hidden rounded-[24px] border border-dashed border-white/[0.1] bg-white/[0.02] px-6 py-12 text-center">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-emerald/[0.06] to-transparent" />
            <span className="relative mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-ink-muted">
              <Layers className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="relative mt-4 font-display text-lg font-bold text-ink">
              لا مساحات بعد في هذا القسم
            </h3>
            <p className="relative mx-auto mt-1.5 max-w-md text-[11.5px] leading-6 text-ink-faint">
              أضف مساحة صغيرة وواضحة تبدأ بها. يمكنك تغييرها أو حذفها في أي وقت.
            </p>
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="relative mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald px-4 text-[11.5px] font-semibold text-[#04140d] transition-colors hover:bg-emerald-deep"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              أضف أول مساحة
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {optimisticSpaces.map((space) => (
              <SectionSpaceCard
                key={space.id}
                space={space}
                busy={isPending}
                onEdit={() => setEditing(space)}
                onProgress={(mode, delta) => handleProgress(space, mode, delta)}
              />
            ))}
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[11px] leading-6 text-ink-faint">
          <Sparkles
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold"
            aria-hidden="true"
          />
          <p>
            المساحات الجاهزة صُمّمت لتكون بداية، لا قيدًا. عدّلها كما تشاء، أو احذف
            ما لا يناسب مرحلتك، وأضف ما يحتاجه يومك.
          </p>
        </div>
      </section>

      {editing ? (
        <SectionSpaceEditor
          key={editing === "new" ? "new" : editing.id}
          sectionKey={data.section.key}
          sectionName={data.section.name}
          space={editing === "new" ? undefined : editing}
          onClose={closeEditor}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
          onError={handleError}
        />
      ) : null}

      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className={cn(
              "glass-panel fixed inset-x-4 bottom-24 z-[80] mx-auto flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 lg:bottom-6 lg:left-6 lg:right-auto",
              toast.tone === "error"
                ? "border-rose-400/25"
                : "border-emerald/25",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 shrink-0 rounded-full",
                toast.tone === "error" ? "bg-rose-400" : "bg-emerald",
              )}
            />
            <p className="text-[12px] leading-5 text-ink">{toast.text}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
