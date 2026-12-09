"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import { getRoleDefinition } from "@/lib/catalog/roles";
import { prisma } from "@/lib/db";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";
import { getFormString, getFormStrings } from "@/lib/validation/common";
import { onboardingSchema } from "@/lib/validation/onboarding";

import { type ActionState, toFieldErrors } from "./state";

export async function completeOnboardingAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  if (user.onboardedAt) {
    redirect("/app");
  }

  const parsed = onboardingSchema.safeParse({
    name: getFormString(formData, "name"),
    timezone: getFormString(formData, "timezone") ?? "Asia/Riyadh",
    roleKeys: getFormStrings(formData, "roles"),
    domainKeys: getFormStrings(formData, "domains"),
    firstGoalTitle: getFormString(formData, "firstGoalTitle"),
    firstGoalDomainKey: getFormString(formData, "firstGoalDomainKey"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من اختياراتك قبل المتابعة.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const { name, timezone, roleKeys, domainKeys } = parsed.data;
  const domains = await prisma.domain.findMany({
    where: { key: { in: domainKeys } },
    select: { id: true, key: true },
  });

  if (domains.length !== domainKeys.length) {
    return {
      status: "error",
      message: "أحد المجالات المختارة لم يعد متاحًا. أعد تحميل الصفحة.",
    };
  }

  const firstGoalTitle = parsed.data.firstGoalTitle?.trim();
  const firstGoalDomainKey = parsed.data.firstGoalDomainKey;
  const firstGoalDomain = firstGoalDomainKey
    ? domains.find((domain) => domain.key === firstGoalDomainKey)
    : undefined;

  if (firstGoalDomainKey && !firstGoalDomain) {
    return {
      status: "error",
      message: "اختر مجالًا صحيحًا للهدف الأول.",
      errors: { firstGoalDomainKey: ["المجال غير موجود ضمن اختياراتك."] },
    };
  }

  try {
    await prisma.$transaction(async (transaction) => {
      await transaction.user.update({
        where: { id: user.id },
        data: {
          name,
          timezone,
          onboardedAt: new Date(),
        },
      });

      await transaction.userRole.deleteMany({
        where: { userId: user.id },
      });
      await transaction.userDomain.deleteMany({
        where: { userId: user.id },
      });

      await transaction.userRole.createMany({
        data: roleKeys.map((key) => ({
          userId: user.id,
          key,
          name: getRoleDefinition(key)?.name ?? key,
          isActive: true,
        })),
      });

      await transaction.userDomain.createMany({
        data: domains.map((domain) => ({
          userId: user.id,
          domainId: domain.id,
          isActive: true,
        })),
      });

      await transaction.memory.create({
        data: {
          userId: user.id,
          type: "onboarding",
          title: "بدأت رحلتي في حياة",
          body: `تم تأسيس المساحة الشخصية باختيار ${roleKeys.length} أدوار و${domains.length} مجالات حياتية.`,
        },
      });

      if (firstGoalTitle) {
        const goal = await transaction.goal.create({
          data: {
            userId: user.id,
            domainId: firstGoalDomain?.id,
            title: firstGoalTitle,
            priority: "medium",
            status: "active",
          },
          select: { id: true },
        });

        await transaction.memory.create({
          data: {
            userId: user.id,
            goalId: goal.id,
            type: "goal_created",
            title: `هدف جديد: ${firstGoalTitle}`,
            body: "أول هدف في مساحتك الشخصية.",
          },
        });
      }
    });
  } catch (error) {
    console.error("تعذر إكمال التهيئة:", error);
    return {
      status: "error",
      message: "تعذر حفظ اختياراتك الآن. حاول مرة أخرى.",
    };
  }

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "onboarding_completed",
    entityType: "user",
    entityId: user.id,
    metadata: { roleKeys, domainKeys },
    ...fingerprint,
  });

  revalidatePath("/app");
  redirect("/app");
}
