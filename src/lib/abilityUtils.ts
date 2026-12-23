import type { NovelEntry } from '../types/novel';

export type AbilityOrigin = 'unique' | 'acquired' | 'created';
export type AbilityTrigger = 'active' | 'passive';

export interface AbilityMeta {
  origin: AbilityOrigin;
  triggers: AbilityTrigger[];
}

export const ABILITY_ORIGIN_LIST: AbilityOrigin[] = ['unique', 'acquired', 'created'];

export const ABILITY_ORIGIN_LABELS: Record<AbilityOrigin, string> = {
  unique: '고유',
  acquired: '습득',
  created: '창조',
};

export const ABILITY_TRIGGER_LIST: AbilityTrigger[] = ['active', 'passive'];

export const ABILITY_TRIGGER_LABELS: Record<AbilityTrigger, string> = {
  active: '액티브',
  passive: '패시브',
};

const ABILITY_HEADER_REGEX = /^<!--ability:(\{[^\n]+\})-->\n?/;

export function serializeAbilityContent(meta: AbilityMeta, description: string): string {
  const header = `<!--ability:${JSON.stringify(meta)}-->`;
  return description.trim() ? `${header}\n${description}` : header;
}

export function parseAbilityContent(content: string): {
  meta: AbilityMeta | null;
  description: string;
} {
  const match = content.match(ABILITY_HEADER_REGEX);
  if (!match) {
    return { meta: null, description: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<AbilityMeta>;
    const validOrigin: AbilityOrigin =
      parsed.origin === 'unique' || parsed.origin === 'acquired' || parsed.origin === 'created'
        ? parsed.origin
        : 'unique';
    const validTriggers: AbilityTrigger[] = Array.isArray(parsed.triggers)
      ? parsed.triggers.filter(
          (t): t is AbilityTrigger => t === 'active' || t === 'passive'
        )
      : [];
    return {
      meta: {
        origin: validOrigin,
        triggers: validTriggers.length > 0 ? Array.from(new Set(validTriggers)) : ['active'],
      },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export interface AbilityEntryNode {
  entry: NovelEntry;
  meta: AbilityMeta | null;
  description: string;
}

export interface AbilityOriginSection {
  originKey: AbilityOrigin | 'other';
  label: string;
  items: AbilityEntryNode[];
}

export function groupAbilityEntries(entries: NovelEntry[]): AbilityOriginSection[] {
  const groups = new Map<AbilityOrigin | 'other', AbilityEntryNode[]>();

  for (const entry of entries) {
    const parsed = parseAbilityContent(entry.content);
    const key: AbilityOrigin | 'other' = parsed.meta?.origin ?? 'other';
    const list = groups.get(key) ?? [];
    list.push({ entry, meta: parsed.meta, description: parsed.description });
    groups.set(key, list);
  }

  const order: (AbilityOrigin | 'other')[] = ['unique', 'acquired', 'created', 'other'];
  const sections: AbilityOriginSection[] = [];

  for (const key of order) {
    const items = groups.get(key);
    if (items && items.length > 0) {
      sections.push({
        originKey: key,
        label: key === 'other' ? '기타' : ABILITY_ORIGIN_LABELS[key],
        items,
      });
    }
  }

  return sections;
}
