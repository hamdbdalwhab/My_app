"use server";

import { revalidatePath } from "next/cache";

import { requireOnboardedUser } from "@/lib/auth/session";
import { getRoleDefinition } from "@/lib/catalog/roles";
import { prisma } from "@/lib/db";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";
import { getFormString, getFormStrings } from "@/lib/validation/common";
import { preferencesSchema, profileSchema } from "@/lib/validation/profile";

import { type ActionState, toFieldErrors } from "./state";

export async function updateProfileAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireOnboardedUser();
  const parsed = profileSchema.safeParse({
    name: getFormString(formData, "name"),
    timezone: getFormString(formData, "timezone"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من بيانات الملف الشخصي.",
      errors: toFieldErrors(parsed.error),
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      timezone: parsed.data.timezone,
    },
  });

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "profile_updated",
    entityType: "user",
    entityId: user.id,
    ...fingerprint,
  });

  revalidatePath("/app");
  revalidatePath("/app/settings");

  return {
    status: "success",
    message: "تم حفظ بياناتك الشخصية.",
  };
}

export async function updatePreferencesAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireOnboardedUser();
  const parsed = preferencesSchema.safeParse({
    roleKeys: getFormStrings(formData, "roles"),
    domainKeys: getFormStrings(formData, "domains"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من اختياراتك.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const domains = await prisma.domain.findMany({
    where: { key: { in: parsed.data.domainKeys } },
    select: { id: true },
  });

  if (domains.length !== parsed.data.domainKeys.length) {
    return {
      status: "error",
      message: "أحد المجالات المختارة لم يعد متاحًا.",
    };
  }

  try {
    await prisma.$transaction(async (transaction) => {
      await transaction.userRole.deleteMany({
        where: { userId: user.id },
      });
      await transaction.userDomain.deleteMany({
        where: { userId: user.id },
      });

      await transaction.userRole.createMany({
        data: parsed.data.roleKeys.map((key) => ({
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
          type: "preferences_updated",
          title: "حدّثت مجالات حياتي",
          body: `الأدوار: ${parsed.data.roleKeys.length}، المجالات: ${domains.length}.`,
        },
      });
    });
  } catch (error) {
    console.error("تعذر تحديث التفضيلات:", error);
    return {
      status: "error",
      message: "تعذر حفظ التفضيلات الآن. حاول مرة أخرى.",
    };
  }

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "preferences_updated",
    entityType: "user",
    entityId: user.id,
    metadata: {
      roleKeys: parsed.data.roleKeys,
      domainKeys: parsed.data.domainKeys,
    },
    ...fingerprint,
  });

  revalidatePath("/app");
  revalidatePath("/app/settings");

  return {
    status: "success",
    message: "تم تحديث الأدوار والمجالات.",
  };
}
