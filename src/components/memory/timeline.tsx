import Link from "next/link";
import {
  CheckCircle2,
  PenLine,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatDateTime, formatRelativeDate } from "@/lib/utils/date";
import { memoryTypeLabel } from "@/lib/utils/labels";
import { cn } from "@/lib/utils/cn";

const MEMORY_ICONS: Record<string, LucideIcon> = {
  onboarding: Sparkles,
  goal_created: Target,
  goal_completed: Trophy,
  task_completed: CheckCircle2,
  note: PenLine,
  preferences_updated: SlidersHorizontal,
};

const MEMORY_TONES: Record<string, string> = {
  onboarding: "bg-primary text-primary-foreground",
  goal_created: "bg-accent-soft text-accent",
  goal_completed: "bg-success-soft text-success",
  task_completed: "bg-success-soft text-success",
  note: "bg-surface-2 text-muted",
  preferences_updated: "bg-primary-soft text-primary",
};

export function MemoryTimeline({
  memories,
  now,
  timeZone,
  compact = false,
}: {
  memories: Array<{
    id: string;
    type: string;
    title: string;
    body: string | null;
    occurredAt: Date;
    goal: { id: string; title: string } | null;
  }>;
  now: Date;
  timeZone: string;
  compact?: boolean;
}) {
  return (
    <ol className="space-y-0">
      {memories.map((memory, index) => {
        const Icon = MEMORY_ICONS[memory.type] ?? PenLine;
        const tone = MEMORY_TONES[memory.type] ?? MEMORY_TONES.note;
        const isLast = index === memories.length - 1;

        return (
          <li key={memory.id} className="flex gap-3">
            <div className="flex w-9 shrink-0 flex-col items-center">
              <span
                className={cn(
                  "grid h-9 w-9 place-items-center rounded-full border-4 border-background",
                  tone,
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {!isLast ? (
                <span className="w-px flex-1 bg-border" aria-hidden="true" />
              ) : null}
            </div>

            <div className={cn("min-w-0 flex-1", isLast ? "pb-0" : "pb-6")}>
              <div
                className={cn(
                  "rounded-xl border border-border/75 bg-surface/65",
                  compact ? "px-3.5 py-3" : "px-4 py-4",
                )}
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="outline" className="py-0.5 text-[10px]">
                    {memoryTypeLabel(memory.type)}
                  </Badge>
                  <time
                    dateTime={memory.occurredAt.toISOString()}
                    title={formatDateTime(memory.occurredAt, timeZone)}
                    className="text-[10px] text-muted"
                  >
                    {formatRelativeDate(memory.occurredAt, now, timeZone)}
                  </time>
                </div>
                <p className="text-sm font-semibold leading-6 text-foreground">
                  {memory.title}
                </p>
                {memory.body ? (
                  <p className="mt-1 text-xs leading-6 text-muted">
                    {memory.body}
                  </p>
                ) : null}
                {memory.goal ? (
                  <Link
                    href={`/app/goals/${memory.goal.id}`}
                    className="mt-2 inline-block text-[11px] font-medium text-primary underline-offset-4 hover:underline"
                  >
                    الهدف: {memory.goal.title}
                  </Link>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
