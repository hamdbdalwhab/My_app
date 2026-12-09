# Human Life OS — نموذج البيانات الموحد (الخطوة 1)

> حالة المستند: مقترح تصميمي معتمد للمراجعة. لا يوجد أي تغيير على قاعدة البيانات بعد.
> النطاق: الطبقات 1–6 (الأمان، المحركات، المساحات، الجدولة، الذاكرة، الذكاء).
> القاعدة الحالية: Prisma + SQLite. كل الأنواع تُكتب كـ `String` مع ثوابت تحقق في TypeScript، تماشيًا مع النمط القائم.

---

## 1) المبادئ التي يحكمها النموذج

| المبدأ         | الترجمة التقنية                                                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| صفر إدخال      | كل كيان تشغيلي (`Space`, `SpaceTool`, `Habit`, `Goal`) يقبل `sourceKey` يشير إلى قالب جاهز (`LifePackItem`). المستخدم ينسخ قالبًا، لا يبدأ من فراغ. |
| تخصيص ديناميكي | `Space` و`SpaceTool` مرتبطان بـ `Domain` و`UserRole`؛ الواجهة تقرأ ما هو مُفعّل فقط.                                                                 |
| اللاعقاب       | لا يوجد `status = failed`. التأجيل يُسجَّل في `RecoveryEvent` كحدث محايد، وحقل `deferredCount` للعرض الداعم فقط.                                      |
| العمق والترابط | كل `Task` و`Habit` و`Goal` يستطيع الإشارة إلى `Vision` و`Domain` و`Need` و`Space` في الوقت نفسه.                                                   |
| قابلية التوسع  | الحقول المتغيرة الخاصة بالأدوات تُخزَّن في `Json` (SQLite `TEXT`) مع مخطط Zod لكل نوع أداة، بدل عشرات الجداول المتشابهة.                              |

---

## 2) مفردات النموذج الثابتة

- **25 مجالًا حياتيًا**: موجودة فعلًا في `src/lib/catalog/domains.ts` وجدول `Domain`.
- **10 احتياجات شاملة**: تُضاف كمرجع ثابت في `src/lib/catalog/needs.ts` وجدول `Need`.
- **9 أدوار**: موجودة في `src/lib/catalog/roles.ts` وجدول `UserRole`.
- **حزم الحياة (Life Packs)**: قوالب مساحات وأدوات، تُنشأ مرة واحدة كبيانات مرجعية.

---

## 3) العلاقة العامة (ERD)

```mermaid
erDiagram
  User ||--o{ UserRole : has
  User ||--o{ UserDomain : activates
  Domain ||--o{ UserDomain : in
  Domain ||--o{ DomainNeed : maps
  Need ||--o{ DomainNeed : maps

  User ||--o| LifeVision : owns
  LifeVision ||--o{ VisionDomain : spans
  Domain ||--o{ VisionDomain : in

  LifePack ||--o{ LifePackItem : contains
  User ||--o{ PackAdoption : adopts
  LifePack ||--o{ PackAdoption : from

  User ||--o{ Space : owns
  LifePack ||--o{ Space : seeds
  Space ||--o{ SpaceTool : has
  SpaceTool ||--o{ SpaceToolEntry : logs

  User ||--o{ Goal : owns
  Goal }o--o| LifeVision : serves
  Goal }o--o| Space : lives_in
  Goal }o--o| Domain : belongs
  Goal }o--o| Need : serves

  User ||--o{ Task : owns
  Task }o--o| Goal : advances
  Task }o--o| Space : lives_in
  Task }o--o| Domain : belongs
  Task ||--o{ TimeBlock : scheduled

  User ||--o{ Habit : owns
  Habit ||--o{ HabitLog : logs
  Habit }o--o| Space : lives_in

  User ||--o{ AvailabilityWindow : defines
  User ||--o{ ScheduleProposal : gets
  ScheduleProposal ||--o{ TimeBlock : becomes
  User ||--o{ RecoveryEvent : experiences

  User ||--o{ Memory : stores
  Memory ||--o{ MemoryTag : tagged
  User ||--o{ AssistantThread : talks
  AssistantThread ||--o{ AssistantMessage : contains
  User ||--o{ AiSuggestion : receives
  User ||--o{ LifeStory : reads
  User ||--o{ DailySnapshot : measures
```

