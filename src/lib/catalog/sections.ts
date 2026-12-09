import type { DomainGroupKey, DomainKey } from "./domains";
import { DOMAINS } from "./domains";

/**
 * أقسام الحياة — كل قسم بيئة عمل قائمة بذاتها، لا مجرد تصنيف.
 * المساحات الجاهزة داخل كل قسم تُنسخ إلى حساب المستخدم عند أول زيارة،
 * ثم تصبح ملكًا له: يضيف ويعدّل ويحذف كما يناسب حياته.
 */
export type SectionKey = DomainKey | "habits-build" | "habits-leave";

export type SectionGroupKey = DomainGroupKey | "habits";

export type SectionAccent = "emerald" | "gold" | "sky" | "royal";

export type SectionSpaceKind = "check" | "counter" | "avoid";

export type SectionSpaceFrequency = "daily" | "weekly" | "monthly";

export type SectionTimeOfDay = "morning" | "afternoon" | "evening" | "anytime";

export type SectionIconKey =
  | "moon"
  | "user"
  | "clock"
  | "target"
  | "repeat"
  | "sprout"
  | "ban"
  | "heart"
  | "brain"
  | "graduation"
  | "lightbulb"
  | "book"
  | "briefcase"
  | "rocket"
  | "wallet"
  | "shopping"
  | "house"
  | "users"
  | "messages"
  | "file"
  | "shield"
  | "library"
  | "plane"
  | "gamepad"
  | "siren"
  | "badge"
  | "milestone";

export type SectionSpaceTemplate = {
  title: string;
  description: string;
  kind: SectionSpaceKind;
  frequency: SectionSpaceFrequency;
  targetValue: number;
  unit?: string;
  timeOfDay?: SectionTimeOfDay;
};

export type SectionDefinition = {
  key: SectionKey;
  name: string;
  description: string;
  group: SectionGroupKey;
  order: number;
  icon: SectionIconKey;
  domainKey: DomainKey;
  accent: SectionAccent;
  badge?: string;
  defaults: readonly SectionSpaceTemplate[];
};

export const SECTION_GROUPS = [
  { key: "faith-self", name: "الإيمان والنفس", order: 1 },
  { key: "time-organization", name: "الوقت والتنظيم", order: 2 },
  { key: "habits", name: "العادات وتغيير السلوك", order: 3 },
  { key: "learning-work", name: "العلم والعمل", order: 4 },
  { key: "life-relationships", name: "الحياة والعلاقات", order: 5 },
  { key: "money-property", name: "المال والممتلكات", order: 6 },
  { key: "future-legacy", name: "المستقبل والأثر", order: 7 },
] as const satisfies readonly {
  key: SectionGroupKey;
  name: string;
  order: number;
}[];

const DOMAIN_ICONS: Record<DomainKey, SectionIconKey> = {
  faith: "moon",
  self: "user",
  time: "clock",
  goals: "target",
  habits: "repeat",
  health: "heart",
  mental: "brain",
  study: "graduation",
  learning: "lightbulb",
  reading: "book",
  work: "briefcase",
  projects: "rocket",
  finance: "wallet",
  purchases: "shopping",
  family: "house",
  relationships: "users",
  communication: "messages",
  property: "file",
  digital: "shield",
  knowledge: "library",
  travel: "plane",
  leisure: "gamepad",
  emergencies: "siren",
  identity: "badge",
  "life-stages": "milestone",
};

const GROUP_ACCENTS: Record<SectionGroupKey, SectionAccent> = {
  "faith-self": "royal",
  "time-organization": "gold",
  habits: "emerald",
  "learning-work": "sky",
  "life-relationships": "emerald",
  "money-property": "gold",
  "future-legacy": "royal",
};

function check(
  title: string,
  description: string,
  frequency: SectionSpaceFrequency = "daily",
  timeOfDay: SectionTimeOfDay = "anytime",
): SectionSpaceTemplate {
  return {
    title,
    description,
    kind: "check",
    frequency,
    targetValue: 1,
    timeOfDay,
  };
}

function counter(
  title: string,
  description: string,
  targetValue: number,
  unit: string,
  frequency: SectionSpaceFrequency = "daily",
  timeOfDay: SectionTimeOfDay = "anytime",
): SectionSpaceTemplate {
  return {
    title,
    description,
    kind: "counter",
    frequency,
    targetValue,
    unit,
    timeOfDay,
  };
}

