import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(2, "الاسم يجب ألا يقل عن حرفين")
  .max(80, "الاسم طويل جدًا");

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export const timezoneSchema = z
  .string()
  .trim()
  .min(1, "المنطقة الزمنية مطلوبة")
  .max(64, "المنطقة الزمنية غير صحيحة")
  .refine(isValidTimeZone, "المنطقة الزمنية غير صحيحة");

export function optionalText(maxLength: number, message?: string) {
  return z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z
      .string()
      .trim()
      .max(maxLength, message ?? `النص يجب ألا يتجاوز ${maxLength} حرفًا`)
      .optional(),
  );
}

export function requiredText(minLength: number, maxLength: number) {
  return z
    .string()
    .trim()
    .min(minLength, `النص يجب ألا يقل عن ${minLength} أحرف`)
    .max(maxLength, `النص يجب ألا يتجاوز ${maxLength} حرفًا`);
}

export const optionalIdSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z
    .string()
    .trim()
    .min(1, "المعرف غير صحيح")
    .max(64, "المعرف غير صحيح")
    .optional(),
);

export function isValidDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function parseDateInput(value: string): Date {
  return new Date(`${value}T12:00:00.000Z`);
}

export const optionalDateSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z
    .string()
    .trim()
    .refine(isValidDateInput, "التاريخ غير صحيح")
    .transform(parseDateInput)
    .optional(),
);

export function getFormString(
  formData: FormData,
  key: string,
): string | undefined {
  const value = formData.get(key);
  return typeof value === "string" ? value : undefined;
}

export function getFormStrings(formData: FormData, key: string): string[] {
  return formData
    .getAll(key)
    .filter((value): value is string => typeof value === "string");
}
