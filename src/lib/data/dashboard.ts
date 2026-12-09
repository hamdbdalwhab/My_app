import "server-only";

import { prisma } from "@/lib/db";
import { endOfDayInTimeZone, startOfDayInTimeZone } from "@/lib/utils/date";

const PRIORITY_RANK: Record<string, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export async function getDashboardData(userId: string, timeZone: string) {
  const now = new Date();
  const dayStart = startOfDayInTimeZone(now, timeZone);
  const dayEnd = endOfDayInTimeZone(now, timeZone);

  const [
    activeGoalCount,
    activeGoals,
    todayTasks,
    completedToday,
    memoriesCount,
    activeDomains,
    recentMemories,
    overdueCount,
  ] = await Promise.all([
    prisma.goal.count({
      where: { userId, status: "active" },
    }),
    prisma.goal.findMany({
      where: { userId, status: "active" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        domain: { select: { key: true, name: true } },
        tasks: { select: { status: true } },
      },
    }),
    prisma.task.findMany({
      where: {
        userId,
        status: "todo",
        dueDate: { gte: dayStart, lt: dayEnd },
      },
      orderBy: { createdAt: "asc" },
      take: 6,
      include: {
        goal: { select: { id: true, title: true } },
        domain: { select: { key: true, name: true } },
      },
    }),
    prisma.task.count({
      where: {
        userId,
        status: "done",
        completedAt: { gte: dayStart, lt: dayEnd },
      },
    }),
    prisma.memory.count({ where: { userId } }),
    prisma.userDomain.findMany({
      where: { userId, isActive: true },
      orderBy: { domain: { order: "asc" } },
      include: {
        domain: {
          select: { key: true, name: true, group: true, order: true },
        },
      },
    }),
    prisma.memory.findMany({
      where: { userId },
      orderBy: { occurredAt: "desc" },
      take: 4,
      include: {
        goal: { select: { id: true, title: true } },
      },
    }),
    prisma.task.count({
      where: {
        userId,
        status: "todo",
        dueDate: { lt: dayStart },
      },
    }),
  ]);

  const goals = activeGoals
    .map((goal) => {
      const totalTasks = goal.tasks.length;
      const doneTasks = goal.tasks.filter(
        (task) => task.status === "done",
      ).length;

      return {
        id: goal.id,
        title: goal.title,
        description: goal.description,
        priority: goal.priority,
        targetDate: goal.targetDate,
        domain: goal.domain,
        totalTasks,
        doneTasks,
        progress:
          totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0,
        createdAt: goal.createdAt,
      };
    })
    .sort((first, second) => {
      const rankDifference =
        (PRIORITY_RANK[first.priority] ?? 1) -
        (PRIORITY_RANK[second.priority] ?? 1);

      return (
        rankDifference || second.createdAt.getTime() - first.createdAt.getTime()
      );
    })
    .slice(0, 4);

  const tasks = todayTasks.sort((first, second) => {
    const rankDifference =
      (PRIORITY_RANK[first.priority] ?? 1) -
      (PRIORITY_RANK[second.priority] ?? 1);

    return (
      rankDifference || first.createdAt.getTime() - second.createdAt.getTime()
    );
  });

  return {
    now,
    dayStart,
    activeGoalCount,
    goals,
    todayTasks: tasks,
    completedToday,
    memoriesCount,
    domains: activeDomains.map((membership) => membership.domain),
    recentMemories,
    overdueCount,
  };
}
