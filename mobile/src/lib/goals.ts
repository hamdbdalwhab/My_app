import { PRACTICE_BY_ID } from "@/constants/practices";
import { fromDateKey } from "@/lib/date";
import { getPracticeEntryKey } from "@/lib/practices";
import type {
  LifeGoal,
  LifeTask,
  PracticeEntries,
} from "@/types/life";

export type GoalProgress = {
  current: number;
  target: number;
  percent: number;
  unit: string;
  label: string;
  complete: boolean;
};

function countPracticeFromDate(
  entries: PracticeEntries,
  practiceId: string,
  startDate: string,
): number {
  let total = 0;

  for (const [key, entry] of Object.entries(entries)) {
    if (!key.endsWith(`:${practiceId}`)) {
      continue;
    }

    const date = key.slice(0, 10);
    if (date >= startDate) {
      total += Math.max(0, entry.value);
    }
  }

  return total;
}

export function getGoalProgress(
  goal: LifeGoal,
  entries: PracticeEntries,
  tasks: LifeTask[],
): GoalProgress {
  if (goal.metric.type === "practice") {
    const practice = PRACTICE_BY_ID[goal.metric.practiceId];
    const current = countPracticeFromDate(
      entries,
      goal.metric.practiceId,
      goal.startDate,
    );
    const target = Math.max(1, goal.metric.target);
    const percent = Math.min(100, Math.round((current / target) * 100));

    return {
      current,
      target,
      percent,
      unit: practice?.unit ?? "وحدة",
      label: `${current} / ${target} ${practice?.unit ?? ""}`.trim(),
      complete: percent >= 100,
    };
  }

  if (goal.metric.type === "tasks") {
    const current = tasks.filter(
      (task) => task.goalId === goal.id && task.done,
    ).length;
    const target = Math.max(1, goal.metric.target);
    const percent = Math.min(100, Math.round((current / target) * 100));

    return {
      current,
      target,
      percent,
      unit: "مهمة",
      label: `${current} / ${target} مهمة`,
      complete: percent >= 100,
    };
  }

  const percent = Math.min(100, Math.max(0, Math.round(goal.manualProgress)));

  return {
    current: percent,
    target: 100,
    percent,
    unit: "%",
    label: `${percent}%`,
    complete: percent >= 100,
  };
}

export function getGoalDaysRemaining(goal: LifeGoal, today = new Date()): number | null {
  if (!goal.targetDate) {
    return null;
  }

  const target = fromDateKey(goal.targetDate);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  );

  return Math.ceil((end.getTime() - start.getTime()) / 86_400_000);
}

export function getLinkedPracticeName(goal: LifeGoal): string | undefined {
  if (goal.metric.type !== "practice") {
    return undefined;
  }

  return PRACTICE_BY_ID[goal.metric.practiceId]?.title;
}

export function goalPracticeEntryKey(
  goal: LifeGoal,
  date: string,
): string | null {
  if (goal.metric.type !== "practice") {
    return null;
  }

  return getPracticeEntryKey(date, goal.metric.practiceId);
}