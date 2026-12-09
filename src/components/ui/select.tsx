import type { ComponentProps } from "react";

import { cn } from "@/lib/utils/cn";

export function Select({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border border-border bg-white/80 px-4 text-base text-foreground transition-colors hover:border-border-strong focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 aria-invalid:border-danger aria-invalid:ring-danger/10 sm:text-sm",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
