import { DOMAINS, type DomainKey } from "./domains";

/**
 * الاحتياجات العشر الشاملة — المفردة الثانية في نموذج البيانات الموحد.
 * كل مجال حياتي يخدم احتياجًا أو أكثر، وكل هدف/مهمة يمكن ربطه بها لقياس التوازن.
 */
export const NEEDS = [
  {
    key: "safety",
    name: "الأمان والاستقرار",
    description: "ما يحمي حياتك: الأمان المالي، الصحة، المستندات، والطوارئ.",
    order: 1,
  },
  {
    key: "belonging",
    name: "الانتماء والاتصال",
    description: "الأسرة، الأصدقاء، والعلاقات التي تشعرك أنك لست وحدك.",
    order: 2,
  },
  {
    key: "esteem",
    name: "التقدير والاحترام",
    description: "قيمتك عند نفسك وعند الناس، وحضورك الواثق.",
    order: 3,
  },
  {
    key: "growth",
    name: "النمو والتعلم",
    description: "المعرفة، المهارة، والنسخة القادمة منك.",
    order: 4,
  },
  {
    key: "meaning",
    name: "المعنى والإيمان",
    description: "العبادة، القيم، والسبب الذي يجعل اليوم يستحق.",
    order: 5,
  },
  {
    key: "health",
    name: "الصحة والطاقة",
    description: "الجسد والنفس والنوم: الطاقة التي تُشغّل كل شيء.",
    order: 6,
  },
  {
    key: "autonomy",
    name: "الحرية والوقت",
    description: "ملكية وقتك واختياراتك، والمساحة للتنفس والاستجمام.",
    order: 7,
  },
  {
    key: "contribution",
    name: "العطاء والأثر",
    description: "ما تقدمه للناس وللمجتمع، وصدقة علمك وعملك.",
    order: 8,
  },
  {
    key: "achievement",
    name: "الإنجاز والإتقان",
    description: "الأهداف المنجزة، العمل المتقن، والتقدم الملموس.",
    order: 9,
  },
  {
    key: "legacy",
    name: "الإرث والاستمرارية",
    description: "ما يبقى بعدك: هويتك، أعمالك، ومراحل حياتك القادمة.",
    order: 10,
  },
] as const;

export type NeedKey = (typeof NEEDS)[number]["key"];

export const NEED_BY_KEY: ReadonlyMap<string, (typeof NEEDS)[number]> = new Map(
  NEEDS.map((need) => [need.key, need]),
);

/**
 * خريطة كل مجال إلى الاحتياجات التي يخدمها.
 * الوزن: 3 = خدمة مباشرة، 2 = مساهمة واضحة، 1 = صلة خفيفة.
 * تُستخدم في بذر `DomainNeed` وفي تحليل التوازن.
 */
export const DOMAIN_NEEDS: Record<
  DomainKey,
  ReadonlyArray<{ need: NeedKey; weight: 1 | 2 | 3 }>
> = {
  faith: [
    { need: "meaning", weight: 3 },
    { need: "legacy", weight: 2 },
  ],
  self: [
    { need: "esteem", weight: 3 },
    { need: "meaning", weight: 2 },
  ],
  time: [
    { need: "autonomy", weight: 3 },
    { need: "achievement", weight: 2 },
  ],
  goals: [
    { need: "achievement", weight: 3 },
    { need: "growth", weight: 2 },
  ],
  habits: [
    { need: "achievement", weight: 2 },
    { need: "health", weight: 2 },
  ],
  health: [
    { need: "health", weight: 3 },
    { need: "safety", weight: 2 },
  ],
  mental: [
    { need: "health", weight: 3 },
    { need: "meaning", weight: 1 },
  ],
  study: [
    { need: "growth", weight: 3 },
    { need: "achievement", weight: 2 },
  ],
  learning: [
    { need: "growth", weight: 3 },
    { need: "contribution", weight: 1 },
  ],
  reading: [
    { need: "growth", weight: 3 },
    { need: "meaning", weight: 1 },
  ],
  work: [
    { need: "achievement", weight: 3 },
    { need: "esteem", weight: 2 },
    { need: "safety", weight: 2 },
  ],
  projects: [
    { need: "achievement", weight: 3 },
    { need: "contribution", weight: 2 },
  ],
  finance: [
    { need: "safety", weight: 3 },
    { need: "autonomy", weight: 2 },
  ],
  purchases: [
    { need: "safety", weight: 2 },
    { need: "autonomy", weight: 1 },
  ],
  family: [
    { need: "belonging", weight: 3 },
    { need: "legacy", weight: 2 },
  ],
  relationships: [
    { need: "belonging", weight: 3 },
    { need: "esteem", weight: 1 },
  ],
  communication: [
    { need: "belonging", weight: 2 },
    { need: "esteem", weight: 2 },
  ],
  property: [
    { need: "safety", weight: 3 },
    { need: "legacy", weight: 1 },
  ],
  digital: [
    { need: "safety", weight: 3 },
    { need: "autonomy", weight: 1 },
  ],
  knowledge: [
    { need: "growth", weight: 3 },
    { need: "legacy", weight: 2 },
  ],
  travel: [
    { need: "autonomy", weight: 3 },
    { need: "belonging", weight: 1 },
  ],
  leisure: [
    { need: "autonomy", weight: 3 },
    { need: "health", weight: 2 },
  ],
  emergencies: [{ need: "safety", weight: 3 }],
  identity: [
    { need: "esteem", weight: 3 },
    { need: "legacy", weight: 3 },
    { need: "contribution", weight: 2 },
  ],
  "life-stages": [
    { need: "legacy", weight: 3 },
    { need: "meaning", weight: 2 },
  ],
};

export function getNeedsForDomain(
  domainKey: DomainKey,
): ReadonlyArray<{ need: NeedKey; weight: 1 | 2 | 3 }> {
  return DOMAIN_NEEDS[domainKey] ?? [];
}

export function getNeedDefinition(key: string) {
  return NEED_BY_KEY.get(key);
}

export function isNeedKey(key: string): key is NeedKey {
  return NEED_BY_KEY.has(key);
}

/**
 * كل احتياج مع مجالاته — جاهزة لبذر جدول DomainNeed ولواجهة "خريطة الحياة".
 * تُبنى عكسيًا من نفس الخريطة، فلا توجد نسخة ثانية تتعارض معها.
 */
export const NEED_DOMAINS = NEEDS.map((need) => ({
  need: need.key,
  domains: DOMAINS.filter((domain) =>
    DOMAIN_NEEDS[domain.key].some((entry) => entry.need === need.key),
  ).map((domain) => ({
    key: domain.key,
    name: domain.name,
    weight:
      DOMAIN_NEEDS[domain.key].find((entry) => entry.need === need.key)
        ?.weight ?? 1,
  })),
}));
