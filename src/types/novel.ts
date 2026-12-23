export interface NovelSpace {
  id: string;
  user_id: string;
  title: string;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface NovelSpaceInput {
  title: string;
  is_favorite?: boolean;
}

export type MaterialCategoryKey =
  | 'world'
  | 'color'
  | 'pattern'
  | 'ability'
  | 'knowledge'
  | 'title'
  | 'creation'
  | 'item'
  | 'place'
  | 'manastone';

export interface MaterialCategoryMeta {
  key: MaterialCategoryKey;
  title: string;
  desc: string;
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
];

export function isMaterialCategoryKey(value: string | undefined): value is MaterialCategoryKey {
  return MATERIAL_CATEGORIES.some((cat) => cat.key === value);
}

export function getMaterialCategory(key: MaterialCategoryKey): MaterialCategoryMeta {
  return MATERIAL_CATEGORIES.find((cat) => cat.key === key) ?? MATERIAL_CATEGORIES[0];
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
