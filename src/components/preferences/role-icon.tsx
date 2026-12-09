import {
  BookOpen,
  Briefcase,
  Code2,
  GraduationCap,
  Home,
  MoonStar,
  Palette,
  Presentation,
  Rocket,
  type LucideIcon,
} from "lucide-react";

import type { RoleIconKey } from "@/lib/catalog/roles";

const ROLE_ICONS: Record<RoleIconKey, LucideIcon> = {
  student: GraduationCap,
  teacher: Presentation,
  developer: Code2,
  employee: Briefcase,
  entrepreneur: Rocket,
  researcher: BookOpen,
  parent: Home,
  hobbyist: Palette,
  "faith-seeker": MoonStar,
};

export function RoleIcon({
  name,
  className,
}: {
  name: RoleIconKey;
  className?: string;
}) {
  const Icon = ROLE_ICONS[name];
  return <Icon className={className} aria-hidden="true" />;
}
