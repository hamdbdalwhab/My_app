import type { ComponentProps } from "react";

import { cn } from "@/lib/utils/cn";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-border bg-white/80 px-4 text-base text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.7)] transition-colors placeholder:text-muted/70 hover:border-border-strong focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 aria-invalid:border-danger aria-invalid:ring-danger/10 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}
