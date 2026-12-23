import {
  Award,
  BookOpen,
  Compass,
  Gem,
  Hammer,
  MapPin,
  Package,
  Palette,
  Shapes,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { MaterialCategoryKey } from '../types/novel';

export const CATEGORY_ICON_MAP: Record<MaterialCategoryKey, LucideIcon> = {
  world: Compass,
  color: Palette,
  pattern: Shapes,
  ability: Sparkles,
  knowledge: BookOpen,
  title: Award,
  creation: Hammer,
  item: Package,
  place: MapPin,
  manastone: Gem,
};
