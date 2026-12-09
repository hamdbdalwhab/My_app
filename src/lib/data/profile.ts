import "server-only";

import { prisma } from "@/lib/db";

export async function getActiveDomains(userId: string) {
  const memberships = await prisma.userDomain.findMany({
    where: { userId, isActive: true },
    orderBy: { domain: { order: "asc" } },
    include: {
      domain: {
        select: {
          id: true,
          key: true,
          name: true,
          description: true,
          group: true,
          order: true,
        },
      },
    },
  });

  return memberships.map((membership) => membership.domain);
}

export async function getProfileData(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      timezone: true,
      onboardedAt: true,
      createdAt: true,
      roles: {
        orderBy: { createdAt: "asc" },
        select: { key: true, name: true },
      },
      domains: {
        orderBy: { domain: { order: "asc" } },
        include: {
          domain: {
            select: { key: true, name: true, group: true, order: true },
          },
        },
      },
    },
  });
}
