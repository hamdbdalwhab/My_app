"use client";

import { motion } from "framer-motion";
import { BookOpen, CheckCircle2, Target, TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { CardKicker, GlassCard } from "./glass-card";

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * ProgressCard — تقدم اليوم كحلقة متوهجة.
 * الحلقة تُرسم عبر strokeDashoffset (لا عبر الصور)، وتوهجها من SVG filter،
 * والقيمة تتحرك بالتوازي مع الحلقة لتبقى الحركة «شيئًا واحدًا».
 */
export function ProgressCard({
  progress,
  activeGoals,
  todayTasks,
  memories,
  className,
}: {
  progress: number;
  activeGoals: number;
  todayTasks: number;
  memories: number;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, progress));

  const metrics = [
    {
      icon: Target,
      label: "أهداف نشطة",
      value: activeGoals,
      tone: "text-emerald",
    },
    {
      icon: CheckCircle2,
      label: "مهام اليوم",
      value: todayTasks,
      tone: "text-gold",
    },
    {
      icon: BookOpen,
      label: "ذكريات محفوظة",
      value: memories,
      tone: "text-royal",
    },
  ];

  return (
    <GlassCard glow="emerald" className={cn("items-center gap-4", className)}>
      <div className="flex w-full items-center justify-between">
        <CardKicker icon={TrendingUp}>تقدمك العام</CardKicker>
        <span className="font-numeric text-[11px] text-emerald/80">اليوم</span>
      </div>

      <div className="relative grid place-items-center py-1">
        {/* هالة خارجية نابضة */}
        <div
          aria-hidden="true"
          className="absolute h-36 w-36 animate-pulse-glow rounded-full bg-emerald/20 blur-2xl"
        />
        <svg
          viewBox="0 0 120 120"
          className="h-[152px] w-[152px] -rotate-90"
          role="img"
          aria-label={`نسبة إنجاز اليوم ${clamped}%`}
        >
          <defs>
            <linearGradient id="progress-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
            <filter
              id="progress-glow"
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* المسار الخافت */}
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="9"
          />
          <circle
            cx="60"
            cy="60"
            r={RADIUS - 9}
            fill="none"
            stroke="rgba(255,255,255,0.03)"
            strokeWidth="1"
            strokeDasharray="2 6"
          />

          {/* القوس المتوهج */}
          <motion.circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            stroke="url(#progress-ring)"
            strokeWidth="9"
            strokeLinecap="round"
            filter="url(#progress-glow)"
            strokeDasharray={CIRCUMFERENCE}
            initial={{ strokeDashoffset: CIRCUMFERENCE }}
            animate={{
              strokeDashoffset: CIRCUMFERENCE - (clamped / 100) * CIRCUMFERENCE,
            }}
            transition={{ duration: 1.6, delay: 0.35, ease: [0.4, 0, 0.2, 1] }}
          />
        </svg>

        <div className="pointer-events-none absolute flex flex-col items-center">
          <div className="flex items-start">
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="font-numeric text-[38px] font-semibold leading-none tracking-tight text-ink"
            >
              {clamped}
            </motion.span>
            <span className="mt-1.5 font-numeric text-sm text-ink-muted">
              %
            </span>
          </div>
          <span className="mt-1.5 text-[11.5px] font-medium text-ink-faint">
            إنجاز اليوم
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-3 gap-2">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="glass-inset flex flex-col items-center gap-1 rounded-xl px-1.5 py-2.5 text-center"
            >
              <Icon
                className={cn("h-3.5 w-3.5", metric.tone)}
                strokeWidth={1.9}
              />
              <span className="font-numeric text-sm font-semibold leading-none text-ink">
                {metric.value}
              </span>
              <span className="text-[10px] leading-3 text-ink-faint">
                {metric.label}
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
