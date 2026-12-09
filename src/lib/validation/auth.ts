import { z } from "zod";

import { nameSchema } from "./common";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "البريد الإلكتروني مطلوب")
  .max(254, "البريد الإلكتروني طويل جدًا")
  .email("أدخل بريدًا إلكترونيًا صحيحًا");

export const passwordSchema = z
  .string()
  .min(10, "كلمة المرور يجب ألا تقل عن 10 أحرف")
  .max(72, "كلمة المرور يجب ألا تتجاوز 72 حرفًا")
  .refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    "كلمة المرور طويلة جدًا بالبايتات. استخدم كلمة أقصر.",
  );

export const signupSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "تأكيد كلمة المرور مطلوب"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "كلمة المرور مطلوبة")
    .max(72, "كلمة المرور غير صحيحة"),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
