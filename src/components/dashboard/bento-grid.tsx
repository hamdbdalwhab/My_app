"use client";

import { motion } from "framer-motion";

import { AssistantCard } from "./assistant-card";
import { GoalsCard } from "./goals-card";
import { GlassCard, staggerContainer } from "./glass-card";
import { HeroCard } from "./hero-card";
import { PrayerCard } from "./prayer-card";
import { PrioritiesCard } from "./priorities-card";
import { ProgressCard } from "./progress-card";

export type DashboardBentoData = {
  focusGoal: string | null;
  progress: number;
  activeGoals: number;
  todayTasksCount: number;
  completedToday: number;
  memories: number;
  tasks: Array<{
    id: string;
    title: string;
    priority: string;
    goalTitle: string | null;
    domainName: string | null;
  }>;
  goals: Array<{
    id: string;
    title: string;
    progress: number;
    domainName: string | null;
    totalTasks: number;
    doneTasks: number;
  }>;
  suggestion: string | null;
};

const VERSE = "﴿ فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا ﴾";
const VERSE_REFERENCE = "سورة الشرح — الآيتان ٥ و ٦";

/**
 * BentoGrid — شبكة ديناميكية بدل القوائم الطولية.
 * الحاوية تُدير تسلسل الظهور (stagger 50ms) فلا تحتاج كل بطاقة إلى تأخير يدوي،
 * وتخلق إيقاعًا بصريًا يبدأ من الآية ثم يتوزع على بقية المساحة.
 */
export function BentoGrid({ data }: { data: DashboardBentoData }) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="grid grid-cols-12 gap-3.5 sm:gap-4 lg:gap-5"
    >
      <HeroCard
        verse={VERSE}
        verseReference={VERSE_REFERENCE}
        focusGoal={data.focusGoal}
        progress={data.progress}
        className="col-span-12 lg:col-span-7"
      />

      <ProgressCard
        progress={data.progress}
        activeGoals={data.activeGoals}
        todayTasks={data.todayTasksCount}
        memories={data.memories}
        className="col-span-12 sm:col-span-6 lg:col-span-5"
      />

      <PrioritiesCard
        tasks={data.tasks}
        className="col-span-12 sm:col-span-6 lg:col-span-7"
      />

      <AssistantCard
        suggestion={data.suggestion}
        todayTasks={data.todayTasksCount}
        activeGoals={data.activeGoals}
        className="col-span-12 sm:col-span-6 lg:col-span-5"
      />

      <GoalsCard
        goals={data.goals}
        className="col-span-12 sm:col-span-7 lg:col-span-7"
      />

      <PrayerCard className="col-span-12 sm:col-span-5 lg:col-span-5" />

      {data.completedToday > 0 ? (
        <GlassCard
          glow="gold"
          className="col-span-12 flex-row items-center justify-between gap-4 p-4 sm:p-5"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gold-soft text-gold">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <path
                  d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  fill="currentColor"
                  opacity="0.25"
                />
              </svg>
            </span>
            <div>
              <p className="text-[13px] font-medium text-ink">
                أثر اليوم بدأ يُكتب
              </p>
              <p className="mt-0.5 text-[11px] text-ink-faint">
                أنجزت{" "}
                <span className="font-numeric text-gold">
                  {data.completedToday}
                </span>{" "}
                مهام اليوم — وكل إنجاز يُحفظ في ذاكرتك تلقائيًا.
              </p>
            </div>
          </div>
          <a
            href="/app/memory"
            className="shrink-0 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-ink-muted transition-colors hover:text-ink"
          >
            ذاكرتك
          </a>
        </GlassCard>
      ) : null}
    </motion.div>
  );
}