function avoid(
  title: string,
  description: string,
  frequency: SectionSpaceFrequency = "daily",
  timeOfDay: SectionTimeOfDay = "anytime",
): SectionSpaceTemplate {
  return {
    title,
    description,
    kind: "avoid",
    frequency,
    targetValue: 1,
    timeOfDay,
  };
}

const SECTION_DEFAULTS: Record<DomainKey, readonly SectionSpaceTemplate[]> = {
  faith: [
    counter(
      "الصلوات الخمس",
      "أداء الصلوات الخمس في وقتها، ركيزة اليوم الأولى.",
      5,
      "صلاة",
    ),
    counter(
      "السنن الرواتب",
      "اثنتا عشرة ركعة سنّة حول الفرائض، تُكمل اليوم.",
      12,
      "ركعة",
    ),
    counter(
      "أذكار الصباح والمساء",
      "حصنان يبدآن وينتهيان بهما يومك.",
      2,
      "وقت",
      "daily",
      "morning",
    ),
    counter(
      "الورد القرآني",
      "صفحة أو جزء أو مقدار ثابت تختاره لنفسك.",
      1,
      "ورد",
    ),
    check("قيام الليل", "ولو ركعتان؛ نفحة في آخر الليل.", "daily", "evening"),
    check("الصدقة", "صدقة صغيرة كل يوم، بابها لا يُغلق."),
    counter("الاستغفار", "مئة استغفار موزعة على اليوم، بقلب حاضر.", 100, "مرة"),
    counter("الصيام", "يومان في الأسبوع، أو ما تيسر لك.", 2, "يوم", "weekly"),
    check("بر الوالدين", "اتصال أو دعاء أو خدمة ولو صغيرة."),
    check("صلة الرحم", "مكالمة أو رسالة أو زيارة تُبقي القلب قريبًا.", "weekly"),
    check("أعمال البر والخير", "باب واسع: إماطة أذى، إعانة، كلمة طيبة."),
    check("تدبّر آية", "سطر تكتبه عن آية لامستك اليوم.", "daily", "evening"),
  ],
  self: [
    check(
      "وقفة صدق مع النفس",
      "دقائق تسأل فيها: كيف حالي فعلًا؟",
      "daily",
      "evening",
    ),
    check(
      "كتابة ما تشعر به",
      "تفريغ صادق بلا حكم ولا تجميل.",
      "daily",
      "evening",
    ),
    counter("ثلاث نعم أمتن لها", "الامتنان يعيد ترتيب اليوم.", 3, "نعمة"),
    check("مراجعة القيم", "هل سارت خطواتك اليوم مع ما تؤمن به؟", "weekly"),
    check("نقطة قوة أظهرتها", "سجّل ما أحسنت فيه، ولو صغيرًا."),
    check("حد صحي واضح", "قل «لا» لشيء يحفظ لك طاقتك.", "weekly"),
    check("طلب دعم عند الحاجة", "ليس ضعفًا؛ أحيانًا يكون القوة.", "weekly"),
  ],
  time: [
    check("خطة اليوم", "ثلاث نتائج تكفي، لا قائمة طويلة.", "daily", "morning"),
    counter(
      "أولويات اليوم",
      "اكتبها صباحًا والتزم بها.",
      3,
      "أولوية",
      "daily",
      "morning",
    ),
    check(
      "إغلاق اليوم",
      "راجع ما تم، واكتب أول خطوة للغد.",
      "daily",
      "evening",
    ),
    counter("وقت محمي بلا شاشة", "جلسة واحدة على الأقل.", 1, "جلسة"),
    check("الالتزام بالمواعيد", "احضر قبل الوقت بخمس دقائق."),
    check(
      "تفريغ صندوق الوارد",
      "الرسائل والملاحظات، في وقت واحد محدد.",
      "weekly",
    ),
    check("نوم مبكر", "الليل يبدأ قبل السرير.", "daily", "evening"),
    check("مراجعة الأسبوع", "ما نجح؟ ما يحتاج قرارًا؟", "weekly"),
  ],
  goals: [
    check("خطوة نحو هدفك الأهم", "خطوة ملموسة واحدة، لا نية عامة."),
    check("مراجعة أهداف الأسبوع", "ثلاثة أهداف فقط تحت الضوء.", "weekly"),
    check("تحديث تقدم الهدف", "أضف ما تحرك فعلًا هذا الأسبوع.", "weekly"),
    check("هدف جديد قابل للقياس", "اكتبه برقم وتاريخ، أو لا تكتبه.", "monthly"),
    check("إزالة هدف لا يخدمك", "الترك قرار تخطيط أيضًا.", "monthly"),
    check("كتابة «لماذا» الهدف", "السبب الواضح يحمي الدافع.", "monthly"),
  ],
  habits: [
    check("تتبّع عادة واحدة", "لا تراقب كل شيء؛ عادة واحدة تحت الضوء."),
    check("مراجعة المحفّزات", "ما الذي يسبق العادة غالبًا؟", "weekly"),
    check("بديل صغير جاهز", "عند الرغبة، افعل البديل الذي اخترته."),
    check("احتفال بنجاح صغير", "الاحتفال يثبت السلوك الجديد.", "weekly"),
    check(
      "خطة التعافي بعد التعثر",
      "التعثر جزء، والعودة هي المهارة.",
      "weekly",
    ),
    check("عادة واحدة للتركيز", "اختر واحدة واترك الباقي هادئًا.", "monthly"),
  ],
  health: [
    counter("نشاط بدني", "ثلاثون دقيقة حركة، ولو مشيًا.", 1, "جلسة"),
    counter("الماء", "ثمانية أكواب موزعة على اليوم.", 8, "كوب"),
    check("نوم كافٍ", "سبع إلى ثماني ساعات، بلا عقاب.", "daily", "evening"),
    check("وجبة صحية مطبوخة", "وجبة واحدة حقيقية تكفي للبدء."),
    check("تمدد أو حركة خفيفة", "عشر دقائق قبل الهاتف.", "daily", "morning"),
    check("فحص أو موعد صحي", "لا تؤجل ما يخص جسدك.", "monthly"),
    avoid(
      "الأكل المتأخر",
      "أغلق المطبخ قبل النوم بوقت كافٍ.",
      "daily",
      "evening",
    ),
    check("تقليل السكر", "اختيار واحد أفضل يكفي اليوم."),
  ],
  mental: [
    check("تنفس هادئ", "خمس دقائق بلا شاشة."),
    check("كتابة المشاعر", "سمِّ ما تشعر به لتفهمه.", "daily", "evening"),
    check("خروج للمشي", "هواء وخطوات تُعيد ترتيب الرأس.", "weekly"),
    check("حد صحي", "احمِ طاقتك من علاقة أو طلب مستنزف.", "weekly"),
    check("طلب دعم", "تواصل مع من تثق به عند الحاجة.", "weekly"),
    counter("ثلاث نعم", "اكتبها بصدق.", 3, "نعمة", "daily", "evening"),
    check("مراجعة الضغوط", "ما الذي أخذ منك أكثر من حقه؟", "weekly"),
  ],
  study: [
    check("حضور المحاضرات", "الحضور يختصر نصف المراجعة."),
    check("مراجعة بعد المحاضرة", "عشر دقائق تحمي ليلة كاملة."),
    check("واجب قبل موعده", "لا تتركه لآخر ساعة."),
    counter("جلسة دراسة عميقة", "خمسون دقيقة بلا هاتف.", 1, "جلسة"),
    check("تلخيص درس", "ثلاثة أسطر تُثبت الفهم.", "daily", "evening"),
    check("مراجعة أسبوعية", "راجع ما تراكم قبل أن يتضاعف.", "weekly"),
    check("الاستعداد للاختبار", "خطة صغيرة، لا ليلة طويلة.", "weekly"),
    check("تنظيم الملاحظات", "ملف واحد واضح لكل مقرر.", "weekly"),
  ],
  learning: [
    counter("ممارسة موجهة", "ثلاثون دقيقة تطبيق لا مشاهدة.", 1, "جلسة"),
    check("درس في المسار", "خطوة واحدة في مسارك المختار."),
    check("تلخيص ما تعلمته", "إن لم تلخصه، لم تتقنه بعد.", "daily", "evening"),
    check("مشروع تطبيقي صغير", "شيء يعمل، ولو بسيطًا.", "weekly"),
    check("مراجعة المسار", "هل ما تتعلمه يقترب بك من هدفك؟", "weekly"),
    check("سؤال واحد", "اسأل من يعرف أكثر، ولو سؤالًا.", "weekly"),
    check("تحديث خطة التعلم", "احذف ما لم يعد مهمًا.", "monthly"),
  ],
  reading: [
    counter(
      "قراءة 20 دقيقة",
      "بلا هاتف، في نفس الوقت إن أمكن.",
      1,
      "جلسة",
      "daily",
      "evening",
    ),
    counter("عشر صفحات", "هدف صغير يمنع الفراغ.", 10, "صفحة"),
    check("تلخيص فصل", "ثلاثة أسطر تحفظ الأثر.", "weekly"),
    check("اقتباس محفوظ", "سطر يستحق العودة."),
    check("اختيار الكتاب التالي", "قرار واحد قبل أن تفرغ.", "monthly"),
    check("مراجعة المكتبة", "ما تقرأه وما تنتظر قراءته.", "monthly"),
    check("قراءة متنوعة", "خارج مجالك المعتاد مرة.", "weekly"),
  ],
  work: [
    counter(
      "أولويات العمل",
      "ثلاث نتائج فقط لهذا اليوم.",
      3,
      "أولوية",
      "daily",
      "morning",
    ),
    counter("جلسة تركيز عميق", "وقت محمي من الاجتماعات والرسائل.", 1, "جلسة"),
    check("إغلاق يوم العمل", "أنهِ اليوم بترتيب، لا بذعر.", "daily", "evening"),
    check("متابعة الرسائل المهمة", "وقت واحد محدد، لا طوال اليوم."),
    check("مراجعة أسبوعية", "ما تحرك؟ ما يحتاج قرارًا؟", "weekly"),
    check("تطوير مهارة مهنية", "استثمار صغير في مستقبلك.", "weekly"),
    check("تحديث الملف المهني", "سيرة أو ملف إنجاز.", "monthly"),
    check("حد بين العمل والبيت", "أغلق العمل عند وقته."),
  ],
  projects: [
    check("خطوة ملموسة في المشروع", "شيء يعمل في نهاية اليوم."),
    check("مراجعة المراحل", "ما التالي؟ وما المؤجل؟", "weekly"),
    check("تواصل مع عميل أو شريك", "العلاقة جزء من المشروع.", "weekly"),
    check("تحديث لوحة المهام", "لا تترك المهام في رأسك.", "weekly"),
    check("مراجعة المخاطر", "ما أكبر ما قد يعطل المشروع؟", "monthly"),
    check("احتفال بإنجاز مرحلي", "الاحتفال يمنح الاستمرار طعمًا.", "monthly"),
    check("درس من تعثر", "ما الذي تعلمته من الخطأ؟", "monthly"),
  ],
  finance: [
    check("تسجيل المصروفات", "الرقم الواضح ينهي القلق الغامض."),
    check("مراجعة الميزانية", "عشر دقائق بلا محاسبة قاسية.", "weekly"),
    check("ادخار صغير", "ولو مبلغًا رمزيًا، الأمر بالاستمرار.", "weekly"),
    check("مراجعة الاشتراكات", "ألغِ ما لا تستخدمه.", "monthly"),
    check("سداد التزام", "خطوة نحو خفة مالية.", "monthly"),
    avoid("شراء انفعالي", "انتظر ليلة قبل أي قرار شراء."),
    check("تعلّم مالي", "مفهوم واحد يخدم قرارك.", "monthly"),
  ],
  purchases: [
    check("قائمة احتياجات محدثة", "اكتب ما ينقص فعلًا.", "weekly"),
    check("شراء حسب القائمة", "لا تخرج عن القائمة إلا لحاجة.", "weekly"),
    check(
      "إلغاء اشتراك غير مستخدم",
      "اشتراك واحد يحرر مالًا وانتباهًا.",
      "monthly",
    ),
    check("مقارنة قبل شراء كبير", "أربع وعشرون ساعة قبل القرار.", "monthly"),
    check("صيانة ما تملك", "العناية أرخص من الشراء.", "monthly"),
    avoid("شراء بدافع الملل", "اسأل: هل أحتاجه أم أهرب إليه؟"),
  ],
  family: [
    check(
      "حضور عائلي بلا شاشة",
      "وقت كامل الحضور، ولو قصيرًا.",
      "daily",
      "evening",
    ),
    check("حديث حقيقي", "اسأل عن يومه واستمع فعلًا.", "daily", "evening"),
    check("مهمة منزلية", "شيء واحد يخفف عن البيت."),
    check("وجبة عائلية", "حول مائدة واحدة، بلا أجهزة.", "weekly"),
    check("نشاط عائلي", "تجربة صغيرة تصنع ذكرى.", "weekly"),
    check("متابعة احتياجات المنزل", "قائمة واضحة، لا أفكار متفرقة.", "weekly"),
    check("صيانة دورية", "شيء مؤجل في البيت.", "monthly"),
  ],
  relationships: [
    check(
      "مكالمة أو رسالة لقريب",
      "عشر دقائق تُبقي القلب قريبًا.",
      "weekly",
      "evening",
    ),
    check("سؤال عن صديق", "من افتقدته ولم تسأل عنه؟", "weekly"),
    check("متابعة وعد قديم", "شيء قلت إنك ستفعله.", "weekly"),
    check("لقاء حضوري", "قهوة أو مشي، بلا شاشات.", "monthly"),
    check("شكر شخص", "كلمة صادقة تصنع فرقًا.", "weekly"),
    check("اعتذار عند الخطأ", "العلاقة القوية تعرف كيف تعود.", "weekly"),
    check("حد لعلاقة مستنزفة", "المحبة لا تعني الغياب عن نفسك.", "monthly"),
  ],
  communication: [
    check("تفريغ الرسائل", "وقت واحد، ورد على المهم."),
    check("رد على المهم", "لا تترك الرد يتحول إلى قلق."),
    check("متابعة الوعود", "ما وعدت به ولم تفعله؟", "weekly"),
    check("مراجعة البريد", "أرشيف أنظف، رأس أهدأ.", "weekly"),
    check("رسالة صدق", "كلمة دافئة بلا مناسبة.", "weekly", "evening"),
    check("إغلاق محادثة معلقة", "حسم صغير يحرر انتباهك.", "weekly"),
  ],
  property: [
    check("جرد الوثائق المهمة", "جواز، عقود، تأمين، ونسخ رقمية.", "monthly"),
    check("نسخة احتياطية", "ما لا يمكن تعويضه يُحفظ مرتين.", "monthly"),
    check("صيانة وقائية", "فلتر، لمبة، أو فحص بسيط.", "monthly"),
    check("تجديد موعد أو وثيقة", "لا تنتظر انتهاء الصلاحية.", "monthly"),
    check("ترتيب مساحة", "غرفة أو خزانة واحدة.", "weekly"),
    check("شيء لا تحتاجه", "أخرجه من حياتك بلطف.", "monthly"),
  ],
  digital: [
    check("كلمة مرور قوية", "حدّث واحدة مهمة، ولا تكررها.", "monthly"),
    check("التحقق بخطوتين", "فعّله على الحسابات الحساسة.", "monthly"),
    check("نسخة احتياطية رقمية", "الصور والملفات الثمينة.", "weekly"),
    check("تنظيف الملفات", "احذف ما لم يعد يخدمك.", "monthly"),
    check("وقت بلا شاشة", "ساعة واحدة على الأقل.", "daily", "evening"),
    check("مراجعة الأجهزة الموصولة", "من يملك وصولًا لحسابك؟", "monthly"),
    check("تحديث الأنظمة", "الأمان أبسط مما تظن.", "monthly"),
  ],
  knowledge: [
    check("تسجيل فكرة أو ملاحظة", "الفكرة غير المكتوبة تتبخر."),
    check("تلخيص ما تعلمت", "حوّل المعلومة إلى فهم.", "weekly"),
    check("مراجعة الملاحظات", "افتح ما كتبته واستخدمه.", "weekly"),
    check("حفظ ذكرى أو درس", "ذاكرتك جزء من معرفتك.", "weekly"),
    check("تنظيم مكتبة المعرفة", "ملفات ومصادر في مكان واحد.", "monthly"),
    check("مراجعة قرار قديم", "ماذا كان سيغيّر قرارك اليوم؟", "monthly"),
  ],
  travel: [
    check("خطة الرحلة", "الوجهة، المدة، والرفقة.", "monthly"),
    check("وثائق السفر", "جواز، تأشيرة، تأمين، ونسخ.", "monthly"),
    check("ميزانية الرحلة", "سقف واضح مع هامش.", "monthly"),
    check("قائمة الحقيبة", "جهّزها قبل يوم.", "monthly", "evening"),
    check("تأكيد الحجوزات", "الطيران والفندق والمواصلات.", "monthly"),
    check("تعلّم عن الوجهة", "ثقافة وعادات وأماكن.", "monthly"),
  ],
  leisure: [
    counter("وقت للهواية", "ثلاثون دقيقة لما تحبه.", 1, "جلسة"),
    check("وقت في الطبيعة", "مشي أو جلسة بلا شاشة.", "weekly"),
    check("لقاء ممتع", "من يضحكك ويخفف عنك؟", "weekly"),
    check("قراءة أو مشاهدة ملهمة", "اختر ما يضيف لا ما يستهلك.", "weekly"),
    check("راحة بلا شعور بالذنب", "الراحة جزء من الاستمرار.", "weekly"),
    check("تجربة جديدة", "شيء صغير لم تجربه من قبل.", "monthly"),
  ],
  emergencies: [
    check("مراجعة خطة الطوارئ", "ماذا تفعل في أول دقيقة؟", "monthly"),
    check("أرقام الطوارئ محدثة", "جهات الاتصال والمستشفى.", "monthly"),
    check("حقيبة طوارئ", "دواء، ماء، ووثائق أساسية.", "monthly"),
    check("تأمين ووثائق", "صلاحية التغطية والمستندات.", "monthly"),
    check("صندوق أدوية", "راجع الصلاحيات والنواقص.", "monthly"),
    check("خطة اتصال عائلية", "من يتصل بمن عند الانقطاع؟", "monthly"),
  ],
  identity: [
    check("تسجيل إنجاز", "ما فعلته ويستحق أن يُذكر.", "weekly"),
    check("تحديث السيرة", "سجل إنجازاتك أولًا بأول.", "monthly"),
    check("عمل تطوعي أو أثر", "أثر صغير خارج نفسك.", "monthly"),
    check("مراجعة القيم", "هل تعيش ما تؤمن به؟", "monthly"),
    check("رسالة لنفسك المستقبلية", "ماذا تريد أن تتذكر؟", "monthly"),
    check("توثيق قصة أو ذكرى", "التجربة تصبح إرثًا حين تُكتب.", "monthly"),
  ],
  "life-stages": [
    check("مراجعة المرحلة الحالية", "أين أنت؟ وما المطلوب منك؟", "monthly"),
    check("هدف للمرحلة القادمة", "خطوة واحدة نحو ما بعد اليوم.", "monthly"),
    check("مهارة للمستقبل", "ما الذي ستحتاجه قريبًا؟", "monthly"),
    check("محادثة مع مرشد", "خبرة الآخرين تختصر الطريق.", "monthly"),
    check("استعداد مالي", "ادخار أو خطة للمرحلة.", "monthly"),
    check("مراجعة الخطة السنوية", "هل ما زالت أهدافك صالحة؟", "monthly"),
  ],
};

