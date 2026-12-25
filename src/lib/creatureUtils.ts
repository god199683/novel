import type { NovelEntry } from '../types/novel';

export type CreatureKind = 'animal' | 'plant';

export interface CreatureMeta {
  kind: CreatureKind;
  x?: number;
  y?: number;
  hasPlaced?: boolean;
}

export const CREATURE_KIND_LIST: CreatureKind[] = ['animal', 'plant'];

export const CREATURE_KIND_LABELS: Record<CreatureKind, string> = {
  animal: '동물',
  plant: '식물',
};

const CREATURE_HEADER_REGEX = /^<!--creature:(\{[^\n]+\})-->\n?/;

export function serializeCreatureContent(meta: CreatureMeta, description: string): string {
  const payload: CreatureMeta = { kind: meta.kind };
  if (meta.hasPlaced && typeof meta.x === 'number' && typeof meta.y === 'number') {
    payload.x = Math.round(meta.x);
    payload.y = Math.round(meta.y);
    payload.hasPlaced = true;
  }
  const header = `<!--creature:${JSON.stringify(payload)}-->`;
  return description.trim() ? `${header}\n${description}` : header;
}

export function parseCreatureContent(content: string): {
  meta: CreatureMeta | null;
  description: string;
} {
  const match = content.match(CREATURE_HEADER_REGEX);
  if (!match) {
    return { meta: null, description: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<CreatureMeta>;
    const kind: CreatureKind =
      parsed.kind === 'animal' || parsed.kind === 'plant' ? parsed.kind : 'animal';
    const hasCoords =
      Boolean(parsed.hasPlaced) &&
      typeof parsed.x === 'number' &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === 'number' &&
      Number.isFinite(parsed.y);
    return {
      meta: hasCoords
        ? { kind, x: parsed.x, y: parsed.y, hasPlaced: true }
        : { kind },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export interface CreatureEntryNode {
  entry: NovelEntry;
  meta: CreatureMeta | null;
  description: string;
}

export interface CreatureKindSection {
  kindKey: CreatureKind | 'other';
  label: string;
  items: CreatureEntryNode[];
}

export function groupCreatureEntries(entries: NovelEntry[]): CreatureKindSection[] {
  const groups = new Map<CreatureKind | 'other', CreatureEntryNode[]>();

  for (const entry of entries) {
    const parsed = parseCreatureContent(entry.content);
    const key: CreatureKind | 'other' = parsed.meta?.kind ?? 'other';
    const list = groups.get(key) ?? [];
    list.push({ entry, meta: parsed.meta, description: parsed.description });
    groups.set(key, list);
  }

  const order: (CreatureKind | 'other')[] = ['animal', 'plant', 'other'];
  const sections: CreatureKindSection[] = [];

  for (const key of order) {
    const items = groups.get(key);
    if (items && items.length > 0) {
      sections.push({
        kindKey: key,
        label: key === 'other' ? '미분류' : CREATURE_KIND_LABELS[key],
        items,
      });
    }
  }

  return sections;
}
