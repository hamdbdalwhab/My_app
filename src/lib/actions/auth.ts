"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import {
  getRequestFingerprint,
  hashValue,
  recordAudit,
} from "@/lib/security/audit";
import {
  isIpRateLimited,
  isLoginRateLimited,
  RATE_LIMIT_WINDOW_MINUTES,
} from "@/lib/security/rate-limit";
import { loginSchema, signupSchema } from "@/lib/validation/auth";

import { type ActionState, toFieldErrors } from "./state";

const DUMMY_PASSWORD_HASH =
  "$2b$12$./93KZOT/mUFa8JNhaX6ZumsjPeJaRwXto2G8erP1gn5UXxP8L0mi";

export async function signupAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من الحقول المطلوبة.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const { name, email, password } = parsed.data;
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    return {
      status: "error",
      message: "هذا البريد الإلكتروني مستخدم بالفعل.",
      errors: { email: ["جرّب تسجيل الدخول أو استخدم بريدًا آخر."] },
    };
  }

  let passwordHash: string;

  try {
    passwordHash = await hashPassword(password);
  } catch {
    return {
      status: "error",
      message: "تعذر تأمين كلمة المرور. جرّب كلمة مرور أقصر.",
    };
  }

  let user: { id: string };

  try {
    user = await prisma.user.create({
      data: { name, email, passwordHash },
      select: { id: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        status: "error",
        message: "هذا البريد الإلكتروني مستخدم بالفعل.",
        errors: { email: ["جرّب تسجيل الدخول أو استخدم بريدًا آخر."] },
      };
    }

    console.error("تعذر إنشاء الحساب:", error);
    return {
      status: "error",
      message: "تعذر إنشاء الحساب الآن. حاول مرة أخرى.",
    };
  }

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "signup_succeeded",
    entityType: "user",
    entityId: user.id,
    ...fingerprint,
  });

  await createSession(user.id);
  redirect("/onboarding");
}

export async function loginAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من البريد الإلكتروني وكلمة المرور.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const { email, password } = parsed.data;
  const fingerprint = await getRequestFingerprint();
  const actorKey = hashValue(email);
  const [accountLimited, ipLimited] = await Promise.all([
    isLoginRateLimited(actorKey),
    isIpRateLimited(fingerprint.ipHash),
  ]);

  if (accountLimited || ipLimited) {
    await recordAudit({
      action: "login_rate_limited",
      actorKey,
      ...fingerprint,
    });

    return {
      status: "error",
      message: `محاولات كثيرة. انتظر ${RATE_LIMIT_WINDOW_MINUTES} دقيقة ثم حاول مرة أخرى.`,
    };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      passwordHash: true,
      onboardedAt: true,
    },
  });

  const passwordIsValid = await verifyPassword(
    password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );

  if (!user || !passwordIsValid) {
    await recordAudit({
      userId: user?.id,
      action: "login_failed",
      actorKey,
      ...fingerprint,
    });

    return {
      status: "error",
      message: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await recordAudit({
    userId: user.id,
    action: "login_succeeded",
    entityType: "user",
    entityId: user.id,
    actorKey,
    ...fingerprint,
  });

  await createSession(user.id);
  redirect(user.onboardedAt ? "/app" : "/onboarding");
}
