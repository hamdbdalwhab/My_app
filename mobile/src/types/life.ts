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
