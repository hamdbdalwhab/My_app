import "server-only";

import { prisma } from "@/lib/db";
import { startOfWeekInTimeZone } from "@/lib/utils/date";

/** بيانات صفحة المراجعة: ما أنجزته هذا الأسبوع، وما قبله، ومراجعتك المحفوظة. */
export async function getWeeklyReviewData(userId: string, timeZone: string) {
  const now = new Date();
  const weekStart = startOfWeekInTimeZone(now, timeZone);
  const weekEnd = new Date(weekStart.getTime() + 7 * 86_400_000);
  const previousStart = new Date(weekStart.getTime() - 7 * 86_400_000);

  const [
    completed,
    completedCount,
    previousCount,
    createdCount,
    activeGoals,
    review,
    adoptedCount,
  ] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        status: "done",
        completedAt: { gte: weekStart, lt: weekEnd },
      },
      orderBy: { completedAt: "desc" },
      take: 12,
      select: {
        id: true,
        title: true,
        completedAt: true,
        domain: { select: { name: true } },
      },
    }),
    prisma.task.count({
      where: {
        userId,
        status: "done",
        completedAt: { gte: weekStart, lt: weekEnd },
      },
    }),
    prisma.task.count({
      where: {
        userId,
        status: "done",
        completedAt: { gte: previousStart, lt: weekStart },
      },
    }),
    prisma.task.count({
      where: { userId, createdAt: { gte: weekStart, lt: weekEnd } },
    }),
    prisma.goal.count({ where: { userId, status: "active" } }),
    prisma.weeklyReview.findUnique({
      where: { userId_weekStart: { userId, weekStart } },
      select: { wins: true, drains: true, nextStep: true, updatedAt: true },
    }),
    prisma.packAdoption.count({ where: { userId } }),
  ]);

  return {
    now,
    weekStart,
    weekEnd,
    completedCount,
    previousCount,
    createdCount,
    activeGoals,
    adoptedCount,
    completed,
    review,
  };
}
