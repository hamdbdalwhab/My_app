import type { Config } from "tailwindcss";

/**
 * Human Life OS — Design Tokens
 * ---------------------------------------------------------------
 * فلسفة التصميم: «هدوء فاخر + عمق تفاعلي».
 *
 * هذا الملف هو المصدر الوحيد للحقيقة (single source of truth) للهوية:
 * الألوان، الخطوط، الحواف، الظلال، منحنيات الحركة، والحركات المخصصة.
 *
 * ملاحظة تقنية: المشروع يستخدم Tailwind CSS v4، ويُحمَّل هذا الملف عبر
 * `@config "../../tailwind.config.ts"` في `src/app/globals.css`.
 * القيم نفسها متاحة أيضًا كمتغيرات CSS داخل `globals.css` حتى يمكن
 * تبديل السمة (الفاتحة/الداكنة) بدون إعادة بناء الأنماط.
 */
const config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      /* ============================================================
       * 1) الألوان — Colors
       * ============================================================ */
      colors: {
        // الخلفية الأساسية: فضاء عميق، لا أسود قاتم، ليبقى للزجاج عمق
        "deep-space": "#070B14",
        "deep-space-2": "#0B1220",
        "deep-space-3": "#111827",
        // السطح الزجاجي
        glass: "rgba(17, 24, 39, 0.7)",
        "glass-strong": "rgba(17, 24, 39, 0.86)",
        // الزمردي: النمو والحياة
        emerald: {
          DEFAULT: "#10B981",
          deep: "#059669",
          soft: "rgba(16, 185, 129, 0.14)",
        },
        // الذهبي: الإنجاز والأثر
        gold: {
          DEFAULT: "#F59E0B",
          deep: "#B45309",
          soft: "rgba(245, 158, 11, 0.14)",
        },
        // السماوي: المعرفة والتقنية
        sky: {
          DEFAULT: "#3B82F6",
          deep: "#1D4ED8",
          soft: "rgba(59, 130, 246, 0.14)",
        },
        // البنفسجي الملكي: الروحانية والإبداع
        royal: {
          DEFAULT: "#8B5CF6",
          deep: "#6D28D9",
          soft: "rgba(139, 92, 246, 0.14)",
        },
        // النصوص
        ink: {
          DEFAULT: "#F9FAFB",
          muted: "#9CA3AF",
          faint: "rgba(156, 163, 175, 0.6)",
        },
        // الخطوط الزجاجية
        hairline: "rgba(255, 255, 255, 0.05)",
      },

      /* ============================================================
       * 2) الخطوط — Typography
       * ============================================================ */
      fontFamily: {
        // العناوين: Tajawal (600/700)
        headline: [
          "var(--font-tajawal)",
          "Tajawal",
          "IBM Plex Sans Arabic",
          "system-ui",
          "sans-serif",
        ],
        // النصوص: IBM Plex Sans Arabic (400/500)
        body: [
          "var(--font-sans-arabic)",
          "IBM Plex Sans Arabic",
          "system-ui",
          "sans-serif",
        ],
        // الأرقام: Inter — لضمان محاذاة الأرقام في الإحصائيات
        digits: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        // الآيات: خط نسخي هادئ للآية القرآنية فقط
        quran: ["var(--font-quran-arabic)", "Amiri", "Georgia", "serif"],
      },
      letterSpacing: {
        "ultra-wide": "0.28em",
      },

      /* ============================================================
       * 3) الحواف والظلال — Radius & Shadows
       * ============================================================ */
      borderRadius: {
        card: "16px",
        panel: "24px",
        shell: "32px",
      },
      boxShadow: {
        // عمق البطاقات: ظل بعيد وناعم، لا ظل «ملتصق»
        depth: "0 20px 40px -10px rgba(0, 0, 0, 0.6)",
        // توهج الزمردي عند التحويم/التفعيل
        glow: "0 0 24px -4px rgba(16, 185, 129, 0.4)",
        "glow-lg": "0 0 48px -10px rgba(16, 185, 129, 0.55)",
        "glow-gold": "0 0 24px -4px rgba(245, 158, 11, 0.4)",
        "glow-sky": "0 0 24px -4px rgba(59, 130, 246, 0.4)",
        "glow-royal": "0 0 24px -4px rgba(139, 92, 246, 0.42)",
        // لمعة داخلية أعلى الزجاج (Glass Border highlight)
        sheen: "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        inset: "inset 0 0 32px rgba(16, 185, 129, 0.08)",
      },
      backdropBlur: {
        glass: "20px",
        heavy: "32px",
      },

      /* ============================================================
       * 4) الخلفيات المتدرجة — Gradients
       * ============================================================ */
      backgroundImage: {
        "aurora-emerald":
          "radial-gradient(closest-side, rgba(16,185,129,0.45), transparent)",
        "aurora-sky":
          "radial-gradient(closest-side, rgba(59,130,246,0.38), transparent)",
        "aurora-royal":
          "radial-gradient(closest-side, rgba(139,92,246,0.32), transparent)",
        "sheen-emerald":
          "linear-gradient(135deg, rgba(16,185,129,0.18) 0%, rgba(7,11,20,0) 55%)",
        "sheen-gold":
          "linear-gradient(135deg, rgba(245,158,11,0.16) 0%, rgba(7,11,20,0) 55%)",
        "hero-veil":
          "linear-gradient(180deg, rgba(7,11,20,0.15) 0%, rgba(7,11,20,0.72) 58%, rgba(7,11,20,0.96) 100%)",
        "text-emerald": "linear-gradient(120deg, #F9FAFB 0%, #6EE7B7 100%)",
        "text-gold": "linear-gradient(120deg, #F9FAFB 0%, #FCD34D 100%)",
      },

      /* ============================================================
       * 5) منحنيات الحركة — Motion Easings
       * ============================================================ */
      transitionTimingFunction: {
        // الانتقالات العامة: سينمائية وهادئة
        cinematic: "cubic-bezier(0.4, 0, 0.2, 1)",
        // الأزرار: ارتداد ناعم (Spring) عند الضغط
        spring: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
      },
      transitionDuration: {
        400: "400ms",
        600: "600ms",
        1200: "1200ms",
      },

      /* ============================================================
       * 6) الحركات — Keyframes & Animations
       * ============================================================ */
      keyframes: {
        // انحراف الشفق (Aurora) ببطء شديد جدًا — 60fps عبر transform فقط
        "aurora-drift": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(4%, -3%, 0) scale(1.12)" },
          "66%": { transform: "translate3d(-3%, 4%, 0) scale(1.05)" },
        },
        // طفو ناعم لبطاقة المساعد الذكي
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        // نبضة توهج للعناصر المفعّلة
        "pulse-glow": {
          "0%, 100%": { opacity: "0.45", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.06)" },
        },
        // لمعة تمر على الحدود العلوية للزجاج
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        // دوران بطيء لحلقة التقدم
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "aurora-drift": "aurora-drift 28s ease-in-out infinite",
        "aurora-drift-slow": "aurora-drift 44s ease-in-out infinite reverse",
        "float-slow": "float-slow 7s ease-in-out infinite",
        "pulse-glow": "pulse-glow 5s ease-in-out infinite",
        shimmer: "shimmer 4s linear infinite",
        "spin-slow": "spin-slow 22s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
