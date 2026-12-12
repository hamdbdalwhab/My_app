import { getDomainPractices } from "@/constants/practices";
import type { DomainKey } from "@/constants/domains";
import { addDays, fromDateKey, getLastNDays, toDateKey } from "@/lib/date";
import {
  calculateDomainDayScore,
  getPracticeEntryKey,
  getPracticeProgress,
} from "@/lib/practices";
import type {
  DateKey,
  ManualLog,
  PracticeDefinition,
  PracticeEntries,
  PrayerStatus,
} from "@/types/life";

export type ReportDay = {
  date: DateKey;
  score: number;
  hasEntries: boolean;
  completed: number;
  total: number;
};

export type PracticeBreakdown = {
  practice: PracticeDefinition;
  loggedDays: number;
  totalValue: number;
  averagePercent: number;
};

export type PrayerReport = {
  congregation: number;
  onTime: number;
  late: number;
  missed: number;
  logged: number;
};

export type DomainReport = {
  days: ReportDay[];
  averageScore: number;
  previousAverageScore: number;
  scoreDelta: number;
  bestScore: number;
  bestDay: ReportDay | null;
  activeDays: number;
  currentStreak: number;
  bestStreak: number;
  totalEntries: number;
  weekdayAverages: number[];
  prayer: PrayerReport | null;
  breakdown: PracticeBreakdown[];
};

function getActiveStreak(days: ReportDay[]): { current: number; best: number } {
  let best = 0;
  let running = 0;

  for (const day of days) {
    if (day.hasEntries) {
      running += 1;
      best = Math.max(best, running);
    } else {
      running = 0;
    }
  }

  let current = 0;
  for (let index = days.length - 1; index >= 0; index -= 1) {
    const day = days[index];
    if (!day || !day.hasEntries) {
      // Today is still in progress. If it has no entries yet, start the count
      // from yesterday instead of showing a broken streak in the morning.
      if (index === days.length - 1) {
        continue;
      }
      break;
    }
    current += 1;
  }

  return { current, best };
}

export function buildDomainReport(
  domain: DomainKey,
  entries: PracticeEntries,
  endDate = new Date(),
  periodDays = 30,
  manualLogs: ManualLog[] = [],
): DomainReport {
  const dates = getLastNDays(endDate, periodDays);
  const days: ReportDay[] = dates.map((date) => {
    const key = toDateKey(date);
    const progress = calculateDomainDayScore(domain, entries, key, manualLogs);
    return {
      date: key,
      score: progress.score,
      hasEntries: progress.hasEntries,
      completed: progress.completed,
      total: progress.total,
    };
  });

  const totalScore = days.reduce((sum, day) => sum + day.score, 0);
  const averageScore = Math.round(totalScore / Math.max(1, days.length));

  const previousDates = getLastNDays(addDays(endDate, -periodDays), periodDays);
  const previousTotal = previousDates.reduce((sum, date) => {
    return (
      sum +
      calculateDomainDayScore(
        domain,
        entries,
        toDateKey(date),
        manualLogs,
      ).score
    );
  }, 0);
  const previousAverageScore = Math.round(
    previousTotal / Math.max(1, previousDates.length),
  );

  const bestScore = days.reduce((best, day) => Math.max(best, day.score), 0);
  const bestDay =
    bestScore > 0
      ? ([...days]
          .reverse()
          .find((day) => day.score === bestScore) ?? null)
      : null;
  const activeDays = days.filter((day) => day.hasEntries).length;
  const streak = getActiveStreak(days);

  const weekdayTotals = Array.from({ length: 7 }, () => 0);
  const weekdayCounts = Array.from({ length: 7 }, () => 0);
  for (const day of days) {
    const weekday = fromDateKey(day.date).getDay();
    weekdayTotals[weekday] = (weekdayTotals[weekday] ?? 0) + day.score;
    weekdayCounts[weekday] = (weekdayCounts[weekday] ?? 0) + 1;
  }
  const weekdayAverages = weekdayTotals.map((total, index) =>
    Math.round(total / Math.max(1, weekdayCounts[index] ?? 1)),
  );

  const practices = getDomainPractices(domain);
  const breakdown = practices
    .map((practice) => {
      let loggedDays = 0;
      let totalValue = 0;
      let totalProgress = 0;

      for (const day of days) {
        const entry = entries[getPracticeEntryKey(day.date, practice.id)];
        if (entry && (entry.value > 0 || entry.status)) {
          loggedDays += 1;
          totalValue += Math.max(0, entry.value);
          totalProgress += getPracticeProgress(practice, entry);
        }
      }

      return {
        practice,
        loggedDays,
        totalValue,
        averagePercent:
          loggedDays > 0
            ? Math.round((totalProgress / loggedDays) * 100)
            : 0,
      };
    })
    .filter((item) => item.loggedDays > 0)
    .sort(
      (a, b) =>
        b.loggedDays - a.loggedDays ||
        b.averagePercent - a.averagePercent,
    );

  let prayer: PrayerReport | null = null;

  if (domain === "spirituality") {
    const prayerPractices = practices.filter(
      (practice) => practice.kind === "prayer",
    );
    const counts: Record<PrayerStatus, number> = {
      congregation: 0,
      on_time: 0,
      late: 0,
      missed: 0,
    };
    let logged = 0;

    for (const day of days) {
      for (const practice of prayerPractices) {
        const entry = entries[getPracticeEntryKey(day.date, practice.id)];
        if (!entry) {
          continue;
        }
        const status =
          entry.status ?? (entry.value > 0 ? "on_time" : "missed");
        counts[status] += 1;
        logged += 1;
      }
    }

    prayer = {
      congregation: counts.congregation,
      onTime: counts.on_time,
      late: counts.late,
      missed: counts.missed,
      logged,
    };
  }

  return {
    days,
    averageScore,
    previousAverageScore,
    scoreDelta: averageScore - previousAverageScore,
    bestScore,
    bestDay,
    activeDays,
    currentStreak: streak.current,
    bestStreak: streak.best,
    totalEntries: days.reduce(
      (sum, day) => sum + (day.hasEntries ? day.completed : 0),
      0,
    ),
    weekdayAverages,
    prayer,
    breakdown,
  };
}

export function getGlobalTaskStats(
  tasks: { done: boolean; dueDate: string }[],
  today: string,
): { dueToday: number; doneToday: number; overdue: number } {
  const dueToday = tasks.filter((task) => task.dueDate === today).length;
  const doneToday = tasks.filter(
    (task) => task.dueDate === today && task.done,
  ).length;
  const overdue = tasks.filter(
    (task) => !task.done && task.dueDate < today,
  ).length;

  return { dueToday, doneToday, overdue };
}