const DOMAIN_SECTIONS: SectionDefinition[] = DOMAINS.map((domain) => {
  const group: SectionGroupKey =
    domain.key === "habits" ? "habits" : domain.group;

  return {
    key: domain.key,
    name: domain.name,
    description: domain.description,
    group,
    order: domain.order,
    icon: DOMAIN_ICONS[domain.key],
    domainKey: domain.key,
    accent: GROUP_ACCENTS[group],
    defaults: SECTION_DEFAULTS[domain.key],
  };
});

const EXTRA_SECTIONS: SectionDefinition[] = [
  {
    key: "habits-build",
    name: "عادات تبنيها",
    description:
      "عادات صغيرة تعيد تشكيل يومك: حركة، قراءة، نوم، صدقة، وترتيب. ابدأ بواحدة، واترك الباقي جاهزًا.",
    group: "habits",
    order: 5.1,
    icon: "sprout",
    domainKey: "habits",
    accent: "emerald",
    badge: "بداية سهلة",
    defaults: [
      check(
        "الاستيقاظ المبكر",
        "وقت استيقاظ ثابت، ولو بعد ليلة قصيرة.",
        "daily",
        "morning",
      ),
      counter(
        "قراءة عشر صفحات",
        "كتاب واحد، عشر صفحات، بلا هاتف.",
        10,
        "صفحة",
        "daily",
        "evening",
      ),
      counter("حركة 30 دقيقة", "مشي أو رياضة خفيفة.", 1, "جلسة"),
      counter("شرب الماء", "ثمانية أكواب موزعة على اليوم.", 8, "كوب"),
      check(
        "نوم قبل منتصف الليل",
        "الالتزام بالوقت أهم من الكمال.",
        "daily",
        "evening",
      ),
      check("كتابة يومية", "ثلاثة أسطر تكفي لتفرغ رأسك.", "daily", "evening"),
      check("مكالمة قريب", "عشر دقائق تُبقي القلب قريبًا.", "weekly", "evening"),
      check("ترتيب 15 دقيقة", "منطقة واحدة فقط كل يوم."),
      counter("تعلّم 20 دقيقة", "درس صغير أو تمرين موجه.", 1, "جلسة"),
      check("صدقة يومية", "صغيرة وثابتة."),
    ],
  },
  {
    key: "habits-leave",
    name: "عادات تتركها",
    description:
      "مساحات للامتناع الواعي: ما تختار تركه يصنع لك مساحة لما تختار بنائه. لا محاسبة قاسية، بل يومًا بعد يوم.",
    group: "habits",
    order: 5.2,
    icon: "ban",
    domainKey: "habits",
    accent: "gold",
    badge: "تركٌ يحرر",
    defaults: [
      avoid("الغيبة", "ذكر الناس بما يكرهون في غيابهم."),
      avoid("النميمة", "نقل الكلام لإفساد العلاقات."),
      avoid("الكذب", "ولو كان مزاحًا؛ الصدق يبني حضورك."),
      avoid("التسويف", "ابدأ بالخطوة الصغيرة الآن."),
      avoid(
        "السهر غير النافع",
        "أغلق اليوم قبل أن يستهلكك.",
        "daily",
        "evening",
      ),
      avoid("التصفح اللانهائي", "ضع حدًا واضحًا للتمرير."),
      avoid("التدخين", "كل يوم بلا تدخين انتصار."),
      avoid("الأكل خارج الجوع", "اسأل: هل أنا جائع أم متعب؟"),
      avoid("الغضب المتسرع", "توقف، تنفس، ثم رد."),
      avoid("التأخير عن المواعيد", "الوقت أمانة أيضًا."),
      avoid("الشكوى الدائمة", "بدّل الشكوى بخطوة أو دعاء."),
    ],
  },
];

