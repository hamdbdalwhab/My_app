import { PRACTICES } from "@/constants/practices";
import { getGoalProgress } from "@/lib/goals";
import type { LifeGoal, LifeTask, PracticeEntries } from "@/types/life";

export type AchievementContext = {
  entries: PracticeEntries;
  tasks: LifeTask[];
  goals: LifeGoal[];
};

export type AchievementDefinition = {
  id: string;
  title: string;
  description: string;
  target: number;
  unit: string;
  accent: string;
  iconKey:
    | "spark"
    | "moon"
    | "book"
    | "mosque"
    | "heart"
    | "target"
    | "flame"
    | "trophy"
    | "calendar"
    | "star";
  getValue: (context: AchievementContext) => number;
};

export type AchievementStatus = AchievementDefinition & {
  current: number;
  percent: number;
  unlocked: boolean;
};

const PRAYER_IDS = PRACTICES.filter(
  (practice) => practice.domain === "spirituality" && practice.kind === "prayer",
).map((practice) => practice.id);

const RAWATIB_IDS = PRACTICES.filter(
  (practice) => practice.category === "السنن الرواتب",
).map((practice) => practice.id);

function getActiveDates(entries: PracticeEntries): string[] {
  const dates = new Set<string>();

  for (const [key, entry] of Object.entries(entries)) {
    const date = key.slice(0, 10);
    const active =
      entry.value > 0 ||
      (entry.status !== undefined && entry.status !== "missed");
    if (active) {
      dates.add(date);
    }
  }

  return [...dates].sort();
}

function getBestStreak(dates: string[]): number {
  let best = 0;
  let running = 0;
  let previous: Date | null = null;

  for (const key of dates) {
    const current = new Date(`${key}T12:00:00`);
    if (
      previous &&
      current.getTime() - previous.getTime() <= 86_400_000 * 1.5
    ) {
      running += 1;
    } else {
      running = 1;
    }
    best = Math.max(best, running);
    previous = current;
  }

  return best;
}

function countAllPrayerDays(entries: PracticeEntries): number {
  const dates = new Set(
    Object.keys(entries)
      .filter((key) => PRAYER_IDS.some((id) => key.endsWith(`:${id}`)))
      .map((key) => key.slice(0, 10)),
  );

  let count = 0;
  for (const date of dates) {
    const complete = PRAYER_IDS.every((id) => {
      const entry = entries[`${date}:${id}`];
      return entry && entry.value > 0 && entry.status !== "missed";
    });
    if (complete) {
      count += 1;
    }
  }

  return count;
}

function sumPracticeValues(entries: PracticeEntries, ids: string[]): number {
  return Object.entries(entries).reduce((sum, [key, entry]) => {
    const matches = ids.some((id) => key.endsWith(`:${id}`));
    return matches ? sum + Math.max(0, entry.value) : sum;
  }, 0);
}

