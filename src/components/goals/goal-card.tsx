import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ListChecks,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatDueDate, formatNumber } from "@/lib/utils/date";
import { goalStatusLabel, priorityLabel } from "@/lib/utils/labels";
import { cn } from "@/lib/utils/cn";

export function GoalCard({
  goal,
  now,
  timeZone,
}: {
  goal: {
    id: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    targetDate: Date | null;
    domain: { name: string } | null;
    totalTasks: number;
    doneTasks: number;
    progress: number;
  };
  now: Date;
  timeZone: string;
}) {
  const statusVariant =
    goal.status === "completed"
      ? "success"
      : goal.status === "paused"
        ? "muted"
        : "primary";

  return (
    <Link
      href={`/app/goals/${goal.id}`}
      className={cn(
        "group block rounded-2xl border border-border bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_18px_36px_-30px_rgb(27_42_35/0.5)]",
        goal.status === "completed" && "opacity-80",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <Badge variant={statusVariant}>
              {goalStatusLabel(goal.status)}
            </Badge>
            {goal.domain ? (
              <Badge variant="outline">{goal.domain.name}</Badge>
            ) : null}
            <Badge variant={goal.priority === "high" ? "accent" : "muted"}>
              {priorityLabel(goal.priority)}
            </Badge>
          </div>
          <h3 className="text-base font-semibold leading-7 text-foreground">
            {goal.title}
          </h3>
          {goal.description ? (
            <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-muted">
              {goal.description}
            </p>
          ) : null}
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-muted transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowLeft className="h-4 w-4" />
        </span>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" />
            {formatNumber(goal.totalTasks)} مهام
          </span>
          <span className="font-semibold text-foreground">
            {formatNumber(goal.progress)}%
          </span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-valuenow={goal.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`تقدم هدف ${goal.title}`}
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500",
              goal.status === "completed" ? "bg-success" : "bg-primary",
            )}
            style={{ width: `${goal.progress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {formatNumber(goal.doneTasks)} من {formatNumber(goal.totalTasks)}
        </span>
        {goal.targetDate ? (
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDueDate(goal.targetDate, now, timeZone)}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
