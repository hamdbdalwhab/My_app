import "server-only";

import { createHash } from "node:crypto";

import { headers } from "next/headers";

import { prisma } from "@/lib/db";

export function hashValue(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function getRequestFingerprint(): Promise<{
  ipHash?: string;
}> {
  try {
    const headerStore = await headers();
    const forwarded = headerStore.get("x-forwarded-for");
    const rawIp =
      forwarded?.split(",")[0]?.trim() ||
      headerStore.get("x-real-ip") ||
      "unknown";

    return { ipHash: hashValue(rawIp).slice(0, 32) };
  } catch {
    return {};
  }
}

export type AuditInput = {
  userId?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  actorKey?: string;
  ipHash?: string;
  metadata?: Record<string, unknown>;
};

export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    await prisma.auditEvent.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        actorKey: input.actorKey ?? null,
        ipHash: input.ipHash ?? null,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null,
      },
    });
  } catch (error) {
    console.error("تعذر تسجيل حدث التدقيق:", error);
  }
}
