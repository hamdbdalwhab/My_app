import { z } from "zod";

import {
  optionalDateSchema,
  optionalIdSchema,
  optionalText,
  requiredText,
} from "./common";
import { optionalDomainKeySchema, prioritySchema } from "./goal";

export const taskIdSchema = z.string().trim().min(1, "المهمة مطلوبة").max(64);

export const returnToSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().max(300, "المسار غير صحيح").optional(),
);

export const taskSchema = z.object({
  title: requiredText(2, 160),
  notes: optionalText(2000),
  goalId: optionalIdSchema,
  domainKey: optionalDomainKeySchema,
  priority: prioritySchema.default("medium"),
  dueDate: optionalDateSchema,
  returnTo: returnToSchema,
});

export const toggleTaskSchema = z.object({
  taskId: taskIdSchema,
  returnTo: returnToSchema,
});

export type TaskInput = z.infer<typeof taskSchema>;
