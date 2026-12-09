"use server";

import { revalidatePath } from "next/cache";

import { requireOnboardedUser } from "@/lib/auth/session";
import { PACK_BY_KEY } from "@/lib/catalog/spaces";
import { prisma } from "@/lib/db";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";

export type PackToggleResult = {
  ok: boolean;
  adopted?: boolean;
  message?: string;
};

/**
 * تفعيل/إلغاء حزمة. التغيير يُحفظ في قاعدة البيانات،
 * فتظهر الحزمة على لوحة التحكم في كل جهاز.
 */
export async function togglePackAction(
  packKey: string,
): Promise<PackToggleResult> {
  const user = await requireOnboardedUser();
  const pack = PACK_BY_KEY.get(packKey);

  if (!pack) {
    return { ok: false, message: "هذه الحزمة غير متاحة." };
  }

  const existing = await prisma.packAdoption.findUnique({
    where: { userId_packKey: { userId: user.id, packKey: pack.key } },
    select: { id: true },
  });

  try {
    if (existing) {
      await prisma.packAdoption.delete({ where: { id: existing.id } });
    } else {
      await prisma.packAdoption.create({
        data: { userId: user.id, packKey: pack.key },
      });

      await prisma.memory.create({
        data: {
          userId: user.id,
          type: "pack_adopted",
          title: `فعّلت حزمة: ${pack.name}`,
          body: pack.tagline,
        },
      });
    }
  } catch (error) {
    console.error("تعذر حفظ تفعيل الحزمة:", error);
    return { ok: false, message: "تعذر حفظ التغيير الآن. حاول مرة أخرى." };
  }

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: existing ? "pack_deactivated" : "pack_activated",
    entityType: "pack",
    entityId: pack.key,
    metadata: { packKey: pack.key, spaceKey: pack.spaceKey },
    ...fingerprint,
  });

  revalidatePath("/app");
  revalidatePath("/app/spaces");

  return { ok: true, adopted: !existing };
}
