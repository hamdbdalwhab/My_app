import type { z } from "zod";

export type ActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Record<string, string[]>;
};

export const initialActionState: ActionState = { status: "idle" };

export function toFieldErrors(error: z.ZodError): Record<string, string[]> {
  const fields: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key =
      issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
    fields[key] = [...(fields[key] ?? []), issue.message];
  }

  return fields;
}

export function safeReturnTo(
  value: string | undefined,
  fallback = "/app",
): string {
  if (!value) {
    return fallback;
  }

  if (value.includes("..") || value.includes("//")) {
    return fallback;
  }

  if (value !== "/app" && !value.startsWith("/app/")) {
    return fallback;
  }

  return value;
}
