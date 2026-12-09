import "server-only";

import { PACK_BY_KEY, type LifePack } from "@/lib/catalog/spaces";
import { prisma } from "@/lib/db";

/** مفاتيح الحزم المفعّلة في حساب المستخدم، مع تجاهل أي مفتاح قديم محذوف. */
export async function getAdoptedPackKeys(userId: string): Promise<string[]> {
  const rows = await prisma.packAdoption.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { packKey: true },
  });

  return rows.map((row) => row.packKey).filter((key) => PACK_BY_KEY.has(key));
}

export type AdoptedPack = { pack: LifePack; adoptedAt: Date };

export async function getAdoptedPacks(userId: string): Promise<AdoptedPack[]> {
  const rows = await prisma.packAdoption.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { packKey: true, createdAt: true },
  });

  return rows.flatMap((row) => {
    const pack = PACK_BY_KEY.get(row.packKey);
    return pack ? [{ pack, adoptedAt: row.createdAt }] : [];
  });
}
