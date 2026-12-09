import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckSquare,
  Flag,
  Layers,
  Plus,
} from "lucide-react";

import { GoalStatusForm } from "@/components/goals/goal-status-form";
import { TaskForm } from "@/components/tasks/task-form";
import { TaskItem } from "@/components/tasks/task-item";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireOnboardedUser } from "@/lib/auth/session";
import { getGoalDetail } from "@/lib/data/goals";
import { getActiveDomains } from "@/lib/data/profile";
import { formatDate, formatDueDate, formatNumber } from "@/lib/utils/date";
import { goalStatusLabel, priorityLabel } from "@/lib/utils/labels";

export const metadata: Metadata = {
  title: "تفاصيل الهدف",
};

export default async function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireOnboardedUser();
  const [goal, domains] = await Promise.all([
    getGoalDetail(user.id, id),
    getActiveDomains(user.id),
  ]);

  if (!goal) {
    notFound();
  }

  const now = new Date();
  const statusVariant =
    goal.status === "completed"
      ? "success"
      : goal.status === "paused"
        ? "muted"
        : "primary";

  return (
    <div className="space-y-7">
      <Link
        href="/app/goals"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        كل الأهداف
      </Link>

      <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <Badge variant={statusVariant}>
              {goalStatusLabel(goal.status)}
            </Badge>
            {goal.domain ? (
              <Badge variant="outline">{goal.domain.name}</Badge>
            ) : (
              <Badge variant="muted">بلا مجال</Badge>
            )}
            <Badge variant={goal.priority === "high" ? "accent" : "muted"}>
              {priorityLabel(goal.priority)}
            </Badge>
          </div>
          <h1 className="font-display text-3xl leading-tight text-foreground sm:text-4xl">
            {goal.title}
          </h1>
          {goal.description ? (
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
              {goal.description}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              {goal.targetDate
                ? `الموعد المستهدف: ${formatDueDate(goal.targetDate, now, user.timezone)}`
                : "بلا موعد مستهدف"}
            </span>
            <span className="flex items-center gap-1.5">
              <Flag className="h-3.5 w-3.5" />
              أُنشئ في {formatDate(goal.createdAt, user.timezone)}
            </span>
            {goal.completedAt ? (
              <span className="flex items-center gap-1.5 text-success">
                <CheckSquare className="h-3.5 w-3.5" />
                أُنجز في {formatDate(goal.completedAt, user.timezone)}
              </span>
            ) : null}
          </div>
        </div>
        <GoalStatusForm goalId={goal.id} status={goal.status} />
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-5">
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">تقدم الهدف</p>
                  <p className="mt-1 font-display text-4xl">
                    {formatNumber(goal.progress)}%
                  </p>
                </div>
                <p className="text-xs text-muted">
                  {formatNumber(goal.doneTasks)} من{" "}
                  {formatNumber(goal.totalTasks)} مهام مكتملة
                </p>
              </div>
              <div
                className="mt-4 h-2 overflow-hidden rounded-full bg-surface-2"
                role="progressbar"
                aria-valuenow={goal.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`تقدم هدف ${goal.title}`}
              >
                <div
                  className={
                    goal.status === "completed"
                      ? "h-full rounded-full bg-success transition-[width] duration-500"
                      : "h-full rounded-full bg-primary transition-[width] duration-500"
                  }
                  style={{ width: `${goal.progress}%` }}
                />
              </div>
              <p className="mt-3 text-xs leading-6 text-muted">
                {goal.totalTasks === 0
                  ? "أضف أول مهمة لتبدأ رحلة الهدف."
                  : goal.progress === 100
                    ? "أنجزت كل المهام. خذ لحظة لتحتفل وتحفظ الذكرى."
                    : "كل مهمة تنجزها تقرّبك من الهدف. لا تستعجل."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>مهام الهدف</CardTitle>
                <CardDescription>
                  خطوات صغيرة، واضحة، وقابلة للتنفيذ.
                </CardDescription>
              </div>
              <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-muted">
                {formatNumber(goal.tasks.length)} مهام
              </span>
            </CardHeader>
            <CardContent>
              {goal.tasks.length > 0 ? (
                <ul className="divide-y divide-border/60">
                  {goal.tasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      now={now}
                      timeZone={user.timezone}
                      returnTo={`/app/goals/${goal.id}`}
                      showGoal={false}
                      showNotes
                    />
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={CheckSquare}
                  title="لا مهام بعد"
                  description="قسّم الهدف إلى خطوات صغيرة. المهمة الأولى تكفي لتبدأ."
                  className="py-8"
                />
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>إضافة مهمة</CardTitle>
                <CardDescription>ستُضاف تلقائيًا إلى هذا الهدف.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <TaskForm
                domains={domains.map((domain) => ({
                  key: domain.key,
                  name: domain.name,
                }))}
                goals={[{ id: goal.id, title: goal.title }]}
                returnTo={`/app/goals/${goal.id}`}
                lockedGoal={{ id: goal.id, title: goal.title }}
              />
            </CardContent>
          </Card>

          <Card className="bg-primary-soft/45">
            <CardContent className="p-5">
              <p className="text-xs font-semibold text-primary">تفاصيل الهدف</p>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">الحالة</dt>
                  <dd className="font-medium">
                    {goalStatusLabel(goal.status)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">الأولوية</dt>
                  <dd className="font-medium">
                    {priorityLabel(goal.priority)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">المجال</dt>
                  <dd className="flex items-center gap-1.5 font-medium">
                    <Layers className="h-3 w-3" />
                    {goal.domain?.name ?? "بلا مجال"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">المهام</dt>
                  <dd className="font-medium">
                    {formatNumber(goal.totalTasks)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Link
            href="/app/memory"
            className={buttonStyles({
              variant: "secondary",
              size: "sm",
              className: "w-full",
            })}
          >
            <Plus className="h-3.5 w-3.5" />
            احفظ ذكرى مرتبطة برحلتك
          </Link>
        </aside>
      </div>
    </div>
  );
}
