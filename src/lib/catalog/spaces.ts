import type { DomainKey } from "./domains";
import type { NeedKey } from "./needs";

/**
 * المساحات الست — الطبقة الثالثة في معمارية Human Life OS.
 * كل مساحة بيئة مكتملة بذاتها، لا مجرد تبويب لمهام.
 */
export type SpaceKey =
  "spirit" | "growth" | "work" | "life" | "social" | "health";

export type PackAccent = "emerald" | "gold" | "sky" | "royal";

/**
 * أنواع عناصر الحزمة. النوع يحدد ماذا يُنسخ عند التفعيل:
 * task → مهمة، habit → عادة، tool → أداة داخل المساحة، goal → هدف.
 */
export type PackItemKind = "task" | "habit" | "tool" | "goal";

export interface PackItem {
  kind: PackItemKind;
  title: string;
  detail: string;
  domainKey: DomainKey;
  /** وقت مقترح داخل اليوم — يُستخدم لاحقًا في الجدولة الذكية. */
  when?: "morning" | "afternoon" | "evening" | "anytime";
}

export interface LifePack {
  key: string;
  spaceKey: SpaceKey;
  name: string;
  tagline: string;
  description: string;
  accent: PackAccent;
  icon: PackIconKey;
  /** إيقاع الحزمة كما يظهر على البطاقة. */
  rhythm: string;
  /** دقائق يومية تقديرية — تُستخدم في شريط التوازن. */
  minutes: number;
  items: readonly PackItem[];
  needKeys: readonly NeedKey[];
  domainKeys: readonly DomainKey[];
  /** وسم اختياري: «الأكثر اختيارًا» أو «بداية سهلة». */
  badge?: string;
}

export interface MasterSpace {
  key: SpaceKey;
  name: string;
  subtitle: string;
  description: string;
  icon: SpaceIconKey;
  accent: PackAccent;
  domainKeys: readonly DomainKey[];
}

export type SpaceIconKey =
  "spirit" | "growth" | "work" | "life" | "social" | "health";

export type PackIconKey =
  | "quran"
  | "athkar"
  | "reading"
  | "semester"
  | "skill"
  | "research"
  | "workweek"
  | "launch"
  | "focus"
  | "budget"
  | "home"
  | "travel"
  | "kinship"
  | "connections"
  | "event"
  | "workout"
  | "sleep"
  | "fuel";

export const MASTER_SPACES = [
  {
    key: "spirit",
    name: "الروح والنفس",
    subtitle: "سكينة اليوم",
    description:
      "القرآن والأذكار والعادات الروحية التي تمنح يومك مركزه قبل أن يبدأ الضجيج.",
    icon: "spirit",
    accent: "royal",
    domainKeys: ["faith", "self", "mental", "reading", "habits"],
  },
  {
    key: "growth",
    name: "النمو والتعلم",
    subtitle: "نسختك القادمة",
    description:
      "مسار دراسي، مهارة جديدة، أو بحث معرفي — كل شيء يبدأ بحزمة جاهزة لا بصفحة فارغة.",
    icon: "growth",
    accent: "sky",
    domainKeys: ["study", "learning", "reading", "knowledge", "goals"],
  },
  {
    key: "work",
    name: "العمل والإنتاجية",
    subtitle: "إيقاع منتِج بلا احتراق",
    description:
      "أسبوع عمل هادئ، إطلاق مشروع، وجلسات تركيز عميق تحمي طاقتك من التشتت.",
    icon: "work",
    accent: "gold",
    domainKeys: ["work", "projects", "time", "goals", "communication"],
  },
  {
    key: "life",
    name: "الحياة اليومية",
    subtitle: "بيتك ومالك ورحلاتك",
    description:
      "ميزانية واضحة، بيت مرتب على مهل، وسفر بلا قلق — التفاصيل الصغيرة التي تحمل الحياة.",
    icon: "life",
    accent: "emerald",
    domainKeys: ["finance", "purchases", "family", "property", "travel"],
  },
  {
    key: "social",
    name: "العلاقات",
    subtitle: "قريبون وإن لم نتكلم كل يوم",
    description:
      "صلة الأرحام، متابعة الأصدقاء، والمناسبات التي تصنع ذاكرة — دون أن تنسى أحدًا.",
    icon: "social",
    accent: "gold",
    domainKeys: ["relationships", "communication", "family", "leisure"],
  },
  {
    key: "health",
    name: "الصحة والتوازن",
    subtitle: "الطاقة التي تشغّل كل شيء",
    description:
      "حركة صباحية، نوم أعمق، ووقود وترطيب — رعاية هادئة للجسد والنفس.",
    icon: "health",
    accent: "emerald",
    domainKeys: ["health", "mental", "habits", "leisure"],
  },
] as const satisfies readonly MasterSpace[];

