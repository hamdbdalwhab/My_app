"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireOnboardedUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";
import { getFormString } from "@/lib/validation/common";
import { memorySchema } from "@/lib/validation/memory";

import { type ActionState, safeReturnTo, toFieldErrors } from "./state";

export async function createMemoryAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireOnboardedUser();
  const parsed = memorySchema.safeParse({
    title: getFormString(formData, "title"),
    body: getFormString(formData, "body"),
    occurredAt: getFormString(formData, "occurredAt"),
    goalId: getFormString(formData, "goalId"),
    returnTo: getFormString(formData, "returnTo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من بيانات الذكرى.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const goal = parsed.data.goalId
    ? await prisma.goal.findFirst({
        where: { id: parsed.data.goalId, userId: user.id },
        select: { id: true, title: true },
      })
    : null;

  if (parsed.data.goalId && !goal) {
    return {
      status: "error",
      message: "الهدف المختار غير موجود.",
      errors: { goalId: ["اختر هدفًا من أهدافك."] },
    };
  }

  const memory = await prisma.memory.create({
    data: {
      userId: user.id,
      goalId: goal?.id,
      type: "note",
      title: parsed.data.title,
      body: parsed.data.body,
      occurredAt: parsed.data.occurredAt ?? new Date(),
    },
    select: { id: true },
  });

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "memory_created",
    entityType: "memory",
    entityId: memory.id,
    metadata: { goalId: goal?.id ?? null },
    ...fingerprint,
  });

  revalidatePath("/app");
  revalidatePath("/app/memory");

  redirect(safeReturnTo(parsed.data.returnTo, "/app/memory"));
}
