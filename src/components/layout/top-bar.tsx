"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  LayoutGrid,
  Layers,
  Search,
  Settings,
  Target,
  type LucideIcon,
} from "lucide-react";

import { LiquidLogo } from "@/components/brand/logo";
import { LiveClock } from "@/components/dashboard/live-clock";
import { SECTIONS } from "@/lib/catalog/sections";
import { cn } from "@/lib/utils/cn";

const CORE_SEARCH_INDEX: Array<{
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  keywords: string[];
}> = [
  {
    href: "/app",
    label: "لوحة اليوم",
    hint: "الرئيسية",
    icon: LayoutDashboard,
    keywords: ["الرئيسية", "لوحة", "اليوم", "dashboard"],
  },
  {
    href: "/app/sections",
    label: "أقسام الحياة",
    hint: "خريطة حياتك",
    icon: LayoutGrid,
    keywords: ["قسم", "أقسام", "حياة", "sections"],
  },
  {
    href: "/app/spaces",
    label: "المساحات والحزم",
    hint: "حزم جاهزة",
    icon: Layers,
    keywords: ["مساحة", "مساحات", "حزمة", "حزم", "packs", "spaces"],
  },
  {
    href: "/app/goals",
    label: "الأهداف",
    hint: "مسارك",
    icon: Target,
    keywords: ["هدف", "أهداف", "goal"],
  },
  {
    href: "/app/tasks",
    label: "المهام",
    hint: "خطواتك",
    icon: CheckSquare,
    keywords: ["مهمة", "مهام", "إنجاز", "task"],
  },
  {
    href: "/app/memory",
    label: "الذاكرة الحياتية",
    hint: "أثرك",
    icon: BookOpen,
    keywords: ["ذاكرة", "ذكرى", "سجل", "memory"],
  },
  {
    href: "/app/settings",
    label: "الإعدادات",
    hint: "مساحتك",
    icon: Settings,
    keywords: ["إعداد", "ملف", "مجالات", "settings"],
  },
];

const SEARCH_INDEX = [
  ...CORE_SEARCH_INDEX,
  ...SECTIONS.map((section) => ({
    href: `/app/sections/${section.key}`,
    label: section.name,
    hint: "قسم",
    icon: LayoutGrid,
    keywords: ["قسم", "أقسام", section.name, section.key],
  })),
];

/**
 * TopBar — زجاجي ملتصق أعلى الشاشة.
 * البحث الذكي يرشد للتنقل داخل المنظومة فورًا (⌘K / Ctrl+K)،
 * والتاريخ الهجري والميلادي يظهران دائماً كمرساة زمنية.
 */
export function TopBar({
  firstName,
  fullName,
  todayLabel,
  hijriLabel,
  timeZone,
}: {
  firstName: string;
  fullName: string;
  todayLabel: string;
  hijriLabel: string;
  timeZone: string;
}) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-4 lg:px-0 lg:pt-4">
      <div className="glass-panel flex items-center gap-3 rounded-[24px] px-3 py-2.5 sm:px-4">
        <div className="lg:hidden">
          <LiquidLogo href="/app" compact />
        </div>

        <div className="min-w-0 flex-1 lg:flex-none">
          <h1 className="flex items-center gap-1.5 truncate font-display text-[15px] font-bold leading-6 text-ink sm:text-base">
            السلام عليكم، {firstName}
            <span aria-hidden="true" className="text-sm">
              👋
            </span>
          </h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-ink-faint sm:text-[11px]">
            <span className="hidden items-center gap-1 sm:flex">
              <CalendarDays className="h-3 w-3" />
              {todayLabel}
            </span>
            <span className="hidden h-3 w-px bg-white/10 sm:block" />
            <span>{hijriLabel}</span>
          </p>
        </div>

        <div className="hidden flex-1 justify-center lg:flex">
          <SmartSearch router={router} />
        </div>

        <LiveClock timeZone={timeZone} />

        <Link
          href="/app/memory"
          aria-label="آخر الذكريات"
          className="relative grid h-10 w-10 place-items-center rounded-2xl border border-hairline bg-white/[0.03] text-ink-muted transition-all duration-300 hover:border-white/15 hover:text-ink"
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.7} />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_8px_rgba(245,158,11,0.9)]" />
        </Link>

        <Link
          href="/app/settings"
          aria-label={`ملف ${fullName}`}
          className="group relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald/35 to-sky/25 font-display text-sm font-bold text-ink ring-1 ring-inset ring-white/15 transition-transform duration-500 ease-spring hover:scale-105"
        >
          {firstName.trim().charAt(0) || "ح"}
          <span className="absolute inset-0 rounded-2xl bg-emerald/0 shadow-glow transition-all duration-500 group-hover:bg-emerald/10" />
        </Link>
      </div>

      <div className="mt-2 px-1 lg:hidden">
        <SmartSearch router={router} compact />
      </div>
    </header>
  );
}

function SmartSearch({
  router,
  compact = false,
}: {
  router: ReturnType<typeof useRouter>;
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const normalized = query.trim();
  const source = normalized.length === 0 ? CORE_SEARCH_INDEX : SEARCH_INDEX;
  const results = source.filter((item) =>
    normalized.length === 0
      ? true
      : item.label.includes(normalized) ||
        item.keywords.some((word) =>
          word.toLowerCase().includes(normalized.toLowerCase()),
        ),
  );

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
    router.push(href);
  };

  return (
    <div className={cn("relative w-full", compact ? "max-w-none" : "max-w-sm")}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          go(results[0]?.href ?? "/app");
        }}
        className={cn(
          "group flex items-center gap-2 rounded-2xl border bg-white/[0.03] px-3 transition-all duration-500 ease-cinematic",
          focused
            ? "border-emerald/40 bg-white/[0.06] shadow-[0_0_0_4px_rgba(16,185,129,0.08),0_0_24px_-8px_rgba(16,185,129,0.5)]"
            : "border-hairline hover:border-white/12",
          compact ? "h-10" : "h-11",
        )}
      >
        <Search
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            focused ? "text-emerald" : "text-ink-faint",
          )}
          strokeWidth={1.9}
        />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setFocused(true);
            setOpen(true);
          }}
          onBlur={() => {
            setFocused(false);
            window.setTimeout(() => setOpen(false), 140);
          }}
          placeholder="ابحث في منظومتك…"
          aria-label="بحث سريع"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-faint"
        />
        <kbd className="hidden shrink-0 items-center gap-0.5 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-numeric text-[10px] text-ink-faint lg:flex">
          ⌘K
        </kbd>
      </form>

      <AnimatePresence>
        {open && results.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 6, filter: "blur(4px)" }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="glass-panel absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-[min(65vh,440px)] overflow-y-auto overflow-x-hidden overscroll-contain rounded-2xl p-1.5"
          >
            <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/25">
              انتقل إلى
            </p>
            {results.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => go(item.href)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-right transition-colors hover:bg-white/[0.06]"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/[0.05] text-ink-muted">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex-1 text-[13px] text-ink">
                    {item.label}
                  </span>
                  <span className="text-[10px] text-ink-faint">
                    {item.hint}
                  </span>
                </button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
