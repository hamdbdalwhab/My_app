import Link from "next/link";
import { ArrowLeft, Layers, Plus } from "lucide-react";

import { SPACE_BY_KEY } from "@/lib/catalog/spaces";
import type { AdoptedPack } from "@/lib/data/packs";
import { cn } from "@/lib/utils/cn";

const ACCENT_TEXT: Record<string, string> = {
  emerald: "text-emerald",
  gold: "text-gold",
  sky: "text-sky",
  royal: "text-royal",
};

/**
 * AdoptedPacksStrip — أثر التفعيل على لوحة التحكم.
 * كل حزمة مفعّلة تظهر هنا بخطوتها الأولى، فتتحول من بطاقة إلى عمل.
 */
export function AdoptedPacksStrip({ items }: { items: AdoptedPack[] }) {
  if (items.length === 0) {
    return (
      <section className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-4 py-3.5">
        <p className="flex items-center gap-2 text-[12.5px] text-ink-muted">
          <Layers className="h-4 w-4 text-emerald" strokeWidth={1.8} />
          لم تفعّل أي حزمة بعد. اختر حزمة جاهزة لتبدأ منها خطواتك اليومية.
        </p>
        <Link
          href="/app/spaces"
          className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-semibold text-ink transition-colors hover:bg-white/[0.08]"
        >
          استعرض الحزم
          <ArrowLeft className="h-3 w-3" />
        </Link>
      </section>
    );
  }

  const visible = items.slice(0, 3);
  const rest = items.length - visible.length;

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold text-ink">
          <Layers className="h-4 w-4 text-emerald" strokeWidth={1.9} />
          حزمك المفعّلة
          <span className="font-numeric text-[11px] text-ink-faint">
            {items.length}
          </span>
        </h2>
        <Link
          href="/app/spaces"
          className="flex items-center gap-1 text-[12px] font-semibold text-emerald/80 transition-colors hover:text-emerald"
        >
          إدارة الحزم
          <ArrowLeft className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        {visible.map(({ pack }) => {
          const space = SPACE_BY_KEY.get(pack.spaceKey);
          const firstStep = pack.items[0];

          return (
            <article
              key={pack.key}
              className="glass-surface flex flex-col rounded-[20px] px-3.5 py-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[13px] font-semibold text-ink">
                  {pack.name}
                </p>
                <span
                  className={cn(
                    "shrink-0 text-[11px] font-medium",
                    ACCENT_TEXT[pack.accent],
                  )}
                >
                  {pack.rhythm}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-ink-faint">
                {space?.name ?? "مساحة"}
              </p>
              {firstStep ? (
                <p className="mt-2 flex items-start gap-1.5 rounded-xl border border-white/[0.05] bg-white/[0.02] px-2.5 py-1.5 text-[11.5px] leading-5 text-ink-muted">
                  <Plus className="mt-0.5 h-3 w-3 shrink-0 text-emerald" />
                  <span className="line-clamp-2">{firstStep.title}</span>
                </p>
              ) : null}
            </article>
          );
        })}
        {rest > 0 ? (
          <Link
            href="/app/spaces"
            className="glass-surface flex items-center justify-center rounded-[20px] px-3.5 py-3 text-[12px] font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <span className="font-numeric">{rest}</span>
            <span className="ms-1.5">حزم أخرى</span>
          </Link>
        ) : null}
      </div>
    </section>
  );
}
