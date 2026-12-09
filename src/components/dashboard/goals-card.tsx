"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Target } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { CardKicker, GlassCard } from "./glass-card";

type GoalSummary = {
  id: string;
  title: string;
  progress: number;
  domainName: string | null;
  totalTasks: number;
  doneTasks: number;
};

/**
 * GoalsCard — أهم هدفين، لأن التركيز قوة لا نقص.
 * شريط التقدم يتحرك من الصفر عند الظهور بتأخير متدرج،
 * مع تدرّج لوني يتغير حسب عمق التقدم.
 */
export function GoalsCard({
  goals,
  className,
}: {
  goals: GoalSummary[];
  className?: string;
}) {
  const visible = goals.slice(0, 2);

  return (
    <GlassCard glow="emerald" padded={false} className={cn("gap-3", className)}>
      <div className="flex items-center justify-between px-5 pt-5 sm:px-6 sm:pt-6">
        <CardKicker icon={Target}>أهدافك النشطة</CardKicker>
        <Link
          href="/app/goals"
          className="group flex items-center gap-1 text-[11px] font-semibold text-emerald/80 transition-colors hover:text-emerald"
        >
          كل الأهداف
          <ArrowLeft className="h-3 w-3 transition-transform duration-500 ease-spring group-hover:-translate-x-0.5" />
        </Link>
      </div>

      {visible.length > 0 ? (
        <ul className="space-y-2 px-3 pb-3 sm:px-4 sm:pb-4">
          {visible.map((goal, index) => (
            <li key={goal.id}>
              <Link
                href={`/app/goals/${goal.id}`}
                className="group block rounded-2xl border border-white/[0.05] bg-white/[0.02] px-3.5 py-3 transition-all duration-500 ease-cinematic hover:-translate-y-0.5 hover:border-emerald/25 hover:bg-white/[0.045] hover:shadow-[0_16px_36px_-24px_rgba(16,185,129,0.8)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-ink">
                      {goal.title}
                    </p>
                    <p className="mt-1 text-[11.5px] text-ink-faint">
                      {goal.domainName ?? "بلا مجال"} ·{" "}
                      <span className="font-numeric">
                        {goal.doneTasks}/{goal.totalTasks}
                      </span>{" "}
                      مهمة
                    </p>
                  </div>
                  <span className="shrink-0 font-numeric text-sm font-semibold text-emerald">
                    {goal.progress}%
                  </span>
                </div>

                <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(goal.progress, 2)}%` }}
                    transition={{
                      duration: 1.1,
                      delay: 0.25 + index * 0.1,
                      ease: [0.4, 0, 0.2, 1],
                    }}
                    className={cn(
                      "h-full rounded-full shadow-[0_0_10px_rgba(16,185,129,0.6)]",
                      goal.progress >= 70
                        ? "bg-gradient-to-l from-emerald to-emerald/60"
                        : "bg-gradient-to-l from-emerald via-sky/70 to-sky/40",
                    )}
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 pb-7 text-center">
          <p className="text-[13px] font-medium text-ink">لا أهداف نشطة بعد</p>
          <p className="max-w-[240px] text-[12.5px] leading-6 text-ink-faint">
            هدف واحد صغير وواضح أفضل من خطة كاملة لا تبدأ.
          </p>
          <Link
            href="/app/goals"
            className="mt-1 rounded-xl border border-emerald/30 bg-emerald/10 px-3.5 py-2 text-[12px] font-semibold text-emerald transition-colors hover:bg-emerald/20"
          >
            أنشئ هدفك الأول
          </Link>
        </div>
      )}

      {visible.length > 0 ? (
        <div className="mx-5 mb-5 flex items-center gap-2 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2 sm:mx-6 sm:mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          <p className="text-[11.5px] leading-5 text-ink-faint">
            الاستمرارية أهم من الكمال — خطوة اليوم تكفي.
          </p>
        </div>
      ) : null}
    </GlassCard>
  );
}
