import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatDueDate, formatNumber } from "@/lib/utils/date";
import { priorityLabel } from "@/lib/utils/labels";

export function GoalProgressCard({
  goal,
  now,
  timeZone,
}: {
  goal: {
    id: string;
    title: string;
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
  return (
    <Link
      href={`/app/goals/${goal.id}`}
      className="group block rounded-2xl border border-border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_16px_30px_-26px_rgb(27_42_35/0.5)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {goal.domain ? (
              <Badge variant="primary">{goal.domain.name}</Badge>
            ) : (
              <Badge variant="muted">بلا مجال</Badge>
            )}
            <Badge variant={goal.priority === "high" ? "accent" : "outline"}>
              {priorityLabel(goal.priority)}
            </Badge>
          </div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-6 text-foreground">
            {goal.title}
          </h3>
        </div>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2 text-muted transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-[11px] text-muted">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {formatNumber(goal.doneTasks)} من {formatNumber(goal.totalTasks)}{" "}
            مهام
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
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${goal.progress}%` }}
          />
        </div>
      </div>

      {goal.targetDate ? (
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
          <CalendarDays className="h-3.5 w-3.5" />
          الموعد المستهدف: {formatDueDate(goal.targetDate, now, timeZone)}
        </p>
      ) : null}
    </Link>
  );
}
