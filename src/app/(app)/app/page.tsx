import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";

import { BentoGrid } from "@/components/dashboard/bento-grid";
import { AdoptedPacksStrip } from "@/components/spaces/adopted-packs-strip";
import { requireOnboardedUser } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/data/dashboard";
import { getAdoptedPacks } from "@/lib/data/packs";
import { formatNumber } from "@/lib/utils/date";

export default async function DashboardPage() {
  const user = await requireOnboardedUser();
  const [data, adoptedPacks] = await Promise.all([
    getDashboardData(user.id, user.timezone),
    getAdoptedPacks(user.id),
  ]);

  // نسبة إنجاز اليوم = ما أُنجز من مهام اليوم ÷ (المُنجز + المتبقي)
  const todayTotal = data.completedToday + data.todayTasks.length;
  const progress =
    todayTotal > 0 ? Math.round((data.completedToday / todayTotal) * 100) : 0;

  const tasks = data.todayTasks.map((task) => ({
    id: task.id,
    title: task.title,
    priority: task.priority,
    goalTitle: task.goal?.title ?? null,
    domainName: task.domain?.name ?? null,
  }));

  const goals = data.goals.map((goal) => ({
    id: goal.id,
    title: goal.title,
    progress: goal.progress,
    domainName: goal.domain?.name ?? null,
    totalTasks: goal.totalTasks,
    doneTasks: goal.doneTasks,
  }));

  // جملة المساعد تُشتق من حالتك الفعلية، لا من نص تجريبي
  const suggestion = tasks[0]
    ? `لديك ${formatNumber(tasks.length)} مهام اليوم. ابدأ بـ«${tasks[0].title}» ثم خذ نفسًا.`
    : goals[0]
      ? `لا مهام مستحقة اليوم. وقت مناسب لخطوة صغيرة في «${goals[0].title}».`
      : null;

  return (
    <div className="space-y-3.5 sm:space-y-4 lg:space-y-5">
      {data.overdueCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-gold/[0.07] px-4 py-3 text-[12px] text-ink-muted backdrop-blur-sm">
          <p className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-gold" strokeWidth={1.8} />
            لديك{" "}
            <span className="font-numeric text-gold">
              {formatNumber(data.overdueCount)}
            </span>{" "}
            مهام متأخرة — لا بأس، أعد ترتيبها وابدأ بواحدة.
          </p>
          <Link
            href="/app/tasks"
            className="flex items-center gap-1 text-[11px] font-semibold text-gold transition-colors hover:text-ink"
          >
            عرض المهام
            <ArrowLeft className="h-3 w-3" />
          </Link>
        </div>
      ) : null}

      <AdoptedPacksStrip items={adoptedPacks} />

      <BentoGrid
        data={{
          focusGoal: data.goals[0]?.title ?? null,
          progress,
          activeGoals: data.activeGoalCount,
          todayTasksCount: data.todayTasks.length,
          completedToday: data.completedToday,
          memories: data.memoriesCount,
          tasks,
          goals,
          suggestion,
        }}
      />
    </div>
  );
}
