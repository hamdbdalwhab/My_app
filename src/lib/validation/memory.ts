import { z } from "zod";

import {
  optionalDateSchema,
  optionalIdSchema,
  optionalText,
  requiredText,
} from "./common";
import { returnToSchema } from "./task";

export const memorySchema = z.object({
  title: requiredText(2, 120),
  body: optionalText(4000),
  occurredAt: optionalDateSchema,
  goalId: optionalIdSchema,
  returnTo: returnToSchema,
});

export type MemoryInput = z.infer<typeof memorySchema>;
