import type { NovelEntry } from '../types/novel';

export type PlaceType = 'country' | 'city' | 'building' | 'nature';

export type SystemMapKind = PlaceType | 'animal' | 'plant';

export const SYSTEM_MAP_KIND_LABELS: Record<SystemMapKind, string> = {
  country: '나라',
  city: '도시·마을',
  building: '건물·실내',
  nature: '자연·지형',
  animal: '동물',
  plant: '식물',
};

export const SYSTEM_MAP_KIND_COLORS: Record<SystemMapKind, string> = {
  country: '#2563eb',
  city: '#1e88e5',
  building: '#4a6bb5',
  nature: '#2e9d5b',
  animal: '#e07a2f',
  plant: '#149a6e',
};

export interface SystemMapNode {
  id: string;
  source: 'place' | 'creature';
  title: string;
  kind: SystemMapKind;
  x: number;
  y: number;
  hasPlaced: boolean;
  connections: PlaceConnection[];
  entry: NovelEntry;
}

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
  'country',
  'city',
  'building',
  'nature',
];

export const PLACE_TYPE_LABELS: Record<PlaceType, string> = {
  country: '나라',
  city: '도시·마을',
  building: '건물·실내',
  nature: '자연·지형',
};

export const PLACE_TYPE_COLORS: Record<PlaceType, string> = {
  country: '#2563eb',
  city: '#1e88e5',
  building: '#4a6bb5',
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

const MAP_PAD_X = 95;
const MAP_PAD_Y = 78;

function clampMapCoord(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.round(Math.max(MAP_PAD_X, Math.min(SYSTEM_MAP_WIDTH - MAP_PAD_X, x))),
    y: Math.round(Math.max(MAP_PAD_Y, Math.min(SYSTEM_MAP_HEIGHT - MAP_PAD_Y, y))),
  };
}

/**
 * 새 공간 생성 시 기존 마커와 겹치지 않는 깨끗한 좌표를 자동으로 계산합니다.
 */
export function findNextAutoPosition(
  existingNodes: PlaceEntryNode[],
  placeType: PlaceType = 'city'
): { x: number; y: number } {
  const placed = existingNodes.filter((n) => n.meta.hasPlaced);
  const cx = SYSTEM_MAP_WIDTH / 2;
  const cy = SYSTEM_MAP_HEIGHT / 2;

  if (placed.length === 0) {
    return { x: cx, y: cy };
  }

  // 유형별 선호 반경과 시작 각도
  const ringPref: Record<PlaceType, { r: number; angleOffset: number }> = {
    country: { r: 120, angleOffset: -Math.PI / 2 },
    city: { r: 175, angleOffset: -Math.PI / 4 },
    building: { r: 220, angleOffset: Math.PI / 6 },
    nature: { r: 265, angleOffset: Math.PI / 2 },
  };

  const pref = ringPref[placeType];
  let best = { x: cx, y: cy };
  let bestMinDist = -1;

  // 나선형 후보점 중 기존 마커들과 가장 여유 있게 떨어진 좌표 선택
  for (let ring = 0; ring < 5; ring += 1) {
    const rx = pref.r + ring * 68;
    const ry = rx * 0.64;
    const steps = 12 + ring * 4;
    for (let s = 0; s < steps; s += 1) {
      const angle = pref.angleOffset + (s / steps) * Math.PI * 2;
      const cand = clampMapCoord(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry);
      let minDist = Infinity;
      for (const n of placed) {
        const d = Math.hypot(cand.x - n.meta.x, cand.y - n.meta.y);
        if (d < minDist) minDist = d;
      }
      if (minDist >= 135) return cand;
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        best = cand;
      }
    }
  }

  return best;
}

/**
 * 모든 맵 항목(공간 + 생명체 동물·식물, 미배치 포함)을 유형별 구역 + 연결 경로 인접성 + 겹침 방지로 깔끔하게 자동 배치합니다.
 */
