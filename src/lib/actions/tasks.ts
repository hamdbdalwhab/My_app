"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireOnboardedUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";
import { getFormString } from "@/lib/validation/common";
import { taskSchema, toggleTaskSchema } from "@/lib/validation/task";

import { type ActionState, safeReturnTo, toFieldErrors } from "./state";

export async function createTaskAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireOnboardedUser();
  const parsed = taskSchema.safeParse({
    title: getFormString(formData, "title"),
    notes: getFormString(formData, "notes"),
    goalId: getFormString(formData, "goalId"),
    domainKey: getFormString(formData, "domainKey"),
    priority: getFormString(formData, "priority") ?? "medium",
    dueDate: getFormString(formData, "dueDate"),
    returnTo: getFormString(formData, "returnTo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من بيانات المهمة.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const goal = parsed.data.goalId
    ? await prisma.goal.findFirst({
        where: { id: parsed.data.goalId, userId: user.id },
        select: { id: true, title: true, domainId: true },
      })
    : null;

  if (parsed.data.goalId && !goal) {
    return {
      status: "error",
      message: "الهدف المختار غير موجود.",
      errors: { goalId: ["اختر هدفًا من أهدافك."] },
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

  const task = await prisma.task.create({
    data: {
      userId: user.id,
      goalId: goal?.id,
      domainId: domain?.id ?? goal?.domainId ?? undefined,
      title: parsed.data.title,
      notes: parsed.data.notes,
      priority: parsed.data.priority,
      dueDate: parsed.data.dueDate,
      status: "todo",
    },
    select: { id: true, title: true },
  });

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "task_created",
    entityType: "task",
    entityId: task.id,
    metadata: { goalId: goal?.id ?? null },
    ...fingerprint,
  });

  const returnTo = safeReturnTo(parsed.data.returnTo, "/app/tasks");

  revalidatePath("/app");
  revalidatePath("/app/tasks");
  revalidatePath("/app/goals");
  if (goal) {
    revalidatePath(`/app/goals/${goal.id}`);
  }
  redirect(returnTo);
}

export async function toggleTaskAction(formData: FormData): Promise<void> {
  const user = await requireOnboardedUser();
  const parsed = toggleTaskSchema.safeParse({
    taskId: getFormString(formData, "taskId"),
    returnTo: getFormString(formData, "returnTo"),
  });

  if (!parsed.success) {
    return;
  }

  const task = await prisma.task.findFirst({
    where: { id: parsed.data.taskId, userId: user.id },
    select: {
      id: true,
      title: true,
      status: true,
      goalId: true,
    },
  });

  if (!task) {
    return;
  }

  const nextStatus = task.status === "done" ? "todo" : "done";
  const isCompleting = nextStatus === "done";

  await prisma.task.update({
    where: { id: task.id },
    data: {
      status: nextStatus,
      completedAt: isCompleting ? new Date() : null,
    },
  });

  if (isCompleting) {
    await prisma.memory.create({
      data: {
        userId: user.id,
        taskId: task.id,
        goalId: task.goalId,
        type: "task_completed",
        title: `أنجزت مهمة: ${task.title}`,
        body: "إنجاز صغير يحفظه سجلك الحياتي.",
      },
    });
  }

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: isCompleting ? "task_completed" : "task_reopened",
    entityType: "task",
    entityId: task.id,
    ...fingerprint,
  });

  revalidatePath("/app");
  revalidatePath("/app/tasks");
  revalidatePath("/app/goals");
  if (task.goalId) {
    revalidatePath(`/app/goals/${task.goalId}`);
  }
}