export const SECTIONS: readonly SectionDefinition[] = [
  ...DOMAIN_SECTIONS,
  ...EXTRA_SECTIONS,
].sort((first, second) => first.order - second.order);

export const SECTION_BY_KEY: ReadonlyMap<string, SectionDefinition> = new Map(
  SECTIONS.map((section) => [section.key, section] as const),
);

export const SECTION_GROUP_BY_KEY: ReadonlyMap<
  string,
  (typeof SECTION_GROUPS)[number]
> = new Map(SECTION_GROUPS.map((group) => [group.key, group] as const));

export function isSectionKey(key: string): key is SectionKey {
  return SECTION_BY_KEY.has(key);
}

export function getSectionDefinition(
  key: string,
): SectionDefinition | undefined {
  return SECTION_BY_KEY.get(key);
}

export function getSectionGroupName(group: SectionGroupKey): string {
  return SECTION_GROUP_BY_KEY.get(group)?.name ?? group;
}

export function getSectionDefaults(
  key: string,
): readonly SectionSpaceTemplate[] {
  return SECTION_BY_KEY.get(key)?.defaults ?? [];
}

export function getSectionsByGroup(): Array<{
  group: (typeof SECTION_GROUPS)[number];
  sections: SectionDefinition[];
}> {
  return SECTION_GROUPS.map((group) => ({
    group,
    sections: SECTIONS.filter((section) => section.group === group.key),
  })).filter((entry) => entry.sections.length > 0);
}

export function getTotalDefaultSpaces(): number {
  return SECTIONS.reduce((sum, section) => sum + section.defaults.length, 0);
}
