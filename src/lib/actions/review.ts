"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireOnboardedUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";
import { startOfWeekInTimeZone } from "@/lib/utils/date";
import { getFormString, optionalText } from "@/lib/validation/common";

const reviewSchema = z.object({
  wins: optionalText(1200),
  drains: optionalText(1200),
  nextStep: optionalText(400),
});

/** يحفظ مراجعة الأسبوع الحالي، ويستبدل القديمة إن وُجدت. */
export async function saveWeeklyReviewAction(
  formData: FormData,
): Promise<void> {
  const user = await requireOnboardedUser();
  const parsed = reviewSchema.safeParse({
    wins: getFormString(formData, "wins"),
    drains: getFormString(formData, "drains"),
    nextStep: getFormString(formData, "nextStep"),
  });

  if (!parsed.success) {
    return;
  }

  const weekStart = startOfWeekInTimeZone(new Date(), user.timezone);

  await prisma.weeklyReview.upsert({
    where: { userId_weekStart: { userId: user.id, weekStart } },
    create: {
      userId: user.id,
      weekStart,
      wins: parsed.data.wins,
      drains: parsed.data.drains,
      nextStep: parsed.data.nextStep,
    },
    update: {
      wins: parsed.data.wins,
      drains: parsed.data.drains,
      nextStep: parsed.data.nextStep,
    },
  });

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "weekly_review_saved",
    entityType: "weekly_review",
    metadata: { weekStart: weekStart.toISOString() },
    ...fingerprint,
  });

  revalidatePath("/app/review");
  revalidatePath("/app");
}
