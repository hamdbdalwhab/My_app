"use client";

import { motion, type HTMLMotionProps } from "framer-motion";

import { cn } from "@/lib/utils/cn";

/**
 * GlassCard — وحدة الزجاج الأساسية في الشبكة.
 *
 * الحركة:
 * - variants: لكل بطاقة ظهور من (شفافية 0 + إزاحة 18px + blur 6px) إلى حالة الوضوح.
 *   التأخير يُدار من الحاوية (BentoGrid) بنظام staggerChildren = 50ms.
 * - whileHover: ترفع البطاقة 4px وتزيد التوهج، بانتقال spring هادئ
 *   (cubic-bezier(0.175, 0.885, 0.32, 1.275)) ليطابق لغة الحركة المعتمدة.
 */

export type GlassGlow = "emerald" | "gold" | "sky" | "royal" | "none";

const glowClasses: Record<GlassGlow, string> = {
  emerald:
    "hover:border-emerald/30 hover:shadow-[0_24px_60px_-24px_rgba(16,185,129,0.45),inset_0_1px_0_rgba(255,255,255,0.1)]",
  gold: "hover:border-gold/30 hover:shadow-[0_24px_60px_-24px_rgba(245,158,11,0.4),inset_0_1px_0_rgba(255,255,255,0.1)]",
  sky: "hover:border-sky/30 hover:shadow-[0_24px_60px_-24px_rgba(59,130,246,0.42),inset_0_1px_0_rgba(255,255,255,0.1)]",
  royal:
    "hover:border-royal/30 hover:shadow-[0_24px_60px_-24px_rgba(139,92,246,0.44),inset_0_1px_0_rgba(255,255,255,0.1)]",
  none: "",
};

/** ظهور سينمائي: opacity + lift + blur — تُستخدم أيضًا في الحاويات */
export const revealVariants = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.62, ease: [0.4, 0, 0.2, 1] as const },
  },
};

export const staggerContainer = {
  hidden: {},
  show: {
    transition: {
      // 50ms بين كل بطاقة كما في لغة الحركة
      staggerChildren: 0.05,
      delayChildren: 0.06,
    },
  },
};

type GlassCardProps = HTMLMotionProps<"div"> & {
  glow?: GlassGlow;
  /** تعطيل الرفع عند التحويم للبطاقات التي تحتوي حقول إدخال */
  interactive?: boolean;
  padded?: boolean;
};

export function GlassCard({
  glow = "emerald",
  interactive = true,
  padded = true,
  className,
  children,
  ...rest
}: GlassCardProps) {
  return (
    <motion.div
      variants={revealVariants}
      whileHover={interactive ? { y: -4 } : undefined}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
      className={cn(
        "glass-surface relative flex flex-col overflow-hidden rounded-[24px]",
        padded && "p-5 sm:p-6",
        "transition-[border-color,box-shadow] duration-500 ease-cinematic",
        glowClasses[glow],
        className,
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** عنوان صغير موحّد لأعلى كل بطاقة */
export function CardKicker({
  icon: Icon,
  children,
  tone = "emerald",
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  children: React.ReactNode;
  tone?: "emerald" | "gold" | "sky" | "royal";
}) {
  const tones = {
    emerald: "bg-emerald-soft text-emerald",
    gold: "bg-gold-soft text-gold",
    sky: "bg-sky-soft text-sky",
    royal: "bg-royal-soft text-royal",
  } as const;

  return (
    <div className="flex items-center gap-2.5">
      <span
        className={cn(
          "grid h-8 w-8 place-items-center rounded-xl ring-1 ring-inset ring-white/10",
          tones[tone],
        )}
      >
        <Icon className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <span className="text-[12.5px] font-semibold text-ink-faint">
        {children}
      </span>
    </div>
  );
}
