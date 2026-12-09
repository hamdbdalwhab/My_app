import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Target } from "lucide-react";

import { GoalCard } from "@/components/goals/goal-card";
import { GoalForm } from "@/components/goals/goal-form";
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
import { getActiveDomains } from "@/lib/data/profile";

export const metadata: Metadata = {
  title: "الأهداف",
};

export default async function GoalsPage() {
  const user = await requireOnboardedUser();
  const [goals, domains] = await Promise.all([
    getGoals(user.id),
    getActiveDomains(user.id),
  ]);
  const now = new Date();
  const activeGoals = goals.filter((goal) => goal.status === "active");
  const completedGoals = goals.filter((goal) => goal.status === "completed");

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="التقدم"
        title="أهدافك"
        description="حوّل ما يهمك إلى أهداف واضحة، ثم إلى خطوات صغيرة. لا تحتاج إلى كل الإجابات اليوم."
        actions={
          <Link href="#new-goal" className={buttonStyles({ size: "md" })}>
            <Plus className="h-4 w-4" />
            هدف جديد
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-primary-soft px-3 py-1.5 font-medium text-primary">
          {activeGoals.length} أهداف نشطة
        </span>
        <span className="rounded-full bg-success-soft px-3 py-1.5 font-medium text-success">
          {completedGoals.length} أهداف مكتملة
        </span>
        <span className="rounded-full bg-surface-2 px-3 py-1.5 font-medium text-muted">
          {goals.length} إجمالًا
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section aria-label="قائمة الأهداف">
          {goals.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {goals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  now={now}
                  timeZone={user.timezone}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Target}
              title="أهدافك تبدأ بخطوة"
              description="اكتب هدفًا واحدًا واضحًا. يمكن أن يكون صغيرًا، المهم أن يكون لك."
            >
              <Link href="#new-goal" className={buttonStyles({ size: "sm" })}>
                <Plus className="h-3.5 w-3.5" />
                أنشئ هدفك الأول
              </Link>
            </EmptyState>
          )}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <Card id="new-goal">
            <CardHeader>
              <div>
                <CardTitle>هدف جديد</CardTitle>
                <CardDescription>
                  اجعله واضحًا، ومرتبطًا بمجال من حياتك.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <GoalForm
                domains={domains.map((domain) => ({
                  key: domain.key,
                  name: domain.name,
                }))}
              />
            </CardContent>
          </Card>

          <Card className="bg-accent-soft/35">
            <CardContent className="p-5">
              <p className="text-xs font-semibold text-accent">
                كيف تصوغ هدفًا جيدًا؟
              </p>
              <ul className="mt-3 space-y-2 text-xs leading-6 text-muted">
                <li>• اكتب النتيجة التي تريدها، لا النشاط فقط.</li>
                <li>• اربطه بمجال واحد حتى تعرف أين يقع.</li>
                <li>• اجعله قريبًا بما يكفي لتبدأ هذا الأسبوع.</li>
                <li>• أضف مهامًا صغيرة بعد إنشائه.</li>
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
