export type DefaultCategoryKey =
  | 'world'
  | 'color'
  | 'pattern'
  | 'relation'
  | 'ability'
  | 'knowledge'
  | 'title'
  | 'creation'
  | 'item'
  | 'place'
  | 'manastone'
  | 'creature';

export type MaterialCategoryKey = string;

export interface CustomCategory {
  key: string;
  title: string;
  desc: string;
}

export interface MaterialCategoryMeta {
  key: MaterialCategoryKey;
  title: string;
  desc: string;
  isCustom?: boolean;
}

export interface NovelSpace {
  id: string;
  user_id: string;
  title: string;
  is_favorite: boolean;
  custom_categories: CustomCategory[];
  created_at: string;
  updated_at: string;
}

export interface NovelSpaceInput {
  title: string;
  is_favorite?: boolean;
  custom_categories?: CustomCategory[];
}

export const MATERIAL_CATEGORIES: MaterialCategoryMeta[] = [
  {
    key: 'world',
    title: '세계관',
    desc: '세계의 배경, 법칙, 역사, 세력과 기본 설정',
  },
  {
    key: 'color',
    title: '색',
    desc: '색상의 의미, 속성, 상징과 계통 정리',
  },
  {
    key: 'pattern',
    title: '모양무늬',
    desc: '문양, 상징, 형태와 패턴 설정',
  },
  {
    key: 'relation',
    title: '관계',
    desc: '인물·세력·존재 간의 관계와 연결고리 정리',
  },
  {
    key: 'ability',
    title: '능력',
    desc: '스킬, 마법, 고유 능력과 발동 조건',
  },
  {
    key: 'knowledge',
    title: '지식',
    desc: '학문, 전승, 비기, 기록과 정보 자료',
  },
  {
    key: 'title',
    title: '칭호',
    desc: '칭호, 계급, 호칭과 획득 조건·효과',
  },
  {
    key: 'creation',
    title: '제작창조',
    desc: '조합법, 연성, 제작 과정과 창조 규칙',
  },
  {
    key: 'item',
    title: '물품',
    desc: '도구, 장비, 소모품과 유물 목록',
  },
  {
    key: 'place',
    title: '공간',
    desc: '지역, 장소, 차원과 특수 공간 설정',
  },
  {
    key: 'manastone',
    title: '마나석',
    desc: '마나석의 등급, 속성, 산출과 활용법',
  },
  {
    key: 'creature',
    title: '생명체',
    desc: '동물과 식물, 마수·약초 등 세계의 생명체 정리',
  },
];

export function isDefaultCategoryKey(value: string): value is DefaultCategoryKey {
  return MATERIAL_CATEGORIES.some((cat) => cat.key === value);
}

export function getAllCategoriesForSpace(space: NovelSpace | null): MaterialCategoryMeta[] {
  const custom = (space?.custom_categories ?? []).map((cat) => ({
    key: cat.key,
    title: cat.title,
    desc: cat.desc || '직접 만든 자료 공간',
    isCustom: true,
  }));
  return [...MATERIAL_CATEGORIES, ...custom];
}

export function findCategoryForSpace(
  space: NovelSpace | null,
  key: string | undefined
): MaterialCategoryMeta | null {
  if (!key) return null;
  return getAllCategoriesForSpace(space).find((cat) => cat.key === key) ?? null;
}

export interface NovelEntry {
  id: string;
  space_id: string;
  user_id: string;
  category: MaterialCategoryKey;
  title: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface NovelEntryInput {
  space_id: string;
  category: MaterialCategoryKey;
  title: string;
  content: string;
  is_pinned?: boolean;
}
