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

export interface RelationBondSection {
  bondKey: RelationBond | 'other';
  label: string;
  items: RelationEntryNode[];
}

export function groupRelationEntries(entries: NovelEntry[]): RelationBondSection[] {
  const groups = new Map<RelationBond | 'other', RelationEntryNode[]>();

  for (const entry of entries) {
    const meta = parseRelationContent(entry.content);
    const key: RelationBond | 'other' = meta?.bond ?? 'other';
    const list = groups.get(key) ?? [];
    list.push({ entry, meta });
    groups.set(key, list);
  }

  const order: (RelationBond | 'other')[] = ['family', 'partner', 'friend', 'acquaintance', 'other'];
  const sections: RelationBondSection[] = [];

  for (const key of order) {
    const items = groups.get(key);
    if (items && items.length > 0) {
      sections.push({
        bondKey: key,
        label: key === 'other' ? '기타' : BOND_LABELS[key],
        items,
      });
    }
  }

  return sections;
}
