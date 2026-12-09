"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Check, Clock, Layers, Plus } from "lucide-react";

import { revealVariants } from "@/components/dashboard/glass-card";
import { cn } from "@/lib/utils/cn";
import {
  PACK_ACCENT_HEX,
  SPACE_BY_KEY,
  type LifePack,
  type PackAccent,
} from "@/lib/catalog/spaces";
import { ITEM_KIND_ICONS, PACK_ICONS } from "./pack-icons";

/**
 * PackCard — بطاقة حزمة جاهزة.
 *
 * البصريات:
 * - حدّ متوهج دوّار يظهر عند التحويم فقط (`.pack-glow` + متغيّر --pack-accent)،
 *   فيبقى سطح الزجاج هادئًا حين لا يمرّ عليه المؤشر.
 * - هالة لونية علوية خفيفة تتبع لون المساحة، وتظهر تدريجيًا مع التحويم.
 * - الزر يرتدّ بلطف (spring) عند الضغط، ويغيّر حالته فورًا عند التفعيل.
 */
const ACCENTS: Record<
  PackAccent,
  { text: string; soft: string; ring: string; active: string }
> = {
  emerald: {
    text: "text-emerald",
    soft: "bg-emerald/[0.12]",
    ring: "ring-emerald/25",
    active: "border-emerald/45 bg-emerald/[0.14] text-emerald",
  },
  gold: {
    text: "text-gold",
    soft: "bg-gold/[0.12]",
    ring: "ring-gold/25",
    active: "border-gold/45 bg-gold/[0.14] text-gold",
  },
  sky: {
    text: "text-sky",
    soft: "bg-sky/[0.12]",
    ring: "ring-sky/25",
    active: "border-sky/45 bg-sky/[0.14] text-sky",
  },
  royal: {
    text: "text-royal",
    soft: "bg-royal/[0.12]",
    ring: "ring-royal/25",
    active: "border-royal/45 bg-royal/[0.14] text-royal",
  },
};

export function PackCard({
  pack,
  adopted,
  onToggle,
}: {
  pack: LifePack;
  adopted: boolean;
  onToggle: (pack: LifePack) => void;
}) {
  const accent = ACCENTS[pack.accent];
  const Icon = PACK_ICONS[pack.icon];
  const space = SPACE_BY_KEY.get(pack.spaceKey);
  const visibleItems = pack.items.slice(0, 3);
  const restCount = pack.items.length - visibleItems.length;

  return (
    <motion.article
      variants={revealVariants}
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      data-active={adopted || undefined}
      style={
        { "--pack-accent": PACK_ACCENT_HEX[pack.accent] } as React.CSSProperties
      }
      className="pack-glow glass-surface group relative flex flex-col overflow-hidden rounded-[24px] p-5 transition-[border-color,box-shadow] duration-500 ease-cinematic hover:border-white/15 hover:shadow-[0_28px_60px_-30px_rgba(0,0,0,0.9)]"
    >
      {/* هالة لونية علوية — تتنفس مع التحويم */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-30"
        style={{ backgroundColor: PACK_ACCENT_HEX[pack.accent] }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1 ring-inset ring-white/10",
              accent.soft,
              accent.text,
            )}
          >
            <Icon
              className="h-5 w-5"
              strokeWidth={1.7}
              fill="currentColor"
              fillOpacity={0.12}
            />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-faint">
              <span className={cn("h-1 w-1 rounded-full", accent.text)} />
              {space?.name ?? "مساحة"}
            </p>
            <h3 className="mt-0.5 truncate font-display text-[17px] font-bold leading-6 text-ink">
              {pack.name}
            </h3>
          </div>
        </div>

        {pack.badge ? (
          <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-ink-muted">
            {pack.badge}
          </span>
        ) : null}
      </div>

      <p className={cn("relative mt-3 text-[13px] font-semibold", accent.text)}>
        {pack.tagline}
      </p>
      <p className="relative mt-1 line-clamp-2 text-[12.5px] leading-6 text-ink-muted">
        {pack.description}
      </p>

      <ul className="relative mt-4 space-y-1.5">
        {visibleItems.map((item) => {
          const ItemIcon = ITEM_KIND_ICONS[item.kind];
          return (
            <li
              key={item.title}
              className="flex items-center gap-2 rounded-xl border border-white/[0.04] bg-white/[0.02] px-2.5 py-1.5"
            >
              <ItemIcon
                className={cn("h-3.5 w-3.5 shrink-0", accent.text)}
                strokeWidth={1.8}
              />
              <span className="truncate text-[12.5px] text-ink-muted">
                {item.title}
              </span>
            </li>
          );
        })}
        {restCount > 0 ? (
          <li className="flex items-center gap-1.5 px-2.5 pt-0.5 text-[11.5px] text-ink-faint">
            <Plus className="h-3 w-3" />
            {restCount} خطوات إضافية داخل الحزمة
          </li>
        ) : null}
      </ul>

      <div className="relative mt-auto flex items-center justify-between gap-3 pt-4">
        <div className="flex items-center gap-2 text-[11.5px] text-ink-faint">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {pack.minutes} دقيقة
          </span>
          <span className="h-3 w-px bg-white/10" />
          <span className="flex items-center gap-1">
            <Layers className="h-3 w-3" />
            {pack.items.length} عناصر
          </span>
        </div>

        <motion.button
          type="button"
          onClick={() => onToggle(pack)}
          aria-pressed={adopted}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 420, damping: 22 }}
          className={cn(
            "group/btn relative inline-flex h-8 items-center gap-1.5 overflow-hidden rounded-xl border px-3 text-[11px] font-semibold transition-colors duration-300",
            adopted
              ? accent.active
              : "border-white/10 bg-white/[0.04] text-ink-muted hover:border-white/20 hover:bg-white/[0.08] hover:text-ink",
          )}
        >
          {adopted ? (
            <>
              <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
              مفعّلة
            </>
          ) : (
            <>
              فعّل الحزمة
              <ArrowLeft className="h-3 w-3 transition-transform duration-500 ease-spring group-hover/btn:-translate-x-0.5" />
            </>
          )}
        </motion.button>
      </div>
    </motion.article>
  );
}
