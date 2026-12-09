import type { LucideIcon } from "lucide-react";

import { formatNumber } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";

const TONES = {
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  muted: "bg-surface-2 text-muted",
};

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "primary",
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  hint: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <div className="surface-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="mt-2 font-display text-3xl leading-none text-foreground">
            {formatNumber(value)}
          </p>
        </div>
        <span
          className={cn(
            "grid h-10 w-10 place-items-center rounded-2xl",
            TONES[tone],
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-[11px] leading-5 text-muted">{hint}</p>
    </div>
  );
}
