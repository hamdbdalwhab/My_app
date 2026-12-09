"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2, X } from "lucide-react";
import { useActionState } from "react";

import {
  createSectionSpaceAction,
  deleteSectionSpaceAction,
  updateSectionSpaceAction,
} from "@/lib/actions/sections";
import { initialActionState } from "@/lib/actions/state";
import type { SectionSpaceView } from "@/lib/data/sections";
import type {
  SectionSpaceKind,
  SectionSpaceFrequency,
  SectionTimeOfDay,
} from "@/lib/catalog/sections";
import { cn } from "@/lib/utils/cn";

import { FREQUENCY_LABELS, TIME_OF_DAY_LABELS } from "./section-styles";

const inputClass =
  "h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 text-[13px] text-ink placeholder:text-ink-faint outline-none transition focus:border-emerald/40 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald/15";
const textareaClass =
  "min-h-20 w-full resize-y rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-3 text-[13px] leading-6 text-ink placeholder:text-ink-faint outline-none transition focus:border-emerald/40 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald/15";
const labelClass = "mb-1.5 block text-[11.5px] font-medium text-ink-muted";

export function SectionSpaceEditor({
  sectionKey,
  sectionName,
  space,
  onClose,
  onSaved,
  onDeleted,
  onError,
}: {
  sectionKey: string;
  sectionName: string;
  space?: SectionSpaceView;
  onClose: () => void;
  onSaved: (message: string) => void;
  onDeleted: (message: string) => void;
  onError: (message: string) => void;
}) {
  const isEditing = Boolean(space);
  const [kind, setKind] = useState<SectionSpaceKind>(space?.kind ?? "check");
  const [isDeleting, startDelete] = useTransition();
  const handledSuccessRef = useRef(false);
  const titleRef = useRef<HTMLInputElement>(null);

  const [state, formAction, isPending] = useActionState(
    isEditing ? updateSectionSpaceAction : createSectionSpaceAction,
    initialActionState,
  );

  useEffect(() => {
    titleRef.current?.focus();
    titleRef.current?.select();
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    if (
      state.status === "success" &&
      !handledSuccessRef.current &&
      !isDeleting
    ) {
      handledSuccessRef.current = true;
      onSaved(state.message ?? "حُفظت المساحة.");
    }
  }, [isDeleting, onSaved, state.message, state.status]);

  function handleDelete() {
    if (!space) {
      return;
    }

    if (
      !window.confirm(
        "هل تحذف هذه المساحة وكل سجلّ تقدّمها؟ لا يمكن التراجع عن الحذف.",
      )
    ) {
      return;
    }

    startDelete(async () => {
      const result = await deleteSectionSpaceAction(space.id);

      if (result.ok) {
        onDeleted(result.message ?? "حُذفت المساحة.");
        return;
      }

      onError(result.message ?? "تعذر حذف المساحة.");
    });
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="section-space-editor-title"
          id="section-space-editor"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="glass-panel relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-[28px] border-white/[0.09] p-5 sm:rounded-[28px] sm:p-6"
        >
          <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-emerald/15 blur-[60px]" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold text-emerald">
                {isEditing ? "تعديل مساحة" : "مساحة جديدة"}
              </p>
              <h2
                id="section-space-editor-title"
                className="mt-1 font-display text-xl font-bold text-ink"
              >
                {isEditing ? "عدّل ما يناسب حياتك" : `أضف إلى ${sectionName}`}
              </h2>
              <p className="mt-1 text-[11.5px] leading-5 text-ink-faint">
                الاسم والهدف والتكرار كلها قابلة للتغيير. اجعلها صغيرة وواضحة.
              </p>
            </div>
            <button
              type="button"
              id="section-space-close"
              onClick={onClose}
              aria-label="إغلاق"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-ink-muted transition-colors hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form action={formAction} className="relative mt-5 space-y-3.5">
            <input type="hidden" name="sectionKey" value={sectionKey} />
            {space ? (
              <input type="hidden" name="spaceId" value={space.id} />
            ) : null}

            {state.status === "error" && state.message ? (
              <p
                role="alert"
                className="rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-3.5 py-2.5 text-[11.5px] leading-5 text-rose-200"
              >
                {state.message}
              </p>
            ) : null}

            <div>
              <label htmlFor="section-space-title" className={labelClass}>
                اسم المساحة
              </label>
              <input
                ref={titleRef}
                id="section-space-title"
                name="title"
                type="text"
                required
                maxLength={120}
                defaultValue={space?.title ?? ""}
                placeholder="مثال: قراءة عشر صفحات"
                className={inputClass}
                aria-invalid={Boolean(state.errors?.title)}
              />
              {state.errors?.title ? (
                <p className="mt-1.5 text-[11px] text-rose-300">
                  {state.errors.title[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="section-space-description" className={labelClass}>
                وصف مختصر{" "}
                <span className="font-normal text-ink-faint">(اختياري)</span>
              </label>
              <textarea
                id="section-space-description"
                name="description"
                maxLength={600}
                defaultValue={space?.description ?? ""}
                placeholder="لماذا هذه المساحة مهمة الآن؟"
                className={textareaClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="section-space-kind" className={labelClass}>
                  نوع المساحة
                </label>
                <select
                  id="section-space-kind"
                  name="kind"
                  value={kind}
                  onChange={(event) =>
                    setKind(event.target.value as SectionSpaceKind)
                  }
                  className={inputClass}
                >
                  <option value="check">إنجاز بسيط (تم / لم يتم)</option>
                  <option value="counter">عدّاد بهدف رقمي</option>
                  <option value="avoid">عادة أتركها (امتناع)</option>
                </select>
              </div>

              <div>
                <label htmlFor="section-space-frequency" className={labelClass}>
                  التكرار
                </label>
                <select
                  id="section-space-frequency"
                  name="frequency"
                  defaultValue={space?.frequency ?? "daily"}
                  className={inputClass}
                >
                  {(
                    Object.keys(FREQUENCY_LABELS) as SectionSpaceFrequency[]
                  ).map((frequency) => (
                    <option key={frequency} value={frequency}>
                      {FREQUENCY_LABELS[frequency]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {kind === "counter" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="section-space-target" className={labelClass}>
                    الهدف في كل فترة
                  </label>
                  <input
                    id="section-space-target"
                    name="targetValue"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={1000}
                    defaultValue={
                      space?.kind === "counter" ? space.targetValue : 1
                    }
                    className={inputClass}
                  />
                  {state.errors?.targetValue ? (
                    <p className="mt-1.5 text-[11px] text-rose-300">
                      {state.errors.targetValue[0]}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="section-space-unit" className={labelClass}>
                    الوحدة{" "}
                    <span className="font-normal text-ink-faint">
                      (اختياري)
                    </span>
                  </label>
                  <input
                    id="section-space-unit"
                    name="unit"
                    type="text"
                    maxLength={24}
                    defaultValue={space?.unit ?? ""}
                    placeholder="صفحة، دقيقة، مرة..."
                    className={inputClass}
                  />
                </div>
              </div>
            ) : (
              <p className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5 text-[11px] leading-5 text-ink-faint">
                {kind === "avoid"
                  ? "ستُسجّل المساحة يومًا واحدًا في كل فترة: «التزمت بالترك» أو لم ألتزم."
                  : "المساحة البسيطة تُسجّل مرة واحدة في كل فترة: تم أو لم يتم."}
              </p>
            )}

            <div>
              <label htmlFor="section-space-time" className={labelClass}>
                الوقت المقترح
              </label>
              <select
                id="section-space-time"
                name="timeOfDay"
                defaultValue={space?.timeOfDay ?? "anytime"}
                className={inputClass}
              >
                {(Object.keys(TIME_OF_DAY_LABELS) as SectionTimeOfDay[]).map(
                  (time) => (
                    <option key={time} value={time}>
                      {TIME_OF_DAY_LABELS[time]}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
              {space ? (
                <button
                  type="button"
                  id="section-space-delete"
                  onClick={handleDelete}
                  disabled={isDeleting || isPending}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3 text-[11.5px] font-medium text-rose-300 transition-colors hover:bg-rose-400/[0.12] disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isDeleting ? "جارٍ الحذف..." : "حذف المساحة"}
                </button>
              ) : (
                <span />
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-xl border border-white/10 bg-white/[0.03] px-4 text-[11.5px] font-medium text-ink-muted transition-colors hover:text-ink"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  id="section-space-submit"
                  disabled={isPending}
                  className={cn(
                    "flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald px-5 text-[11.5px] font-semibold text-[#04140d] transition-all",
                    "hover:bg-emerald-deep disabled:cursor-not-allowed disabled:opacity-60",
                  )}
                >
                  {isPending ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      جارٍ الحفظ...
                    </>
                  ) : isEditing ? (
                    "حفظ التعديلات"
                  ) : (
                    "أضف المساحة"
                  )}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