export function computeAutoLayoutPositions(
  nodes: SystemMapNode[]
): Map<string, { x: number; y: number }> {
  const result = new Map<string, { x: number; y: number }>();
  if (nodes.length === 0) return result;

  const cx = SYSTEM_MAP_WIDTH / 2;
  const cy = SYSTEM_MAP_HEIGHT / 2;

  if (nodes.length === 1) {
    result.set(nodes[0].id, { x: cx, y: cy });
    return result;
  }

  // 1) 유형별 초기 시드 배치 (나라 -> 도시·마을 -> 건물·실내 -> 자연·지형 -> 동물 -> 식물)
  const kindOrder: SystemMapKind[] = ['country', 'city', 'building', 'nature', 'animal', 'plant'];
  const sorted = [...nodes].sort((a, b) => {
    const ta = kindOrder.indexOf(a.kind);
    const tb = kindOrder.indexOf(b.kind);
    if (ta !== tb) return ta - tb;
    return a.title.localeCompare(b.title, 'ko', { numeric: true });
  });

  const pos = new Map<string, { x: number; y: number }>();
  const ringRadiusX: Record<SystemMapKind, number> = {
    country: 120,
    city: 195,
    building: 265,
    nature: 325,
    animal: 365,
    plant: 385,
  };

  const groupedByKind = new Map<SystemMapKind, SystemMapNode[]>();
  for (const n of sorted) {
    const arr = groupedByKind.get(n.kind) ?? [];
    arr.push(n);
    groupedByKind.set(n.kind, arr);
  }

  const activeKinds = kindOrder.filter((k) => (groupedByKind.get(k)?.length ?? 0) > 0);
  if (activeKinds.length === 1) {
    const list = sorted;
    const cols = Math.ceil(Math.sqrt(list.length * 1.45));
    const rows = Math.ceil(list.length / cols);
    const usableW = SYSTEM_MAP_WIDTH - MAP_PAD_X * 2;
    const usableH = SYSTEM_MAP_HEIGHT - MAP_PAD_Y * 2;
    list.forEach((n, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = cols === 1 ? cx : MAP_PAD_X + (col / (cols - 1)) * usableW;
      const y = rows === 1 ? cy : MAP_PAD_Y + (row / (rows - 1)) * usableH;
      pos.set(n.id, { x, y });
    });
  } else {
    activeKinds.forEach((k, kIdx) => {
      const list = groupedByKind.get(k)!;
      const rx = list.length === 1 && k === 'country' ? 0 : ringRadiusX[k];
      const ry = rx * 0.62;
      const angleBase = -Math.PI / 2 + kIdx * 0.52;
      list.forEach((n, idx) => {
        const angle = angleBase + (idx / Math.max(1, list.length)) * Math.PI * 2;
        pos.set(n.id, clampMapCoord(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry));
      });
    });
  }

  // 2) 연결선 수집 (중복 제거)
  const idSet = new Set(sorted.map((n) => n.id));
  const edges: [string, string][] = [];
  const seenEdge = new Set<string>();
  for (const n of sorted) {
    for (const c of n.connections) {
      if (!idSet.has(c.targetId) || c.targetId === n.id) continue;
      const key = [n.id, c.targetId].sort().join('::');
      if (seenEdge.has(key)) continue;
      seenEdge.add(key);
      edges.push([n.id, c.targetId]);
    }
  }

  // 3) 힘-기반 정돈 (연결된 공간은 가깝게 + 모든 마커 최소 간격 확보)
  const minSpacing = sorted.length > 20 ? 102 : sorted.length > 12 ? 120 : 142;
  const idealEdgeDist = 175;

  for (let iter = 0; iter < 85; iter += 1) {
    const disp = new Map<string, { dx: number; dy: number }>();
    for (const n of sorted) disp.set(n.id, { dx: 0, dy: 0 });

    for (let i = 0; i < sorted.length; i += 1) {
      const aId = sorted[i].id;
      const pa = pos.get(aId)!;
      for (let j = i + 1; j < sorted.length; j += 1) {
        const bId = sorted[j].id;
        const pb = pos.get(bId)!;
        let dx = pa.x - pb.x;
        let dy = pa.y - pb.y;
        let dist = Math.hypot(dx, dy);
        if (dist < 0.01) {
          dx = (i % 2 === 0 ? 1 : -1) * 4;
          dy = (j % 2 === 0 ? 1 : -1) * 4;
          dist = Math.hypot(dx, dy);
        }
        if (dist < minSpacing) {
          const push = ((minSpacing - dist) / dist) * 0.45;
          disp.get(aId)!.dx += dx * push;
          disp.get(aId)!.dy += dy * push;
          disp.get(bId)!.dx -= dx * push;
          disp.get(bId)!.dy -= dy * push;
        }
      }
    }

    for (const [aId, bId] of edges) {
      const pa = pos.get(aId)!;
      const pb = pos.get(bId)!;
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const dist = Math.hypot(dx, dy) || 1;
      const pull = ((dist - idealEdgeDist) / dist) * 0.08;
      disp.get(aId)!.dx += dx * pull;
      disp.get(aId)!.dy += dy * pull;
      disp.get(bId)!.dx -= dx * pull;
      disp.get(bId)!.dy -= dy * pull;
    }

    for (const n of sorted) {
      const id = n.id;
      const p = pos.get(id)!;
      const d = disp.get(id)!;
      const nx = p.x + d.dx + (cx - p.x) * 0.015;
      const ny = p.y + d.dy + (cy - p.y) * 0.015;
      pos.set(id, clampMapCoord(nx, ny));
    }
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pos.values()) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const shiftX = cx - (minX + maxX) / 2;
  const shiftY = cy - (minY + maxY) / 2;

  for (const [id, p] of pos.entries()) {
    result.set(id, clampMapCoord(p.x + shiftX, p.y + shiftY));
  }

  return result;
}
