import type { NovelEntry } from '../types/novel';

export type CreationOrigin = 'unique' | 'acquired' | 'created';

export type CreationKind =
  | 'relic'
  | 'item'
  | 'artifact'
  | 'material'
  | 'potion'
  | 'food'
  | 'building'
  | 'space';

export type CreationUsage = 'personal' | 'sale' | 'gift';

export interface CreationMeta {
  origin: CreationOrigin;
  kind: CreationKind;
  usages: CreationUsage[];
  ownership: string;
}

export const CREATION_ORIGIN_LIST: CreationOrigin[] = ['unique', 'acquired', 'created'];

export const CREATION_ORIGIN_LABELS: Record<CreationOrigin, string> = {
  unique: '고유',
  acquired: '습득',
  created: '창조',
};

export const CREATION_KIND_LIST: CreationKind[] = [
  'relic',
  'item',
  'artifact',
  'material',
  'potion',
  'food',
  'building',
  'space',
];

export const CREATION_KIND_LABELS: Record<CreationKind, string> = {
  relic: '신물',
  item: '물품',
  artifact: '아티팩트',
  material: '재료',
  potion: '포션',
  food: '음식',
  building: '건물',
  space: '공간',
};

export const CREATION_USAGE_LIST: CreationUsage[] = ['personal', 'sale', 'gift'];

export const CREATION_USAGE_LABELS: Record<CreationUsage, string> = {
  personal: '개인',
  sale: '판매',
  gift: '선물',
};

export const DEFAULT_CREATION_META: CreationMeta = {
  origin: 'created',
  kind: 'item',
  usages: ['personal'],
  ownership: '',
};

const CREATION_HEADER_REGEX = /^<!--creation:(\{[^\n]+\})-->\n?/;

export function serializeCreationContent(meta: CreationMeta, description: string): string {
  const cleanMeta: CreationMeta = {
    origin: meta.origin,
    kind: meta.kind,
    usages: meta.usages,
    ownership: meta.ownership.trim(),
  };
  const header = `<!--creation:${JSON.stringify(cleanMeta)}-->`;
  return description.trim() ? `${header}\n${description}` : header;
}

export function parseCreationContent(content: string): {
  meta: CreationMeta | null;
  description: string;
} {
  const match = content.match(CREATION_HEADER_REGEX);
  if (!match) {
    return { meta: null, description: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<CreationMeta>;
    const origin: CreationOrigin = CREATION_ORIGIN_LIST.includes(parsed.origin as CreationOrigin)
      ? (parsed.origin as CreationOrigin)
      : 'created';
    const kind: CreationKind = CREATION_KIND_LIST.includes(parsed.kind as CreationKind)
      ? (parsed.kind as CreationKind)
      : 'item';
    const usages: CreationUsage[] = Array.isArray(parsed.usages)
      ? Array.from(
          new Set(
            parsed.usages.filter((u): u is CreationUsage =>
              CREATION_USAGE_LIST.includes(u as CreationUsage)
            )
          )
        )
      : [];
    return {
      meta: {
        origin,
        kind,
        usages: usages.length > 0 ? usages : ['personal'],
        ownership: typeof parsed.ownership === 'string' ? parsed.ownership.trim() : '',
      },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export interface CreationEntryNode {
  entry: NovelEntry;
  meta: CreationMeta | null;
  description: string;
}

export interface CreationKindGroup {
  kindKey: CreationKind | 'other';
  label: string;
  items: CreationEntryNode[];
}

export interface CreationOriginSection {
  originKey: CreationOrigin | 'other';
  label: string;
  count: number;
  kinds: CreationKindGroup[];
}

/**
 * 제작창조 항목을 대분류(구분: 고유/습득/창조) -> 중분류(종류: 건물/공간/물품/신물/아티팩트/음식/재료/포션) 트리로 그룹핑합니다.
 */
export function groupCreationEntries(entries: NovelEntry[]): CreationOriginSection[] {
  const originMap = new Map<
    CreationOrigin | 'other',
    Map<CreationKind | 'other', CreationEntryNode[]>
  >();

  for (const entry of entries) {
    const parsed = parseCreationContent(entry.content);
    const oKey: CreationOrigin | 'other' = parsed.meta?.origin ?? 'other';
    const kKey: CreationKind | 'other' = parsed.meta?.kind ?? 'other';

    let kindMap = originMap.get(oKey);
    if (!kindMap) {
      kindMap = new Map();
      originMap.set(oKey, kindMap);
    }
    const list = kindMap.get(kKey) ?? [];
    list.push({ entry, meta: parsed.meta, description: parsed.description });
    kindMap.set(kKey, list);
  }

  const labelOrigin = (k: CreationOrigin | 'other') =>
    k === 'other' ? '미분류' : CREATION_ORIGIN_LABELS[k];
  const labelKind = (k: CreationKind | 'other') =>
    k === 'other' ? '기타' : CREATION_KIND_LABELS[k];

  return Array.from(originMap.entries())
    .sort(([a], [b]) => {
      if (a === 'other' && b !== 'other') return 1;
      if (b === 'other' && a !== 'other') return -1;
      return labelOrigin(a).localeCompare(labelOrigin(b), 'ko');
    })
    .map(([originKey, kindMap]) => {
      const kinds: CreationKindGroup[] = Array.from(kindMap.entries())
        .sort(([a], [b]) => {
          if (a === 'other' && b !== 'other') return 1;
          if (b === 'other' && a !== 'other') return -1;
          return labelKind(a).localeCompare(labelKind(b), 'ko');
        })
        .map(([kindKey, items]) => ({
          kindKey,
          label: labelKind(kindKey),
          items,
        }));

      const count = kinds.reduce((sum, g) => sum + g.items.length, 0);
      return {
        originKey,
        label: labelOrigin(originKey),
        count,
        kinds,
      };
    });
}
