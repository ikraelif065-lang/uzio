import {
  Briefcase,
  Code2,
  Dumbbell,
  GraduationCap,
  Languages,
  MessageCircle,
  Music2,
  Palette,
  type LucideIcon,
} from "lucide-react";
import type { CategoryIconName } from "@/lib/types";

const iconMap: Record<CategoryIconName, LucideIcon> = {
  graduation: GraduationCap,
  languages: Languages,
  palette: Palette,
  code: Code2,
  briefcase: Briefcase,
  dumbbell: Dumbbell,
  music: Music2,
  message: MessageCircle,
};

export function CategoryIcon({
  name,
  className,
}: {
  name: CategoryIconName;
  className?: string;
}) {
  const Icon = iconMap[name];
  return <Icon className={className} aria-hidden="true" />;
}
