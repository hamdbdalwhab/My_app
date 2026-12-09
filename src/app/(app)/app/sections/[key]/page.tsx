import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { notFound } from "next/navigation";

import { SectionIcon } from "@/components/sections/section-icon";
import { SECTION_ACCENT_STYLES } from "@/components/sections/section-styles";
import { SectionWorkspace } from "@/components/sections/section-workspace";
import { requireOnboardedUser } from "@/lib/auth/session";
import {
  getSectionDefinition,
  getSectionGroupName,
} from "@/lib/catalog/sections";
import { getSectionWorkspace } from "@/lib/data/sections";
import { formatNumber } from "@/lib/utils/date";
import { cn } from "@/lib/utils/cn";

type SectionPageProps = {
  params: Promise<{ key: string }>;
};

export async function generateMetadata({
  params,
}: SectionPageProps): Promise<Metadata> {
  const { key } = await params;
  const section = getSectionDefinition(key);

  return {
    title: section ? `${section.name} — أقسام الحياة` : "قسم غير موجود",
  };
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { key } = await params;
  const section = getSectionDefinition(key);

  if (!section) {
    notFound();
  }

  const user = await requireOnboardedUser();
  const data = await getSectionWorkspace(user.id, key, user.timezone);

  if (!data) {
    notFound();
  }

  const accent = SECTION_ACCENT_STYLES[section.accent];
  const groupName = getSectionGroupName(section.group);

  return (
    <div className="space-y-6 pb-24">
      <Link
        href="/app/sections"
        className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-ink-faint transition-colors hover:text-ink"
      >
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        كل الأقسام
      </Link>

      <header className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-5 sm:p-7">
        <div
          className={cn(
            "pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-gradient-to-br opacity-80 blur-[80px]",
            accent.gradient,
          )}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span
              className={cn(
                "grid h-14 w-14 shrink-0 place-items-center rounded-[20px] border bg-gradient-to-br shadow-sheen",
                accent.border,
                accent.gradient,
                accent.text,
              )}
            >
              <SectionIcon
                icon={section.icon}
                className="h-7 w-7"
                strokeWidth={1.6}
              />
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-semibold text-ink-faint">
                  {groupName}
                </p>
                {section.badge ? (
                  <span className="flex items-center gap-1 rounded-full border border-gold/25 bg-gold/[0.08] px-2 py-0.5 text-[9.5px] font-semibold text-gold">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    {section.badge}
                  </span>
                ) : null}
              </div>
              <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
                {section.name}
              </h1>
              <p className="mt-2 max-w-2xl text-[12.5px] leading-7 text-ink-muted sm:text-sm">
                {section.description}
              </p>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2 lg:w-[300px]">
            <Metric label="مساحات" value={formatNumber(data.totalCount)} />
            <Metric label="مكتملة" value={formatNumber(data.completedCount)} />
            <Metric
              label="التقدّم"
              value={`${formatNumber(data.completionPercent)}٪`}
            />
          </div>
        </div>

        <div className="relative mt-5 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className={cn("h-full rounded-full transition-all", accent.bar)}
              style={{ width: `${data.completionPercent}%` }}
            />
          </div>
          <span className="font-numeric text-[10.5px] text-ink-faint">
            {formatNumber(data.completedCount)} من{" "}
            {formatNumber(data.totalCount)}
          </span>
        </div>
      </header>

      <SectionWorkspace data={data} />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] px-2.5 py-2 text-center backdrop-blur-sm">
      <p className="text-[9.5px] text-ink-faint">{label}</p>
      <p className="mt-0.5 font-numeric text-base font-semibold text-ink">
        {value}
      </p>
    </div>
  );
}
