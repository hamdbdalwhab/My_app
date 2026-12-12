import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { DOMAIN_KEYS, type DomainKey } from "@/constants/domains";
import { getPractice } from "@/constants/practices";
import { toDateKey } from "@/lib/date";
import { createEmptyState } from "@/lib/demo-data";
import {
  buildDomainProgressMap,
  calculateDomainDayScore,
  getPracticeEntryKey,
} from "@/lib/practices";
import { clampScore } from "@/lib/scoring";
import type {
  Appointment,
  DayActivity,
  DomainScore,
  LifeGoal,
  LifeTask,
  ManualLog,
  PracticeEntries,
  PrayerStatus,
} from "@/types/life";

type ScoreMeta = {
  completed?: number;
  total?: number;
};

type PracticeOptions = {
  date?: string;
  status?: PrayerStatus;
  note?: string;
};

type TaskInput = Omit<LifeTask, "id" | "createdAt" | "done"> & {
  done?: boolean;
};

type AppointmentInput = Omit<Appointment, "id" | "createdAt">;

type GoalInput = {
  domain: DomainKey;
  title: string;
  description?: string;
  startDate?: string;
  targetDate?: string;
  metric: LifeGoal["metric"];
  manualProgress?: number;
  milestones?: string[];
};

type ManualLogInput = Omit<ManualLog, "id" | "createdAt">;

export type LifeOSState = {
  domains: Record<DomainKey, DomainScore>;
  activityByDate: Record<string, DayActivity>;
  activeDate: string;
  demoMode: boolean;
  lastSyncedAt: string | null;
  practiceEntries: PracticeEntries;
  tasks: LifeTask[];
  appointments: Appointment[];
  goals: LifeGoal[];
  manualLogs: ManualLog[];
  setDomainScore: (domain: DomainKey, score: number, meta?: ScoreMeta) => void;
  logProgress: (domain: DomainKey, points: number, meta?: ScoreMeta) => void;
  setDayScore: (domain: DomainKey, date: string, score: number) => void;
  ensureToday: () => void;
  resetToEmpty: () => void;
  setPracticeValue: (
    practiceId: string,
    value: number,
    options?: PracticeOptions,
  ) => void;
  setPrayerStatus: (
    practiceId: string,
    status: PrayerStatus,
    date?: string,
  ) => void;
  togglePractice: (practiceId: string, date?: string) => void;
  clearPractice: (practiceId: string, date?: string) => void;
  addTask: (input: TaskInput) => LifeTask;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  addAppointment: (input: AppointmentInput) => Appointment;
  deleteAppointment: (appointmentId: string) => void;
  addGoal: (input: GoalInput) => LifeGoal;
  updateGoalProgress: (goalId: string, progress: number) => void;
  addGoalMilestone: (goalId: string, title: string) => void;
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void;
  deleteGoal: (goalId: string) => void;
  toggleGoalDone: (goalId: string) => void;
  addManualLog: (input: ManualLogInput) => ManualLog;
  deleteManualLog: (logId: string) => void;
};

const bootstrap = createEmptyState();
const makeId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