function countDaysWithPractices(
  entries: PracticeEntries,
  ids: string[],
): number {
  const dates = new Set<string>();

  for (const [key, entry] of Object.entries(entries)) {
    const matches = ids.some((id) => key.endsWith(`:${id}`));
    if (matches && (entry.value > 0 || entry.status)) {
      dates.add(key.slice(0, 10));
    }
  }

  return dates.size;
}

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: "first-step",
    title: "أول خطوة",
    description: "سجّل أول عمل لك في حياة.",
    target: 1,
    unit: "تسجيل",
    accent: "#34D399",
    iconKey: "spark",
    getValue: ({ entries, tasks }) =>
      getActiveDates(entries).length + tasks.filter((task) => task.done).length,
  },
  {
    id: "prayer-day",
    title: "يوم كامل",
    description: "أتممت الصلوات الخمس في يوم واحد.",
    target: 1,
    unit: "يوم",
    accent: "#10B981",
    iconKey: "moon",
    getValue: ({ entries }) => countAllPrayerDays(entries),
  },
  {
    id: "prayer-week",
    title: "أسبوع من النور",
    description: "سبعة أيام من الصلوات الخمس.",
    target: 7,
    unit: "يوم",
    accent: "#22D3EE",
    iconKey: "mosque",
    getValue: ({ entries }) => countAllPrayerDays(entries),
  },
  {
    id: "quran-100",
    title: "رفيق القرآن",
    description: "اقرأ مئة صفحة من كتاب الله.",
    target: 100,
    unit: "صفحة",
    accent: "#3B82F6",
    iconKey: "book",
    getValue: ({ entries }) => sumPracticeValues(entries, ["sp-quran"]),
  },
  {
    id: "rawatib-50",
    title: "السنن تحيا",
    description: "خمسون ركعة من السنن الرواتب.",
    target: 50,
    unit: "ركعة",
    accent: "#A78BFA",
    iconKey: "star",
    getValue: ({ entries }) => sumPracticeValues(entries, RAWATIB_IDS),
  },
  {
    id: "dhikr-500",
    title: "لسان ذاكر",
    description: "خمسمئة مرة من الاستغفار والصلاة على النبي.",
    target: 500,
    unit: "مرة",
    accent: "#F59E0B",
    iconKey: "heart",
    getValue: ({ entries }) =>
      sumPracticeValues(entries, [
        "sp-dhikr-istighfar",
        "sp-dhikr-salawat",
      ]),
  },
  {
    id: "tasks-25",
    title: "منجز",
    description: "أكملت خمسًا وعشرين مهمة.",
    target: 25,
    unit: "مهمة",
    accent: "#FB7185",
    iconKey: "trophy",
    getValue: ({ tasks }) => tasks.filter((task) => task.done).length,
  },
  {
    id: "goal-1",
    title: "هدف محقق",
    description: "أكملت هدفًا واحدًا حتى النهاية.",
    target: 1,
    unit: "هدف",
    accent: "#8B5CF6",
    iconKey: "target",
    getValue: ({ goals, entries, tasks }) =>
      goals.filter(
        (goal) =>
          goal.status === "done" ||
          getGoalProgress(goal, entries, tasks).complete,
      ).length,
  },
  {
    id: "mind-7",
    title: "رفق بالنفس",
    description: "سبعة أيام من الوقفة الداخلية والتدوين.",
    target: 7,
    unit: "يوم",
    accent: "#EC4899",
    iconKey: "heart",
    getValue: ({ entries }) =>
      countDaysWithPractices(entries, ["md-checkin", "md-journal"]),
  },
  {
    id: "create-10",
    title: "صانع",
    description: "عشرة أعمال خرجت من فكرة إلى واقع.",
    target: 10,
    unit: "عمل",
    accent: "#F97316",
    iconKey: "spark",
    getValue: ({ entries }) => sumPracticeValues(entries, ["cr-make"]),
  },
  {
    id: "impact-20",
    title: "يد الخير",
    description: "عشرون عملًا في خدمة الناس والمجتمع.",
    target: 20,
    unit: "عمل",
    accent: "#84CC16",
    iconKey: "star",
    getValue: ({ entries }) =>
      sumPracticeValues(entries, [
        "im-serve",
        "im-give",
        "im-teach",
        "im-volunteer",
        "im-community",
      ]),
  },
  {
    id: "active-30",
    title: "ثلاثون يومًا",
    description: "ثلاثون يومًا من الحضور والتسجيل.",
    target: 30,
    unit: "يوم",
    accent: "#2DD4BF",
    iconKey: "calendar",
    getValue: ({ entries }) => getActiveDates(entries).length,
  },
  {
    id: "streak-7",
    title: "الاستمرار",
    description: "سبعة أيام متصلة بلا انقطاع.",
    target: 7,
    unit: "يوم",
    accent: "#FBBF24",
    iconKey: "flame",
    getValue: ({ entries }) => getBestStreak(getActiveDates(entries)),
  },
];

export function getAchievements(context: AchievementContext): AchievementStatus[] {
  return ACHIEVEMENTS.map((definition) => {
    const current = Math.max(0, definition.getValue(context));
    const percent = Math.min(
      100,
      Math.round((current / Math.max(1, definition.target)) * 100),
    );

    return {
      ...definition,
      current,
      percent,
      unlocked: percent >= 100,
    };
  });
}