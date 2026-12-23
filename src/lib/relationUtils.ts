import type { NovelEntry } from '../types/novel';

export type RelationAffinity = 'enemy' | 'distrust' | 'neutral' | 'trust' | 'ally';
export type RelationBond = 'acquaintance' | 'family' | 'friend' | 'partner';
export type RelationSpecies = 'human' | 'animal' | 'plant' | 'nonhuman';
export type RelationGender = 'male' | 'female' | 'androgynous' | 'genderless';

export interface RelationMeta {
  worlds: string[];
  affinity: RelationAffinity;
  bond: RelationBond;
  species: RelationSpecies;
  gender: RelationGender | '';
  surname: string;
  honorific: string;
  birthdate: string;
  wand: string;
  flowerAndGem: string;
  animagus: string;
  personality: string;
  occupation: string;
}

export const AFFINITY_LIST: RelationAffinity[] = [
  'enemy',
  'distrust',
  'neutral',
  'trust',
  'ally',
];

export const AFFINITY_LABELS: Record<RelationAffinity, string> = {
  enemy: '적',
  distrust: '불신',
  neutral: '중립',
  trust: '신뢰',
  ally: '아군',
};

export const BOND_LIST: RelationBond[] = ['acquaintance', 'family', 'friend', 'partner'];

export const BOND_LABELS: Record<RelationBond, string> = {
  acquaintance: '지인',
  family: '가족',
  friend: '친구',
  partner: '파트너',
};

export const SPECIES_LIST: RelationSpecies[] = ['human', 'animal', 'plant', 'nonhuman'];

export const SPECIES_LABELS: Record<RelationSpecies, string> = {
  human: '사람',
  animal: '동물',
  plant: '식물',
  nonhuman: '인외',
};

export const GENDER_LIST: RelationGender[] = ['male', 'female', 'androgynous', 'genderless'];

export const GENDER_LABELS: Record<RelationGender, string> = {
  male: '남',
  female: '여',
  androgynous: '중성',
  genderless: '무성',
};

export const DEFAULT_RELATION_META: RelationMeta = {
  worlds: [],
  affinity: 'neutral',
  bond: 'acquaintance',
  species: 'human',
  gender: '',
  surname: '',
  honorific: '',
  birthdate: '',
  wand: '',
  flowerAndGem: '',
  animagus: '',
  personality: '',
  occupation: '',
};

const RELATION_HEADER_REGEX = /^<!--relation:(\{[^\n]+\})-->\n?/;

export function serializeRelationContent(meta: RelationMeta): string {
  return `<!--relation:${JSON.stringify(meta)}-->`;
}

export function parseRelationContent(content: string): RelationMeta | null {
  const match = content.match(RELATION_HEADER_REGEX);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[1]) as Partial<RelationMeta>;
    const affinity: RelationAffinity = AFFINITY_LIST.includes(parsed.affinity as RelationAffinity)
      ? (parsed.affinity as RelationAffinity)
      : 'neutral';
    const bond: RelationBond = BOND_LIST.includes(parsed.bond as RelationBond)
      ? (parsed.bond as RelationBond)
      : 'acquaintance';
    const species: RelationSpecies = SPECIES_LIST.includes(parsed.species as RelationSpecies)
      ? (parsed.species as RelationSpecies)
      : 'human';
    const gender: RelationGender | '' = GENDER_LIST.includes(parsed.gender as RelationGender)
      ? (parsed.gender as RelationGender)
      : '';
    const worlds = Array.isArray(parsed.worlds)
      ? parsed.worlds.filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
      : [];

    return {
      worlds,
      affinity,
      bond,
      species,
      gender,
      surname: typeof parsed.surname === 'string' ? parsed.surname.trim() : '',
      honorific: typeof parsed.honorific === 'string' ? parsed.honorific : '',
      birthdate: typeof parsed.birthdate === 'string' ? parsed.birthdate : '',
      wand: typeof parsed.wand === 'string' ? parsed.wand : '',
      flowerAndGem: typeof parsed.flowerAndGem === 'string' ? parsed.flowerAndGem : '',
      animagus: typeof parsed.animagus === 'string' ? parsed.animagus : '',
      personality: typeof parsed.personality === 'string' ? parsed.personality : '',
      occupation: typeof parsed.occupation === 'string' ? parsed.occupation : '',
    };
  } catch {
    return null;
  }
}

