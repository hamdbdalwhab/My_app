import {
  BookOpen,
  Briefcase,
  HeartPulse,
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
] as const;

export type DomainKey = (typeof DOMAIN_KEYS)[number];

export type DomainDefinition = {
  key: DomainKey;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  softColor: string;
  gradient: readonly [string, string];
  icon: LucideIcon;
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
  },
] as const satisfies readonly DomainDefinition[];

export const DOMAIN_BY_KEY = Object.fromEntries(
  DOMAINS.map((domain) => [domain.key, domain]),
) as Record<DomainKey, DomainDefinition>;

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
