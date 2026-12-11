import type { DomainKey } from "@/constants/domains";

export type DateKey = string;

export type DomainScore = {
  score: number;
  completed: number;
  total: number;
  updatedAt: string;
};

export type DayActivity = {
  date: DateKey;
  domainScores: Partial<Record<DomainKey, number>>;
  note?: string;
};

export type HeatmapDay = {
  date: DateKey;
  dayOfWeek: number;
  score: number;
  hasData: boolean;
  isFuture: boolean;
};

export type HeatmapWeek = {
  start: DateKey;
  days: HeatmapDay[];
};

export type PrayerKey = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export type PrayerStatus = "congregation" | "on_time" | "late" | "missed";

export type PracticeKind = "prayer" | "count" | "pages" | "minutes" | "boolean";

export type PracticeSchedule =
  | { type: "daily" }
  | { type: "weekly"; days: number[] };

export type PracticeDefinition = {
  id: string;
  domain: DomainKey;
  title: string;
  subtitle?: string;
  category: string;
  kind: PracticeKind;
  target: number;
  unit: string;
  required: boolean;
  step: number;
  schedule: PracticeSchedule;
  prayer?: PrayerKey;
};

export type PracticeEntry = {
  value: number;
  status?: PrayerStatus;
  note?: string;
  updatedAt: string;
};

export type PracticeEntries = Record<string, PracticeEntry>;

export type DomainDayProgress = {
  score: number;
  completed: number;
  total: number;
  requiredCompleted: number;
  requiredTotal: number;
  optionalCompleted: number;
  optionalTotal: number;
  hasEntries: boolean;
};

export type TaskPriority = "low" | "medium" | "high";

export type LifeTask = {
  id: string;
  title: string;
  domain: DomainKey;
  dueDate: DateKey;
  startTime?: string;
  durationMinutes?: number;
  priority: TaskPriority;
  done: boolean;
  notes?: string;
  goalId?: string;
  createdAt: string;
  completedAt?: string;
};

export type Appointment = {
  id: string;
  title: string;
  domain: DomainKey;
  date: DateKey;
  startTime: string;
  durationMinutes: number;
  location?: string;
  notes?: string;
  createdAt: string;
};

export type GoalMetric =
  | { type: "practice"; practiceId: string; target: number }
  | { type: "tasks"; target: number }
  | { type: "manual" };

export type GoalMilestone = {
  id: string;
  title: string;
  done: boolean;
};

export type LifeGoal = {
  id: string;
  domain: DomainKey;
  title: string;
  description?: string;
  startDate: DateKey;
  targetDate?: DateKey;
  metric: GoalMetric;
  manualProgress: number;
  milestones: GoalMilestone[];
  status: "active" | "done";
  createdAt: string;
};

export type ManualLog = {
  id: string;
  domain: DomainKey;
  title: string;
  value: number;
  unit: string;
  date: DateKey;
  note?: string;
  practiceId?: string;
  createdAt: string;
};
