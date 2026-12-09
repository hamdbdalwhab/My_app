import type { ComponentProps } from "react";

import { cn } from "@/lib/utils/cn";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn(
        "mb-2 block text-sm font-medium text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function FieldError({
  messages,
  id,
}: {
  messages?: string[];
  id?: string;
}) {
  if (!messages || messages.length === 0) {
    return null;
  }

  return (
    <p id={id} className="mt-2 text-xs leading-5 text-danger" role="alert">
      {messages[0]}
    </p>
  );
}

export function FieldHint({
  children,
  id,
}: {
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <p id={id} className="mt-2 text-xs leading-5 text-muted">
      {children}
    </p>
  );
}