---

## 4) الكيانات بالتفصيل

### 4.1 المرجعيات (Reference)

**Need** — الاحتياجات العشر. مرجع ثابت، لا يُنشئه المستخدم.

| الحقل       | النوع       | القيود | الوصف                                                                                                               |
| ----------- | ----------- | ------ | ------------------------------------------------------------------------------------------------------------------- |
| id          | String cuid | PK     |                                                                                                                     |
| key         | String      | unique | `safety`, `belonging`, `esteem`, `growth`, `meaning`, `health`, `autonomy`, `contribution`, `achievement`, `legacy` |
| name        | String      |        | الاسم العربي                                                                                                        |
| description | String      |        | سطر تعريفي                                                                                                          |
| order       | Int         |        | ترتيب العرض                                                                                                         |

**DomainNeed** — ربط N:M بين 25 مجالًا و10 احتياجات. مجال واحد قد يخدم أكثر من احتياج.

| الحقل    | النوع  | القيود                        |
| -------- | ------ | ----------------------------- |
| domainId | String | FK → Domain, onDelete Cascade |
| needId   | String | FK → Need, onDelete Cascade   |
| weight   | Int    | افتراضي 1 (1–3) لقوة الصلة    |
| PK       |        | `@@id([domainId, needId])`    |

**Domain** (قائم، يُوسَّع) — إضافة `icon`, `accentTone` (زمردي/ذهبي/سماوي/ملكي) لعرض المجال في الواجهة دون خرائط ثابتة في الكود.

---

### 4.2 الهوية والرؤية

**LifeVision** — رؤية واحدة نشطة لكل مستخدم (أو واحدة لكل مرحلة).

| الحقل                 | النوع       | ملاحظات                              |
| --------------------- | ----------- | ------------------------------------ |
| id                    | String cuid |                                      |
| userId                | String      | FK → User, Cascade                   |
| statement             | String      | جملة الرؤية                          |
| horizonYears          | Int?        | أفق الرؤية                           |
| isActive              | Boolean     | رؤية واحدة نشطة (قيد في طبقة الخدمة) |
| createdAt / updatedAt | DateTime    |                                      |

**VisionDomain** — المجالات التي تخدمها الرؤية، مع `focusWeight`.

---

### 4.3 حزم الحياة والمساحات

**LifePack** — حزمة جاهزة (طالب، موظف، رياضي، أب/أم، باحث…).

| الحقل          | النوع         | ملاحظات                           |
| -------------- | ------------- | --------------------------------- |
| id             | String cuid   |                                   |
| key            | String unique | `student`, `athlete`, `employee`… |
| name / tagline | String        |                                   |
| roleKeys       | Json          | الأدوار التي تناسبها              |
| domainKeys     | Json          | المجالات التي تُغطيها              |
| accent         | String        | لون الحزمة                        |
| isPremium      | Boolean       | للحزم الإضافية لاحقًا              |
| version        | Int           | لإصدارات القوالب                  |

**LifePackItem** — عنصر داخل الحزمة. `kind` يحدد ماذا يُنسخ عند التبني:

| kind    | المعنى          | يُنشئ عند التبني |
| ------- | --------------- | --------------- |
| `space` | مساحة فرعية     | `Space`         |
| `tool`  | أداة داخل مساحة | `SpaceTool`     |
| `habit` | عادة مقترحة     | `Habit`         |
| `goal`  | هدف مقترح       | `Goal`          |
| `task`  | مهمة افتتاحية   | `Task`          |

