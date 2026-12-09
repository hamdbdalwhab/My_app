import type { ComponentProps } from "react";

import { cn } from "@/lib/utils/cn";

type BadgeVariant =
  "default" | "primary" | "accent" | "success" | "danger" | "muted" | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-surface-2 text-foreground",
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  muted: "bg-surface-2 text-muted",
  outline: "border border-border-strong bg-transparent text-muted",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: ComponentProps<"span"> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
