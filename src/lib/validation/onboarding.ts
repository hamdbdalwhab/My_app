import { z } from "zod";

import { isDomainKey } from "@/lib/catalog/domains";
import { isRoleKey } from "@/lib/catalog/roles";

import { nameSchema, optionalText, timezoneSchema } from "./common";

export const roleKeysSchema = z
  .array(z.string().trim().min(1, "الدور غير صحيح"))
  .min(1, "اختر دورًا واحدًا على الأقل")
  .max(12, "عدد الأدوار كبير جدًا")
  .refine(
    (keys) => keys.every((key) => isRoleKey(key)),
    "أحد الأدوار المختارة غير معروف",
  )
  .transform((keys) => [...new Set(keys)]);

export const domainKeysSchema = z
  .array(z.string().trim().min(1, "المجال غير صحيح"))
  .min(1, "اختر مجالًا واحدًا على الأقل")
  .max(25, "عدد المجالات كبير جدًا")
  .refine(
    (keys) => keys.every((key) => isDomainKey(key)),
    "أحد المجالات المختارة غير معروف",
  )
  .transform((keys) => [...new Set(keys)]);

export const onboardingSchema = z.object({
  name: nameSchema,
  timezone: timezoneSchema,
  roleKeys: roleKeysSchema,
  domainKeys: domainKeysSchema,
  firstGoalTitle: optionalText(160).pipe(
    z.string().trim().min(2, "عنوان الهدف قصير جدًا").optional(),
  ),
  firstGoalDomainKey: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z
      .string()
      .trim()
      .max(64, "المجال غير صحيح")
      .refine(
        (value) => value === undefined || isDomainKey(value),
        "المجال غير معروف",
      )
      .optional(),
  ),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
