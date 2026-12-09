"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils/cn";

/**
 * GlowCard — بطاقة زجاجية بحدود متوهجة دوارة.
 *
 * الحدود:
 * - طبقة خارجية .glow-ring بخلفية conic-gradient زمردية/ذهبية.
 * - الزاوية (--glow-angle) خاصية @property متحركة، فالدوران سلس بلا إعادة رسم مفاجئة.
 * - نسخة ثانية من التدرج خلف البطاقة مع blur تُنتج التوهج المنتشر.
 *
 * الحركة:
 * - الظهور: opacity + y + scale + blur (سينمائي، مرة واحدة).
 * - الطفو: الهالة الخلفية وحدها تطفو ببطء (7s). البطاقة نفسها ثابتة،
 *   فلا تتحرك الحقول والزر باستمرار (يمنع اهتزاز التفاعل والاختبارات).
 */
export function GlowCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26, scale: 0.97, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
      className={cn("relative w-full", className)}
    >
      {/* هالة خارجية هادئة تتنفس وتطفو خلف البطاقة */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -10, 0], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -inset-8 rounded-[40px] bg-[radial-gradient(closest-side,rgba(16,185,129,0.16),rgba(245,158,11,0.06)_60%,transparent)] blur-2xl"
      />

      <div className="glow-ring relative">
        <div className="glow-card p-6 sm:p-8">{children}</div>
      </div>
    </motion.div>
  );
}