export interface RelationEntryNode {
  entry: NovelEntry;
  meta: RelationMeta | null;
}

export interface RelationSurnameGroup {
  surnameKey: string;
  label: string;
  items: RelationEntryNode[];
}

export interface RelationBondGroup {
  bondKey: RelationBond | 'other';
  label: string;
  count: number;
  surnames: RelationSurnameGroup[];
}

export interface RelationSpeciesSection {
  speciesKey: RelationSpecies | 'other';
  label: string;
  count: number;
  bonds: RelationBondGroup[];
}

/**
 * 관계 항목을 대분류(구분: 동물/사람/식물/인외) -> 중분류(관계: 가족/지인/친구/파트너) -> 소분류(성) 트리로 그룹핑합니다.
 * 대분류·중분류·소분류 모두 ㄱㄴㄷ순으로 정렬하며, 미지정/기타는 맨 아래에 배치합니다.
 */
export function groupRelationEntries(entries: NovelEntry[]): RelationSpeciesSection[] {
  const speciesMap = new Map<
    RelationSpecies | 'other',
    Map<RelationBond | 'other', Map<string, RelationEntryNode[]>>
  >();

  for (const entry of entries) {
    const meta = parseRelationContent(entry.content);
    const sKey: RelationSpecies | 'other' = meta?.species ?? 'other';
    const bKey: RelationBond | 'other' = meta?.bond ?? 'other';
    const surnameKey = meta?.surname?.trim() || '';

    let bondMap = speciesMap.get(sKey);
    if (!bondMap) {
      bondMap = new Map();
      speciesMap.set(sKey, bondMap);
    }
    let surnameMap = bondMap.get(bKey);
    if (!surnameMap) {
      surnameMap = new Map();
      bondMap.set(bKey, surnameMap);
    }
    const list = surnameMap.get(surnameKey) ?? [];
    list.push({ entry, meta });
    surnameMap.set(surnameKey, list);
  }

  const labelSpecies = (k: RelationSpecies | 'other') =>
    k === 'other' ? '기타' : SPECIES_LABELS[k];
  const labelBond = (k: RelationBond | 'other') =>
    k === 'other' ? '기타' : BOND_LABELS[k];

  return Array.from(speciesMap.entries())
    .sort(([a], [b]) => {
      if (a === 'other' && b !== 'other') return 1;
      if (b === 'other' && a !== 'other') return -1;
      return labelSpecies(a).localeCompare(labelSpecies(b), 'ko');
    })
    .map(([speciesKey, bondMap]) => {
      const bonds: RelationBondGroup[] = Array.from(bondMap.entries())
        .sort(([a], [b]) => {
          if (a === 'other' && b !== 'other') return 1;
          if (b === 'other' && a !== 'other') return -1;
          return labelBond(a).localeCompare(labelBond(b), 'ko');
        })
        .map(([bondKey, surnameMap]) => {
          const surnames: RelationSurnameGroup[] = Array.from(surnameMap.entries())
            .sort(([a], [b]) => {
              if (!a && b) return 1;
              if (!b && a) return -1;
              return a.localeCompare(b, 'ko', { numeric: true });
            })
            .map(([surnameKey, items]) => ({
              surnameKey: surnameKey || '__none__',
              label: surnameKey || '성 미지정',
              items,
            }));

          const bondCount = surnames.reduce((sum, s) => sum + s.items.length, 0);
          return {
            bondKey,
            label: labelBond(bondKey),
            count: bondCount,
            surnames,
          };
        });

      const count = bonds.reduce((sum, g) => sum + g.count, 0);
      return {
        speciesKey,
        label: labelSpecies(speciesKey),
        count,
        bonds,
      };
    });
}
