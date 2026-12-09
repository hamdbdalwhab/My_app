"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Bot, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { CardKicker, GlassCard } from "./glass-card";

/**
 * AssistantCard — المساعد الذكي ككائن حيّ لا كأيقونة.
 * كرة متدرجة تنبض، ونقطة تدور حولها ببطء (transform فقط → 60fps)،
 * وفقاعة نص تُبنى من بياناتك الحقيقية (عدد المهام والأهداف) لا من نص ثابت.
 */
export function AssistantCard({
  suggestion,
  todayTasks,
  activeGoals,
  className,
}: {
  suggestion: string | null;
  todayTasks: number;
  activeGoals: number;
  className?: string;
}) {
  return (
    <GlassCard
      glow="royal"
      className={cn("justify-between gap-4 overflow-hidden", className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-royal/25 blur-[50px]"
      />

      <div className="flex items-center justify-between">
        <CardKicker icon={Sparkles} tone="royal">
          المساعد الذكي
        </CardKicker>
        <span className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9px] text-ink-faint">
          <span className="h-1 w-1 rounded-full bg-emerald" />
          مستعد
        </span>
      </div>

      <div className="relative flex items-center gap-4">
        <div className="relative grid h-[70px] w-[70px] shrink-0 place-items-center">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_25%,rgba(139,92,246,0.5),rgba(16,185,129,0.35)_55%,transparent_75%)] blur-[10px]" />
          <motion.div
            className="absolute inset-0 rounded-full border border-royal/30"
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          >
            <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold shadow-[0_0_10px_rgba(245,158,11,0.9)]" />
          </motion.div>
          <div className="relative grid h-12 w-12 place-items-center rounded-[18px] border border-white/15 bg-gradient-to-br from-white/[0.16] to-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-sm">
            <Bot className="h-6 w-6 text-ink" strokeWidth={1.6} />
          </div>
          <span className="absolute -bottom-0.5 right-1 h-2.5 w-2.5 animate-pulse-glow rounded-full border-2 border-[#0b1220] bg-emerald" />
        </div>

        <div className="glass-inset relative flex-1 rounded-2xl rounded-tr-md px-3.5 py-3">
          <p className="text-[12px] leading-5 text-ink-muted">
            {suggestion ??
              "مساحتك هادئة الآن. حدّد هدفًا واحدًا صغيرًا، وسأرتّب خطواته معك."}
          </p>
          <p className="mt-1.5 font-numeric text-[9px] text-ink-faint">
            {todayTasks} مهام اليوم · {activeGoals} أهداف نشطة
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/app/tasks"
          className="group flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-ink-muted transition-all duration-300 hover:border-royal/40 hover:bg-royal/10 hover:text-ink"
        >
          رتّب أولوياتي
          <ArrowUpRight className="h-3 w-3 transition-transform duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
        <Link
          href="/app/goals"
          className="group flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-ink-muted transition-all duration-300 hover:border-emerald/40 hover:bg-emerald/10 hover:text-ink"
        >
          هدف جديد
          <ArrowUpRight className="h-3 w-3 transition-transform duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </GlassCard>
  );
}