| الحقل               | النوع   | ملاحظات                           |
| ------------------- | ------- | --------------------------------- |
| packId              | String  | FK → LifePack, Cascade            |
| kind                | String  | واحد من الأعلى                    |
| templateKey         | String  | معرّف القالب، مثل `study.pomodoro` |
| title / description | String  |                                   |
| domainKey           | String? | مرجع خفيف للمجال                  |
| payload             | Json?   | إعدادات الأداة/العادة الافتراضية  |
| order               | Int     | ترتيب الظهور                      |

**PackAdoption** — سجل تبني الحزمة (يُستخدم للتحليلات ومنع التكرار).

| userId, packId, adoptedAt, status (`active` / `archived`) | مع `@@unique([userId, packId])` |
| --------------------------------------------------------- | ------------------------------- |

**Space** — مساحة عمل مفروشة.

| الحقل              | النوع       | ملاحظات                          |
| ------------------ | ----------- | -------------------------------- |
| id                 | String cuid |                                  |
| userId             | String      | FK Cascade                       |
| packId             | String?     | FK SetNull                       |
| key                | String      | `study`, `sport`, `work`…        |
| name / description | String      |                                  |
| domainId           | String?     | المجال الأساسي                   |
| icon / accent      | String      | للعرض                            |
| status             | String      | `active` / `paused` / `archived` |
| sortOrder          | Int         |                                  |

قيود: `@@unique([userId, key])` — مساحة واحدة من كل نوع لكل مستخدم. `@@index([userId, status])`.

**SpaceTool** — أداة حيّة داخل المساحة (مؤقت بومودورو، سجل تمارين، خطة تغذية…).

| الحقل       | النوع       | ملاحظات                                            |
| ----------- | ----------- | -------------------------------------------------- |
| id          | String cuid |                                                    |
| spaceId     | String      | FK Cascade                                         |
| templateKey | String      | مثل `sport.workout-log`                            |
| kind        | String      | `timer` / `log` / `plan` / `tracker` / `checklist` |
| name        | String      |                                                    |
| config      | Json        | إعدادات الأداة (مدة، هدف، وحدات…)                  |
| state       | Json?       | الحالة الحالية المختصرة (عدّاد، آخر جلسة)           |
| isPinned    | Boolean     |                                                    |

**SpaceToolEntry** — سجل الأداة. جدول واحد عام بدل جدول لكل أداة.

| الحقل             | النوع       | ملاحظات                              |
| ----------------- | ----------- | ------------------------------------ |
| id                | String cuid |                                      |
| toolId            | String      | FK Cascade                           |
| occurredAt        | DateTime    |                                      |
| durationMinutes   | Int?        | للجلسات والمؤقتات                    |
| value             | Float?      | للقياسات (وزن، مسافة، صفحات)         |
| payload           | Json?       | تفاصيل خاصة بالأداة (تمارين، وجبات…) |
| note              | String?     |                                      |
| domainId / needId | String?     | لتحليل التوازن لاحقًا                 |

فهرسة: `@@index([toolId, occurredAt])`.

---

### 4.4 الأهداف والمهام (توسيع الجداول القائمة)

**Goal** — إضافة:

| الحقل                      | النوع   | ملاحظات                                                    |
| -------------------------- | ------- | ---------------------------------------------------------- |
| spaceId                    | String? | FK SetNull                                                 |
| visionId                   | String? | FK SetNull                                                 |
| needId                     | String? | FK SetNull                                                 |
| successMetric              | String? | "أنهي 12 فصلًا"                                             |
| targetValue / currentValue | Float?  | تقدم كمّي اختياري                                           |
| unit                       | String? | فصل، كجم، صفحة                                             |
| status                     | String  | `active` / `paused` / `achieved` / `dropped` (لا `failed`) |

**Task** — إضافة:

