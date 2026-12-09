"use server";

import { revalidatePath } from "next/cache";

import { requireOnboardedUser } from "@/lib/auth/session";
import {
  getSectionDefinition,
  type SectionSpaceFrequency,
} from "@/lib/catalog/sections";
import { ensureSectionInitialized } from "@/lib/data/sections";
import { prisma } from "@/lib/db";
import { getRequestFingerprint, recordAudit } from "@/lib/security/audit";
import { formatDateKey } from "@/lib/utils/date";
import { getPeriodRange } from "@/lib/utils/periods";
import { getFormString } from "@/lib/validation/common";
import {
  sectionProgressSchema,
  sectionSpaceIdSchema,
  sectionSpaceSchema,
  sectionSpaceUpdateSchema,
} from "@/lib/validation/section";

import { type ActionState, toFieldErrors } from "./state";

const VALID_FREQUENCIES = new Set<SectionSpaceFrequency>([
  "daily",
  "weekly",
  "monthly",
]);

function normalizeFrequency(value: string): SectionSpaceFrequency {
  return VALID_FREQUENCIES.has(value as SectionSpaceFrequency)
    ? (value as SectionSpaceFrequency)
    : "daily";
}

function normalizeTarget(kind: string, targetValue: number): number {
  return kind === "counter" ? Math.max(1, targetValue) : 1;
}

function revalidateSection(sectionKey: string) {
  revalidatePath("/app");
  revalidatePath("/app/sections");
  revalidatePath(`/app/sections/${sectionKey}`);
}

export async function createSectionSpaceAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireOnboardedUser();
  const parsed = sectionSpaceSchema.safeParse({
    sectionKey: getFormString(formData, "sectionKey"),
    title: getFormString(formData, "title"),
    description: getFormString(formData, "description"),
    kind: getFormString(formData, "kind") ?? "check",
    frequency: getFormString(formData, "frequency") ?? "daily",
    targetValue: getFormString(formData, "targetValue"),
    unit: getFormString(formData, "unit"),
    timeOfDay: getFormString(formData, "timeOfDay"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من بيانات المساحة.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const section = getSectionDefinition(parsed.data.sectionKey);

  if (!section) {
    return {
      status: "error",
      message: "هذا القسم غير متاح.",
      errors: { sectionKey: ["اختر قسمًا صحيحًا."] },
    };
  }

  await ensureSectionInitialized(user.id, section.key);

  const maxOrder = await prisma.sectionSpace.aggregate({
    where: { userId: user.id, sectionKey: section.key },
    _max: { order: true },
  });

  const isCounter = parsed.data.kind === "counter";

  const space = await prisma.sectionSpace.create({
    data: {
      userId: user.id,
      sectionKey: section.key,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      kind: parsed.data.kind,
      frequency: parsed.data.frequency,
      targetValue: normalizeTarget(parsed.data.kind, parsed.data.targetValue),
      unit: isCounter ? (parsed.data.unit ?? null) : null,
      timeOfDay:
        parsed.data.timeOfDay && parsed.data.timeOfDay !== "anytime"
          ? parsed.data.timeOfDay
          : null,
      order: (maxOrder._max.order ?? -1) + 1,
    },
    select: { id: true, title: true },
  });

  await prisma.memory.create({
    data: {
      userId: user.id,
      type: "section_space_created",
      title: `مساحة جديدة في ${section.name}: ${space.title}`,
      body: "مساحة أضفتها بيدك، لتنمو معك وتتغير حين تتغير حياتك.",
    },
  });

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "section_space_created",
    entityType: "section_space",
    entityId: space.id,
    metadata: {
      sectionKey: section.key,
      kind: parsed.data.kind,
      frequency: parsed.data.frequency,
    },
    ...fingerprint,
  });

  revalidateSection(section.key);

  return {
    status: "success",
    message: "أُضيفت المساحة إلى قسمك.",
  };
}

