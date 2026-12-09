import "server-only";

import { prisma } from "@/lib/db";

export type GoalWithProgress = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  targetDate: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  domain: { key: string; name: string } | null;
  totalTasks: number;
  doneTasks: number;
  progress: number;
};

function withProgress<
  T extends {
    tasks: Array<{ status: string }>;
  },
>(goal: T) {
  const totalTasks = goal.tasks.length;
  const doneTasks = goal.tasks.filter((task) => task.status === "done").length;

  return {
    ...goal,
    totalTasks,
    doneTasks,
    progress: totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
  };
}

export async function getGoals(userId: string): Promise<GoalWithProgress[]> {
  const goals = await prisma.goal.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }],
    include: {
      domain: { select: { key: true, name: true } },
      tasks: { select: { status: true } },
    },
  });

  return goals
    .map((goal) => withProgress(goal))
    .sort((first, second) => {
      const statusRank: Record<string, number> = {
        active: 0,
        paused: 1,
        completed: 2,
      };

      return (
        (statusRank[first.status] ?? 1) - (statusRank[second.status] ?? 1) ||
        second.createdAt.getTime() - first.createdAt.getTime()
      );
    });
}

export async function getGoalDetail(userId: string, goalId: string) {
  const goal = await prisma.goal.findFirst({
    where: { id: goalId, userId },
    include: {
      domain: { select: { key: true, name: true } },
      tasks: {
        orderBy: { createdAt: "asc" },
        include: {
          domain: { select: { key: true, name: true } },
        },
      },
    },
  });

  if (!goal) {
    return null;
  }

  const mapped = withProgress(goal);
  const tasks = [...mapped.tasks].sort((first, second) => {
    if (first.status !== second.status) {
      return first.status === "done" ? 1 : -1;
    }

    return first.createdAt.getTime() - second.createdAt.getTime();
  });

  return { ...mapped, tasks };
}
