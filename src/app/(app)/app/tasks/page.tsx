import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, CheckCircle2, CheckSquare, Plus } from "lucide-react";

import { TaskForm } from "@/components/tasks/task-form";
import { TaskItem } from "@/components/tasks/task-item";
import { buttonStyles } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireOnboardedUser } from "@/lib/auth/session";
import { getGoals } from "@/lib/data/goals";
import { getActiveDomains } from "@/lib/data/profile";
import { getTasks } from "@/lib/data/tasks";
import { formatNumber, isOverdue } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: "المهام",
};

type TaskFilter = "all" | "todo" | "done";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await requireOnboardedUser();
  const { filter: rawFilter } = await searchParams;
  const filter: TaskFilter =
    rawFilter === "todo" || rawFilter === "done" ? rawFilter : "all";

  const [tasks, domains, goals] = await Promise.all([
    getTasks(user.id),
    getActiveDomains(user.id),
    getGoals(user.id),
  ]);
  const now = new Date();
  const pendingTasks = tasks.filter((task) => task.status !== "done");
  const completedTasks = tasks.filter((task) => task.status === "done");
  const overdueTasks = pendingTasks.filter((task) =>
    isOverdue(task.dueDate, now, user.timezone),
  );

  const visibleTasks =
    filter === "todo"
      ? pendingTasks
      : filter === "done"
        ? completedTasks
        : tasks;

  const filters: Array<{ key: TaskFilter; label: string; count: number }> = [
    { key: "all", label: "الكل", count: tasks.length },
    { key: "todo", label: "قيد الإنجاز", count: pendingTasks.length },
    { key: "done", label: "مكتملة", count: completedTasks.length },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="التنفيذ"
        title="مهامك"
        description="المهام ليست غاية في نفسها، بل خطوات تقرّبك من حياتك التي تريد. ابدأ بأهمها."
        actions={
          <Link href="#new-task" className={buttonStyles({ size: "md" })}>
            <Plus className="h-4 w-4" />
            مهمة جديدة
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="surface-card flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary-soft text-primary">
            <CheckSquare className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs text-muted">قيد الإنجاز</p>
            <p className="font-display text-2xl leading-none">
              {formatNumber(pendingTasks.length)}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-success-soft text-success">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs text-muted">مكتملة</p>
            <p className="font-display text-2xl leading-none">
              {formatNumber(completedTasks.length)}
            </p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-danger-soft text-danger">
            <AlertCircle className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs text-muted">متأخرة</p>
            <p className="font-display text-2xl leading-none">
              {formatNumber(overdueTasks.length)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((item) => (
              <Link
                key={item.key}
                href={
                  item.key === "all"
                    ? "/app/tasks"
                    : `/app/tasks?filter=${item.key}`
                }
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === item.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
                )}
              >
                {item.label} ({formatNumber(item.count)})
              </Link>
            ))}
          </div>

          <Card>
            <CardContent className="p-4 sm:p-5">
              {visibleTasks.length > 0 ? (
                <ul className="divide-y divide-border/60">
                  {visibleTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      now={now}
                      timeZone={user.timezone}
                      returnTo={
                        filter === "all"
                          ? "/app/tasks"
                          : `/app/tasks?filter=${filter}`
                      }
                      showNotes
                    />
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={CheckSquare}
                  title={
                    filter === "done"
                      ? "لا مهام مكتملة بعد"
                      : filter === "todo"
                        ? "لا مهام قيد الإنجاز"
                        : "لا مهام بعد"
                  }
                  description={
                    filter === "done"
                      ? "كل مهمة تنجزها ستُحفظ هنا. ابدأ بأول خطوة."
                      : "أضف مهمة صغيرة وواضحة. لا تحتاج إلى قائمة طويلة."
                  }
                  className="py-10"
                >
                  {filter !== "done" ? (
                    <Link
                      href="#new-task"
                      className={buttonStyles({ size: "sm" })}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      أضف مهمة
                    </Link>
                  ) : null}
                </EmptyState>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card id="new-task">
            <CardHeader>
              <div>
                <CardTitle>مهمة جديدة</CardTitle>
                <CardDescription>
                  خطوة صغيرة، واضحة، ومرتبطة بما يهمك.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <TaskForm
                domains={domains.map((domain) => ({
                  key: domain.key,
                  name: domain.name,
                }))}
                goals={goals.map((goal) => ({
                  id: goal.id,
                  title: goal.title,
                }))}
                returnTo="/app/tasks"
              />
            </CardContent>
          </Card>

          <Card className="bg-surface-2/45">
            <CardContent className="p-5">
              <p className="text-xs font-semibold">نصيحة صغيرة</p>
              <p className="mt-2 text-xs leading-6 text-muted">
                إذا كانت المهمة تبدو ثقيلة، قسّمها إلى خطوة تستغرق أقل من عشر
                دقائق. الحركة تولّد الحركة.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
