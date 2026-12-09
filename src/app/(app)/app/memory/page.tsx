import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Plus, Sparkles } from "lucide-react";

import { MemoryForm } from "@/components/memory/memory-form";
import { MemoryTimeline } from "@/components/memory/timeline";
import { buttonStyles } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireOnboardedUser } from "@/lib/auth/session";
import { getGoals } from "@/lib/data/goals";
import { getMemories } from "@/lib/data/memory";
import { formatNumber } from "@/lib/utils/date";

export const metadata: Metadata = {
  title: "الذاكرة",
};

export default async function MemoryPage() {
  const user = await requireOnboardedUser();
  const [memories, goals] = await Promise.all([
    getMemories(user.id),
    getGoals(user.id),
  ]);
  const now = new Date();

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="الاستمرارية"
        title="ذاكرتك الحياتية"
        description="سجل يحفظ ما تعيشه: إنجازات، دروس، لحظات، وقرارات. لا تبدأ من الصفر كل مرة."
        actions={
          <Link href="#new-memory" className={buttonStyles({ size: "md" })}>
            <Plus className="h-4 w-4" />
            احفظ ذكرى
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section className="space-y-4" aria-label="الخط الزمني للذاكرة">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {formatNumber(memories.length)} ذكرى محفوظة
            </p>
            <span className="flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-[11px] font-medium text-accent">
              <Sparkles className="h-3 w-3" />
              ذاكرة تكبر معك
            </span>
          </div>

          <Card>
            <CardContent className="p-5 sm:p-6">
              {memories.length > 0 ? (
                <MemoryTimeline
                  memories={memories}
                  now={now}
                  timeZone={user.timezone}
                />
              ) : (
                <EmptyState
                  icon={BookOpen}
                  title="صفحتك الأولى تنتظر"
                  description="احفظ ذكرى واحدة: إنجاز، درس، شعور، أو لحظة تستحق البقاء. هذه البداية."
                >
                  <Link
                    href="#new-memory"
                    className={buttonStyles({ size: "sm" })}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    احفظ أول ذكرى
                  </Link>
                </EmptyState>
              )}
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card id="new-memory">
            <CardHeader>
              <div>
                <CardTitle>ذكرى جديدة</CardTitle>
                <CardDescription>
                  ما الذي يستحق أن يبقى من هذه الأيام؟
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <MemoryForm
                goals={goals.map((goal) => ({
                  id: goal.id,
                  title: goal.title,
                }))}
                returnTo="/app/memory"
              />
            </CardContent>
          </Card>

          <Card className="bg-primary-soft/45">
            <CardContent className="p-5">
              <p className="text-xs font-semibold text-primary">
                لماذا نحفظ الذكرى؟
              </p>
              <p className="mt-2 text-xs leading-6 text-muted">
                الذاكرة ليست أرشيفًا فقط. هي المكان الذي ترى فيه تقدمك، وتتعلم من
                تجاربك، وتتذكر أن حياتك أكبر من يوم واحد.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
