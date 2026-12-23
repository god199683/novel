export type NovelStatus = 'planning' | 'writing' | 'completed' | 'archived';

export interface NovelSpace {
  id: string;
  user_id: string;
  title: string;
  description: string;
  genre: string;
  status: NovelStatus;
  tags: string[];
  cover_color: string;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface NovelSpaceInput {
  title: string;
  description: string;
  genre: string;
  status: NovelStatus;
  tags: string[];
  cover_color: string;
  is_favorite?: boolean;
}

export const STATUS_META: Record<
  NovelStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  planning: {
    label: '구상 중',
    bg: '#F2ECE1',
    text: '#7A5B2B',
    dot: '#B5893D',
  },
  writing: {
    label: '집필 중',
    bg: '#E6F0EC',
    text: '#245B49',
    dot: '#2F7D63',
  },
  completed: {
    label: '완결',
    bg: '#E8ECF4',
    text: '#2B4570',
    dot: '#3D5A80',
  },
  archived: {
    label: '보관',
    bg: '#EFECE8',
    text: '#666058',
    dot: '#8E877E',
  },
};

export interface CoverSwatch {
  name: string;
  hex: string;
}

export const COVER_PALETTE: CoverSwatch[] = [
  { name: '딥 잉크 블루', hex: '#3D5A80' },
  { name: '포레스트 세이지', hex: '#2F6F5E' },
  { name: '테라코타', hex: '#B45B3E' },
  { name: '버건디 플럼', hex: '#7B3E57' },
  { name: '오커 앰버', hex: '#A97136' },
  { name: '미드나잇 슬레이트', hex: '#3D4451' },
  { name: '로열 인디고', hex: '#4B4E8A' },
];

export const GENRE_PRESETS = [
  '판타지',
  '현대',
  '로맨스',
  '로맨스판타지',
  'SF',
  '미스터리',
  '무협',
  '역사',
  '스릴러',
  '일상',
];
