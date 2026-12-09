import { z } from "zod";

import { nameSchema, timezoneSchema } from "./common";
import { domainKeysSchema, roleKeysSchema } from "./onboarding";

export const profileSchema = z.object({
  name: nameSchema,
  timezone: timezoneSchema,
});

export const preferencesSchema = z.object({
  roleKeys: roleKeysSchema,
  domainKeys: domainKeysSchema,
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type PreferencesInput = z.infer<typeof preferencesSchema>;
