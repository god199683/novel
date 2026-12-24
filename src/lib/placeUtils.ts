import type { NovelEntry } from '../types/novel';

export type PlaceType = 'safe' | 'city' | 'building' | 'dungeon' | 'dimension' | 'nature';

export type PlaceConnectionKind = 'road' | 'portal';

export interface PlaceConnection {
  targetId: string;
  kind: PlaceConnectionKind;
  label: string;
}

export interface PlaceMeta {
  placeType: PlaceType;
  world: string;
  parentId: string | null;
  x: number;
  y: number;
  hasPlaced: boolean;
  zoneRadius: number;
  zoneLabel: string;
  connections: PlaceConnection[];
}

export const PLACE_TYPE_LIST: PlaceType[] = [
  'safe',
  'city',
  'building',
  'dungeon',
  'dimension',
  'nature',
];

export const PLACE_TYPE_LABELS: Record<PlaceType, string> = {
  safe: '안전지대',
  city: '도시·마을',
  building: '건물·실내',
  dungeon: '던전·위험',
  dimension: '특수·차원',
  nature: '자연·지형',
};

export const PLACE_TYPE_COLORS: Record<PlaceType, string> = {
  safe: '#12997a',
  city: '#1e88e5',
  building: '#4a6bb5',
  dungeon: '#d64550',
  dimension: '#7c4dff',
  nature: '#2e9d5b',
};

export const ZONE_RADIUS_PRESETS = [
  { label: '없음', value: 0 },
  { label: '소', value: 70 },
  { label: '중', value: 115 },
  { label: '대', value: 170 },
] as const;

export const SYSTEM_MAP_WIDTH = 1000;
export const SYSTEM_MAP_HEIGHT = 640;

export const DEFAULT_PLACE_META: PlaceMeta = {
  placeType: 'city',
  world: '',
  parentId: null,
  x: 500,
  y: 320,
  hasPlaced: false,
  zoneRadius: 0,
  zoneLabel: '',
  connections: [],
};

const PLACE_HEADER_REGEX = /^<!--place:(\{[^\n]+\})-->\n?/;

export function serializePlaceContent(meta: PlaceMeta, description: string): string {
  const cleanMeta: PlaceMeta = {
    placeType: PLACE_TYPE_LIST.includes(meta.placeType) ? meta.placeType : 'city',
    world: meta.world.trim(),
    parentId: meta.parentId || null,
    x: Math.round(Number.isFinite(meta.x) ? meta.x : 500),
    y: Math.round(Number.isFinite(meta.y) ? meta.y : 320),
    hasPlaced: Boolean(meta.hasPlaced),
    zoneRadius: Math.max(0, Math.round(Number.isFinite(meta.zoneRadius) ? meta.zoneRadius : 0)),
    zoneLabel: meta.zoneLabel.trim(),
    connections: Array.isArray(meta.connections)
      ? meta.connections
          .filter((c) => c && typeof c.targetId === 'string' && c.targetId.trim())
          .map((c) => ({
            targetId: c.targetId,
            kind: c.kind === 'portal' ? 'portal' : 'road',
            label: typeof c.label === 'string' ? c.label.trim() : '',
          }))
      : [],
  };
  const header = `<!--place:${JSON.stringify(cleanMeta)}-->`;
  return description.trim() ? `${header}\n${description}` : header;
}

export function parsePlaceContent(content: string): {
  meta: PlaceMeta;
  description: string;
  hasHeader: boolean;
} {
  const match = content.match(PLACE_HEADER_REGEX);
  if (!match) {
    return {
      meta: { ...DEFAULT_PLACE_META },
      description: content,
      hasHeader: false,
    };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<PlaceMeta>;
    const placeType: PlaceType = PLACE_TYPE_LIST.includes(parsed.placeType as PlaceType)
      ? (parsed.placeType as PlaceType)
      : 'city';
    const connections: PlaceConnection[] = Array.isArray(parsed.connections)
      ? parsed.connections
          .filter(
            (c): c is PlaceConnection =>
              Boolean(c) && typeof c.targetId === 'string' && c.targetId.trim().length > 0
          )
          .map((c) => ({
            targetId: c.targetId,
            kind: c.kind === 'portal' ? 'portal' : 'road',
            label: typeof c.label === 'string' ? c.label.trim() : '',
          }))
      : [];

    return {
      meta: {
        placeType,
        world: typeof parsed.world === 'string' ? parsed.world.trim() : '',
        parentId: typeof parsed.parentId === 'string' && parsed.parentId ? parsed.parentId : null,
        x: typeof parsed.x === 'number' && Number.isFinite(parsed.x) ? parsed.x : 500,
        y: typeof parsed.y === 'number' && Number.isFinite(parsed.y) ? parsed.y : 320,
        hasPlaced: Boolean(parsed.hasPlaced),
        zoneRadius:
          typeof parsed.zoneRadius === 'number' && Number.isFinite(parsed.zoneRadius)
            ? Math.max(0, parsed.zoneRadius)
            : 0,
        zoneLabel: typeof parsed.zoneLabel === 'string' ? parsed.zoneLabel.trim() : '',
        connections,
      },
      description: content.slice(match[0].length),
      hasHeader: true,
    };
  } catch {
    return {
      meta: { ...DEFAULT_PLACE_META },
      description: content,
      hasHeader: false,
    };
  }
}

export interface PlaceEntryNode {
  entry: NovelEntry;
  meta: PlaceMeta;
  description: string;
}

export interface PlaceTypeSection {
  typeKey: PlaceType;
  label: string;
  items: PlaceEntryNode[];
}

export function groupPlaceEntries(entries: NovelEntry[]): PlaceTypeSection[] {
  const map = new Map<PlaceType, PlaceEntryNode[]>();

  for (const entry of entries) {
    const parsed = parsePlaceContent(entry.content);
    const list = map.get(parsed.meta.placeType) ?? [];
    list.push({ entry, meta: parsed.meta, description: parsed.description });
    map.set(parsed.meta.placeType, list);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => PLACE_TYPE_LABELS[a].localeCompare(PLACE_TYPE_LABELS[b], 'ko'))
    .map(([typeKey, items]) => ({
      typeKey,
      label: PLACE_TYPE_LABELS[typeKey],
      items,
    }));
}

export function getPlaceAncestors(
  placeId: string | null,
  nodeMap: Map<string, PlaceEntryNode>
): PlaceEntryNode[] {
  const chain: PlaceEntryNode[] = [];
  const visited = new Set<string>();
  let curr = placeId;
  while (curr && !visited.has(curr)) {
    visited.add(curr);
    const node = nodeMap.get(curr);
    if (!node) break;
    chain.unshift(node);
    curr = node.meta.parentId;
  }
  return chain;
}
