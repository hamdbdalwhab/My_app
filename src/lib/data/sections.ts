import "server-only";

import { Prisma } from "@prisma/client";

import {
  getSectionDefaults,
  getSectionDefinition,
  getSectionGroupName,
  SECTIONS,
  type SectionDefinition,
  type SectionSpaceFrequency,
  type SectionSpaceKind,
  type SectionSpaceTemplate,
  type SectionTimeOfDay,
} from "@/lib/catalog/sections";
import { prisma } from "@/lib/db";
import {
  getCombinedPeriodRange,
  getPeriodRange,
  isKeyInPeriod,
} from "@/lib/utils/periods";

export type SectionSpaceView = {
  id: string;
  title: string;
  description: string | null;
  kind: SectionSpaceKind;
  frequency: SectionSpaceFrequency;
  targetValue: number;
  unit: string | null;
  timeOfDay: SectionTimeOfDay | null;
  currentValue: number;
  isComplete: boolean;
  periodLabel: string;
  periodShortLabel: string;
};

export type SectionWorkspaceData = {
  section: {
    key: string;
    name: string;
    description: string;
    groupName: string;
    icon: SectionDefinition["icon"];
    accent: SectionDefinition["accent"];
    badge?: string;
  };
  spaces: SectionSpaceView[];
  completedCount: number;
  totalCount: number;
  completionPercent: number;
};

export type SectionOverviewItem = {
  section: SectionDefinition;
  groupName: string;
  spaceCount: number;
  completedCount: number;
  completionPercent: number;
  initialized: boolean;
};

const VALID_KINDS = new Set<SectionSpaceKind>(["check", "counter", "avoid"]);
const VALID_FREQUENCIES = new Set<SectionSpaceFrequency>([
  "daily",
  "weekly",
  "monthly",
]);
const VALID_TIMES = new Set<SectionTimeOfDay>([
  "morning",
  "afternoon",
  "evening",
  "anytime",
]);

function normalizeKind(value: string): SectionSpaceKind {
  return VALID_KINDS.has(value as SectionSpaceKind)
    ? (value as SectionSpaceKind)
    : "check";
}

function normalizeFrequency(value: string): SectionSpaceFrequency {
  return VALID_FREQUENCIES.has(value as SectionSpaceFrequency)
    ? (value as SectionSpaceFrequency)
    : "daily";
}

function normalizeTimeOfDay(value: string | null): SectionTimeOfDay | null {
  if (!value) {
    return null;
  }

  return VALID_TIMES.has(value as SectionTimeOfDay)
    ? (value as SectionTimeOfDay)
    : null;
}

function templateToCreateData(
  userId: string,
  sectionKey: string,
  template: SectionSpaceTemplate,
  index: number,
) {
  return {
    userId,
    sectionKey,
    title: template.title,
    description: template.description,
    kind: template.kind,
    frequency: template.frequency,
    targetValue: template.targetValue,
    unit: template.unit ?? null,
    timeOfDay:
      template.timeOfDay && template.timeOfDay !== "anytime"
        ? template.timeOfDay
        : null,
    order: index,
  };
}

/**
 * يجهّز القسم عند أول زيارة فقط. بعد ذلك تصبح مساحاته ملك المستخدم:
 * حذفها لا يعيد نسخها، وتعديلها يبقى كما اختار.
 */
export async function ensureSectionInitialized(
  userId: string,
  sectionKey: string,
): Promise<void> {
  const section = getSectionDefinition(sectionKey);

  if (!section) {
    return;
  }

  const existing = await prisma.userSection.findUnique({
    where: { userId_sectionKey: { userId, sectionKey } },
    select: { id: true },
  });

  if (existing) {
    return;
  }

  const defaults = getSectionDefaults(sectionKey);

  try {
    await prisma.$transaction([
      prisma.userSection.create({
        data: { userId, sectionKey },
      }),
      prisma.sectionSpace.createMany({
        data: defaults.map((template, index) =>
          templateToCreateData(userId, sectionKey, template, index),
        ),
      }),
    ]);
  } catch (error) {
    // سباق نادر بين زيارتين متزامنتين: القسم جُهّز بالفعل.
    if (
      !(error instanceof Prisma.PrismaClientKnownRequestError) ||
      error.code !== "P2002"
    ) {
      throw error;
    }
  }
}

