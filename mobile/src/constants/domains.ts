import {
  BookOpen,
  Brain,
  Briefcase,
  Earth,
  HeartPulse,
  Palette,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";

export const DOMAIN_KEYS = [
  "spirituality",
  "knowledge",
  "health",
  "work",
  "relationships",
  "finance",
  "mind",
  "creativity",
  "impact",
] as const;

export type DomainKey = (typeof DOMAIN_KEYS)[number];

export type DomainGroup = "core" | "expansion";

export type DomainDefinition = {
  key: DomainKey;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  softColor: string;
  gradient: readonly [string, string];
  icon: LucideIcon;
  group: DomainGroup;
};

export const DOMAINS = [
  {
    key: "spirituality",
    label: "الروحانية",
    shortLabel: "روحانية",
    description: "الصلوات والأذكار والقرآن والسكينة.",
    color: "#10B981",
    softColor: "rgba(16, 185, 129, 0.14)",
    gradient: ["#10B981", "#34D399"],
    icon: Sparkles,
    group: "core",
  },
  {
    key: "knowledge",
    label: "المعرفة",
    shortLabel: "معرفة",
    description: "التعلّم والقراءة والمهارات والتركيز.",
    color: "#3B82F6",
    softColor: "rgba(59, 130, 246, 0.14)",
    gradient: ["#3B82F6", "#60A5FA"],
    icon: BookOpen,
    group: "core",
  },
  {
    key: "health",
    label: "الصحة",
    shortLabel: "صحة",
    description: "النوم والحركة والغذاء والعناية بالجسد.",
    color: "#F43F5E",
    softColor: "rgba(244, 63, 94, 0.14)",
    gradient: ["#F43F5E", "#FB7185"],
    icon: HeartPulse,
    group: "core",
  },
  {
    key: "work",
    label: "العمل",
    shortLabel: "عمل",
    description: "المسار المهني والمشاريع والأثر.",
    color: "#8B5CF6",
    softColor: "rgba(139, 92, 246, 0.14)",
    gradient: ["#8B5CF6", "#A78BFA"],
    icon: Briefcase,
    group: "core",
  },
  {
    key: "relationships",
    label: "العلاقات",
    shortLabel: "علاقات",
    description: "الأهل والأصدقاء والصلات والاحتواء.",
    color: "#F59E0B",
    softColor: "rgba(245, 158, 11, 0.14)",
    gradient: ["#F59E0B", "#FBBF24"],
    icon: Users,
    group: "core",
  },
  {
    key: "finance",
    label: "المال",
    shortLabel: "مال",
    description: "المال والادخار والاستقلال والطمأنينة.",
    color: "#22D3EE",
    softColor: "rgba(34, 211, 238, 0.14)",
    gradient: ["#22D3EE", "#67E8F9"],
    icon: Wallet,
    group: "core",
  },
  {
    key: "mind",
    label: "النفس",
    shortLabel: "نفس",
    description: "المشاعر والاتزان والامتنان والعناية الداخلية.",
    color: "#EC4899",
    softColor: "rgba(236, 72, 153, 0.14)",
    gradient: ["#EC4899", "#F9A8D4"],
    icon: Brain,
    group: "expansion",
  },
  {
    key: "creativity",
    label: "الإبداع",
    shortLabel: "إبداع",
    description: "الأفكار والصناعة والتعبير والهوايات.",
    color: "#F97316",
    softColor: "rgba(249, 115, 22, 0.14)",
    gradient: ["#F97316", "#FDBA74"],
    icon: Palette,
    group: "expansion",
  },
  {
    key: "impact",
    label: "الأثر",
    shortLabel: "أثر",
    description: "الخدمة والعطاء والمجتمع والبيئة.",
    color: "#84CC16",
    softColor: "rgba(132, 204, 22, 0.14)",
    gradient: ["#84CC16", "#BEF264"],
    icon: Earth,
    group: "expansion",
  },
] as const satisfies readonly DomainDefinition[];

export const DOMAIN_BY_KEY = Object.fromEntries(
  DOMAINS.map((domain) => [domain.key, domain]),
) as Record<DomainKey, DomainDefinition>;

export const CORE_DOMAINS = DOMAINS.filter(
  (domain) => domain.group === "core",
);

export const EXPANSION_DOMAINS = DOMAINS.filter(
  (domain) => domain.group === "expansion",
);

export function isDomainKey(value: string | undefined): value is DomainKey {
  return Boolean(value && (DOMAIN_KEYS as readonly string[]).includes(value));
}

export function getDomain(
  value: string | undefined,
): DomainDefinition | undefined {
  if (!isDomainKey(value)) {
    return undefined;
  }

  return DOMAIN_BY_KEY[value];
}
