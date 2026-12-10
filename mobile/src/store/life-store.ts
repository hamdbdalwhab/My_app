import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { DOMAIN_KEYS, type DomainKey } from "@/constants/domains";
import { toDateKey } from "@/lib/date";
import { createDemoState, createEmptyState } from "@/lib/demo-data";
import { clampScore } from "@/lib/scoring";
import type { DayActivity, DomainScore } from "@/types/life";

type ScoreMeta = {
  completed?: number;
  total?: number;
};

export type LifeOSState = {
  domains: Record<DomainKey, DomainScore>;
  activityByDate: Record<string, DayActivity>;
  activeDate: string;
  demoMode: boolean;
  lastSyncedAt: string | null;
  setDomainScore: (domain: DomainKey, score: number, meta?: ScoreMeta) => void;
  logProgress: (domain: DomainKey, points: number, meta?: ScoreMeta) => void;
  setDayScore: (domain: DomainKey, date: string, score: number) => void;
  ensureToday: () => void;
  resetToEmpty: () => void;
};

const bootstrap = createDemoState();

function withTodayScore(
  activityByDate: Record<string, DayActivity>,
  domain: DomainKey,
  score: number,
  date = toDateKey(new Date()),
): Record<string, DayActivity> {
  const existing = activityByDate[date];
  const day: DayActivity = existing ?? {
    date,
    domainScores: {},
  };

  return {
    ...activityByDate,
    [date]: {
      ...day,
      domainScores: {
        ...day.domainScores,
        [domain]: score,
      },
    },
  };
}

export const useLifeOSStore = create<LifeOSState>()(
  persist(
    (set, get) => ({
      ...bootstrap,
      demoMode: true,
      lastSyncedAt: null,

      setDomainScore: (domain, score, meta) => {
        const nextScore = clampScore(score);
        const now = new Date();
        const today = toDateKey(now);

        set((state) => {
          const previous = state.domains[domain];
          const total = Math.max(meta?.total ?? previous.total, 0);
          const completed =
            meta?.completed !== undefined
              ? Math.max(meta.completed, 0)
              : total > 0
                ? Math.round((nextScore / 100) * total)
                : previous.completed;

          return {
            domains: {
              ...state.domains,
              [domain]: {
                score: nextScore,
                completed: total > 0 ? Math.min(completed, total) : completed,
                total,
                updatedAt: now.toISOString(),
              },
            },
            activityByDate: withTodayScore(
              state.activityByDate,
              domain,
              nextScore,
              today,
            ),
            activeDate: today,
            demoMode: false,
            lastSyncedAt: now.toISOString(),
          };
        });
      },

      logProgress: (domain, points, meta) => {
        const current = get().domains[domain];
        const nextScore = clampScore(current.score + points);
        const total = Math.max(meta?.total ?? current.total, 0);
        const completed =
          meta?.completed ??
          (total > 0
            ? Math.round((nextScore / 100) * total)
            : current.completed);

        get().setDomainScore(domain, nextScore, { completed, total });
      },

      setDayScore: (domain, date, score) => {
        const nextScore = clampScore(score);

        set((state) => ({
          activityByDate: withTodayScore(
            state.activityByDate,
            domain,
            nextScore,
            date,
          ),
        }));

        if (date === toDateKey(new Date())) {
          get().setDomainScore(domain, nextScore);
        }
      },

      ensureToday: () => {
        const today = toDateKey(new Date());
        const state = get();

        if (state.activeDate === today && state.activityByDate[today]) {
          return;
        }

        const domainScores = Object.fromEntries(
          DOMAIN_KEYS.map((key) => [key, state.domains[key].score]),
        ) as Partial<Record<DomainKey, number>>;
        const existing = state.activityByDate[today];
        const mergedScores = {
          ...domainScores,
          ...(existing?.domainScores ?? {}),
        };

        set({
          activeDate: today,
          activityByDate: {
            ...state.activityByDate,
            [today]: {
              date: today,
              domainScores: mergedScores,
              ...(existing?.note ? { note: existing.note } : {}),
            },
          },
        });
      },

      resetToEmpty: () => {
        const empty = createEmptyState();
        set({
          ...empty,
          demoMode: false,
          lastSyncedAt: null,
        });
      },
    }),
    {
      name: "human-life-os-mobile",
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (state) => ({
        domains: state.domains,
        activityByDate: state.activityByDate,
        activeDate: state.activeDate,
        demoMode: state.demoMode,
        lastSyncedAt: state.lastSyncedAt,
      }),
      onRehydrateStorage: () => (state) => {
        state?.ensureToday();
      },
    },
  ),
);

export const selectOverallScore = (state: LifeOSState): number =>
  Math.round(
    DOMAIN_KEYS.reduce((sum, key) => sum + state.domains[key].score, 0) /
      DOMAIN_KEYS.length,
  );

export const selectActiveDomainCount = (state: LifeOSState): number =>
  DOMAIN_KEYS.filter((key) => state.domains[key].score > 0).length;

export const selectTodayActivity = (
  state: LifeOSState,
): DayActivity | undefined => state.activityByDate[state.activeDate];
