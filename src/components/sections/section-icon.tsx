import {
  BadgeCheck,
  Ban,
  BookOpen,
  Brain,
  Briefcase,
  Clock3,
  FileText,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  House,
  LibraryBig,
  Lightbulb,
  MessagesSquare,
  Milestone,
  MoonStar,
  Plane,
  Repeat2,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Siren,
  Sprout,
  Target,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import type { SectionIconKey } from "@/lib/catalog/sections";
import { cn } from "@/lib/utils/cn";

const ICONS: Record<SectionIconKey, LucideIcon> = {
  moon: MoonStar,
  user: UserRound,
  clock: Clock3,
  target: Target,
  repeat: Repeat2,
  sprout: Sprout,
  ban: Ban,
  heart: HeartPulse,
  brain: Brain,
  graduation: GraduationCap,
  lightbulb: Lightbulb,
  book: BookOpen,
  briefcase: Briefcase,
  rocket: Rocket,
  wallet: Wallet,
  shopping: ShoppingBag,
  house: House,
  users: Users,
  messages: MessagesSquare,
  file: FileText,
  shield: ShieldCheck,
  library: LibraryBig,
  plane: Plane,
  gamepad: Gamepad2,
  siren: Siren,
  badge: BadgeCheck,
  milestone: Milestone,
};

export function SectionIcon({
  icon,
  className,
  strokeWidth = 1.8,
}: {
  icon: SectionIconKey;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = ICONS[icon] ?? Repeat2;

  return (
    <Icon
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={cn("h-5 w-5", className)}
    />
  );
}
