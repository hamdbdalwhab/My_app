import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "يجب تسجيل الدخول لتصدير البيانات." },
      { status: 401 },
    );
  }

  const [profile, goals, tasks, memories, sections, sectionSpaces] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          name: true,
          email: true,
          timezone: true,
          onboardedAt: true,
          createdAt: true,
          roles: {
            select: { key: true, name: true, isActive: true },
          },
          domains: {
            select: {
              isActive: true,
              domain: {
                select: {
                  key: true,
                  name: true,
                  description: true,
                  group: true,
                  order: true,
                },
              },
            },
          },
        },
      }),
      prisma.goal.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          priority: true,
          targetDate: true,
          completedAt: true,
          createdAt: true,
          updatedAt: true,
          domain: { select: { key: true, name: true } },
        },
      }),
      prisma.task.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          goalId: true,
          title: true,
          notes: true,
          status: true,
          priority: true,
          dueDate: true,
          completedAt: true,
          createdAt: true,
          updatedAt: true,
          domain: { select: { key: true, name: true } },
        },
      }),
      prisma.memory.findMany({
        where: { userId: user.id },
        orderBy: { occurredAt: "asc" },
        select: {
          id: true,
          goalId: true,
          taskId: true,
          type: true,
          title: true,
          body: true,
          occurredAt: true,
          createdAt: true,
        },
      }),
      prisma.userSection.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "asc" },
        select: {
          sectionKey: true,
          createdAt: true,
        },
      }),
      prisma.sectionSpace.findMany({
        where: { userId: user.id },
        orderBy: [{ sectionKey: "asc" }, { order: "asc" }],
        select: {
          id: true,
          sectionKey: true,
          title: true,
          description: true,
          kind: true,
          frequency: true,
          targetValue: true,
          unit: true,
          timeOfDay: true,
          order: true,
          createdAt: true,
          updatedAt: true,
          logs: {
            orderBy: { dateKey: "asc" },
            select: {
              dateKey: true,
              value: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      }),
    ]);

  if (!profile) {
    return NextResponse.json(
      { error: "تعذر العثور على الملف الشخصي." },
      { status: 404 },
    );
  }

  const exportedAt = new Date().toISOString();
  const filename = `hayat-export-${exportedAt.slice(0, 10)}.json`;

  const payload = {
    format: "human-life-os-export",
    version: 2,
    exportedAt,
    user: {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      timezone: profile.timezone,
      onboardedAt: profile.onboardedAt,
      createdAt: profile.createdAt,
    },
    roles: profile.roles,
    domains: profile.domains,
    goals,
    tasks,
    memories,
    sections,
    sectionSpaces,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
