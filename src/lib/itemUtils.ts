import type { NovelEntry } from '../types/novel';

export const ITEM_MAJOR_LIST = [
  '물품',
  '음식',
  '의류',
  '인테리어',
  '제작재료',
  '탈것',
] as const;

export type ItemMajor = (typeof ITEM_MAJOR_LIST)[number];

export const ITEM_MINOR_PRESETS: Record<string, string[]> = {
  물품: ['방수용품', '의학용품', '장난감', '전투용품', '주방용품', '청결용품', '포장용품', '기타'],
  음식: ['드링크', '디저트', '디저트/재료', '메인/고기·생선', '메인/수프', '재료'],
  의류: ['내의', '상하의', '액세서리'],
  인테리어: ['가구', '바닥/벽'],
  제작재료: ['자연물', '제작품/합성'],
  탈것: ['육', '해', '공'],
};

export const ITEM_SUB_PRESETS: Record<string, string[]> = {
  의학용품: ['위험물', '약품', '응급도구'],
  전투용품: ['원거리 무기', '근접 무기', '방어구'],
  주방용품: ['식기', '조리도구', '그릇'],
  청결용품: ['바디', '헤어', '세탁'],
  드링크: ['음료', '주류', '발효주', '담금주', '차류'],
  디저트: ['사탕류', '제과', '아이스크림'],
  '디저트/재료': ['잼', '청', '시럽'],
  '메인/수프': ['인스턴트', '국/탕', '오르되브르'],
  재료: ['동물', '고기류', '해산물', '면', '보존식품', '소스류', '기름', '장', '알류'],
  액세서리: ['귀', '목', '손', '물품'],
  가구: ['공용', '욕실', '의자류', '테이블류', '수납'],
  '바닥/벽': ['바닥', '벽', '천장'],
  자연물: ['건축/공예/산업/요리', '건축/공예/산업/토목', '석재/인테리어/조각'],
  '제작품/합성': ['건축/토목', '공예/문구/산업/인쇄', '공예/산업/요리/화학'],
  육: ['차량', '마차', '이륜'],
  해: ['선박', '보트'],
  공: ['비행선', '항공기'],
};

export interface ItemMeta {
  major: string;
  minor: string;
  sub: string;
  detail: string;
  isElectronic: boolean;
}

export const DEFAULT_ITEM_META: ItemMeta = {
  major: '물품',
  minor: '',
  sub: '',
  detail: '',
  isElectronic: false,
};

const ITEM_HEADER_REGEX = /^<!--item:(\{[^\n]+\})-->\n?/;

export function serializeItemContent(meta: ItemMeta, description: string): string {
  const cleanMeta: ItemMeta = {
    major: meta.major.trim() || '물품',
    minor: meta.minor.trim(),
    sub: meta.sub.trim(),
    detail: meta.detail.trim(),
    isElectronic: Boolean(meta.isElectronic),
  };
  const header = `<!--item:${JSON.stringify(cleanMeta)}-->`;
  return description.trim() ? `${header}\n${description}` : header;
}

export function parseItemContent(content: string): {
  meta: ItemMeta | null;
  description: string;
} {
  const match = content.match(ITEM_HEADER_REGEX);
  if (!match) {
    return { meta: null, description: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<ItemMeta>;
    return {
      meta: {
        major: typeof parsed.major === 'string' && parsed.major.trim() ? parsed.major.trim() : '물품',
        minor: typeof parsed.minor === 'string' ? parsed.minor.trim() : '',
        sub: typeof parsed.sub === 'string' ? parsed.sub.trim() : '',
        detail: typeof parsed.detail === 'string' ? parsed.detail.trim() : '',
        isElectronic: Boolean(parsed.isElectronic),
      },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export interface ItemEntryNode {
  entry: NovelEntry;
  meta: ItemMeta | null;
  description: string;
}

export interface ItemSubGroup {
  subKey: string;
  label: string; // ''이면 소분류 헤더 없이 바로 표시
  items: ItemEntryNode[];
}

export interface ItemMinorGroup {
  minorKey: string;
  label: string;
  count: number;
  subs: ItemSubGroup[];
}

export interface ItemMajorSection {
  major: string;
  count: number;
  minors: ItemMinorGroup[];
}

/**
 * 물품 항목을 대분류 -> 중분류 -> (소분류) 트리로 그룹핑합니다.
 * 모든 단계는 ㄱㄴㄷ순으로 정렬하며, 기타/미분류는 아래에 배치합니다.
 */
export function groupItemEntries(entries: NovelEntry[]): ItemMajorSection[] {
  const majorMap = new Map<string, Map<string, Map<string, ItemEntryNode[]>>>();

  for (const entry of entries) {
    const parsed = parseItemContent(entry.content);
    const major = parsed.meta?.major || '물품';
    const minor = parsed.meta?.minor || '';
    const sub = parsed.meta?.sub || '';

    let minorMap = majorMap.get(major);
    if (!minorMap) {
      minorMap = new Map();
      majorMap.set(major, minorMap);
    }
    let subMap = minorMap.get(minor);
    if (!subMap) {
      subMap = new Map();
      minorMap.set(minor, subMap);
    }
    const list = subMap.get(sub) ?? [];
    list.push({ entry, meta: parsed.meta, description: parsed.description });
    subMap.set(sub, list);
  }

  return Array.from(majorMap.entries())
    .sort(([a], [b]) => {
      if (a === '기타' && b !== '기타') return 1;
      if (b === '기타' && a !== '기타') return -1;
      return a.localeCompare(b, 'ko', { numeric: true });
    })
    .map(([major, minorMap]) => {
      const minors: ItemMinorGroup[] = Array.from(minorMap.entries())
        .sort(([a], [b]) => {
          if (!a && b) return 1;
          if (!b && a) return -1;
          if (a === '기타' && b !== '기타') return 1;
          if (b === '기타' && a !== '기타') return -1;
          return a.localeCompare(b, 'ko', { numeric: true });
        })
        .map(([minorKey, subMap]) => {
          const hasAnyNamedSub = Array.from(subMap.keys()).some((k) => Boolean(k));
          const subs: ItemSubGroup[] = Array.from(subMap.entries())
            .sort(([a], [b]) => {
              if (!a && b) return 1;
              if (!b && a) return -1;
              return a.localeCompare(b, 'ko', { numeric: true });
            })
            .map(([subKey, items]) => ({
              subKey: subKey || '__none__',
              label: subKey || (hasAnyNamedSub ? '일반' : ''),
              items,
            }));

          const count = subs.reduce((sum, s) => sum + s.items.length, 0);
          return {
            minorKey: minorKey || '__none__',
            label: minorKey || '미분류',
            count,
            subs,
          };
        });

      const count = minors.reduce((sum, m) => sum + m.count, 0);
      return { major, count, minors };
    });
}
