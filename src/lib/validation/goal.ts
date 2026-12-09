import { z } from "zod";

import { isDomainKey } from "@/lib/catalog/domains";

import { optionalDateSchema, optionalText, requiredText } from "./common";

export const prioritySchema = z.enum(["low", "medium", "high"], {
  message: "الأولوية غير صحيحة",
});

export const goalStatusSchema = z.enum(["active", "completed", "paused"], {
  message: "حالة الهدف غير صحيحة",
});

export const optionalDomainKeySchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z
    .string()
    .trim()
    .max(64, "المجال غير صحيح")
    .optional()
    .refine(
      (value) => value === undefined || isDomainKey(value),
      "المجال غير معروف",
    ),
);

export const goalIdSchema = z.string().trim().min(1, "الهدف مطلوب").max(64);

export const goalSchema = z.object({
  title: requiredText(2, 160),
  description: optionalText(2000),
  domainKey: optionalDomainKeySchema,
  priority: prioritySchema.default("medium"),
  targetDate: optionalDateSchema,
});

export const updateGoalStatusSchema = z.object({
  goalId: goalIdSchema,
  status: goalStatusSchema,
});

export type GoalInput = z.infer<typeof goalSchema>;
export type GoalStatus = z.infer<typeof goalStatusSchema>;
export type Priority = z.infer<typeof prioritySchema>;