| الحقل           | النوع     | ملاحظات                                         |
| --------------- | --------- | ----------------------------------------------- |
| spaceId         | String?   | FK SetNull                                      |
| needId          | String?   | FK SetNull                                      |
| estimateMinutes | Int?      | لتقدير الجدولة                                  |
| energy          | String    | `deep` / `light` / `admin` — يحدد الوقت المناسب |
| source          | String    | `user` / `pack` / `template` / `ai`             |
| templateKey     | String?   |                                                 |
| deferredCount   | Int       | افتراضي 0 — للعرض الداعم فقط                    |
| scheduledFor    | DateTime? | اليوم المخطط (بدون وقت)                         |

قيد العمل: **لا يزيد عدد المهام ذات `priority = "high"` لليوم عن 3** — يُفرض في Action وليس في القاعدة.

**Habit** — العادات ككيان مستقل (لا تُخلط بالمهام).

| الحقل                       | النوع   | ملاحظات                                    |
| --------------------------- | ------- | ------------------------------------------ |
| id / userId                 |         | FK Cascade                                 |
| spaceId / domainId / needId | String? |                                            |
| key                         | String  | معرّف ثابت مثل `faith.fajr`                 |
| title                       | String  |                                            |
| cadence                     | String  | `daily` / `weekdays` / `weekly` / `custom` |
| targetPerPeriod             | Int     | افتراضي 1                                  |
| preferredTime               | String? | `morning` / `evening` / `anytime`          |
| recoveryPolicy              | String  | `grace` / `shift` — التعافي بدل العقاب     |
| isActive                    | Boolean |                                            |

**HabitLog** — `habitId`, `date` (يوم محلي), `value`, `note`، مع `@@unique([habitId, date])`.

---

### 4.5 محرك الجدولة

**AvailabilityWindow** — نوافذ الوقت المتاحة أسبوعيًا.

| userId, weekday (0–6), startMinute, endMinute, energy, isActive | `@@index([userId, weekday])` |
| --------------------------------------------------------------- | ---------------------------- |

**ScheduleProposal** — نتيجة تشغيل المحرك قبل أن تصبح كتلة وقت.

| الحقل                       | النوع    | ملاحظات                                         |
| --------------------------- | -------- | ----------------------------------------------- |
| id / userId                 |          |                                                 |
| taskId                      | String?  | FK SetNull                                      |
| habitId                     | String?  | FK SetNull                                      |
| proposedStart / proposedEnd | DateTime |                                                 |
| score                       | Float    | جودة المطابقة                                   |
| reason                      | String   | "فجوة 45 دقيقة بعد صلاة العصر"                  |
| status                      | String   | `pending` / `accepted` / `rejected` / `expired` |
| expiresAt                   | DateTime |                                                 |

**TimeBlock** — الحقيقة النهائية في اليوم.

| الحقل            | النوع     | ملاحظات                                                  |
| ---------------- | --------- | -------------------------------------------------------- |
| id / userId      |           |                                                          |
| taskId / habitId | String?   | واحد منهما على الأقل                                     |
| startAt / endAt  | DateTime  |                                                          |
| status           | String    | `planned` / `in_progress` / `done` / `moved` / `skipped` |
| isLocked         | Boolean   | لا يحرّكه المحرك                                          |
| source           | String    | `manual` / `scheduler` / `recovery`                      |
| movedFrom        | DateTime? | للتتبع                                                   |

فهرسة: `@@index([userId, startAt])` + قيد تطبيقي: لا تداخل بين كتلتين غير مقفولتين.

**RecoveryEvent** — محرك التعافي. حدث محايد، لا عقوبة.

| الحقل                 | النوع     | ملاحظات                                 |
| --------------------- | --------- | --------------------------------------- |
| id / userId           |           |                                         |
| entityType / entityId | String    | `task` أو `habit` أو `time_block`       |
| kind                  | String    | `deferred` / `rescheduled` / `softened` |
| fromAt / toAt         | DateTime? |                                         |
| reason                | String?   |                                         |
| message               | String?   | الرسالة الداعمة التي رآها المستخدم      |
| createdAt             | DateTime  |                                         |

