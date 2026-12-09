import { z } from "zod";

import { isSectionKey } from "@/lib/catalog/sections";

import { optionalText, requiredText } from "./common";

export const sectionKeySchema = z
  .string()
  .trim()
  .refine(isSectionKey, "القسم غير متاح");

export const sectionSpaceKindSchema = z.enum(["check", "counter", "avoid"]);

export const sectionSpaceFrequencySchema = z.enum([
  "daily",
  "weekly",
  "monthly",
]);

export const sectionTimeOfDaySchema = z.enum([
  "morning",
  "afternoon",
  "evening",
  "anytime",
]);

const targetValueSchema = z.preprocess(
  (value) =>
    value === "" || value === undefined || value === null ? 1 : value,
  z.coerce
    .number()
    .int("الهدف يجب أن يكون عددًا صحيحًا")
    .min(1, "الهدف يجب ألا يقل عن 1")
    .max(1000, "الهدف كبير جدًا"),
);

export const sectionSpaceSchema = z.object({
  sectionKey: sectionKeySchema,
  title: requiredText(2, 120),
  description: optionalText(600),
  kind: sectionSpaceKindSchema,
  frequency: sectionSpaceFrequencySchema,
  targetValue: targetValueSchema,
  unit: optionalText(24),
  timeOfDay: z.preprocess(
    (value) => (value === "" || value === undefined ? undefined : value),
    sectionTimeOfDaySchema.optional(),
  ),
});

export const sectionSpaceUpdateSchema = sectionSpaceSchema.extend({
  spaceId: z.string().trim().min(1, "المساحة غير صحيحة").max(64),
});

export const sectionSpaceIdSchema = z.object({
  spaceId: z.string().trim().min(1, "المساحة غير صحيحة").max(64),
});

export const sectionProgressSchema = z.object({
  spaceId: z.string().trim().min(1, "المساحة غير صحيحة").max(64),
  mode: z.enum(["add", "reset"]).default("add"),
  delta: z.coerce.number().int().min(1).max(10).default(1),
});
