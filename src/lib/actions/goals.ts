"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireOnboardedUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";
import { getFormString } from "@/lib/validation/common";
import { goalSchema, updateGoalStatusSchema } from "@/lib/validation/goal";

import { type ActionState, toFieldErrors } from "./state";

export async function createGoalAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireOnboardedUser();
  const parsed = goalSchema.safeParse({
    title: getFormString(formData, "title"),
    description: getFormString(formData, "description"),
    domainKey: getFormString(formData, "domainKey"),
    priority: getFormString(formData, "priority") ?? "medium",
    targetDate: getFormString(formData, "targetDate"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من بيانات الهدف.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const domain = parsed.data.domainKey
    ? await prisma.domain.findUnique({
        where: { key: parsed.data.domainKey },
        select: { id: true, name: true },
      })
    : null;

  if (parsed.data.domainKey && !domain) {
    return {
      status: "error",
      message: "المجال المختار غير متاح.",
      errors: { domainKey: ["اختر مجالًا صحيحًا."] },
    };
  }

  if (domain) {
    const membership = await prisma.userDomain.findUnique({
      where: {
        userId_domainId: { userId: user.id, domainId: domain.id },
      },
      select: { isActive: true },
    });

    if (!membership?.isActive) {
      return {
        status: "error",
        message: "هذا المجال غير مفعّل في مساحتك.",
        errors: { domainKey: ["فعّل المجال من الإعدادات أولًا."] },
      };
    }
  }

  const goal = await prisma.goal.create({
    data: {
      userId: user.id,
      domainId: domain?.id,
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      targetDate: parsed.data.targetDate,
      status: "active",
    },
    select: { id: true, title: true },
  });

  await prisma.memory.create({
    data: {
      userId: user.id,
      goalId: goal.id,
      type: "goal_created",
      title: `هدف جديد: ${goal.title}`,
      body: domain ? `في مجال ${domain.name}.` : "هدف جديد في مساحتك.",
    },
  });

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "goal_created",
    entityType: "goal",
    entityId: goal.id,
    metadata: { domainKey: parsed.data.domainKey ?? null },
    ...fingerprint,
  });

  revalidatePath("/app");
  revalidatePath("/app/goals");
  redirect("/app/goals");
}

export async function updateGoalStatusAction(
  formData: FormData,
): Promise<void> {
  const user = await requireOnboardedUser();
  const parsed = updateGoalStatusSchema.safeParse({
    goalId: getFormString(formData, "goalId"),
    status: getFormString(formData, "status"),
  });

  if (!parsed.success) {
    return;
  }

  const goal = await prisma.goal.findFirst({
    where: { id: parsed.data.goalId, userId: user.id },
    select: { id: true, title: true, status: true },
  });

  if (!goal) {
    return;
  }

  const isCompleting =
    parsed.data.status === "completed" && goal.status !== "completed";

  await prisma.goal.update({
    where: { id: goal.id },
    data: {
      status: parsed.data.status,
      completedAt: parsed.data.status === "completed" ? new Date() : null,
    },
  });

  if (isCompleting) {
    await prisma.memory.create({
      data: {
        userId: user.id,
        goalId: goal.id,
        type: "goal_completed",
        title: `أكملت هدف: ${goal.title}`,
        body: "خطوة جديدة في رحلتك، تستحق أن تُحفظ.",
      },
    });
  }

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action:
      parsed.data.status === "completed"
        ? "goal_completed"
        : "goal_status_changed",
    entityType: "goal",
    entityId: goal.id,
    metadata: { status: parsed.data.status },
    ...fingerprint,
  });

  revalidatePath("/app");
  revalidatePath("/app/goals");
  revalidatePath(`/app/goals/${goal.id}`);
}