---

### 4.6 الذاكرة الحياتية

**Memory** (قائم، يُوسَّع):

| الحقل                       | النوع   | ملاحظات                                                       |
| --------------------------- | ------- | ------------------------------------------------------------- |
| kind                        | String  | `event` / `lesson` / `decision` / `reflection` / `milestone`  |
| domainId / needId / spaceId | String? | لتصفية الأرشيف حسب المجال                                     |
| visibility                  | String  | `private` (افتراضي) — جاهز للمشاركة لاحقًا                     |
| sentiment                   | String? | `positive` / `neutral` / `hard` — بلا أحكام                   |
| sourceType / sourceId       | String? | ما أنتج الذكرى                                                |
| embedding                   | String? | JSON floats مؤقتًا؛ يُنقل إلى pgvector عند الانتقال لـ Postgres |

**MemoryTag** — `memoryId`, `tag` مع `@@unique([memoryId, tag])`.

**AssistantThread / AssistantMessage** — محادثات المساعد فوق الذاكرة.

| Thread  | userId, title, scope (`memory` / `planning` / `review`), createdAt                                            |
| ------- | ------------------------------------------------------------------------------------------------------------- |
| Message | threadId, role (`user` / `assistant` / `system`), content, citations (Json: memoryIds/ids), tokens, createdAt |

**AiSuggestion** — اقتراح قابل للقبول أو الرفض (يُستخدم كإشارة تعلّم).

| userId, kind (`task` / `habit` / `schedule` / `reflection`), payload Json, status, rationale, createdAt |
| ------------------------------------------------------------------------------------------------------- |

---

### 4.7 التقارير والقياس

**LifeStory** — تقرير أسبوعي سردي.

| الحقل                   | النوع    | ملاحظات                                    |
| ----------------------- | -------- | ------------------------------------------ |
| id / userId             |          |                                            |
| periodStart / periodEnd | DateTime | أسبوع محلي                                 |
| weekKey                 | String   | `2026-W50` — `@@unique([userId, weekKey])` |
| headline                | String   | عنوان القصة                                |
| highlights              | Json     | إنجازات مختارة                             |
| balance                 | Json     | درجة كل احتياج 0–100                       |
| recommendations         | Json     | توصيات بلغة ودودة                          |
| narrative               | String   | النص السردي الكامل                         |
| generatedAt             | DateTime |                                            |

**DailySnapshot** — لقطة يومية خفيفة تُغذي الرسوم والتقرير.

| userId, date (String `YYYY-MM-DD` محلي), plannedTasks, doneTasks, focusMinutes, habitsDone, habitsTarget, balanceScore, mood? | `@@unique([userId, date])` |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------- |

---

## 5) المسودة الكاملة (Prisma) — للإلحاق في `prisma/schema.prisma` بعد الموافقة

