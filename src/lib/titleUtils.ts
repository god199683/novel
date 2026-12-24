import type { NovelEntry } from '../types/novel';

export type TitleOrigin = 'unique' | 'acquired' | 'created';

export interface TitleMeta {
  origin: TitleOrigin;
}

export const TITLE_ORIGIN_LIST: TitleOrigin[] = ['unique', 'acquired', 'created'];

export const TITLE_ORIGIN_LABELS: Record<TitleOrigin, string> = {
  unique: '고유',
  acquired: '습득',
  created: '창조',
};

const TITLE_HEADER_REGEX = /^<!--title:(\{[^\n]+\})-->\n?/;

export function serializeTitleContent(meta: TitleMeta, description: string): string {
  const header = `<!--title:${JSON.stringify({ origin: meta.origin })}-->`;
  return description.trim() ? `${header}\n${description}` : header;
}

export function parseTitleContent(content: string): {
  meta: TitleMeta | null;
  description: string;
} {
  const match = content.match(TITLE_HEADER_REGEX);
  if (!match) {
    return { meta: null, description: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<TitleMeta>;
    const origin: TitleOrigin =
      parsed.origin === 'unique' || parsed.origin === 'acquired' || parsed.origin === 'created'
        ? parsed.origin
        : 'unique';
    return {
      meta: { origin },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export interface TitleEntryNode {
  entry: NovelEntry;
  meta: TitleMeta | null;
  description: string;
}

export interface TitleOriginSection {
  originKey: TitleOrigin | 'other';
  label: string;
  items: TitleEntryNode[];
}

export function groupTitleEntries(entries: NovelEntry[]): TitleOriginSection[] {
  const groups = new Map<TitleOrigin | 'other', TitleEntryNode[]>();

  for (const entry of entries) {
    const parsed = parseTitleContent(entry.content);
    const key: TitleOrigin | 'other' = parsed.meta?.origin ?? 'other';
    const list = groups.get(key) ?? [];
    list.push({ entry, meta: parsed.meta, description: parsed.description });
    groups.set(key, list);
  }

  const order: (TitleOrigin | 'other')[] = ['unique', 'acquired', 'created', 'other'];
  const sections: TitleOriginSection[] = [];

  for (const key of order) {
    const items = groups.get(key);
    if (items && items.length > 0) {
      sections.push({
        originKey: key,
        label: key === 'other' ? '미분류' : TITLE_ORIGIN_LABELS[key],
        items,
      });
    }
  }

  return sections;
}