export const PACKS = [
  /* ------------------------------- الروح والنفس ------------------------------- */
  {
    key: "quran-daily",
    spaceKey: "spirit",
    name: "ورد القرآن اليومي",
    tagline: "صفحة واحدة تُنير اليوم",
    description:
      "حزمة تحوّل القراءة من نية مؤجلة إلى عادة صغيرة ثابتة، مع متتبّع يذكّرك بموضعك.",
    accent: "royal",
    icon: "quran",
    rhythm: "يومي",
    minutes: 15,
    badge: "الأكثر اختيارًا",
    items: [
      {
        kind: "habit",
        title: "قراءة صفحة بعد الفجر",
        detail: "صفحة واحدة فقط، بلا عجلة ولا ضغط على نفسك.",
        domainKey: "faith",
        when: "morning",
      },
      {
        kind: "goal",
        title: "ختم المصحف في ٦ أشهر",
        detail: "صفحة يوميًا تقطع الطريق كاملًا دون اندفاع.",
        domainKey: "faith",
      },
      {
        kind: "tool",
        title: "متتبّع الختمة",
        detail: "الجزء الحالي، الصفحة التالية، وعدد الأيام المتبقية.",
        domainKey: "reading",
      },
      {
        kind: "task",
        title: "تسجيل وقفة تدبّر واحدة",
        detail: "سطر تكتبه عن آية لامستك اليوم.",
        domainKey: "faith",
        when: "evening",
      },
    ],
    needKeys: ["meaning", "legacy"],
    domainKeys: ["faith", "reading", "habits"],
  },
  {
    key: "athkar-fortress",
    spaceKey: "spirit",
    name: "حصن الأذكار",
    tagline: "بداية ونهاية محفوظتان",
    description:
      "أذكار الصباح والمساء في حلقتين قصيرتين، مع موضع محفوظ لكل ذكر حتى لا تبدأ من أول القائمة.",
    accent: "royal",
    icon: "athkar",
    rhythm: "يومي",
    minutes: 8,
    items: [
      {
        kind: "habit",
        title: "أذكار الصباح بعد الفجر",
        detail: "ثماني دقائق قبل أن يبدأ الهاتف بالكلام.",
        domainKey: "faith",
        when: "morning",
      },
      {
        kind: "habit",
        title: "أذكار المساء قبل النوم",
        detail: "ختام هادئ ليومك، بلا شاشة.",
        domainKey: "faith",
        when: "evening",
      },
      {
        kind: "tool",
        title: "مسبحة العدّ",
        detail: "عدّ محلي يعمل دون إنترنت ويحفظ موضعك.",
        domainKey: "faith",
      },
      {
        kind: "task",
        title: "دعاء واحد مكتوب",
        detail: "اكتب ما تتمنى أن يُستجاب له هذا الأسبوع.",
        domainKey: "mental",
        when: "anytime",
      },
    ],
    needKeys: ["meaning", "health"],
    domainKeys: ["faith", "habits", "mental"],
  },
  {
    key: "calm-reading",
    spaceKey: "spirit",
    name: "قراءة عميقة بهدوء",
    tagline: "كتاب واحد، أثر واحد",
    description:
      "لا قائمة قراءة طويلة. كتاب واحد، عشرون دقيقة، وفكرة واحدة تُسجَّل كل يوم.",
    accent: "sky",
    icon: "reading",
    rhythm: "يومي",
    minutes: 20,
    items: [
      {
        kind: "habit",
        title: "٢٠ دقيقة قراءة بلا هاتف",
        detail: "نفس التوقيت كل يوم، حتى يصبح المكان عادة.",
        domainKey: "reading",
        when: "evening",
      },
      {
        kind: "tool",
        title: "سجل الاقتباسات",
        detail: "احفظ السطر الذي أوقفك، مع رقم الصفحة.",
        domainKey: "knowledge",
      },
      {
        kind: "task",
        title: "تلخيص الفصل في ٣ أسطر",
        detail: "إن لم تلخّصه، فأنت لم تقرأه بعد.",
        domainKey: "knowledge",
      },
      {
        kind: "task",
        title: "اختر الكتاب التالي مسبقًا",
        detail: "قرار واحد في نهاية كل كتاب يمنع فراغ ما بعده.",
        domainKey: "reading",
      },
    ],
    needKeys: ["growth", "meaning"],
    domainKeys: ["reading", "knowledge", "learning"],
  },

  /* ------------------------------- النمو والتعلم ------------------------------ */
  {
    key: "semester-launch",
    spaceKey: "growth",
    name: "انطلاقة الفصل الدراسي",
    tagline: "الفصل كله في صفحة واحدة",
    description:
      "أسبوع أول مرتب: محاضرات، واجبات، وجلسة مراجعة أسبوعية — قبل أن تتراكم التفاصيل.",
    accent: "sky",
    icon: "semester",
    rhythm: "أسبوعي",
    minutes: 45,
    badge: "بداية سهلة",
    items: [
      {
        kind: "task",
        title: "أدخل جدول المحاضرات كاملًا",
        detail: "كل محاضرة في مكانها، مع القاعة والوقت.",
        domainKey: "study",
        when: "morning",
      },
      {
        kind: "habit",
        title: "مراجعة سريعة بعد كل محاضرة",
        detail: "عشر دقائق تُغني عن ليلة كاملة قبل الاختبار.",
        domainKey: "study",
        when: "afternoon",
      },
      {
        kind: "task",
        title: "أضف مواعيد التسليم في التقويم",
        detail: "التسليمات المبكرة تحمي درجاتك من الزحام.",
        domainKey: "time",
      },
      {
        kind: "goal",
        title: "معدل الفصل المستهدف",
        detail: "اكتب الرقم الذي تسعى إليه، ثم خطوة واحدة نحوه.",
        domainKey: "goals",
      },
    ],
    needKeys: ["growth", "achievement"],
    domainKeys: ["study", "time", "goals"],
  },
  {
    key: "skill-30",
    spaceKey: "growth",
    name: "مهارة في ٣٠ يومًا",
    tagline: "تعلّم بالممارسة لا بالمشاهدة",
    description:
      "مسار واحد، تمرين يومي صغير، ومراجعة أسبوعية تُظهر لك أنك تتقدم فعلًا.",
    accent: "sky",
    icon: "skill",
    rhythm: "يومي",
    minutes: 30,
    items: [
      {
        kind: "goal",
        title: "مشروع صغير يُثبت المهارة",
        detail: "اختر ما تريد أن تبنيه في نهاية الثلاثين يومًا.",
        domainKey: "goals",
      },
      {
        kind: "habit",
        title: "٣٠ دقيقة ممارسة موجهة",
        detail: "تمرين صغير يوميًا، لا فيديو تعليمي فقط.",
        domainKey: "learning",
        when: "anytime",
      },
      {
        kind: "tool",
        title: "سجل التمارين",
        detail: "ما مارسسته، وكم استغرق، وأين تعثّرت.",
        domainKey: "knowledge",
      },
      {
        kind: "task",
        title: "مراجعة أسبوعية قصيرة",
        detail: "كل جمعة: ماذا تحسّن؟ وما الخطوة القادمة؟",
        domainKey: "learning",
        when: "evening",
      },
    ],
    needKeys: ["growth", "achievement", "autonomy"],
    domainKeys: ["learning", "knowledge", "goals"],
  },
  {
    key: "research-lab",
    spaceKey: "growth",
    name: "مختبر الباحث",
    tagline: "من فكرة غامضة إلى هيكل واضح",
    description:
      "حزمة للبحث والكتابة: سؤال البحث، مصادر مرتبة، ومسودة أولى لا تحتاج كمالًا.",
    accent: "royal",
    icon: "research",
    rhythm: "أسبوعي",
    minutes: 40,
    items: [
      {
        kind: "task",
        title: "صياغة سؤال البحث في سطر",
        detail: "سؤال واحد واضح أفضل من عنوان طويل.",
        domainKey: "knowledge",
      },
      {
        kind: "tool",
        title: "مكتبة المصادر",
        detail: "روابط، ملفات، وملاحظات في مكان واحد.",
        domainKey: "knowledge",
      },
      {
        kind: "habit",
        title: "قراءة مصدر واحد يوميًا",
        detail: "مع ملاحظة واحدة مكتوبة قبل إغلاقه.",
        domainKey: "reading",
        when: "anytime",
      },
      {
        kind: "task",
        title: "مسودة أولى غير كاملة",
        detail: "اكتبها دون تحرير؛ التحرير مرحلة أخرى.",
        domainKey: "projects",
      },
    ],
    needKeys: ["growth", "contribution"],
    domainKeys: ["knowledge", "reading", "projects"],
  },

  /* ------------------------------ العمل والإنتاجية ---------------------------- */
  {
    key: "calm-workweek",
    spaceKey: "work",
    name: "أسبوع عمل هادئ",
    tagline: "أقل ضجيجًا، أكثر إنجازًا",
    description:
      "حزمة تبدأ الأسبوع بخطة واضحة وتنتهي بمراجعة قصيرة، مع حدود تحمي وقتك.",
    accent: "gold",
    icon: "workweek",
    rhythm: "أسبوعي",
    minutes: 25,
    badge: "الأكثر اختيارًا",
    items: [
      {
        kind: "task",
        title: "خطة الأسبوع في ١٥ دقيقة",
        detail: "ثلاث نتائج فقط تريد تحقيقها هذا الأسبوع.",
        domainKey: "time",
        when: "morning",
      },
      {
        kind: "habit",
        title: "إغلاق يوم العمل بترتيب",
        detail: "راجع ما تم، واكتب أول خطوة للغد.",
        domainKey: "work",
        when: "evening",
      },
      {
        kind: "tool",
        title: "حدود التركيز",
        detail: "فترتان محميتان يوميًا بلا اجتماعات.",
        domainKey: "time",
      },
      {
        kind: "task",
        title: "مراجعة الجمعة",
        detail: "ما نجح؟ ما يحتاج قرارًا؟ وما نؤجله براحة؟",
        domainKey: "work",
        when: "evening",
      },
    ],
    needKeys: ["achievement", "autonomy"],
    domainKeys: ["work", "time", "goals"],
  },
  {
    key: "product-launch",
    spaceKey: "work",
    name: "إطلاق منتج تقني",
    tagline: "من فكرة إلى رابط حي",
    description:
      "مراحل إطلاق صغيرة: نطاق واضح، نسخة قابلة للاستخدام، ثم إطلاق هادئ ومتابعة.",
    accent: "sky",
    icon: "launch",
    rhythm: "مرة واحدة",
    minutes: 60,
    items: [
      {
        kind: "goal",
        title: "نسخة أولى قابلة للاستخدام",
        detail: "ما الحد الأدنى الذي يجعلها مفيدة فعلًا؟",
        domainKey: "projects",
      },
      {
        kind: "task",
        title: "تحديد نطاق الإصدار الأول",
        detail: "اكتب ما لن تبنيه الآن — القرار الأهم.",
        domainKey: "projects",
      },
      {
        kind: "tool",
        title: "لوحة المراحل",
        detail: "ثلاثة أعمدة: الآن، بعدها، لاحقًا.",
        domainKey: "projects",
      },
      {
        kind: "habit",
        title: "تقدّم يومي ملموس",
        detail: "شيّء واحد يعمل في نهاية كل يوم.",
        domainKey: "work",
        when: "anytime",
      },
    ],
    needKeys: ["achievement", "contribution", "growth"],
    domainKeys: ["projects", "work", "digital"],
  },
  {
    key: "deep-focus",
    spaceKey: "work",
    name: "جلسات التركيز العميق",
    tagline: "٤٥ دقيقة لا يلمسها أحد",
    description:
      "مؤقت بومودورو، مهمة واحدة، وقائمة تشتيت تُفرَّغ قبل البدء — ثم راحة حقيقية.",
    accent: "royal",
    icon: "focus",
    rhythm: "يومي",
    minutes: 50,
    items: [
      {
        kind: "tool",
        title: "مؤقت التركيز",
        detail: "٢٥ دقيقة عمل، ٥ راحة، مع عدّاد للجلسات.",
        domainKey: "time",
      },
      {
        kind: "habit",
        title: "مهمة واحدة قبل الهاتف",
        detail: "لا تفتح التطبيقات قبل أول جلسة.",
        domainKey: "work",
        when: "morning",
      },
      {
        kind: "task",
        title: "قائمة التشتيت",
        detail: "كل ما يخطر ببالك يُكتب ليُقرأ لاحقًا.",
        domainKey: "mental",
      },
      {
        kind: "task",
        title: "راحة بلا شاشة",
        detail: "خمس دقائق قيام وحركة وماء.",
        domainKey: "health",
        when: "afternoon",
      },
    ],
    needKeys: ["achievement", "autonomy", "health"],
    domainKeys: ["time", "work", "mental"],
  },

  /* ------------------------------ الحياة اليومية ------------------------------ */
  {
    key: "monthly-budget",
    spaceKey: "life",
    name: "ميزانية الشهر الواضحة",
    tagline: "اعرف أين يذهب مالك",
    description:
      "حزمة المال الأساسية: دخل، مصروفات ثابتة، اشتراكات، ومساحة ادخار صغيرة لا تختفي.",
    accent: "emerald",
    icon: "budget",
    rhythm: "شهري",
    minutes: 20,
    items: [
      {
        kind: "task",
        title: "تسجيل الدخل المتوقع",
        detail: "الرقم الواضح ينهي القلق الغامض.",
        domainKey: "finance",
      },
      {
        kind: "tool",
        title: "متتبّع المصروفات",
        detail: "تصنيف بسيط: ثابت، متغير، وادخار.",
        domainKey: "finance",
      },
      {
        kind: "task",
        title: "جرد الاشتراكات",
        detail: "ألغِ اشتراكًا واحدًا لم تستخدمه منذ شهرين.",
        domainKey: "purchases",
      },
      {
        kind: "habit",
        title: "مراجعة مالية أسبوعية",
        detail: "عشر دقائق كل سبت، بلا محاسبة قاسية.",
        domainKey: "finance",
        when: "anytime",
      },
    ],
    needKeys: ["safety", "autonomy"],
    domainKeys: ["finance", "purchases"],
  },
  {
    key: "calm-home",
    spaceKey: "life",
    name: "بيت على مهل",
    tagline: "منزل يخدمك لا يستهلكك",
    description:
      "روتين منزلي خفيف: مهمة واحدة كل يوم، صيانة دورية، وقائمة مشتريات ذكية.",
    accent: "emerald",
    icon: "home",
    rhythm: "يومي",
    minutes: 15,
    items: [
      {
        kind: "habit",
        title: "١٥ دقيقة ترتيب واحدة",
        detail: "منطقة واحدة فقط كل يوم — لا البيت كله.",
        domainKey: "family",
        when: "anytime",
      },
      {
        kind: "tool",
        title: "قائمة المنزل",
        detail: "مشتريات وصيانة، مع تذكير شهري.",
        domainKey: "property",
      },
      {
        kind: "task",
        title: "صيانة الشهر القادم",
        detail: "فلتر، لمبة، أو شيء آخر تأجله دائمًا.",
        domainKey: "property",
      },
      {
        kind: "goal",
        title: "زاوية في البيت تحبها",
        detail: "مكان صغير مرتب يمنحك هدوءًا كل يوم.",
        domainKey: "family",
      },
    ],
    needKeys: ["safety", "autonomy"],
    domainKeys: ["family", "property", "purchases"],
  },
  {
    key: "calm-travel",
    spaceKey: "life",
    name: "رحلة بلا قلق",
    tagline: "كل شيء في مكانه قبل الحقيبة",
    description:
      "قبل السفر: وثائق، حجوزات، ميزانية، وقائمة تجهيز — بترتيب يمنع مفاجآت المطار.",
    accent: "sky",
    icon: "travel",
    rhythm: "مرة واحدة",
    minutes: 30,
    items: [
      {
        kind: "task",
        title: "ملف الرحلة",
        detail: "جواز، تأشيرة، تأمين، ونسخ رقمية.",
        domainKey: "travel",
      },
      {
        kind: "tool",
        title: "حجوزات ومواعيد",
        detail: "طيران، فندق، ومواصلات في خط زمني واحد.",
        domainKey: "travel",
      },
      {
        kind: "task",
        title: "ميزانية الرحلة",
        detail: "سقف واضح، مع هامش للطوارئ.",
        domainKey: "finance",
      },
      {
        kind: "task",
        title: "قائمة الحقيبة",
        detail: "جهّزها قبل يوم، لا في ليلة السفر.",
        domainKey: "travel",
        when: "evening",
      },
    ],
    needKeys: ["autonomy", "safety"],
    domainKeys: ["travel", "finance", "purchases"],
  },

  /* -------------------------------- العلاقات -------------------------------- */
  {
    key: "kinship",
    spaceKey: "social",
    name: "صلة الأرحام",
    tagline: "مكالمة واحدة تُبقي القلب قريبًا",
    description:
      "حزمة تمنع «سأتصل بهم لاحقًا»: مواعيد تواصل خفيفة، ومواضيع لمتابعة أحوالهم.",
    accent: "gold",
    icon: "kinship",
    rhythm: "أسبوعي",
    minutes: 10,
    items: [
      {
        kind: "tool",
        title: "سجل التواصل",
        detail: "من اتصلت به، ومتى، وما وعدته.",
        domainKey: "communication",
      },
      {
        kind: "habit",
        title: "مكالمة قريب واحدة أسبوعيًا",
        detail: "عشر دقائق تكفي، النية أهم من المدة.",
        domainKey: "relationships",
        when: "evening",
      },
      {
        kind: "task",
        title: "زيارة واحدة هذا الشهر",
        detail: "حدّد اليوم الآن، لا حين تفرغ.",
        domainKey: "family",
      },
      {
        kind: "task",
        title: "متابعة وعد قديم",
        detail: "شيء قلت إنك ستفعله ولم تفعله بعد.",
        domainKey: "relationships",
      },
    ],
    needKeys: ["belonging", "contribution"],
    domainKeys: ["relationships", "communication", "family"],
  },
  {
    key: "warm-week",
    spaceKey: "social",
    name: "أسبوع تواصل دافئ",
    tagline: "لا أحد يختفي من حياتك بالخطأ",
    description:
      "ثلاث لمسات صغيرة أسبوعيًا: رسالة، اتصال، ولقاء — بدون التزام ثقيل.",
    accent: "gold",
    icon: "connections",
    rhythm: "أسبوعي",
    minutes: 10,
    items: [
      {
        kind: "task",
        title: "اختر ثلاثة أشخاص",
        detail: "من افتقدته ولم تسأل عنه منذ زمن؟",
        domainKey: "relationships",
      },
      {
        kind: "habit",
        title: "رسالة قصيرة صادقة",
        detail: "لا مناسبة مطلوبة؛ «تذكرتك» تكفي.",
        domainKey: "communication",
        when: "anytime",
      },
      {
        kind: "tool",
        title: "تذكير المتابعات",
        detail: "من وعدته بشيء؟ ومن ينتظر ردك؟",
        domainKey: "communication",
      },
      {
        kind: "task",
        title: "لقاء واحد بلا شاشات",
        detail: "قهوة أو مشي — الحضور الكامل هو الهدية.",
        domainKey: "leisure",
      },
    ],
    needKeys: ["belonging", "esteem"],
    domainKeys: ["relationships", "communication", "leisure"],
  },
  {
    key: "family-event",
    spaceKey: "social",
    name: "مناسبة عائلية لا تُنسى",
    tagline: "التفاصيل الصغيرة تصنع الذكرى",
    description:
      "خطة مناسبة عائلية: قائمة الضيوف، المهام الموزعة، واللحظة التي تريد التقاطها.",
    accent: "royal",
    icon: "event",
    rhythm: "مرة واحدة",
    minutes: 35,
    items: [
      {
        kind: "task",
        title: "قائمة الضيوف والاعتذارات",
        detail: "من نريد حضوره فعلًا؟ لا القائمة الطويلة.",
        domainKey: "family",
      },
      {
        kind: "tool",
        title: "توزيع المهام",
        detail: "لا تحمل كل شيء وحدك — وزّع بوضوح.",
        domainKey: "family",
      },
      {
        kind: "task",
        title: "لحظة تستحق التصوير",
        detail: "اختر ما تريد أن تتذكره بعد سنوات.",
        domainKey: "family",
      },
      {
        kind: "task",
        title: "شكر من ساعد",
        detail: "رسالة قصيرة بعد المناسبة — أثرها يبقى.",
        domainKey: "communication",
        when: "evening",
      },
    ],
    needKeys: ["belonging", "legacy"],
    domainKeys: ["family", "relationships", "communication"],
  },

  /* ------------------------------ الصحة والتوازن ------------------------------ */
  {
    key: "morning-move",
    spaceKey: "health",
    name: "صباح يتحرك",
    tagline: "عشر دقائق تكفي للبدء",
    description:
      "حركة صباحية خفيفة، ماء قبل القهوة، وتمدد قصير — بلا أرقام مخيفة ولا صالات.",
    accent: "emerald",
    icon: "workout",
    rhythm: "يومي",
    minutes: 12,
    badge: "بداية سهلة",
    items: [
      {
        kind: "habit",
        title: "تمدد عشر دقائق",
        detail: "قبل الهاتف، وقبل أي شيء آخر.",
        domainKey: "health",
        when: "morning",
      },
      {
        kind: "tool",
        title: "سجل الحركة",
        detail: "نوع الحركة والمدة، بلا مقارنة بأحد.",
        domainKey: "health",
      },
      {
        kind: "habit",
        title: "كوب ماء أولًا",
        detail: "قبل القهوة — أبسط عادة وأكثرها أثرًا.",
        domainKey: "health",
        when: "morning",
      },
      {
        kind: "goal",
        title: "ثلاث حركات أسبوعيًا",
        detail: "هدف صغير يمكن تحقيقه حتى في أسبوع مزدحم.",
        domainKey: "health",
      },
    ],
    needKeys: ["health", "achievement"],
    domainKeys: ["health", "habits"],
  },
  {
    key: "deep-sleep",
    spaceKey: "health",
    name: "نوم أعمق",
    tagline: "الليل يبدأ قبل السرير",
    description:
      "روتين نوم هادئ: تخفيف الضوء، تفريغ الذهن، ووقت ثابت للاستيقاظ — دون صرامة.",
    accent: "royal",
    icon: "sleep",
    rhythm: "يومي",
    minutes: 20,
    items: [
      {
        kind: "habit",
        title: "إغلاق الشاشات قبل النوم",
        detail: "ثلاثون دقيقة من الهدوء تصنع فرقًا واضحًا.",
        domainKey: "health",
        when: "evening",
      },
      {
        kind: "tool",
        title: "تفريغ الذهن",
        detail: "اكتب ما يقلقك قبل أن تحاول النوم.",
        domainKey: "mental",
        when: "evening",
      },
      {
        kind: "task",
        title: "وقت استيقاظ ثابت",
        detail: "أقوى من وقت النوم نفسه.",
        domainKey: "health",
        when: "morning",
      },
      {
        kind: "habit",
        title: "مراجعة نوم الأسبوع",
        detail: "ليلتان جيدتان تكفيان للبدء، لا سبع.",
        domainKey: "mental",
        when: "anytime",
      },
    ],
    needKeys: ["health", "autonomy"],
    domainKeys: ["health", "mental", "habits"],
  },
  {
    key: "fuel-hydrate",
    spaceKey: "health",
    name: "وقود وترطيب",
    tagline: "جسدك يحتاج البسيط لا المعقّد",
    description:
      "ماء، وجبة حقيقية، وفاكهة واحدة — تتبّع خفيف بلا حسابات سعرات مرهقة.",
    accent: "sky",
    icon: "fuel",
    rhythm: "يومي",
    minutes: 10,
    items: [
      {
        kind: "tool",
        title: "عدّاد الماء",
        detail: "هدفك اليومي، مع لمسة واحدة للتسجيل.",
        domainKey: "health",
      },
      {
        kind: "habit",
        title: "وجبة واحدة مطبوخة",
        detail: "لا نظام غذائي كامل؛ وجبة واحدة تكفي.",
        domainKey: "health",
        when: "afternoon",
      },
      {
        kind: "task",
        title: "قائمة تسوق صحية قصيرة",
        detail: "خمسة عناصر فقط، حتى لا تتحول لخطة معقدة.",
        domainKey: "purchases",
      },
      {
        kind: "goal",
        title: "أسبوع بلا وجبات متأخرة",
        detail: "هدف مؤقت وقابل للقياس، ثم نراجع بهدوء.",
        domainKey: "health",
      },
    ],
    needKeys: ["health", "safety"],
    domainKeys: ["health", "purchases", "habits"],
  },
] as const satisfies readonly LifePack[];

export type PackKey = (typeof PACKS)[number]["key"];

export const SPACE_BY_KEY: ReadonlyMap<string, MasterSpace> = new Map(
  MASTER_SPACES.map((space) => [space.key, space] as const),
);

export const PACK_BY_KEY: ReadonlyMap<string, LifePack> = new Map(
  PACKS.map((pack) => [pack.key, pack] as const),
);

export const PACK_ACCENT_HEX: Record<PackAccent, string> = {
  emerald: "#10B981",
  gold: "#F59E0B",
  sky: "#3B82F6",
  royal: "#8B5CF6",
};

export function getPacksForSpace(spaceKey: SpaceKey): readonly LifePack[] {
  return PACKS.filter((pack) => pack.spaceKey === spaceKey);
}

export function getPack(key: string): LifePack | undefined {
  return PACK_BY_KEY.get(key);
}

export function isSpaceKey(key: string): key is SpaceKey {
  return SPACE_BY_KEY.has(key);
}

/** مجموع الخطوات الجاهزة في الحزمة — يظهر على البطاقة دون عدّ يدوي. */
export function packStepCount(pack: LifePack): number {
  return pack.items.length;
}
