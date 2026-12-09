import Link from "next/link";

import { cn } from "@/lib/utils/cn";

/**
 * LiquidLogo — الشعار داخل مساحة التطبيق الداكنة.
 * قبة + نجمة ثمانية مرسومة بـ SVG (بدون صور) داخل قرص زجاجي متوهج.
 */
export function LiquidLogo({
  href = "/app",
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label="حياة — لوحة اليوم"
      className="group inline-flex items-center gap-2.5"
    >
      <span className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-[13px] border border-white/12 bg-gradient-to-br from-emerald/25 via-emerald/10 to-sky/20 shadow-[0_0_20px_-6px_rgba(16,185,129,0.7)] transition-transform duration-500 ease-spring group-hover:scale-105">
        <svg
          viewBox="0 0 40 40"
          className="h-5 w-5 text-emerald"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 31V17.5C8 11.7 13.4 7 20 7s12 4.7 12 10.5V31"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M20 7c-1.6 2.6-2.4 4.6-2.4 6.2 0 1.4.9 2.4 2.4 3.3 1.5-.9 2.4-1.9 2.4-3.3C22.4 11.6 21.6 9.6 20 7Z"
            fill="currentColor"
            opacity="0.55"
          />
          <path
            d="M20 17.8 22.8 22 20 26.2 17.2 22 20 17.8Z"
            fill="currentColor"
          />
          <path
            d="M12 31v-5.5M28 31v-5.5"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity="0.5"
          />
        </svg>
        <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_60%)]" />
      </span>
      {compact ? (
        <span className="font-display text-base font-bold text-ink">حياة</span>
      ) : (
        <span className="leading-none">
          <span className="block font-display text-lg font-bold text-ink">
            حياة
          </span>
          <span className="mt-1 block text-[8px] font-semibold uppercase tracking-[0.28em] text-ink-faint">
            Human Life OS
          </span>
        </span>
      )}
    </Link>
  );
}

export function Logo({
  variant = "default",
  href = "/",
  className,
}: {
  variant?: "default" | "inverse";
  href?: string;
  className?: string;
}) {
  const inverse = variant === "inverse";

  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-3", className)}
      aria-label="حياة — الصفحة الرئيسية"
    >
      <span
        className={cn(
          "grid h-11 w-11 shrink-0 place-items-center rounded-2xl border transition-transform duration-300 group-hover:-rotate-3",
          inverse
            ? "border-white/15 bg-white/10 text-emerald"
            : "border-primary/10 bg-primary text-primary-foreground",
        )}
      >
        <svg
          viewBox="0 0 48 48"
          className="h-6 w-6"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="13"
            y="13"
            width="22"
            height="22"
            rx="3"
            transform="rotate(45 24 24)"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <rect
            x="13"
            y="13"
            width="22"
            height="22"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      </span>
      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-2xl",
            inverse ? "text-primary-foreground" : "text-foreground",
          )}
        >
          حياة
        </span>
        <span
          className={cn(
            "mt-1 block text-[8px] font-semibold uppercase tracking-[0.28em]",
            inverse ? "text-white/40" : "text-muted",
          )}
        >
          Human Life OS
        </span>
      </span>
    </Link>
  );
}
