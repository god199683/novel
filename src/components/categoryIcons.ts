import {
  Award,
  BookOpen,
  Compass,
  FolderOpen,
  Gem,
  Hammer,
  Leaf,
  MapPin,
  Package,
  Palette,
  Shapes,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { DefaultCategoryKey } from '../types/novel';

export const CATEGORY_ICON_MAP: Record<DefaultCategoryKey, LucideIcon> = {
  world: Compass,
  color: Palette,
  pattern: Shapes,
  relation: Users,
  ability: Sparkles,
  knowledge: BookOpen,
  title: Award,
  creation: Hammer,
  item: Package,
  place: MapPin,
  manastone: Gem,
  creature: Leaf,
};

export function getCategoryIcon(key: string): LucideIcon {
  if (key in CATEGORY_ICON_MAP) {
    return CATEGORY_ICON_MAP[key as DefaultCategoryKey];
  }
  return FolderOpen;
}