function withDayScore(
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

function withDomainScoreUpdate(
  state: LifeOSState,
  domain: DomainKey,
  date: string,
  entries: PracticeEntries,
  now: Date,
  manualLogs: ManualLog[] = state.manualLogs,
) {
  const progress = calculateDomainDayScore(domain, entries, date, manualLogs);
  const today = toDateKey(now);
  const isToday = date === today;
  const timestamp = now.toISOString();

  return {
    practiceEntries: entries,
    manualLogs,
    activityByDate: withDayScore(
      state.activityByDate,
      domain,
      progress.score,
      date,
    ),
    ...(isToday
      ? {
          activeDate: today,
          domains: {
            ...state.domains,
            [domain]: {
              score: progress.score,
              completed: progress.completed,
              total: progress.total,
              updatedAt: timestamp,
            } satisfies DomainScore,
          },
        }
      : {}),
    demoMode: false,
    lastSyncedAt: timestamp,
  };
}

export const useLifeOSStore = create<LifeOSState>()(
  persist(
    (set, get) => ({
      ...bootstrap,
      demoMode: false,
      lastSyncedAt: null,
      practiceEntries: {},
      tasks: [],
      appointments: [],
      goals: [],
      manualLogs: [],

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
            activityByDate: withDayScore(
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
          activityByDate: withDayScore(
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
        const progress = buildDomainProgressMap(
          state.practiceEntries,
          today,
          state.manualLogs,
        );
        const domainScores = Object.fromEntries(
          DOMAIN_KEYS.map((key) => [key, progress[key].score]),
        ) as Partial<Record<DomainKey, number>>;
        const existing = state.activityByDate[today];
        const unchanged =
          state.activeDate === today &&
          existing &&
          DOMAIN_KEYS.every(
            (key) =>
              existing.domainScores[key] === domainScores[key] &&
              state.domains[key].score === domainScores[key],
          );

        if (unchanged) {
          return;
        }

        const now = new Date().toISOString();
        const nextDomains = Object.fromEntries(
          DOMAIN_KEYS.map((key) => [
            key,
            {
              ...state.domains[key],
              score: progress[key].score,
              completed: progress[key].completed,
              total: progress[key].total,
              updatedAt: now,
            },
          ]),
        ) as Record<DomainKey, DomainScore>;

        set({
          domains: nextDomains,
          activeDate: today,
          activityByDate: {
            ...state.activityByDate,
            [today]: {
              date: today,
              domainScores,
              ...(existing?.note ? { note: existing.note } : {}),
            },
          },
        });
      },

      setPracticeValue: (practiceId, value, options = {}) => {
        const practice = getPractice(practiceId);
        if (!practice) {
          return;
        }

        const now = new Date();
        const date = options.date ?? toDateKey(now);
        const key = getPracticeEntryKey(date, practiceId);
        const nextValue = Math.max(0, Number.isFinite(value) ? value : 0);

        const nextEntry = {
          value: nextValue,
          ...(options.status ? { status: options.status } : {}),
          ...(options.note ? { note: options.note } : {}),
          updatedAt: now.toISOString(),
        };

        set((state) => {
          const entries = {
            ...state.practiceEntries,
            [key]: nextEntry,
          };
          return withDomainScoreUpdate(
            state,
            practice.domain,
            date,
            entries,
            now,
          );
        });
      },

      setPrayerStatus: (practiceId, status, date) => {
        const practice = getPractice(practiceId);
        if (!practice || practice.kind !== "prayer") {
          return;
        }

        get().setPracticeValue(practiceId, status === "missed" ? 0 : 1, {
          date,
          status,
        });
      },

      togglePractice: (practiceId, date) => {
        const practice = getPractice(practiceId);
        if (!practice) {
          return;
        }

        const entryDate = date ?? toDateKey(new Date());
        const current =
          get().practiceEntries[getPracticeEntryKey(entryDate, practiceId)]
            ?.value ?? 0;
        const nextValue = current > 0 ? 0 : practice.target;

        get().setPracticeValue(practiceId, nextValue, { date: entryDate });
      },

      clearPractice: (practiceId, date) => {
        const practice = getPractice(practiceId);
        if (!practice) {
          return;
        }

        const now = new Date();
        const entryDate = date ?? toDateKey(now);
        const key = getPracticeEntryKey(entryDate, practiceId);

        set((state) => {
          const entries = { ...state.practiceEntries };
          delete entries[key];
          return withDomainScoreUpdate(
            state,
            practice.domain,
            entryDate,
            entries,
            now,
          );
        });
      },

      addTask: (input) => {
        const now = new Date();
        const task: LifeTask = {
          ...input,
          id: makeId("task"),
          done: input.done ?? false,
          createdAt: now.toISOString(),
          ...(input.done ? { completedAt: now.toISOString() } : {}),
        };

        set((state) => ({
          tasks: [task, ...state.tasks],
          demoMode: false,
          lastSyncedAt: now.toISOString(),
        }));

        return task;
      },

      toggleTask: (taskId) => {
        const now = new Date();

        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  done: !task.done,
                  completedAt: !task.done ? now.toISOString() : undefined,
                }
              : task,
          ),
          demoMode: false,
          lastSyncedAt: now.toISOString(),
        }));
      },

      deleteTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== taskId),
          demoMode: false,
        }));
      },

      addAppointment: (input) => {
        const now = new Date();
        const appointment: Appointment = {
          ...input,
          id: makeId("appointment"),
          createdAt: now.toISOString(),
        };

        set((state) => ({
          appointments: [appointment, ...state.appointments],
          demoMode: false,
          lastSyncedAt: now.toISOString(),
        }));

        return appointment;
      },

      deleteAppointment: (appointmentId) => {
        set((state) => ({
          appointments: state.appointments.filter(
            (appointment) => appointment.id !== appointmentId,
          ),
          demoMode: false,
        }));
      },

      addGoal: (input) => {
        const now = new Date();
        const goal: LifeGoal = {
          id: makeId("goal"),
          domain: input.domain,
          title: input.title,
          description: input.description,
          startDate: input.startDate ?? toDateKey(now),
          targetDate: input.targetDate,
          metric: input.metric,
          manualProgress: Math.min(
            100,
            Math.max(0, input.manualProgress ?? 0),
          ),
          milestones: (input.milestones ?? [])
            .map((title) => title.trim())
            .filter(Boolean)
            .map((title) => ({
              id: makeId("milestone"),
              title,
              done: false,
            })),
          status: "active",
          createdAt: now.toISOString(),
        };

        set((state) => ({
          goals: [goal, ...state.goals],
          demoMode: false,
          lastSyncedAt: now.toISOString(),
        }));

        return goal;
      },

      updateGoalProgress: (goalId, progress) => {
        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === goalId
              ? {
                  ...goal,
                  manualProgress: Math.min(
                    100,
                    Math.max(0, Math.round(progress)),
                  ),
                }
              : goal,
          ),
          demoMode: false,
        }));
      },

      addGoalMilestone: (goalId, title) => {
        const clean = title.trim();
        if (!clean) {
          return;
        }

        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === goalId
              ? {
                  ...goal,
                  milestones: [
                    ...goal.milestones,
                    { id: makeId("milestone"), title: clean, done: false },
                  ],
                }
              : goal,
          ),
          demoMode: false,
        }));
      },

      toggleGoalMilestone: (goalId, milestoneId) => {
        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === goalId
              ? {
                  ...goal,
                  milestones: goal.milestones.map((milestone) =>
                    milestone.id === milestoneId
                      ? { ...milestone, done: !milestone.done }
                      : milestone,
                  ),
                }
              : goal,
          ),
          demoMode: false,
        }));
      },

      deleteGoal: (goalId) => {
        set((state) => ({
          goals: state.goals.filter((goal) => goal.id !== goalId),
          demoMode: false,
        }));
      },

      toggleGoalDone: (goalId) => {
        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === goalId
              ? { ...goal, status: goal.status === "done" ? "active" : "done" }
              : goal,
          ),
          demoMode: false,
        }));
      },

      addManualLog: (input) => {
        const now = new Date();
        const log: ManualLog = {
          ...input,
          id: makeId("log"),
          createdAt: now.toISOString(),
        };

        set((state) => {
          const nextLogs = [log, ...state.manualLogs];
          const update = withDomainScoreUpdate(
            state,
            log.domain,
            log.date,
            state.practiceEntries,
            now,
            nextLogs,
          );
          return { ...update, manualLogs: nextLogs };
        });

        return log;
      },

      deleteManualLog: (logId) => {
        const now = new Date();
        const target = get().manualLogs.find((log) => log.id === logId);
        if (!target) {
          return;
        }

        set((state) => {
          const nextLogs = state.manualLogs.filter((log) => log.id !== logId);
          const update = withDomainScoreUpdate(
            state,
            target.domain,
            target.date,
            state.practiceEntries,
            now,
            nextLogs,
          );
          return { ...update, manualLogs: nextLogs };
        });
      },

      resetToEmpty: () => {
        const empty = createEmptyState();
        set({
          ...empty,
          demoMode: false,
          lastSyncedAt: null,
          practiceEntries: {},
          tasks: [],
          appointments: [],
          goals: [],
          manualLogs: [],
        });
      },
    }),
    {
      name: "human-life-os-mobile",
      storage: createJSONStorage(() => AsyncStorage),
      version: 4,
      partialize: (state) => ({
        domains: state.domains,
        activityByDate: state.activityByDate,
        activeDate: state.activeDate,
        demoMode: state.demoMode,
        lastSyncedAt: state.lastSyncedAt,
        practiceEntries: state.practiceEntries,
        tasks: state.tasks,
        appointments: state.appointments,
        goals: state.goals,
        manualLogs: state.manualLogs,
      }),
      migrate: (persisted, version) => {
        const state = persisted as Partial<LifeOSState>;
        const practiceEntries = state.practiceEntries ?? {};
        const tasks = state.tasks ?? [];
        const goals = state.goals ?? [];
        const manualLogs = state.manualLogs ?? [];
        const emptyV2 =
          version < 3 &&
          Object.keys(practiceEntries).length === 0 &&
          tasks.length === 0 &&
          goals.length === 0 &&
          manualLogs.length === 0;

        if (emptyV2) {
          return {
            ...createEmptyState(),
            demoMode: false,
            lastSyncedAt: null,
            practiceEntries: {},
            tasks: [],
            appointments: [],
            goals: [],
            manualLogs: [],
          } as unknown as LifeOSState;
        }

        const empty = createEmptyState();
        const domains = Object.fromEntries(
          DOMAIN_KEYS.map((key) => [
            key,
            state.domains?.[key] ?? empty.domains[key],
          ]),
        ) as LifeOSState["domains"];

        return {
          ...state,
          domains,
          practiceEntries,
          tasks,
          appointments: state.appointments ?? [],
          goals,
          manualLogs,
        } as LifeOSState;
      },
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

export const selectTodayTasks = (state: LifeOSState): LifeTask[] => {
  const today = toDateKey(new Date());
  return state.tasks
    .filter((task) => task.dueDate === today)
    .sort((a, b) => {
      if (a.done !== b.done) {
        return a.done ? 1 : -1;
      }
      return (a.startTime ?? "23:59").localeCompare(b.startTime ?? "23:59");
    });
};

export const selectTodayAppointments = (state: LifeOSState): Appointment[] => {
  const today = toDateKey(new Date());
  return state.appointments
    .filter((appointment) => appointment.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
};

export const selectActiveGoals = (state: LifeOSState): LifeGoal[] =>
  state.goals.filter((goal) => goal.status !== "done");
