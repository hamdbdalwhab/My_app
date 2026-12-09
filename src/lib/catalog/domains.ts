export const DOMAIN_GROUPS = [
  { key: "faith-self", name: "الإيمان والذات" },
  { key: "time-organization", name: "الوقت والتنظيم" },
  { key: "learning-work", name: "التعلم والعمل" },
  { key: "life-relationships", name: "الحياة والعلاقات" },
  { key: "money-property", name: "المال والممتلكات" },
  { key: "future-legacy", name: "المستقبل والأثر" },
] as const;

export type DomainGroupKey = (typeof DOMAIN_GROUPS)[number]["key"];

export type DomainDefinition = {
  key: string;
  name: string;
  description: string;
  group: DomainGroupKey;
  order: number;
};

export const DOMAINS = [
  {
    key: "faith",
    name: "الحياة الإيمانية",
    description: "العبادات، القرآن، الأذكار، العلم الشرعي، والأخلاق.",
    group: "faith-self",
    order: 1,
  },
  {
    key: "self",
    name: "النفس والشخصية",
    description: "فهم الذات، القيم، الشخصية، نقاط القوة، والميول.",
    group: "faith-self",
    order: 2,
  },
  {
    key: "time",
    name: "الحياة اليومية والوقت",
    description: "المواعيد، الالتزامات، الجداول، وإدارة اليوم والروتين.",
    group: "time-organization",
    order: 3,
  },
  {
    key: "goals",
    name: "الأهداف والتخطيط",
    description: "الرؤية الشخصية، الأهداف، الخطط، والأولويات.",
    group: "time-organization",
    order: 4,
  },
  {
    key: "habits",
    name: "العادات وتغيير السلوك",
    description: "بناء العادات، الاستمرارية، والتعافي من التعثر.",
    group: "time-organization",
    order: 5,
  },
  {
    key: "health",
    name: "الصحة الجسدية",
    description: "العناية الشخصية، النشاط، النوم، والمواعيد الصحية.",
    group: "life-relationships",
    order: 6,
  },
  {
    key: "mental",
    name: "الصحة النفسية والتوازن",
    description: "الوعي العاطفي، الضغوط، والتوازن والرفاه النفسي.",
    group: "faith-self",
    order: 7,
  },
  {
    key: "study",
    name: "الدراسة والتحصيل",
    description: "المقررات، المحاضرات، الواجبات، والاختبارات.",
    group: "learning-work",
    order: 8,
  },
  {
    key: "learning",
    name: "التعلم والمهارات",
    description: "المسارات التعليمية، الدورات، والمهارات والتدريب.",
    group: "learning-work",
    order: 9,
  },
  {
    key: "reading",
    name: "القراءة والثقافة",
    description: "الكتب، المكتبات، القراءة، والملخصات والأفكار.",
    group: "learning-work",
    order: 10,
  },
  {
    key: "work",
    name: "العمل والمسار المهني",
    description: "الوظائف، المهام، التطور المهني، والإنجازات.",
    group: "learning-work",
    order: 11,
  },
  {
    key: "projects",
    name: "المشاريع وريادة الأعمال",
    description: "إدارة المشاريع، الفرق، المراحل، والموارد والقرارات.",
    group: "learning-work",
    order: 12,
  },
  {
    key: "finance",
    name: "المال الشخصي",
    description: "الدخل، المصروفات، الميزانيات، والادخار والالتزامات.",
    group: "money-property",
    order: 13,
  },
  {
    key: "purchases",
    name: "المشتريات والاستهلاك",
    description: "قوائم الاحتياجات، المشتريات، والاشتراكات والضمانات.",
    group: "money-property",
    order: 14,
  },
  {
    key: "family",
    name: "الأسرة والمنزل",
    description: "المسؤوليات المنزلية، شؤون الأسرة، والتخطيط والاحتياجات.",
    group: "life-relationships",
    order: 15,
  },
  {
    key: "relationships",
    name: "العلاقات الإنسانية",
    description: "الأهل، الأصدقاء، الزملاء، والالتزامات والمناسبات.",
    group: "life-relationships",
    order: 16,
  },
  {
    key: "communication",
    name: "التواصل والمراسلات",
    description: "المحادثات، الرسائل، الاتصالات، والمتابعات والوعود.",
    group: "life-relationships",
    order: 17,
  },
  {
    key: "property",
    name: "الممتلكات والوثائق",
    description: "الأصول، الممتلكات، المستندات، والصيانة والتجديدات.",
    group: "money-property",
    order: 18,
  },
  {
    key: "digital",
    name: "الحياة الرقمية والأمن",
    description: "الحسابات، الملفات، الأجهزة، وكلمات المرور والأمان.",
    group: "money-property",
    order: 19,
  },
  {
    key: "knowledge",
    name: "المعرفة والذاكرة",
    description: "الملاحظات، الأفكار، القرارات، والتجارب والمعلومات.",
    group: "learning-work",
    order: 20,
  },
  {
    key: "travel",
    name: "السفر والتنقل",
    description: "الرحلات، الحجوزات، الوثائق، والخطط والميزانيات.",
    group: "life-relationships",
    order: 21,
  },
  {
    key: "leisure",
    name: "الترفيه وجودة الحياة",
    description: "الهوايات، الأنشطة، الاستجمام، والتجارب.",
    group: "life-relationships",
    order: 22,
  },
  {
    key: "emergencies",
    name: "الأزمات والطوارئ",
    description: "الاستعداد، جهات الاتصال، وخطط الطوارئ والاحتياجات العاجلة.",
    group: "future-legacy",
    order: 23,
  },
  {
    key: "identity",
    name: "الهوية والإنجازات والأثر",
    description: "السيرة الشخصية، الإنجازات، والأعمال والمساهمات.",
    group: "future-legacy",
    order: 24,
  },
  {
    key: "life-stages",
    name: "مراحل الحياة والمستقبل",
    description: "التحولات، الانتقالات، والاستعداد للمراحل القادمة.",
    group: "future-legacy",
    order: 25,
  },
] as const satisfies readonly DomainDefinition[];

export type DomainKey = (typeof DOMAINS)[number]["key"];

export const DOMAIN_BY_KEY = new Map<string, DomainDefinition>(
  DOMAINS.map((domain) => [domain.key, domain] as const),
);

export const ROLE_DOMAIN_KEYS = new Set<string>(
  DOMAINS.map((domain) => domain.key),
);

export function getDomainDefinition(key: string): DomainDefinition | undefined {
  return DOMAIN_BY_KEY.get(key);
}

export function isDomainKey(key: string): key is DomainKey {
  return DOMAIN_BY_KEY.has(key);
}

export function getDomainGroupName(group: DomainGroupKey): string {
  return DOMAIN_GROUPS.find((item) => item.key === group)?.name ?? group;
}