```prisma
model Need {
  id          String   @id @default(cuid())
  key         String   @unique
  name        String
  description String
  order       Int
  domains     DomainNeed[]
  goals       Goal[]

  @@index([order])
}

model DomainNeed {
  domainId String
  needId   String
  weight   Int    @default(1)

  domain Domain @relation(fields: [domainId], references: [id], onDelete: Cascade)
  need   Need   @relation(fields: [needId], references: [id], onDelete: Cascade)

  @@id([domainId, needId])
  @@index([needId])
}

model LifeVision {
  id           String   @id @default(cuid())
  userId       String
  statement    String
  horizonYears Int?
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  user    User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  domains VisionDomain[]
  goals   Goal[]

  @@index([userId, isActive])
}

model VisionDomain {
  visionId String
  domainId String
  weight   Int    @default(1)

  vision LifeVision @relation(fields: [visionId], references: [id], onDelete: Cascade)
  domain Domain     @relation(fields: [domainId], references: [id], onDelete: Cascade)

  @@id([visionId, domainId])
}

model LifePack {
  id        String   @id @default(cuid())
  key       String   @unique
  name      String
  tagline   String
  roleKeys  String   @default("[]")
  domainKeys String  @default("[]")
  accent    String   @default("emerald")
  version   Int      @default(1)
  isPremium Boolean  @default(false)
  createdAt DateTime @default(now())

  items     LifePackItem[]
  adoptions PackAdoption[]
  spaces    Space[]
}

model LifePackItem {
  id          String  @id @default(cuid())
  packId      String
  kind        String
  templateKey String
  title       String
  description String?
  domainKey   String?
  payload     String?
  order       Int     @default(0)

  pack LifePack @relation(fields: [packId], references: [id], onDelete: Cascade)

  @@index([packId, order])
}

model PackAdoption {
  id        String   @id @default(cuid())
  userId    String
  packId    String
  status    String   @default("active")
  adoptedAt DateTime @default(now())

  user User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  pack LifePack @relation(fields: [packId], references: [id], onDelete: Cascade)

  @@unique([userId, packId])
}

model Space {
  id          String   @id @default(cuid())
  userId      String
  packId      String?
  key         String
  name        String
  description String?
  domainId    String?
  icon        String?
  accent      String   @default("emerald")
  status      String   @default("active")
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user  User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  pack  LifePack?    @relation(fields: [packId], references: [id], onDelete: SetNull)
  domain Domain?     @relation(fields: [domainId], references: [id], onDelete: SetNull)
  tools SpaceTool[]
  goals Goal[]
  tasks Task[]

  @@unique([userId, key])
  @@index([userId, status])
}

model SpaceTool {
  id          String   @id @default(cuid())
  spaceId     String
  templateKey String
  kind        String
  name        String
  config      String   @default("{}")
  state       String?
  isPinned    Boolean  @default(false)
  createdAt   DateTime @default(now())

  space   Space            @relation(fields: [spaceId], references: [id], onDelete: Cascade)
  entries SpaceToolEntry[]

  @@index([spaceId, kind])
}

model SpaceToolEntry {
  id              String   @id @default(cuid())
  toolId          String
  occurredAt      DateTime @default(now())
  durationMinutes Int?
  value           Float?
  payload         String?
  note            String?
  domainId        String?
  needId          String?

  tool SpaceTool @relation(fields: [toolId], references: [id], onDelete: Cascade)

  @@index([toolId, occurredAt])
}

model Habit {
  id              String   @id @default(cuid())
  userId          String
  spaceId         String?
  domainId        String?
  needId          String?
  key             String
  title           String
  cadence         String   @default("daily")
  targetPerPeriod Int      @default(1)
  preferredTime   String?
  recoveryPolicy  String   @default("grace")
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user  User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  space Space?     @relation(fields: [spaceId], references: [id], onDelete: SetNull)
  logs  HabitLog[]
  blocks TimeBlock[]

  @@unique([userId, key])
  @@index([userId, isActive])
}

model HabitLog {
  id     String   @id @default(cuid())
  habitId String
  date   String
  value  Int      @default(1)
  note   String?
  createdAt DateTime @default(now())

  habit Habit @relation(fields: [habitId], references: [id], onDelete: Cascade)

  @@unique([habitId, date])
  @@index([habitId, date])
}

model AvailabilityWindow {
  id          String  @id @default(cuid())
  userId      String
  weekday     Int
  startMinute Int
  endMinute   Int
  energy      String  @default("light")
  isActive    Boolean @default(true)

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, weekday])
}

model ScheduleProposal {
  id            String   @id @default(cuid())
  userId        String
  taskId        String?
  habitId       String?
  proposedStart DateTime
  proposedEnd   DateTime
  score         Float    @default(0)
  reason        String?
  status        String   @default("pending")
  expiresAt     DateTime?
  createdAt     DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, status])
}

model TimeBlock {
  id        String    @id @default(cuid())
  userId    String
  taskId    String?
  habitId   String?
  startAt   DateTime
  endAt     DateTime
  status    String    @default("planned")
  isLocked  Boolean   @default(false)
  source    String    @default("manual")
  movedFrom DateTime?
  createdAt DateTime  @default(now())

  user  User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  habit Habit? @relation(fields: [habitId], references: [id], onDelete: SetNull)

  @@index([userId, startAt])
}

model RecoveryEvent {
  id         String    @id @default(cuid())
  userId     String
  entityType String
  entityId   String
  kind       String
  fromAt     DateTime?
  toAt       DateTime?
  reason     String?
  message    String?
  createdAt  DateTime  @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
}

model MemoryTag {
  memoryId String
  tag      String

  memory Memory @relation(fields: [memoryId], references: [id], onDelete: Cascade)

  @@id([memoryId, tag])
  @@index([tag])
}

model AssistantThread {
  id        String   @id @default(cuid())
  userId    String
  title     String?
  scope     String   @default("memory")
  createdAt DateTime @default(now())

  user     User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  messages AssistantMessage[]

  @@index([userId, createdAt])
}

model AssistantMessage {
  id        String   @id @default(cuid())
  threadId  String
  role      String
  content   String
  citations String?
  createdAt DateTime @default(now())

  thread AssistantThread @relation(fields: [threadId], references: [id], onDelete: Cascade)

  @@index([threadId, createdAt])
}

model AiSuggestion {
  id        String   @id @default(cuid())
  userId    String
  kind      String
  payload   String
  status    String   @default("pending")
  rationale String?
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, kind, status])
}

model LifeStory {
  id              String   @id @default(cuid())
  userId          String
  periodStart     DateTime
  periodEnd       DateTime
  weekKey         String
  headline        String
  highlights      String   @default("[]")
  balance         String   @default("{}")
  recommendations String   @default("[]")
  narrative       String?
  generatedAt     DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, weekKey])
  @@index([userId, periodStart])
}

model DailySnapshot {
  id           String   @id @default(cuid())
  userId       String
  date         String
  plannedTasks Int      @default(0)
  doneTasks    Int      @default(0)
  focusMinutes Int      @default(0)
  habitsDone   Int      @default(0)
  habitsTarget Int      @default(0)
  balanceScore Int      @default(0)
  mood         String?
  createdAt    DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, date])
  @@index([userId, date])
}
```

