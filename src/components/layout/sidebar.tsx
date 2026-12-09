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
  LogOut,
  Settings,
  Target,
  type LucideIcon,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils/cn";

type NavItem = {
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  exact?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/app",
    label: "الرئيسية",
    hint: "لوحتك اليوم",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/app/sections",
    label: "الأقسام",
    hint: "خريطة حياتك",
    icon: LayoutGrid,
  },
  { href: "/app/goals", label: "الأهداف", hint: "مسارك", icon: Target },
  { href: "/app/tasks", label: "المهام", hint: "خطواتك", icon: CheckSquare },
  { href: "/app/memory", label: "الذاكرة", hint: "أثرك", icon: BookOpen },
  {
    href: "/app/review",
    label: "المراجعة",
    hint: "أسبوعك",
    icon: CalendarCheck,
  },
  {
    href: "/app/settings",
    label: "الإعدادات",
    hint: "مساحتك",
    icon: Settings,
  },
];

const DOMAIN_DOTS = [
  "bg-emerald",
  "bg-gold",
  "bg-sky",
  "bg-royal",
  "bg-emerald/70",
] as const;

/**
 * Sidebar — زجاجي ورفيع، على يمين الشاشة (RTL أصيل).
 * المؤشر النشط ينتقل بين العناصر عبر layoutId (انتقال سينمائي واحد متصل)،
 * والأيقونة تتحول من Duotone إلى Solid مع نبضة ناعمة عند التفعيل.
 */
export function Sidebar({
  user,
  domains,
}: {
  user: { name: string; email: string };
  domains: Array<{ key: string; name: string }>;
}) {
  const pathname = usePathname();
  const initial = user.name.trim().charAt(0) || "ح";
  const visibleDomains = domains.slice(0, 5);

  return (
    <aside className="fixed inset-y-0 right-0 z-40 hidden w-[272px] p-3 lg:block">
      <div className="glass-panel relative flex h-full flex-col overflow-hidden rounded-[32px]">
        {/* توهج داخلي علوي — يوحي بعمق خلف الزجاج */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-1/2 h-56 w-56 translate-x-1/2 rounded-full bg-emerald/25 blur-[80px]"
        />
        <div
          aria-hidden="true"
          className="pattern-islamic pointer-events-none absolute inset-0"
        />

        <div className="relative px-5 pb-4 pt-6">
          <Logo variant="inverse" href="/app" />
        </div>

        <div className="hairline-x relative mx-5" />

        <nav
          aria-label="التنقل الرئيسي"
          className="relative min-h-0 flex-1 overflow-y-auto px-3 py-4 no-scrollbar"
        >
          <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/25">
            مساحتك
          </p>

          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition-colors duration-300 ease-cinematic",
                      active ? "text-ink" : "text-ink-muted hover:text-ink",
                    )}
                  >
                    {/* مؤشر نشط متحرك: layoutId واحد ينتقل بين الروابط */}
                    {active ? (
                      <motion.span
                        layoutId="sidebar-active"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-2xl border border-white/10 bg-gradient-to-l from-white/[0.1] to-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_30px_-18px_rgba(16,185,129,0.8)]"
                      />
                    ) : null}
                    {active ? (
                      <motion.span
                        layoutId="sidebar-active-dot"
                        className="absolute inset-y-3 right-0 w-[3px] rounded-full bg-emerald shadow-[0_0_12px_rgba(16,185,129,0.9)]"
                      />
                    ) : null}

                    <span
                      className={cn(
                        "relative grid h-8 w-8 place-items-center rounded-xl transition-colors duration-300",
                        active
                          ? "bg-emerald-soft text-emerald"
                          : "bg-white/[0.03] text-ink-faint group-hover:text-ink-muted",
                      )}
                    >
                      <Icon
                        className="h-[18px] w-[18px]"
                        strokeWidth={active ? 2.2 : 1.6}
                        fill={active ? "currentColor" : "none"}
                        fillOpacity={active ? 0.18 : 0}
                      />
                    </span>

                    <span className="relative flex min-w-0 flex-1 flex-col">
                      <span className="font-medium leading-5">
                        {item.label}
                      </span>
                      <span className="text-[10px] leading-4 text-white/25">
                        {item.hint}
                      </span>
                    </span>

                    {active ? (
                      <span className="relative h-1.5 w-1.5 rounded-full bg-emerald shadow-[0_0_10px_rgba(16,185,129,0.9)]" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          {visibleDomains.length > 0 ? (
            <div className="mt-6 px-3">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/25">
                  مجالاتك
                </p>
                <Link
                  href="/app/sections"
                  className="text-[10px] font-medium text-emerald/70 transition-colors hover:text-emerald"
                >
                  كل الأقسام
                </Link>
              </div>
              <ul className="space-y-1">
                {visibleDomains.map((domain, index) => (
                  <li key={domain.key}>
                    <Link
                      href={`/app/sections/${domain.key}`}
                      className="group flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-xs text-ink-muted transition-colors hover:bg-white/[0.03] hover:text-ink"
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          DOMAIN_DOTS[index % DOMAIN_DOTS.length],
                        )}
                      />
                      <span className="truncate">{domain.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </nav>

        <div className="relative p-3">
          <div className="glass-inset flex items-center gap-3 rounded-2xl p-2.5">
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald/30 to-sky/20 font-display text-base font-bold text-ink ring-1 ring-inset ring-white/15">
              {initial}
              <span className="absolute -bottom-0.5 -left-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0b1220] bg-emerald" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-ink">
                {user.name}
              </p>
              <p
                dir="ltr"
                className="truncate text-right text-[10px] text-white/30"
              >
                {user.email}
              </p>
            </div>
            <form action="/api/logout" method="post">
              <button
                id="sidebar-logout"
                type="submit"
                aria-label="تسجيل الخروج"
                title="تسجيل الخروج"
                className="grid h-8 w-8 place-items-center rounded-lg text-white/35 transition-all duration-300 hover:bg-white/10 hover:text-ink"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </aside>
  );
}
