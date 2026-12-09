"use client";

import { ArrowUpRight, MoonStar, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils/cn";
import { GlassCard } from "./glass-card";
import { MagneticButton } from "./magnetic-button";

/**
 * HeroCard — لوحة الآية والهدف الأسمى.
 * كل الخلفية مرسومة: تدرجات + قوس معماري SVG + نقش إسلامي.
 * لا صورة واحدة، ومع ذلك إحساس «مشهد ليلي» كامل.
 * ظهور الآية يأتي بعد البطاقة بجزء من الثانية (تسلسل بصري هادئ).
 */
export function HeroCard({
  verse,
  verseReference,
  focusGoal,
  progress,
  className,
}: {
  verse: string;
  verseReference: string;
  focusGoal: string | null;
  progress: number;
  className?: string;
}) {
  return (
    <GlassCard
      glow="emerald"
      interactive={false}
      padded={false}
      className={cn("min-h-[292px] border-white/10", className)}
    >
      {/* طبقات المشهد */}
      <div className="hero-veil absolute inset-0" aria-hidden="true" />
      <div className="hero-architecture absolute inset-0" aria-hidden="true" />
      <div className="pattern-islamic absolute inset-0" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="absolute -left-16 -top-20 h-64 w-64 rounded-full bg-emerald/25 blur-[70px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070b14] to-transparent"
      />

      <div className="relative flex h-full flex-col justify-between gap-6 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-ink-muted backdrop-blur-sm">
            <MoonStar className="h-3 w-3 text-gold" strokeWidth={1.8} />
            ما يفتح يومك
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald/80">
            <Sparkles className="h-3 w-3" />
            طمأنينة قبل الإنجاز
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="max-w-xl"
        >
          <p className="font-quran text-[26px] leading-[1.9] text-ink drop-shadow-[0_2px_30px_rgba(16,185,129,0.35)] sm:text-[30px]">
            {verse}
          </p>
          <p className="mt-2 text-[12.5px] font-medium leading-6 text-ink-faint">
            {verseReference}
          </p>
        </motion.div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-gold/90">
              هدفك الأسمى اليوم
            </p>
            <p className="mt-1.5 truncate font-display text-base font-bold text-ink sm:text-lg">
              {focusGoal ?? "اختر هدفًا واحدًا يستحق يومك"}
            </p>
            <div className="mt-2 flex items-center gap-2.5">
              <div className="h-1 w-28 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(progress, 4)}%` }}
                  transition={{
                    duration: 1.4,
                    delay: 0.5,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className="h-full rounded-full bg-gradient-to-l from-emerald to-sky shadow-[0_0_10px_rgba(16,185,129,0.8)]"
                />
              </div>
              <span className="font-numeric text-[10px] text-ink-faint">
                {progress}% من إنجاز اليوم
              </span>
            </div>
          </div>

          <MagneticButton
            href="/app/goals"
            className="shrink-0 items-center gap-2 rounded-2xl border border-emerald/30 bg-emerald/15 px-4 py-2.5 text-[12px] font-semibold text-emerald backdrop-blur-sm transition-colors duration-500 hover:bg-emerald/25"
          >
            مساحة أهدافك
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </MagneticButton>
        </div>
      </div>
    </GlassCard>
  );
}
