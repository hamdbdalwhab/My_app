import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarCheck, Check, Sparkles } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { saveWeeklyReviewAction } from "@/lib/actions/review";
import { requireOnboardedUser } from "@/lib/auth/session";
import { getWeeklyReviewData } from "@/lib/data/review";
import { formatDate, formatNumber, formatRelativeDate } from "@/lib/utils/date";

export const metadata: Metadata = {
  title: "المراجعة الأسبوعية",
};

export default async function ReviewPage() {
  const user = await requireOnboardedUser();
  const data = await getWeeklyReviewData(user.id, user.timezone);

  const change = data.completedCount - data.previousCount;
  const changeText =
    data.previousCount === 0 && data.completedCount === 0
      ? "لا إنجازات مسجّلة بعد"
      : change > 0
        ? `أفضل من الأسبوع الماضي بـ ${formatNumber(change)}`
        : change < 0
          ? `أقل من الأسبوع الماضي بـ ${formatNumber(Math.abs(change))}`
          : "مثل الأسبوع الماضي";

  const stats = [
    {
      label: "أنجزت هذا الأسبوع",
      value: data.completedCount,
      tone: "text-emerald",
    },
    { label: "أضفت مهامًا", value: data.createdCount, tone: "text-sky" },
    { label: "أهداف نشطة", value: data.activeGoals, tone: "text-gold" },
    { label: "حزم مفعّلة", value: data.adoptedCount, tone: "text-royal" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="نهاية الأسبوع"
        title="مراجعة أسبوعك"
        description="عشر دقائق ترى فيها ما تحرك فعلًا. لا محاسبة قاسية، بل قرار واحد للأسبوع القادم."
        actions={
          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[11px] text-ink-muted">
            <CalendarCheck className="h-4 w-4 text-emerald" strokeWidth={1.8} />
            أسبوع يبدأ {formatDate(data.weekStart, user.timezone)}
          </span>
        }
      />

      <section className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="glass-surface rounded-[20px] px-4 py-3.5"
          >
            <p className="text-[11.5px] text-ink-faint">{stat.label}</p>
            <p className={`mt-1 font-numeric text-2xl font-bold ${stat.tone}`}>
              {formatNumber(stat.value)}
            </p>
          </div>
        ))}
      </section>

      <p className="flex items-center gap-2 px-1 text-[12px] text-ink-muted">
        <Sparkles className="h-3.5 w-3.5 text-gold" />
        {changeText}
      </p>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <section className="glass-surface rounded-[22px] p-4 sm:p-5">
          <h2 className="text-[14px] font-semibold text-ink">
            ما أنجزته هذا الأسبوع
          </h2>
          {data.completed.length === 0 ? (
            <p className="mt-3 text-[12.5px] leading-6 text-ink-faint">
              لا مهام مكتملة بعد. ابدأ بمهمة واحدة اليوم، وستجدها هنا يوم
              الجمعة.
            </p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {data.completed.map((task) => (
                <li
                  key={task.id}
                  className="flex items-start gap-2 rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] text-ink">
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-ink-faint">
                      {task.domain?.name ?? "بلا مجال"}
                      {task.completedAt
                        ? ` · ${formatRelativeDate(task.completedAt, data.now, user.timezone)}`
                        : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/app/tasks"
            className="mt-3 flex items-center gap-1 text-[12px] font-semibold text-emerald/80 transition-colors hover:text-emerald"
          >
            كل المهام
            <ArrowLeft className="h-3 w-3" />
          </Link>
        </section>

        <section className="glass-surface rounded-[22px] p-4 sm:p-5">
          <h2 className="text-[14px] font-semibold text-ink">أسئلة المراجعة</h2>
          <p className="mt-1 text-[11.5px] leading-5 text-ink-faint">
            اكتب بصدق، ثم أغلق الصفحة. الحفظ في حسابك، ويُحدَّث في كل مرة.
          </p>

          <form action={saveWeeklyReviewAction} className="mt-4 space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-medium text-ink-muted">
                ما الذي نجح؟
              </span>
              <textarea
                name="wins"
                defaultValue={data.review?.wins ?? ""}
                maxLength={1200}
                rows={3}
                placeholder="خطوة صغيرة، عادة ثابتت، أو قرار أراحك."
                className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[13px] leading-6 text-ink outline-none placeholder:text-ink-faint focus:border-emerald/40"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-medium text-ink-muted">
                ما الذي استهلك طاقتك؟
              </span>
              <textarea
                name="drains"
                defaultValue={data.review?.drains ?? ""}
                maxLength={1200}
                rows={3}
                placeholder="مهمة مؤجلة، التزام زائد، أو شيء يحتاج حدًا واضحًا."
                className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[13px] leading-6 text-ink outline-none placeholder:text-ink-faint focus:border-emerald/40"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-medium text-ink-muted">
                خطوة واحدة للأسبوع القادم
              </span>
              <textarea
                name="nextStep"
                defaultValue={data.review?.nextStep ?? ""}
                maxLength={400}
                rows={2}
                placeholder="قرار صغير واحد، لا خطة كاملة."
                className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[13px] leading-6 text-ink outline-none placeholder:text-ink-faint focus:border-emerald/40"
              />
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                <Check className="h-4 w-4" />
                احفظ المراجعة
              </button>
              {data.review ? (
                <span className="text-[11px] text-ink-faint">
                  آخر حفظ:{" "}
                  {formatRelativeDate(
                    data.review.updatedAt,
                    data.now,
                    user.timezone,
                  )}
                </span>
              ) : null}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
