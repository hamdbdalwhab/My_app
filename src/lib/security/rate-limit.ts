import "server-only";

import { prisma } from "@/lib/db";

export const RATE_LIMIT_WINDOW_MINUTES = 15;
const MAX_ACCOUNT_FAILURES = 8;
const MAX_IP_FAILURES = 30;

function windowStart(): Date {
  return new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000);
}

export async function isLoginRateLimited(actorKey: string): Promise<boolean> {
  const failures = await prisma.auditEvent.count({
    where: {
      actorKey,
      action: "login_failed",
      createdAt: { gte: windowStart() },
    },
  });

  return failures >= MAX_ACCOUNT_FAILURES;
}

export async function isIpRateLimited(
  ipHash: string | undefined,
): Promise<boolean> {
  if (!ipHash) {
    return false;
  }

  const failures = await prisma.auditEvent.count({
    where: {
      ipHash,
      action: "login_failed",
      createdAt: { gte: windowStart() },
    },
  });

  return failures >= MAX_IP_FAILURES;
}