export async function updateSectionSpaceAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireOnboardedUser();
  const parsed = sectionSpaceUpdateSchema.safeParse({
    spaceId: getFormString(formData, "spaceId"),
    sectionKey: getFormString(formData, "sectionKey"),
    title: getFormString(formData, "title"),
    description: getFormString(formData, "description"),
    kind: getFormString(formData, "kind") ?? "check",
    frequency: getFormString(formData, "frequency") ?? "daily",
    targetValue: getFormString(formData, "targetValue"),
    unit: getFormString(formData, "unit"),
    timeOfDay: getFormString(formData, "timeOfDay"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "تحقق من بيانات المساحة.",
      errors: toFieldErrors(parsed.error),
    };
  }

  const existing = await prisma.sectionSpace.findFirst({
    where: { id: parsed.data.spaceId, userId: user.id },
    select: { id: true, sectionKey: true, title: true },
  });

  if (!existing) {
    return {
      status: "error",
      message: "لم نجد هذه المساحة في حسابك.",
    };
  }

  const section = getSectionDefinition(existing.sectionKey);

  if (!section) {
    return {
      status: "error",
      message: "هذا القسم غير متاح.",
    };
  }

  const isCounter = parsed.data.kind === "counter";

  await prisma.sectionSpace.update({
    where: { id: existing.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      kind: parsed.data.kind,
      frequency: parsed.data.frequency,
      targetValue: normalizeTarget(parsed.data.kind, parsed.data.targetValue),
      unit: isCounter ? (parsed.data.unit ?? null) : null,
      timeOfDay:
        parsed.data.timeOfDay && parsed.data.timeOfDay !== "anytime"
          ? parsed.data.timeOfDay
          : null,
    },
  });

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "section_space_updated",
    entityType: "section_space",
    entityId: existing.id,
    metadata: {
      sectionKey: existing.sectionKey,
      previousTitle: existing.title,
      title: parsed.data.title,
    },
    ...fingerprint,
  });

  revalidateSection(section.key);

  return {
    status: "success",
    message: "حُفظت التعديلات.",
  };
}

export async function deleteSectionSpaceAction(
  spaceId: string,
): Promise<{ ok: boolean; message?: string }> {
  const user = await requireOnboardedUser();
  const parsed = sectionSpaceIdSchema.safeParse({ spaceId });

  if (!parsed.success) {
    return { ok: false, message: "المساحة غير صحيحة." };
  }

  const existing = await prisma.sectionSpace.findFirst({
    where: { id: parsed.data.spaceId, userId: user.id },
    select: { id: true, sectionKey: true, title: true },
  });

  if (!existing) {
    return { ok: false, message: "لم نجد هذه المساحة في حسابك." };
  }

  await prisma.sectionSpace.delete({ where: { id: existing.id } });

  const fingerprint = await getRequestFingerprint();

  await recordAudit({
    userId: user.id,
    action: "section_space_deleted",
    entityType: "section_space",
    entityId: existing.id,
    metadata: {
      sectionKey: existing.sectionKey,
      title: existing.title,
    },
    ...fingerprint,
  });

  revalidateSection(existing.sectionKey);

  return { ok: true, message: "حُذفت المساحة." };
}

export async function recordSectionSpaceProgressAction(input: {
  spaceId: string;
  mode?: "add" | "reset";
  delta?: number;
}): Promise<{ ok: boolean; message?: string }> {
  const user = await requireOnboardedUser();
  const parsed = sectionProgressSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: "تعذر تسجيل التقدم." };
  }

  const space = await prisma.sectionSpace.findFirst({
    where: { id: parsed.data.spaceId, userId: user.id },
    select: {
      id: true,
      sectionKey: true,
      frequency: true,
      targetValue: true,
    },
  });

  if (!space) {
    return { ok: false, message: "لم نجد هذه المساحة في حسابك." };
  }

  const now = new Date();
  const period = getPeriodRange(
    normalizeFrequency(space.frequency),
    now,
    user.timezone,
  );

  if (parsed.data.mode === "reset") {
    await prisma.sectionSpaceLog.deleteMany({
      where: {
        userId: user.id,
        spaceId: space.id,
        dateKey: {
          gte: period.startKey,
          lte: period.endKey,
        },
      },
    });
  } else {
    const aggregate = await prisma.sectionSpaceLog.aggregate({
      where: {
        userId: user.id,
        spaceId: space.id,
        dateKey: {
          gte: period.startKey,
          lte: period.endKey,
        },
      },
      _sum: { value: true },
    });

    const current = aggregate._sum.value ?? 0;
    const remaining = Math.max(1, space.targetValue) - current;

    if (remaining > 0) {
      const amount = Math.min(parsed.data.delta, remaining);
      const todayKey = formatDateKey(now, user.timezone);

      await prisma.sectionSpaceLog.upsert({
        where: {
          spaceId_dateKey: { spaceId: space.id, dateKey: todayKey },
        },
        create: {
          userId: user.id,
          spaceId: space.id,
          dateKey: todayKey,
          value: amount,
        },
        update: {
          value: { increment: amount },
        },
      });
    }
  }

  revalidateSection(space.sectionKey);

  return { ok: true };
}
