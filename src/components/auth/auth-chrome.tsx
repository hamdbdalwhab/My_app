"use client";

import { usePathname } from "next/navigation";

import { Logo } from "@/components/brand/logo";

/**
 * AuthChrome — غلاف صفحات الدخول.
 * صفحة /login لها مسرح داكن غامر (شاشة كاملة)، وبقية صفحات الدخول
 * (مثل /signup) تبقى على التقسيم الفاتح الحالي دون أي تغيير.
 */
export function AuthChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const immersive = pathname === "/login";

  if (immersive) {
    return (
      <div className="hlo-theme relative min-h-screen overflow-hidden bg-background">
        {children}
      </div>
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="sidebar-surface relative hidden min-h-screen flex-col justify-between overflow-hidden p-10 lg:flex">
        <div
          className="pattern-arabesque-light pointer-events-none absolute inset-0 opacity-80"
          aria-hidden="true"
        />
        <div className="relative">
          <Logo variant="inverse" />
        </div>

        <div className="relative max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-soft/70">
            مساحة الإنسان
          </p>
          <blockquote className="mt-5 font-display text-4xl leading-[1.5] text-primary-foreground">
            «أن تعيش بوعي،
            <br />
            خير من أن تُدار حياتك
            <br />
            بالصدفة.»
          </blockquote>
          <p className="mt-6 text-sm leading-8 text-white/55">
            «حياة» مساحة عربية تجمع أدوارك ومجالاتك وأهدافك وذاكرتك، لتبني
            استمراريتك دون أن تفقد إنسانيتك.
          </p>
        </div>

        <div className="relative flex flex-wrap gap-2">
          {["خصوصية", "استمرارية", "توازن", "قرارك أولًا"].map((item) => (
            <span
              key={item}
              className="rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[11px] text-white/60"
            >
              {item}
            </span>
          ))}
        </div>
      </aside>

      <main className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="pointer-events-none absolute inset-0 pattern-arabesque opacity-30 lg:hidden" />
        <div className="relative w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <Logo />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