**إضافات إلى الجداول القائمة** (بعد الموافقة):

```prisma
model User {
  vision         LifeVision?
  needs          UserNeed[]
  spaces         Space[]
  habits         Habit[]
  windows        AvailabilityWindow[]
  proposals      ScheduleProposal[]
  blocks         TimeBlock[]
  recoveries     RecoveryEvent[]
  adoptions      PackAdoption[]
  threads        AssistantThread[]
  suggestions    AiSuggestion[]
  stories        LifeStory[]
  snapshots      DailySnapshot[]
}

model Goal {
  spaceId       String?
  visionId      String?
  needId        String?
  successMetric String?
  targetValue   Float?
  currentValue  Float?
  unit          String?
}

model Task {
  spaceId         String?
  needId          String?
  estimateMinutes Int?
  energy          String  @default("light")
  source          String  @default("user")
  templateKey     String?
  deferredCount   Int     @default(0)
  scheduledFor    DateTime?
}

model Memory {
  kind       String  @default("event")
  domainId   String?
  needId     String?
  spaceId    String?
  visibility String  @default("private")
  sentiment  String?
  sourceType String?
  sourceId   String?
  embedding  String?
}
```

---

## 6) القيود والقواعد (Invariants)

1. **هدف واحد نشط للرؤية**: `LifeVision.isActive` واحد لكل مستخدم — يُفرض في `visionService`.
2. **ثلاث أولويات قصوى**: المهام ذات `priority = "high"` واليوم الحالي ≤ 3.
3. **لا تداخل زمني**: كتلتان غير مقفلتين لا تتقاطعان؛ المحرك يعيد الحساب داخل معاملة (transaction).
4. **اللاعقاب**: لا حالة `failed` في أي جدول. التأجيل `RecoveryEvent` فقط.
5. **المساحة الواحدة**: `@@unique([userId, key])` على `Space`.
6. **يوم محلي**: كل الحقول الزمنية اليومية (`HabitLog.date`, `DailySnapshot.date`) تُكتب بتوقيت المستخدم، لا UTC.
7. **حذف آمن**: حذف الحزمة لا يحذف مساحات المستخدم (`SetNull`)؛ حذف المستخدم يحذف كل شيء (`Cascade`).
8. **الخصوصية أولًا**: `Memory.visibility` افتراضيًا `private`، ولا يخرج أي محتوى للذكاء الاصطناعي دون تمرير عبر خدمة تصفية.

