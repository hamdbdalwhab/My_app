"use client";

import { useFormStatus } from "react-dom";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils/cn";

export function TaskToggleButton({ done }: { done: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={done ? "إعادة فتح المهمة" : "إنجاز المهمة"}
      title={done ? "إعادة فتح المهمة" : "إنجاز المهمة"}
      className={cn(
        "grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all disabled:opacity-60",
        done
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border-strong bg-white text-transparent hover:border-primary hover:text-primary",
      )}
    >
      {pending ? (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      )}
    </button>
  );
}
