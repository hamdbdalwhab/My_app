import Link from "next/link";
import { CalendarDays, Flag } from "lucide-react";

import { toggleTaskAction } from "@/lib/actions/tasks";
import { Badge } from "@/components/ui/badge";
import { formatDueDate, isOverdue } from "@/lib/utils/date";
import { priorityLabel } from "@/lib/utils/labels";
import { cn } from "@/lib/utils/cn";
import { TaskToggleButton } from "./task-toggle-button";

export function TaskItem({
  task,
  now,
  timeZone,
  returnTo,
  showGoal = true,
  showNotes = false,
}: {
  task: {
    id: string;
    title: string;
    notes?: string | null;
    status: string;
    priority: string;
    dueDate: Date | null;
    completedAt?: Date | null;
    goal?: { id: string; title: string } | null;
    domain?: { name: string } | null;
  };
  now: Date;
  timeZone: string;
  returnTo: string;
  showGoal?: boolean;
  showNotes?: boolean;
}) {
  const done = task.status === "done";
  const overdue = !done && isOverdue(task.dueDate, now, timeZone);
  const priorityDot =
    task.priority === "high"
      ? "bg-danger"
      : task.priority === "medium"
        ? "bg-accent"
        : "bg-muted/50";

  return (
    <li
      className={cn(
        "group flex items-start gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-surface-2/45",
        done && "opacity-70",
      )}
    >
      <form action={toggleTaskAction} className="pt-0.5">
        <input type="hidden" name="taskId" value={task.id} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <TaskToggleButton done={done} />
      </form>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p
            className={cn(
              "text-sm font-medium leading-6 text-foreground",
              done && "line-through decoration-muted/50",
            )}
          >
            {task.title}
          </p>
          <span
            className={cn(
              "mt-2 h-1.5 w-1.5 shrink-0 rounded-full",
              priorityDot,
            )}
            title={priorityLabel(task.priority)}
            aria-label={priorityLabel(task.priority)}
          />
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-muted">
          {showGoal && task.goal ? (
            <Link
              href={`/app/goals/${task.goal.id}`}
              className="max-w-48 truncate font-medium text-primary underline-offset-4 hover:underline"
            >
              {task.goal.title}
            </Link>
          ) : null}

          {task.domain ? (
            <Badge variant="muted" className="py-0.5 text-[10px]">
              {task.domain.name}
            </Badge>
          ) : null}

          {overdue ? (
            <Badge variant="danger" className="py-0.5 text-[10px]">
              متأخرة
            </Badge>
          ) : task.dueDate ? (
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3 w-3" />
              {formatDueDate(task.dueDate, now, timeZone)}
            </span>
          ) : null}

          {done ? (
            <Badge variant="success" className="py-0.5 text-[10px]">
              مكتملة
            </Badge>
          ) : null}

          <span className="flex items-center gap-1 text-[10px] text-muted/75">
            <Flag className="h-3 w-3" />
            {priorityLabel(task.priority)}
          </span>
        </div>

        {showNotes && task.notes ? (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">
            {task.notes}
          </p>
        ) : null}
      </div>
    </li>
  );
}