---

## 7) الأداء والفهرسة

| الاستعلام المتكرر | الفهرس                                    |
| ----------------- | ----------------------------------------- |
| مهام اليوم        | `Task(userId, status, dueDate)` ✅ موجود  |
| كتل اليوم         | `TimeBlock(userId, startAt)`              |
| اقتراحات معلّقة    | `ScheduleProposal(userId, status)`        |
| عادات الأسبوع     | `HabitLog(habitId, date)`                 |
| ذاكرة حسب المجال  | `Memory(userId, kind)` + `MemoryTag(tag)` |
| تقرير الأسبوع     | `LifeStory(userId, weekKey)` unique       |
| مساحات نشطة       | `Space(userId, status)`                   |

ملاحظة SQLite: `Json` يُخزَّن كنص؛ لا استعلامات داخل JSON. عند الانتقال إلى Postgres لاحقًا تتحول إلى `Json` حقيقي و`pgvector` للذاكرة.

---

## 8) خطة الترحيل (بلا فقدان بيانات)

1. **إضافة جداول مرجعية**: `Need`, `DomainNeed` + بذرة 10 احتياجات وربط 25 مجالًا.
2. **إضافة جداول جديدة**: `LifePack`, `LifePackItem`, `Space`, `SpaceTool`, `SpaceToolEntry`, `Habit`, `HabitLog`, `AvailabilityWindow`, `ScheduleProposal`, `TimeBlock`, `RecoveryEvent`, `LifeStory`, `DailySnapshot`, `AssistantThread`, `AssistantMessage`, `AiSuggestion`, `MemoryTag`.
3. **توسيع الجداول القائمة** بحقول `?` فقط (لا حذف، لا `NOT NULL` جديد)، ثم تعبئة القيم الافتراضية للمستخدمين الحاليين.
4. **بذر الحزم**: `student`, `employee`, `athlete`, `parent`, `researcher` في `prisma/seed.ts`.
5. **ترحيل واحد** اسمه `life_os_unified_model`، مع `prisma migrate dev` ثم `prisma db seed`.
6. **التحقق**: تشغيل `npm run typecheck` و`npm run build`، واختبار E2E الحالي يجب أن يبقى أخضر (كل الحقول الجديدة اختيارية).

---

## 9) قرارات تحتاج موافقتك

1. **الاحتياجات العشر المقترحة**: الأمان، الانتماء، التقدير، النمو، المعنى، الصحة، الحرية/الوقت، العطاء، الإنجاز، الإرث. هل نعتمدها كما هي؟
2. **الرؤية**: واحدة نشطة لكل مستخدم، أم رؤية لكل مجال؟
3. **الأدوات**: جدول `SpaceToolEntry` عام بـ `payload` JSON، أم جداول مخصصة لكل أداة (تمارين، وجبات، جلسات)؟
4. **الذاكرة والذكاء**: تأجيل جدول التضمينات (embeddings) إلى مرحلة Postgres، أم تخزين JSON الآن؟
