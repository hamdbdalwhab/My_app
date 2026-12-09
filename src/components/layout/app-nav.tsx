"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BookOpen,
  CalendarCheck,
  CheckSquare,
  LayoutDashboard,
  LayoutGrid,
  Settings,
  Target,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils/cn";

const ITEMS: Array<{
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}> = [
  {
    href: "/app",
    label: "الرئيسية",
    icon: LayoutDashboard,
    exact: true,
  },
  { href: "/app/sections", label: "الأقسام", icon: LayoutGrid },
  { href: "/app/goals", label: "الأهداف", icon: Target },
  { href: "/app/tasks", label: "المهام", icon: CheckSquare },
  { href: "/app/memory", label: "الذاكرة", icon: BookOpen },
  { href: "/app/review", label: "المراجعة", icon: CalendarCheck },
  { href: "/app/settings", label: "الإعدادات", icon: Settings },
];

/**
 * AppNav (Mobile) — شريط تنقل زجاجي عائم.
 * المؤشر ينتقل بين التبويبات بحركة spring عبر layoutId،
 * والأيقونة المفعّلة تمتلئ بنبضة ناعمة (Solid + Glow).
 */
export function AppNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="التنقل السفلي"
      className="glass-panel grid grid-cols-7 items-center gap-0.5 rounded-[26px] p-1.5"
    >
      {ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex flex-col items-center gap-1 rounded-[20px] px-1 py-2 text-[10px] font-medium transition-colors duration-300",
              active ? "text-ink" : "text-ink-faint",
            )}
          >
            {active ? (
              <motion.span
                layoutId="mobile-tab"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-[20px] border border-white/10 bg-gradient-to-b from-white/[0.12] to-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
              />
            ) : null}
            <span className="relative">
              {active ? (
                <motion.span
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-full bg-emerald/20 blur-md"
                  animate={{ opacity: [0.4, 0.75, 0.4] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              ) : null}
              <Icon
                className={cn(
                  "relative h-[19px] w-[19px]",
                  active && "text-emerald",
                )}
                strokeWidth={active ? 2.2 : 1.6}
                fill={active ? "currentColor" : "none"}
                fillOpacity={active ? 0.16 : 0}
              />
            </span>
            <span className="relative">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
