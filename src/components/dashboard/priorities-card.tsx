"use client";

import Link from "next/link";
import { ArrowLeft, Check, ListChecks } from "lucide-react";

import { toggleTaskAction } from "@/lib/actions/tasks";
import { priorityLabel } from "@/lib/utils/labels";
import { cn } from "@/lib/utils/cn";
import { CardKicker, GlassCard } from "./glass-card";

type PriorityTask = {
  id: string;
  title: string;
  priority: string;
  goalTitle: string | null;
  domainName: string | null;
};

const priorityRing: Record<string, string> = {
  high: "border-gold/60 text-gold shadow-[0_0_18px_-4px_rgba(245,158,11,0.55)]",
  medium: "border-sky/50 text-sky shadow-[0_0_18px_-4px_rgba(59,130,246,0.45)]",
  low: "border-white/20 text-ink-muted",
};

/**
 * PrioritiesCard — أول ثلاث مهام اليوم.
 * دائرة الإنجاز ليست زينة: كل دائرة نموذج (form) يستدعي Server Action حقيقيًا
 * لإنجاز المهمة، ثم تتحرك الدائرة إلى حالة الامتلاء بحركة spring.
 */
export function PrioritiesCard({
  tasks,
  className,
}: {
  tasks: PriorityTask[];
  className?: string;
}) {
  const visible = tasks.slice(0, 3);

  return (
    <GlassCard glow="sky" padded={false} className={cn("gap-4", className)}>
      <div className="flex items-center justify-between px-5 pt-5 sm:px-6 sm:pt-6">
        <CardKicker icon={ListChecks} tone="sky">
          أولويات اليوم
        </CardKicker>
        <Link
          href="/app/tasks"
          className="group flex items-center gap-1 text-[11px] font-semibold text-sky/80 transition-colors hover:text-sky"
        >
          كل المهام
          <ArrowLeft className="h-3 w-3 transition-transform duration-500 ease-spring group-hover:-translate-x-0.5" />
        </Link>
      </div>

      {visible.length > 0 ? (
        <ul className="space-y-1 px-3 pb-3 sm:px-4 sm:pb-4">
          {visible.map((task, index) => (
            <li key={task.id}>
              <div
                className="group flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition-colors duration-300 hover:bg-white/[0.04]"
                style={{ transitionDelay: `${index * 40}ms` }}
              >
                <form action={toggleTaskAction} className="shrink-0">
                  <input type="hidden" name="taskId" value={task.id} />
                  <input type="hidden" name="returnTo" value="/app" />
                  <button
                    type="submit"
                    aria-label={`إنجاز: ${task.title}`}
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-full border bg-white/[0.02] transition-all duration-500 ease-spring hover:scale-110 hover:bg-emerald/15 hover:text-emerald hover:shadow-glow",
                      priorityRing[task.priority] ?? priorityRing.low,
                    )}
                  >
                    <Check
                      className="h-3.5 w-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      strokeWidth={3}
                    />
                  </button>
                </form>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">
                    {task.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-ink-faint">
                    {task.domainName ? (
                      <span className="rounded-full bg-white/[0.05] px-2 py-0.5">
                        {task.domainName}
                      </span>
                    ) : null}
                    {task.goalTitle ? (
                      <span className="truncate">↳ {task.goalTitle}</span>
                    ) : null}
                  </div>
                </div>

                <span
                  className={cn(
                    "hidden shrink-0 text-[11px] font-medium sm:block",
                    task.priority === "high"
                      ? "text-gold/80"
                      : "text-ink-faint",
                  )}
                >
                  {priorityLabel(task.priority)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 pb-7 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-emerald/10 text-emerald">
            <Check className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <p className="text-[13px] font-medium text-ink">
            لا مهام مستحقة اليوم
          </p>
          <p className="max-w-[240px] text-[12.5px] leading-6 text-ink-faint">
            يوم هادئ، أو فرصة لخطوة صغيرة تقرّبك من هدفك.
          </p>
          <Link
            href="/app/tasks"
            className="mt-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[12px] font-semibold text-ink transition-colors hover:bg-white/[0.08]"
          >
            أضف مهمة
          </Link>
        </div>
      )}
    </GlassCard>
  );
}
