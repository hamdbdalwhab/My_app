"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";

import { buttonStyles } from "./button";

export function SubmitButton({
  children,
  pendingText = "جارٍ الحفظ...",
  variant = "primary",
  size = "md",
  className,
  disabled,
  ...props
}: ComponentProps<"button"> & {
  pendingText?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg" | "icon";
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
          <span>{pendingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
