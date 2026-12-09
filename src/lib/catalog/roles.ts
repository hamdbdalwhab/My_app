import type { DomainKey } from "./domains";

export type RoleIconKey =
  | "student"
  | "teacher"
  | "developer"
  | "employee"
  | "entrepreneur"
  | "researcher"
  | "parent"
  | "hobbyist"
  | "faith-seeker";

export type RoleDefinition = {
  key: string;
  name: string;
  description: string;
  icon: RoleIconKey;
  domainKeys: readonly DomainKey[];
};

export const ROLES = [
  {
    key: "student",
    name: "طالب ومتعلم",
    description: "الدراسة، المقررات، والاختبارات وبناء المعرفة.",
    icon: "student",
    domainKeys: ["study", "learning", "reading", "time", "goals", "knowledge"],
  },
  {
    key: "teacher",
    name: "معلم وأكاديمي",
    description: "إعداد الدروس، إدارة الفصول، والأبحاث والتقييم.",
    icon: "teacher",
    domainKeys: [
      "work",
      "study",
      "reading",
      "time",
      "communication",
      "knowledge",
    ],
  },
  {
    key: "developer",
    name: "مطور ومهندس",
    description: "المشاريع التقنية، التعلم المستمر، والبناء والإصدار.",
    icon: "developer",
    domainKeys: [
      "work",
      "projects",
      "learning",
      "knowledge",
      "time",
      "digital",
    ],
  },
  {
    key: "employee",
    name: "موظف ومهني",
    description: "المسؤوليات الوظيفية، التطور، والتوازن بين العمل والحياة.",
    icon: "employee",
    domainKeys: ["work", "time", "finance", "communication", "goals", "health"],
  },
  {
    key: "entrepreneur",
    name: "رائد أعمال",
    description: "المشاريع، الفرق، العملاء، والموارد والقرارات.",
    icon: "entrepreneur",
    domainKeys: [
      "projects",
      "work",
      "finance",
      "communication",
      "goals",
      "relationships",
    ],
  },
  {
    key: "researcher",
    name: "باحث وقارئ",
    description: "الأبحاث، الكتب، المصادر، والأفكار والمشروعات المعرفية.",
    icon: "researcher",
    domainKeys: [
      "reading",
      "knowledge",
      "study",
      "learning",
      "time",
      "projects",
    ],
  },
  {
    key: "parent",
    name: "رب أسرة",
    description: "شؤون المنزل، المسؤوليات الأسرية، والميزانية والعلاقات.",
    icon: "parent",
    domainKeys: [
      "family",
      "relationships",
      "finance",
      "health",
      "time",
      "goals",
    ],
  },
  {
    key: "hobbyist",
    name: "صاحب اهتمامات",
    description: "الهوايات، السفر، الرياضة، وتنمية المواهب والتجارب.",
    icon: "hobbyist",
    domainKeys: [
      "leisure",
      "reading",
      "health",
      "travel",
      "learning",
      "relationships",
    ],
  },
  {
    key: "faith-seeker",
    name: "طالب علم شرعي",
    description: "العبادات، طلب العلم، القرآن، والأخلاق والأثر.",
    icon: "faith-seeker",
    domainKeys: ["faith", "reading", "learning", "time", "self", "knowledge"],
  },
] as const satisfies readonly RoleDefinition[];

export type RoleKey = (typeof ROLES)[number]["key"];

export const ROLE_BY_KEY = new Map<string, RoleDefinition>(
  ROLES.map((role) => [role.key, role] as const),
);

export function getRoleDefinition(key: string): RoleDefinition | undefined {
  return ROLE_BY_KEY.get(key);
}

export function isRoleKey(key: string): key is RoleKey {
  return ROLE_BY_KEY.has(key);
}
