import "server-only";

import { prisma } from "@/lib/db";

export async function getMemories(userId: string, take = 60) {
  return prisma.memory.findMany({
    where: { userId },
    orderBy: { occurredAt: "desc" },
    take,
    include: {
      goal: { select: { id: true, title: true } },
    },
  });
}

export type MemoryListItem = Awaited<ReturnType<typeof getMemories>>[number];
