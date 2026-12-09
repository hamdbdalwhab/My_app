import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Layers, Sparkles } from "lucide-react";

import { SectionIcon } from "@/components/sections/section-icon";
import { SECTION_ACCENT_STYLES } from "@/components/sections/section-styles";
import { buttonStyles } from "@/components/ui/button";
import { requireOnboardedUser } from "@/lib/auth/session";
import {
  getSectionGroupName,
  getSectionsByGroup,
  getTotalDefaultSpaces,
  SECTIONS,
} from "@/lib/catalog/sections";
import { getSectionsOverview } from "@/lib/data/sections";
import { formatNumber } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: "أقسام الحياة",
};

export default async function SectionsPage() {
  const user = await requireOnboardedUser();
  const overview = await getSectionsOverview(user.id, user.timezone);
  const overviewByKey = new Map(
    overview.map((item) => [item.section.key, item] as const),
  );
  const groups = getSectionsByGroup();
  const initializedCount = overview.filter((item) => item.initialized).length;
  const completedCount = overview.reduce(
    (sum, item) => sum + item.completedCount,
    0,
  );

  return (
    <div className="space-y-8 pb-24">
      <header className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-gradient-to-bl from-royal/[0.16] via-white/[0.03] to-emerald/[0.08] p-6 sm:p-8">
        <div className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-royal/20 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-28 right-4 h-64 w-64 rounded-full bg-emerald/15 blur-[90px]" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-royal">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              خريطة حياتك
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
              أقسام حياتك، كلها في مكان واحد
            </h1>
            <p className="mt-3 text-[13px] leading-7 text-ink-muted sm:text-sm">
              الدين، العلم، العمل، الأسرة، المال، العادات… كل قسم يبدأ بمساحات
              جاهزة تستطيع أن تضيفها وتعدّلها وتحذفها. لا تبدأ من فراغ، ولا تلتزم
              بما لا يشبه حياتك.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/app/spaces"
              className={buttonStyles({ variant: "secondary", size: "sm" })}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              المساحات والحزم
            </Link>
          </div>
        </div>

        <dl className="relative mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat label="قسمًا" value={formatNumber(SECTIONS.length)} />
          <Stat
            label="مساحة جاهزة"
            value={formatNumber(getTotalDefaultSpaces())}
          />
          <Stat label="أقسام بدأتها" value={formatNumber(initializedCount)} />
          <Stat label="مساحات مكتملة" value={formatNumber(completedCount)} />
        </dl>
      </header>

      <div className="space-y-8">
        {groups.map(({ group, sections }, groupIndex) => (
          <section key={group.key} className="space-y-3.5">
            <div className="flex items-center gap-3">
              <span className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-white/[0.04] font-numeric text-[11px] text-ink-muted">
                {formatNumber(groupIndex + 1)}
              </span>
              <h2 className="font-display text-lg font-bold text-ink">
                {group.name}
              </h2>
              <span className="font-numeric text-[11px] text-ink-faint">
                {formatNumber(sections.length)}
              </span>
              <span className="h-px flex-1 bg-white/[0.05]" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {sections.map((section) => {
                const stats = overviewByKey.get(section.key);
                const accent = SECTION_ACCENT_STYLES[section.accent];
                const spaceCount = stats?.spaceCount ?? section.defaults.length;
                const completion = stats?.completionPercent ?? 0;

                return (
                  <Link
                    key={section.key}
                    href={`/app/sections/${section.key}`}
                    className={cn(
                      "group relative flex flex-col overflow-hidden rounded-[22px] border border-white/[0.07] bg-white/[0.025] p-4 transition-all duration-300",
                      "hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.045] hover:shadow-depth",
                    )}
                  >
                    <div
                      className={cn(
                        "pointer-events-none absolute -left-10 -top-12 h-32 w-32 rounded-full bg-gradient-to-br opacity-70 blur-2xl transition-opacity group-hover:opacity-100",
                        accent.gradient,
                      )}
                    />

                    <div className="relative flex items-start gap-3">
                      <span
                        className={cn(
                          "grid h-11 w-11 shrink-0 place-items-center rounded-2xl border bg-gradient-to-br",
                          accent.border,
                          accent.gradient,
                          accent.text,
                        )}
                      >
                        <SectionIcon icon={section.icon} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="truncate font-display text-[15px] font-bold text-ink">
                            {section.name}
                          </h3>
                          {section.badge ? (
                            <span className="rounded-full border border-gold/25 bg-gold/[0.08] px-1.5 py-0.5 text-[9px] font-semibold text-gold">
                              {section.badge}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-5 text-ink-faint">
                          {section.description}
                        </p>
                      </div>
                    </div>

                    <div className="relative mt-4">
                      <div className="flex items-center justify-between gap-3 text-[10.5px]">
                        <span className="text-ink-faint">
                          {stats?.initialized ? "تقدّم الفترة" : "جاهز للبدء"}
                        </span>
                        <span className="font-numeric text-ink-muted">
                          {formatNumber(spaceCount)} مساحة
                        </span>
                      </div>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className={cn("h-full rounded-full", accent.bar)}
                          style={{ width: `${completion}%` }}
                        />
                      </div>
                    </div>

                    <div className="relative mt-3 flex items-center justify-between border-t border-white/[0.05] pt-2.5">
                      <span className="text-[11px] text-ink-faint">
                        {getSectionGroupName(section.group)}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-medium text-ink-muted transition-colors group-hover:text-ink">
                        افتح القسم
                        <ArrowLeft
                          className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[11.5px] leading-6 text-ink-faint">
        <Sparkles
          className="mt-0.5 h-4 w-4 shrink-0 text-royal"
          aria-hidden="true"
        />
        <p>
          المساحات الجاهزة تُنسخ إلى حسابك عند أول زيارة للقسم، ثم تصبح ملكك.
          حذفها أو تعديلها قرارك، ولن تعود تلقائيًا بعد ذلك.
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5 backdrop-blur-sm">
      <dt className="text-[10px] text-ink-faint">{label}</dt>
      <dd className="mt-0.5 font-numeric text-lg font-semibold text-ink">
        {value}
      </dd>
    </div>
  );
}
