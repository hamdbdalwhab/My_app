import {
  getDomainPractices,
  PRACTICES,
} from "@/constants/practices";
import { DOMAIN_KEYS, type DomainKey } from "@/constants/domains";
import { fromDateKey } from "@/lib/date";
import { clampScore } from "@/lib/scoring";
import type {
  DateKey,
  DomainDayProgress,
  ManualLog,
  PracticeDefinition,
  PracticeEntries,
  PrayerStatus,
} from "@/types/life";

export const PRAYER_STATUS_LABEL: Record<PrayerStatus, string> = {
  congregation: "جماعة",
  on_time: "في الوقت",
  late: "متأخرة",
  missed: "فائتة",
};

export const PRAYER_STATUS_COLOR: Record<PrayerStatus, string> = {
  congregation: "#34D399",
  on_time: "#10B981",
  late: "#F59E0B",
  missed: "#F43F5E",
};

export function getPracticeEntryKey(date: DateKey, practiceId: string): string {
  return `${date}:${practiceId}`;
}

export function isPracticeDue(
  practice: PracticeDefinition,
  date: DateKey | Date,
): boolean {
  if (practice.schedule.type === "daily") {
    return true;
  }

  const day =
    typeof date === "string" ? fromDateKey(date).getDay() : date.getDay();
  return practice.schedule.days.includes(day);
}

export function getDuePractices(
  domain: DomainKey,
  date: DateKey,
): PracticeDefinition[] {
  return getDomainPractices(domain).filter((practice) =>
    isPracticeDue(practice, date),
  );
}

export function getPracticeEntriesForDate(
  entries: PracticeEntries,
  date: DateKey,
): PracticeEntries {
  const prefix = `${date}:`;
  return Object.fromEntries(
    Object.entries(entries).filter(([key]) => key.startsWith(prefix)),
  );
}

export function prayerProgress(status: PrayerStatus | undefined): number {
  switch (status) {
    case "congregation":
    case "on_time":
      return 1;
    case "late":
      return 0.6;
    case "missed":
      return 0;
    default:
      return 0;
  }
}

export function getPracticeProgress(
  practice: PracticeDefinition,
  entry: { value: number; status?: PrayerStatus } | undefined,
): number {
  if (!entry) {
    return 0;
  }

  if (practice.kind === "prayer") {
    return prayerProgress(entry.status ?? (entry.value > 0 ? "on_time" : "missed"));
  }

  if (practice.target <= 0) {
    return entry.value > 0 ? 1 : 0;
  }

  return Math.min(1, Math.max(0, entry.value / practice.target));
}

export function isPracticeComplete(
  practice: PracticeDefinition,
  entry: { value: number; status?: PrayerStatus } | undefined,
): boolean {
  if (!entry) {
    return false;
  }

  if (practice.kind === "prayer") {
    return entry.status !== "missed" && entry.value > 0;
  }

  return entry.value >= practice.target;
}

function practiceProgressValue(
  practice: PracticeDefinition,
  entry: { value: number; status?: PrayerStatus } | undefined,
): number {
  if (practice.kind === "prayer") {
    return prayerProgress(entry?.status) * practice.target;
  }

  return Math.min(practice.target, Math.max(0, entry?.value ?? 0));
}

export function calculateDomainDayScore(
  domain: DomainKey,
  entries: PracticeEntries,
  date: DateKey,
  manualLogs: ManualLog[] = [],
): DomainDayProgress {
  const practices = getDuePractices(domain, date);

  let requiredProgress = 0;
  let requiredWeight = 0;
  let optionalProgress = 0;
  let optionalWeight = 0;
  let requiredCompleted = 0;
  let requiredTotal = 0;
  let optionalCompleted = 0;
  let optionalTotal = 0;
  let hasEntries = false;

  for (const practice of practices) {
    const entry = entries[getPracticeEntryKey(date, practice.id)];
    const progress = practiceProgressValue(practice, entry);
    const complete = isPracticeComplete(practice, entry);
    // Every practice gets the same ceiling, so "1 of 3 essentials" reads as
    // roughly one third instead of being diluted by a single large target.
    const ratio =
      practice.target > 0 ? Math.min(1, progress / practice.target) : 0;

    if (
      entry &&
      (entry.value > 0 ||
        (entry.status !== undefined && entry.status !== "missed"))
    ) {
      hasEntries = true;
    }

    if (practice.required) {
      requiredTotal += 1;
      requiredProgress += ratio;
      requiredWeight += 1;
      if (complete) {
        requiredCompleted += 1;
      }
    } else {
      optionalTotal += 1;
      optionalProgress += ratio;
      optionalWeight += 1;
      if (complete) {
        optionalCompleted += 1;
      }
    }
  }

  for (const log of manualLogs) {
    if (log.domain !== domain || log.date !== date) {
      continue;
    }

    hasEntries = true;
    optionalTotal += 1;
    optionalWeight += 1;
    optionalProgress += 1;
    optionalCompleted += 1;
  }

  const requiredRatio =
    requiredWeight > 0 ? Math.min(1, requiredProgress / requiredWeight) : 0;
  const optionalRatio =
    optionalWeight > 0 ? Math.min(1, optionalProgress / optionalWeight) : 0;

  const rawScore =
    requiredWeight > 0
      ? requiredRatio * 100 + optionalRatio * 15
      : optionalRatio * 100;

  return {
    score: clampScore(Math.round(rawScore)),
    completed: requiredCompleted + optionalCompleted,
    total: requiredTotal + optionalTotal,
    requiredCompleted,
    requiredTotal,
    optionalCompleted,
    optionalTotal,
    hasEntries,
  };
}

export function getDomainScoreForDate(
  domain: DomainKey,
  entries: PracticeEntries,
  date: DateKey,
): number {
  return calculateDomainDayScore(domain, entries, date).score;
}

export function buildDomainProgressMap(
  entries: PracticeEntries,
  date: DateKey,
  manualLogs: ManualLog[] = [],
): Record<DomainKey, DomainDayProgress> {
  return Object.fromEntries(
    DOMAIN_KEYS.map((key) => [
      key,
      calculateDomainDayScore(key, entries, date, manualLogs),
    ]),
  ) as Record<DomainKey, DomainDayProgress>;
}

export function getPrayerStatus(
  entries: PracticeEntries,
  date: DateKey,
  practiceId: string,
): PrayerStatus | undefined {
  return entries[getPracticeEntryKey(date, practiceId)]?.status;
}

export function getPracticeTotalForRange(
  entries: PracticeEntries,
  practiceId: string,
  dates: DateKey[],
): number {
  return dates.reduce((total, date) => {
    const entry = entries[getPracticeEntryKey(date, practiceId)];
    return total + Math.max(0, entry?.value ?? 0);
  }, 0);
}

export function getPracticeDaysForRange(
  entries: PracticeEntries,
  practiceId: string,
  dates: DateKey[],
): number {
  return dates.filter((date) => {
    const entry = entries[getPracticeEntryKey(date, practiceId)];
    return Boolean(entry && entry.value > 0);
  }).length;
}

export function getPracticesForCategory(
  domain: DomainKey,
  category: string,
): PracticeDefinition[] {
  return PRACTICES.filter(
    (practice) => practice.domain === domain && practice.category === category,
  );
}
