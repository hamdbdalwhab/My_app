import { DOMAIN_KEYS, type DomainKey } from "@/constants/domains";
import { getLastNDays, toDateKey } from "@/lib/date";
import type { DayActivity, DomainScore } from "@/types/life";

export const HEATMAP_COLORS = {
  empty: "#111827",
  level1: "#064E3B",
  level2: "#047857",
  level3: "#059669",
  level4: "#10B981",
} as const;

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function averageDomainScores(
  scores: Partial<Record<DomainKey, number>>,
): number {
  const total = DOMAIN_KEYS.reduce(
    (sum, key) => sum + clampScore(scores[key] ?? 0),
    0,
  );

  return Math.round(total / DOMAIN_KEYS.length);
}

export function getDayScore(activity: DayActivity | undefined): number {
  if (!activity) return 0;
  return averageDomainScores(activity.domainScores);
}

export function getDayScoreForDate(
  activityByDate: Record<string, DayActivity>,
  dateKey: string,
): number {
  return getDayScore(activityByDate[dateKey]);
}

export function getRecentDailyScores(
  activityByDate: Record<string, DayActivity>,
  days: number,
  endDate = new Date(),
): number[] {
  return getLastNDays(endDate, days).map((date) =>
    getDayScoreForDate(activityByDate, toDateKey(date)),
  );
}

export function calculateWeeklyTrend(
  activityByDate: Record<string, DayActivity>,
  endDate = new Date(),
): number {
  const current = getRecentDailyScores(activityByDate, 7, endDate);
  const previous = getRecentDailyScores(
    activityByDate,
    7,
    new Date(
      endDate.getFullYear(),
      endDate.getMonth(),
      endDate.getDate() - 7,
      12,
    ),
  );
  const currentAverage =
    current.reduce((sum, value) => sum + value, 0) /
    Math.max(current.length, 1);
  const previousAverage =
    previous.reduce((sum, value) => sum + value, 0) /
    Math.max(previous.length, 1);

  if (previousAverage === 0) {
    return currentAverage > 0 ? 100 : 0;
  }

  return (
    Math.round(((currentAverage - previousAverage) / previousAverage) * 1000) /
    10
  );
}

export function getHeatmapColor(score: number, hasData: boolean): string {
  if (!hasData || score <= 0) return HEATMAP_COLORS.empty;
  if (score < 25) return HEATMAP_COLORS.level1;
  if (score < 50) return HEATMAP_COLORS.level2;
  if (score < 75) return HEATMAP_COLORS.level3;
  return HEATMAP_COLORS.level4;
}

export function getScoreLabel(score: number): string {
  if (score >= 85) return "مزدهر";
  if (score >= 70) return "متوازن";
  if (score >= 50) return "ينمو";
  if (score > 0) return "بداية";
  return "هدوء";
}

export function getBestDomain(domains: Record<DomainKey, DomainScore>): {
  key: DomainKey;
  score: number;
} {
  let bestKey: DomainKey = DOMAIN_KEYS[0];
  let bestScore = -1;

  for (const key of DOMAIN_KEYS) {
    const score = domains[key].score;
    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  }

  return { key: bestKey, score: Math.max(bestScore, 0) };
}

export function getActivityStats(
  activityByDate: Record<string, DayActivity>,
  days = 112,
  endDate = new Date(),
): { activeDays: number; averageScore: number; bestDay: number } {
  const scores = getRecentDailyScores(activityByDate, days, endDate);
  const activeScores = scores.filter((score) => score > 0);
  const activeDays = activeScores.length;
  const averageScore =
    activeDays > 0
      ? Math.round(
          activeScores.reduce((sum, score) => sum + score, 0) / activeDays,
        )
      : 0;

  return {
    activeDays,
    averageScore,
    bestDay: activeScores.length > 0 ? Math.max(...activeScores) : 0,
  };
}

export function formatTrend(value: number): string {
  const direction = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${direction}${Math.abs(value).toFixed(1)}%`;
}
