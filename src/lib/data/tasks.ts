import "server-only";

import { prisma } from "@/lib/db";

export async function getTasks(userId: string) {
  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }],
    include: {
      goal: { select: { id: true, title: true } },
      domain: { select: { key: true, name: true } },
    },
  });

  return [...tasks].sort((first, second) => {
    if (first.status !== second.status) {
      return first.status === "done" ? 1 : -1;
    }

    if (first.dueDate && second.dueDate) {
      return first.dueDate.getTime() - second.dueDate.getTime();
    }

    if (first.dueDate) {
      return -1;
    }

    if (second.dueDate) {
      return 1;
    }

    return second.createdAt.getTime() - first.createdAt.getTime();
  });
}

export type TaskListItem = Awaited<ReturnType<typeof getTasks>>[number];
