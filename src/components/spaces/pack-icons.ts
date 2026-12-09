import {
  BedDouble,
  BookOpenText,
  Briefcase,
  CalendarHeart,
  CheckSquare,
  Compass,
  Droplets,
  Dumbbell,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  HouseHeart,
  Layers,
  MessageCircle,
  MoonStar,
  NotebookPen,
  Repeat,
  Sparkles,
  Target,
  Timer,
  UsersRound,
  Wallet,
  Plane,
  type LucideIcon,
} from "lucide-react";

import type { PackIconKey, SpaceIconKey } from "@/lib/catalog/spaces";

/** أيقونات المساحات الست — Duotone عبر تعبئة خفيفة (fillOpacity) في المكوّنات. */
export const SPACE_ICONS: Record<SpaceIconKey, LucideIcon> = {
  spirit: MoonStar,
  growth: GraduationCap,
  work: Briefcase,
  life: Wallet,
  social: UsersRound,
  health: HeartPulse,
};

/** أيقونة لكل حزمة، بدل رسم أيقونة داخل بيانات الكتالوج. */
export const PACK_ICONS: Record<PackIconKey, LucideIcon> = {
  quran: BookOpenText,
  athkar: MoonStar,
  reading: NotebookPen,
  semester: GraduationCap,
  skill: Sparkles,
  research: FlaskConical,
  workweek: Briefcase,
  launch: Compass,
  focus: Timer,
  budget: Wallet,
  home: HouseHeart,
  travel: Plane,
  kinship: UsersRound,
  connections: MessageCircle,
  event: CalendarHeart,
  workout: Dumbbell,
  sleep: BedDouble,
  fuel: Droplets,
};

/** نوع العنصر داخل الحزمة — يظهر كأيقونة صغيرة في سطر العنصر. */
export const ITEM_KIND_ICONS: Record<
  "task" | "habit" | "tool" | "goal",
  LucideIcon
> = {
  task: CheckSquare,
  habit: Repeat,
  tool: Layers,
  goal: Target,
};
