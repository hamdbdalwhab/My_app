import { DOMAIN_KEYS, type DomainKey } from "@/constants/domains";
import { addDays, startOfDay, toDateKey } from "@/lib/date";
import { clampScore } from "@/lib/scoring";
import type { DayActivity, DomainScore } from "@/types/life";

type DemoDomain = {
  score: number;
  completed: number;
  total: number;
};

export const DEMO_TODAY: Record<DomainKey, DemoDomain> = {
  spirituality: { score: 88, completed: 7, total: 8 },
  knowledge: { score: 82, completed: 4, total: 5 },
  health: { score: 74, completed: 5, total: 7 },
  work: { score: 92, completed: 5, total: 5 },
  relationships: { score: 68, completed: 3, total: 5 },
  finance: { score: 58, completed: 2, total: 4 },
  mind: { score: 64, completed: 2, total: 3 },
  creativity: { score: 57, completed: 2, total: 3 },
  impact: { score: 49, completed: 1, total: 2 },
};

const BASE_SCORES: Record<DomainKey, number> = {
  spirituality: 84,
  knowledge: 74,
  health: 69,
  work: 86,
  relationships: 63,
  finance: 55,
  mind: 61,
  creativity: 53,
  impact: 47,
};

function hashToUnit(seed: string): number {
  let hash = 2166136261;

  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return ((hash >>> 0) % 10000) / 10000;
}

function buildTodayScores(now: Date): Record<DomainKey, DomainScore> {
  return Object.fromEntries(
    DOMAIN_KEYS.map((key) => {
      const domain = DEMO_TODAY[key];
      return [
        key,
        {
          score: domain.score,
          completed: domain.completed,
          total: domain.total,
          updatedAt: now.toISOString(),
        } satisfies DomainScore,
      ];
    }),
  ) as Record<DomainKey, DomainScore>;
}

function buildDemoActivity(today: Date): Record<string, DayActivity> {
  const end = startOfDay(today);
  const start = addDays(end, -139);
  const activity: Record<string, DayActivity> = {};

  for (let dayIndex = 0; dayIndex < 140; dayIndex += 1) {
    const date = addDays(start, dayIndex);
    const dateKey = toDateKey(date);
    const dayNoise = hashToUnit(dateKey);
    const isToday = dateKey === toDateKey(end);
    const isActive = isToday || dayNoise > 0.16;

    if (!isActive) {
      continue;
    }

    const scores: Partial<Record<DomainKey, number>> = {};
    const weekday = date.getDay();

    for (const domainKey of DOMAIN_KEYS) {
      const base = BASE_SCORES[domainKey];
      const domainNoise = hashToUnit(`${dateKey}:${domainKey}`);
      const wave = Math.sin(dayIndex * 0.38 + base) * 6;
      const variance = (domainNoise - 0.5) * 18;
      let contextualShift = 0;

      if (weekday === 5) {
        contextualShift =
          domainKey === "spirituality"
            ? 7
            : domainKey === "work"
              ? -9
              : domainKey === "relationships"
                ? 5
                : 0;
      }

      if (weekday === 6) {
        contextualShift =
          domainKey === "relationships"
            ? 8
            : domainKey === "work"
              ? -5
              : domainKey === "health"
                ? 4
                : 0;
      }

      scores[domainKey] = isToday
        ? DEMO_TODAY[domainKey].score
        : clampScore(base + wave + variance + contextualShift);
    }

    activity[dateKey] = {
      date: dateKey,
      domainScores: scores,
    };
  }

  return activity;
}

export function createDemoState(today = new Date()): {
  domains: Record<DomainKey, DomainScore>;
  activityByDate: Record<string, DayActivity>;
  activeDate: string;
} {
  return {
    domains: buildTodayScores(today),
    activityByDate: buildDemoActivity(today),
    activeDate: toDateKey(today),
  };
}

export function createEmptyState(today = new Date()): {
  domains: Record<DomainKey, DomainScore>;
  activityByDate: Record<string, DayActivity>;
  activeDate: string;
} {
  const now = today.toISOString();
  const domains = Object.fromEntries(
    DOMAIN_KEYS.map((key) => [
      key,
      {
        score: 0,
        completed: 0,
        total: 0,
        updatedAt: now,
      } satisfies DomainScore,
    ]),
  ) as Record<DomainKey, DomainScore>;

  return {
    domains,
    activityByDate: {},
    activeDate: toDateKey(today),
  };
}
