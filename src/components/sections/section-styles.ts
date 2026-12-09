import type { SectionAccent } from "@/lib/catalog/sections";

export const SECTION_ACCENT_STYLES: Record<
  SectionAccent,
  {
    text: string;
    soft: string;
    border: string;
    gradient: string;
    bar: string;
    glow: string;
  }
> = {
  emerald: {
    text: "text-emerald",
    soft: "bg-emerald/10",
    border: "border-emerald/25",
    gradient: "from-emerald/25 via-emerald/10 to-transparent",
    bar: "bg-emerald",
    glow: "shadow-[0_0_40px_-12px_rgba(16,185,129,0.45)]",
  },
  gold: {
    text: "text-gold",
    soft: "bg-gold/10",
    border: "border-gold/25",
    gradient: "from-gold/25 via-gold/10 to-transparent",
    bar: "bg-gold",
    glow: "shadow-[0_0_40px_-12px_rgba(245,158,11,0.4)]",
  },
  sky: {
    text: "text-sky",
    soft: "bg-sky/10",
    border: "border-sky/25",
    gradient: "from-sky/25 via-sky/10 to-transparent",
    bar: "bg-sky",
    glow: "shadow-[0_0_40px_-12px_rgba(59,130,246,0.45)]",
  },
  royal: {
    text: "text-royal",
    soft: "bg-royal/10",
    border: "border-royal/25",
    gradient: "from-royal/25 via-royal/10 to-transparent",
    bar: "bg-royal",
    glow: "shadow-[0_0_40px_-12px_rgba(139,92,246,0.45)]",
  },
};

export const SPACE_KIND_LABELS = {
  check: "إنجاز",
  counter: "عدّاد",
  avoid: "امتناع",
} as const;

export const FREQUENCY_LABELS = {
  daily: "يومي",
  weekly: "أسبوعي",
  monthly: "شهري",
} as const;

export const TIME_OF_DAY_LABELS = {
  morning: "صباحًا",
  afternoon: "بعد الظهر",
  evening: "مساءً",
  anytime: "أي وقت",
} as const;