export async function getSectionWorkspace(
  userId: string,
  sectionKey: string,
  timeZone: string,
): Promise<SectionWorkspaceData | null> {
  const section = getSectionDefinition(sectionKey);

  if (!section) {
    return null;
  }

  await ensureSectionInitialized(userId, sectionKey);

  const now = new Date();
  const combinedRange = getCombinedPeriodRange(now, timeZone);

  const spaces = await prisma.sectionSpace.findMany({
    where: { userId, sectionKey },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: {
      logs: {
        where: {
          userId,
          dateKey: {
            gte: combinedRange.startKey,
            lte: combinedRange.endKey,
          },
        },
        select: { dateKey: true, value: true },
      },
    },
  });

  const mapped: SectionSpaceView[] = spaces.map((space) => {
    const frequency = normalizeFrequency(space.frequency);
    const period = getPeriodRange(frequency, now, timeZone);
    const currentValue = space.logs
      .filter((log) => isKeyInPeriod(log.dateKey, period))
      .reduce((sum, log) => sum + log.value, 0);
    const targetValue = Math.max(1, space.targetValue);
    const kind = normalizeKind(space.kind);

    return {
      id: space.id,
      title: space.title,
      description: space.description,
      kind,
      frequency,
      targetValue,
      unit: space.unit,
      timeOfDay: normalizeTimeOfDay(space.timeOfDay),
      currentValue,
      isComplete: currentValue >= targetValue,
      periodLabel: period.label,
      periodShortLabel: period.shortLabel,
    };
  });

  const totalCount = mapped.length;
  const completedCount = mapped.filter((space) => space.isComplete).length;

  return {
    section: {
      key: section.key,
      name: section.name,
      description: section.description,
      groupName: getSectionGroupName(section.group),
      icon: section.icon,
      accent: section.accent,
      badge: section.badge,
    },
    spaces: mapped,
    completedCount,
    totalCount,
    completionPercent:
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
  };
}

export async function getSectionsOverview(
  userId: string,
  timeZone: string,
): Promise<SectionOverviewItem[]> {
  const now = new Date();
  const combinedRange = getCombinedPeriodRange(now, timeZone);

  const [userSections, spaces] = await Promise.all([
    prisma.userSection.findMany({
      where: { userId },
      select: { sectionKey: true },
    }),
    prisma.sectionSpace.findMany({
      where: { userId },
      select: {
        sectionKey: true,
        kind: true,
        frequency: true,
        targetValue: true,
        logs: {
          where: {
            userId,
            dateKey: {
              gte: combinedRange.startKey,
              lte: combinedRange.endKey,
            },
          },
          select: { dateKey: true, value: true },
        },
      },
    }),
  ]);

  const initializedKeys = new Set(userSections.map((row) => row.sectionKey));
  const spacesBySection = new Map<string, typeof spaces>();

  for (const space of spaces) {
    const bucket = spacesBySection.get(space.sectionKey) ?? [];
    bucket.push(space);
    spacesBySection.set(space.sectionKey, bucket);
  }

  return SECTIONS.map((section) => {
    const initialized = initializedKeys.has(section.key);
    const rows = spacesBySection.get(section.key) ?? [];
    const spaceCount = initialized ? rows.length : section.defaults.length;

    let completedCount = 0;

    if (initialized) {
      completedCount = rows.filter((space) => {
        const frequency = normalizeFrequency(space.frequency);
        const period = getPeriodRange(frequency, now, timeZone);
        const currentValue = space.logs
          .filter((log) => isKeyInPeriod(log.dateKey, period))
          .reduce((sum, log) => sum + log.value, 0);

        return currentValue >= Math.max(1, space.targetValue);
      }).length;
    }

    return {
      section,
      groupName: getSectionGroupName(section.group),
      spaceCount,
      completedCount,
      completionPercent:
        spaceCount > 0 ? Math.round((completedCount / spaceCount) * 100) : 0,
      initialized,
    };
  });
}
