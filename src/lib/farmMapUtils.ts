import type { CreatureHabitat } from './creatureUtils';
import type { SystemMapKind, SystemMapNode } from './placeUtils';

export const FARM_COLS = 15;
export const FARM_ROWS = 11;
export const FARM_TILE_SIZE = 64;
export const FARM_MAP_WIDTH = FARM_COLS * FARM_TILE_SIZE; // 960
export const FARM_MAP_HEIGHT = FARM_ROWS * FARM_TILE_SIZE; // 704

export type FarmTerrain =
  | 'meadow'
  | 'sanctuary'
  | 'sacred_water'
  | 'path'
  | 'farmland'
  | 'flower_garden'
  | 'water'
  | 'pasture'
  | 'forest'
  | 'stone_plaza'
  | 'wood_floor'
  | 'sand'
  | 'snow'
  | 'mountain';

export const FARM_TERRAIN_LABELS: Record<FarmTerrain, string> = {
  meadow: '풀밭',
  sanctuary: '성역',
  sacred_water: '영수 샘',
  path: '오솔길',
  farmland: '밭·경작지',
  flower_garden: '꽃밭·정원',
  water: '물·바다',
  pasture: '목장·초원',
  forest: '숲·수풀',
  stone_plaza: '마을 광장',
  wood_floor: '건물 마당',
  sand: '모래·사막',
  snow: '설원·빙하',
  mountain: '산악·바위',
};

export interface FarmCenterLandmark {
  id: string;
  key: 'yeongsu' | 'world_tree';
  title: string;
  subtitle: string;
  col: number;
  row: number;
  terrain: FarmTerrain;
  description: string;
}

/**
 * 15 x 11 타일 격자의 정중앙 3x3(열 6~8, 행 4~6)은 신성한 영수 호수이며,
 * 그 한가운데(7, 5)에 세계수가 뿌리내려 솟아 있습니다.
 */
export const FARM_CENTER_COL = 7;
export const FARM_CENTER_ROW = 5;

export const FARM_CENTER_LAKE_TILES: { col: number; row: number }[] = [
  { col: 6, row: 4 },
  { col: 7, row: 4 },
  { col: 8, row: 4 },
  { col: 6, row: 5 },
  { col: 7, row: 5 },
  { col: 8, row: 5 },
  { col: 6, row: 6 },
  { col: 7, row: 6 },
  { col: 8, row: 6 },
];

export const FARM_CENTER_LANDMARKS: FarmCenterLandmark[] = [
  {
    id: '__landmark_world_tree__',
    key: 'world_tree',
    title: '세계수',
    subtitle: '영수 한가운데의 수호 대수',
    col: 7,
    row: 5,
    terrain: 'sacred_water',
    description:
      '영수 호수의 정가운데 작은 섬에 뿌리내린 거대한 세계수입니다. 맑은 영수의 기운을 머금고 사방의 나라와 마을, 동식물을 품어 안습니다.',
  },
  {
    id: '__landmark_yeongsu__',
    key: 'yeongsu',
    title: '영수',
    subtitle: '세계수를 감싸는 신성한 성수',
    col: 7,
    row: 6,
    terrain: 'sacred_water',
    description:
      '세계수를 사방에서 감싸며 맑게 빛나는 영수(靈水)입니다. 주변의 대지와 모든 생명체에 끝없는 생명력을 불어넣습니다.',
  },
];

export function isCenterLandmarkTile(col: number, row: number): boolean {
  return col >= 6 && col <= 8 && row >= 4 && row <= 6;
}

export function tileToPixel(col: number, row: number): { x: number; y: number } {
  const c = Math.max(0, Math.min(FARM_COLS - 1, Math.round(col)));
  const r = Math.max(0, Math.min(FARM_ROWS - 1, Math.round(row)));
  return {
    x: c * FARM_TILE_SIZE + FARM_TILE_SIZE / 2,
    y: r * FARM_TILE_SIZE + FARM_TILE_SIZE / 2,
  };
}

export function pixelToTile(x: number, y: number): { col: number; row: number } {
  const col = Math.max(0, Math.min(FARM_COLS - 1, Math.floor(x / FARM_TILE_SIZE)));
  const row = Math.max(0, Math.min(FARM_ROWS - 1, Math.floor(y / FARM_TILE_SIZE)));
  return { col, row };
}

export function tileKey(col: number, row: number): string {
  return `${col},${row}`;
}

export function findNearestFreeTile(
  preferredCol: number,
  preferredRow: number,
  occupied: Set<string>
): { col: number; row: number } {
  const clampCol = Math.max(0, Math.min(FARM_COLS - 1, Math.round(preferredCol)));
  const clampRow = Math.max(0, Math.min(FARM_ROWS - 1, Math.round(preferredRow)));

  if (!isCenterLandmarkTile(clampCol, clampRow) && !occupied.has(tileKey(clampCol, clampRow))) {
    return { col: clampCol, row: clampRow };
  }

  let best: { col: number; row: number; dist: number } | null = null;
  for (let r = 0; r < FARM_ROWS; r += 1) {
    for (let c = 0; c < FARM_COLS; c += 1) {
      if (isCenterLandmarkTile(c, r)) continue;
      if (occupied.has(tileKey(c, r))) continue;
      const dist = Math.hypot(c - clampCol, r - clampRow);
      if (!best || dist < best.dist) {
        best = { col: c, row: r, dist };
      }
    }
  }
  return best ? { col: best.col, row: best.row } : { col: 0, row: 0 };
}

// ============================================================================
// 공간·동물·식물 이름/설명/유형 기반 자동 지형 추론 엔진
// ============================================================================

const WATER_KEYWORDS = [
  '바다',
  '해양',
  '심해',
  '호수',
  '강가',
  '강물',
  '하천',
  '폭포',
  '연못',
  '항구',
  '해변',
  '백사장',
  '부두',
  '군도',
  '온천',
  '수로',
  '운하',
  '습지',
  '갯벌',
  '수중',
  '오징어',
  '참치',
  '문어',
  '고래',
  '상어',
  '돌고래',
  '물고기',
  '어류',
  '연어',
  '잉어',
  '붕어',
  '금붕어',
  '송어',
  '고등어',
  '멸치',
  '갈치',
  '광어',
  '우럭',
  '장어',
  '새우',
  '랍스터',
  '꽃게',
  '소라',
  '조개',
  '전복',
  '해파리',
  '불가사리',
  '물개',
  '바다표범',
  '해달',
  '수달',
  '개구리',
  '두꺼비',
  '도롱뇽',
  '거북',
  '악어',
  '오리',
  '백조',
  '갈매기',
  '인어',
  '해룡',
  '크라켄',
  '바다뱀',
  '물뱀',
  '아나콘다',
  '연꽃',
  '수련',
  '해초',
  '미역',
  '다시마',
  '부레옥잠',
  '수초',
  '갈대',
  '산호',
  '해산물',
  '바닷속',
  '수생',
];

const SNOW_KEYWORDS = [
  '설원',
  '설산',
  '빙하',
  '빙원',
  '만년설',
  '얼음',
  '빙결',
  '겨울',
  '극지',
  '눈밭',
  '눈산',
  '북극',
  '남극',
  '툰드라',
  '펭귄',
  '북극곰',
  '북극여우',
  '눈표범',
  '순록',
  '설표',
  '설화',
  '빙설',
];

const SAND_KEYWORDS = [
  '사막',
  '황무지',
  '모래',
  '사구',
  '오아시스',
  '건조지대',
  '황야',
  '피라미드',
  '선인장',
  '낙타',
  '전갈',
  '사막여우',
  '미어캣',
  '방울뱀',
  '야자수',
];

const MOUNTAIN_KEYWORDS = [
  '산맥',
  '고산',
  '절벽',
  '협곡',
  '동굴',
  '광산',
  '화산',
  '용암',
  '암석',
  '바위산',
  '고원',
  '분화구',
  '석산',
  '채석장',
  '봉우리',
  '독수리',
  '매',
  '수리',
  '콘도르',
  '산양',
  '드래곤',
  '용',
  '와이번',
  '그리핀',
  '박쥐',
  '골렘',
];

const FLOWER_KEYWORDS = [
  '무궁화',
  '장미',
  '벚꽃',
  '튤립',
  '백합',
  '해바라기',
  '라벤더',
  '동백',
  '국화',
  '진달래',
  '개나리',
  '철쭉',
  '수국',
  '카네이션',
  '민들레',
  '프리지아',
  '데이지',
  '제비꽃',
  '안개꽃',
  '코스모스',
  '매화',
  '목련',
  '치자',
  '은방울꽃',
  '물망초',
  '유채',
  '라일락',
  '히아신스',
  '수선화',
  '모란',
  '작약',
  '꽃밭',
  '화원',
  '정원',
  '꽃길',
  '온실',
  '식물원',
  '나비',
  '꿀벌',
  '벌새',
  '꽃',
];

const FARMLAND_KEYWORDS = [
  '밭',
  '논',
  '농장',
  '농지',
  '과수원',
  '경작',
  '재배',
  '벼',
  '쌀',
  '보리',
  '밀',
  '귀리',
  '옥수수',
  '고추',
  '감자',
  '고구마',
  '당근',
  '배추',
  '양배추',
  '상추',
  '시금치',
  '양파',
  '마늘',
  '파',
  '오이',
  '가지',
  '토마토',
  '딸기',
  '사과',
  '복숭아',
  '포도',
  '귤',
  '오렌지',
  '레몬',
  '수박',
  '참외',
  '멜론',
  '호박',
  '콩',
  '팥',
  '땅콩',
  '녹차',
  '차나무',
  '커피',
  '허브',
  '약초',
  '인삼',
  '채소',
  '곡물',
  '작물',
  '과일',
  '열매',
];

const FOREST_KEYWORDS = [
  '숲',
  '삼림',
  '밀림',
  '정글',
  '수풀',
  '우림',
  '계곡',
  '수목원',
  '나무',
  '소나무',
  '참나무',
  '떡갈나무',
  '자작나무',
  '단풍나무',
  '은행나무',
  '버드나무',
  '대나무',
  '전나무',
  '삼나무',
  '버섯',
  '이끼',
  '고사리',
  '덩굴',
  '다람쥐',
  '올빼미',
  '부엉이',
  '딱따구리',
  '까마귀',
  '까치',
  '참새',
  '멧돼지',
  '곰',
  '반달곰',
  '호랑이',
  '표범',
  '늑대',
  '여우',
  '사슴',
  '노루',
  '고라니',
  '너구리',
  '오소리',
  '고슴도치',
  '원숭이',
  '판다',
  '코알라',
  '뱀',
  '독사',
  '살모사',
  '구렁이',
  '코브라',
  '비단뱀',
  '보아뱀',
  '도마뱀',
  '카멜레온',
  '이구아나',
  '거미',
  '사슴벌레',
  '장수풍뎅이',
  '개미',
  '사마귀',
  '부엉',
  '요정',
  '정령',
  '엘프',
  '드라이어드',
];

const PASTURE_KEYWORDS = [
  '목장',
  '초원',
  '들판',
  '평원',
  '방목',
  '축사',
  '마구간',
  '젖소',
  '황소',
  '송아지',
  '강아지',
  '개',
  '고양이',
  '야옹',
  '말',
  '조랑말',
  '유니콘',
  '페가수스',
  '양',
  '염소',
  '돼지',
  '닭',
  '병아리',
  '토끼',
  '알파카',
  '라마',
  '당나귀',
  '거위',
  '칠면조',
  '햄스터',
  '기니피그',
  '사자',
  '기린',
  '코끼리',
  '얼룩말',
  '치타',
  '캥거루',
];

const STONE_PLAZA_KEYWORDS = [
  '제국',
  '왕국',
  '공국',
  '공화국',
  '연방',
  '국가',
  '나라',
  '수도',
  '왕도',
  '도시',
  '성채',
  '요새',
  '성벽',
  '왕궁',
  '궁전',
  '광장',
  '시장',
  '상업지구',
  '마을',
  '자치령',
  '영지',
  '길드',
  '아카데미',
  '신전',
  '대성당',
  '투기장',
];

const WOOD_FLOOR_KEYWORDS = [
  '집',
  '저택',
  '별장',
  '오두막',
  '여관',
  '주점',
  '선술집',
  '카페',
  '빵집',
  '상점',
  '가게',
  '공방',
  '대장간',
  '도서관',
  '서재',
  '연구소',
  '실험실',
  '학교',
  '교실',
  '병원',
  '치료소',
  '약국',
  '창고',
  '헛간',
  '방',
  '기숙사',
  '사무실',
  '작업실',
];

function hasAnyKeyword(text: string, exactWords: string[], keywords: string[]): boolean {
  return keywords.some((kw) =>
    kw.length <= 1 ? exactWords.includes(kw) : text.includes(kw)
  );
}

function matchTerrainFromText(
  text: string,
  kind: SystemMapKind,
  options?: { allowWater?: boolean; allowBuildings?: boolean }
): FarmTerrain | null {
  const clean = text.trim().toLowerCase();
  if (!clean) return null;

  const allowWater = options?.allowWater ?? true;
  const allowBuildings = options?.allowBuildings ?? true;

  // 단일 글자 오탐 방지: 1글자 키워드는 정확 단어 매칭만 허용
  const exactWords = clean.split(/[\s,./()[\]·\-_]+/).filter(Boolean);
  const hasWord = (w: string) => exactWords.includes(w);

  if (
    allowWater &&
    (hasAnyKeyword(clean, exactWords, WATER_KEYWORDS) ||
      hasWord('강') ||
      hasWord('해') ||
      hasWord('물') ||
      hasWord('섬') ||
      hasWord('늪') ||
      (hasWord('김') && kind === 'plant'))
  ) {
    return 'water';
  }
  if (hasAnyKeyword(clean, exactWords, SNOW_KEYWORDS)) return 'snow';
  if (hasAnyKeyword(clean, exactWords, SAND_KEYWORDS)) return 'sand';
  if (hasAnyKeyword(clean, exactWords, MOUNTAIN_KEYWORDS) || hasWord('산')) return 'mountain';
  if (hasAnyKeyword(clean, exactWords, FLOWER_KEYWORDS)) return 'flower_garden';
  if (hasAnyKeyword(clean, exactWords, FARMLAND_KEYWORDS) || hasWord('배') || hasWord('무')) {
    // '배'는 식물이거나 과일 문맥일 때만 밭으로 처리
    if (hasWord('배') && kind !== 'plant' && !clean.includes('과일')) {
      // pass
    } else if (hasWord('무') && kind !== 'plant') {
      // pass
    } else {
      return 'farmland';
    }
  }
  if (hasAnyKeyword(clean, exactWords, FOREST_KEYWORDS)) return 'forest';
  if (hasAnyKeyword(clean, exactWords, PASTURE_KEYWORDS) || hasWord('소')) {
    if (hasWord('소') && kind !== 'animal' && !clean.includes('목장')) {
      // pass
    } else {
      return 'pasture';
    }
  }
  if (allowBuildings && hasAnyKeyword(clean, exactWords, WOOD_FLOOR_KEYWORDS)) return 'wood_floor';
  if (allowBuildings && hasAnyKeyword(clean, exactWords, STONE_PLAZA_KEYWORDS)) return 'stone_plaza';

  return null;
}

/**
 * 공간·동물·식물의 서식 영역(공/육/해), 이름, 설명, 유형을 분석해
 * 가장 어울리는 농장 타일 지형을 자동으로 결정합니다.
 */
export function inferTerrainForNode(node: {
  title: string;
  description?: string;
  kind: SystemMapKind;
  habitats?: CreatureHabitat[];
}): FarmTerrain {
  // 생명체(동물·식물)는 지정된 서식 영역(공·육·해)을 최우선 기준으로 지형을 결정
  if ((node.kind === 'animal' || node.kind === 'plant') && node.habitats && node.habitats.length > 0) {
    const hasAir = node.habitats.includes('air');
    const hasLand = node.habitats.includes('land');
    const hasSea = node.habitats.includes('sea');

    // 1) 순수 '해' 생물은 항상 물·바다 지형
    if (hasSea && !hasLand && !hasAir) {
      return 'water';
    }

    // 2) '육·해' / '공·해' (수변·양서·해조류)는 물·바다 수변 지형
    if (hasSea && !(hasAir && hasLand)) {
      return 'water';
    }

    // 3) '공·육·해' 전천후 생물은 제목 기준으로 물/산악/숲 분기
    if (hasAir && hasLand && hasSea) {
      const fromTitle = matchTerrainFromText(node.title, node.kind, {
        allowWater: true,
        allowBuildings: false,
      });
      if (fromTitle) return fromTitle;
      return 'mountain';
    }

    // 4) 순수 '공' 생물은 꽃밭(꿀벌/나비 등)·설원을 제외하면 북동쪽 하늘·고지대('mountain')로 배치
    if (hasAir && !hasLand && !hasSea) {
      const fromTitle = matchTerrainFromText(node.title, node.kind, {
        allowWater: false,
        allowBuildings: false,
      });
      if (fromTitle === 'flower_garden' || fromTitle === 'snow') {
        return fromTitle;
      }
      return 'mountain';
    }

    // 5) '해'가 없는 순수 육상('육') 또는 '공·육' 생물: 절대 물('water')로 배치하지 않음!
    const fromTitle = matchTerrainFromText(node.title, node.kind, {
      allowWater: false,
      allowBuildings: false,
    });
    if (fromTitle) return fromTitle;

    if (node.description) {
      const fromDesc = matchTerrainFromText(node.description, node.kind, {
        allowWater: false,
        allowBuildings: false,
      });
      if (fromDesc) return fromDesc;
    }

    if (hasAir) return 'mountain';
    return node.kind === 'plant' ? 'farmland' : 'pasture';
  }

  // 공간(나라/도시/건물/자연) 또는 영역 정보 없는 항목
  const fromTitle = matchTerrainFromText(node.title, node.kind);
  if (fromTitle) return fromTitle;

  if (node.description) {
    const fromDesc = matchTerrainFromText(node.description, node.kind);
    if (fromDesc) return fromDesc;
  }

  switch (node.kind) {
    case 'country':
      return 'stone_plaza';
    case 'city':
      return 'stone_plaza';
    case 'building':
      return 'wood_floor';
    case 'nature':
      return 'forest';
    case 'animal':
      return 'pasture';
    case 'plant':
      return 'farmland';
  }
}

// ============================================================================
// 중앙 영수·세계수 주위 구역별 스마트 자동 배치 알고리즘
// ============================================================================

interface ZoneAnchor {
  col: number;
  row: number;
}

function getPreferredZoneAnchor(
  kind: SystemMapKind,
  terrain: FarmTerrain,
  habitats?: CreatureHabitat[]
): ZoneAnchor {
  const hasAir = Boolean(habitats?.includes('air'));
  const hasLand = Boolean(habitats?.includes('land'));
  const hasSea = Boolean(habitats?.includes('sea'));

  // 수생 생물 및 물/바다 공간은 남동쪽 연못·바다 구역으로 집결
  // (육·해 / 공·해 양서·수변 생물은 물가 기슭, 순수 해 생물은 깊은 수역)
  if (terrain === 'water') {
    if (hasSea && (hasLand || hasAir)) {
      return { col: 10.4, row: 7.8 };
    }
    return { col: 11.8, row: 8.8 };
  }
  // 공중('공', '공·육') 및 설원·산악은 북동쪽 고지대·하늘 구역
  if (terrain === 'snow' || terrain === 'mountain') {
    return hasAir ? { col: 12.2, row: 1.6 } : { col: 12.2, row: 2.2 };
  }
  // 사막·모래는 남서쪽 외곽
  if (terrain === 'sand') return { col: 2.0, row: 8.8 };
  // 꽃밭은 중앙 서쪽/남서쪽 정원
  if (terrain === 'flower_garden') return { col: 3.6, row: 6.8 };
  // 밭·작물은 서쪽 농지 구역
  if (terrain === 'farmland') return { col: 2.8, row: 4.8 };
  // 목장·동물은 동쪽 목초지 구역 (남동쪽 수역과 확실히 분리)
  if (terrain === 'pasture') return { col: 11.6, row: 4.5 };
  // 숲·자연은 북서·외곽 숲 구역
  if (terrain === 'forest') return { col: 2.4, row: 2.0 };

  // 나라·도시·건물은 중앙 북쪽 마을 광장·길 주변
  switch (kind) {
    case 'country':
      return { col: 7.0, row: 1.8 };
    case 'city':
      return { col: 7.0, row: 2.6 };
    case 'building':
      return { col: 5.4, row: 2.8 };
    case 'nature':
      return { col: 2.4, row: 2.0 };
    case 'animal':
      return { col: 11.6, row: 4.5 };
    case 'plant':
      return { col: 3.0, row: 5.4 };
  }
}

/**
 * 선택된 항목들만 중앙의 영수 호수(3x3)·세계수(7,5) 주위로 영역·지형·유형 구역에 맞춰 겹침 없이 자동 배치합니다.
 * pinnedTiles를 전달하면 이미 고정 배치된 공간·수동 이동 항목 타일을 피해 자동 배치합니다.
 */
export function computeFarmAutoLayout(
  selectedNodes: SystemMapNode[],
  pinnedTiles: { col: number; row: number; terrain: FarmTerrain }[] = []
): Map<string, { col: number; row: number; x: number; y: number; terrain: FarmTerrain }> {
  const result = new Map<
    string,
    { col: number; row: number; x: number; y: number; terrain: FarmTerrain }
  >();
  if (selectedNodes.length === 0) return result;

  // 중앙 3x3 영수 호수 & 세계수(7,5) + 이미 고정 배치된 타일 예약
  const occupied = new Set<string>(
    FARM_CENTER_LAKE_TILES.map((t) => tileKey(t.col, t.row))
  );
  const placedCoords: { col: number; row: number; terrain: FarmTerrain }[] = [];
  for (const p of pinnedTiles) {
    occupied.add(tileKey(p.col, p.row));
    placedCoords.push(p);
  }

  // 같은 구역·유형끼리 보기 좋게 모이도록 정렬
  const terrainOrder: FarmTerrain[] = [
    'stone_plaza',
    'wood_floor',
    'flower_garden',
    'farmland',
    'pasture',
    'water',
    'forest',
    'mountain',
    'snow',
    'sand',
    'meadow',
    'path',
    'sanctuary',
    'sacred_water',
  ];

  const enriched = selectedNodes
    .map((node) => ({
      node,
      terrain: inferTerrainForNode(node),
    }))
    .sort((a, b) => {
      const ta = terrainOrder.indexOf(a.terrain);
      const tb = terrainOrder.indexOf(b.terrain);
      if (ta !== tb) return ta - tb;
      return a.node.title.localeCompare(b.node.title, 'ko', { numeric: true });
    });

  for (const item of enriched) {
    const anchor = getPreferredZoneAnchor(item.node.kind, item.terrain, item.node.habitats);
    let bestTile: { col: number; row: number } | null = null;
    let bestScore = Infinity;

    for (let r = 0; r < FARM_ROWS; r += 1) {
      for (let c = 0; c < FARM_COLS; c += 1) {
        if (occupied.has(tileKey(c, r))) continue;

        // 영수 바로 앞 호숫가 산책로(7,7)는 캐릭터 시작점으로 약간 후순위
        const startPenalty = c === 7 && r === 7 ? 3.0 : 0;

        // 앵커와의 거리
        const anchorDist = Math.hypot(c - anchor.col, r - anchor.row);

        // 같은 지형 항목과는 자연스러운 군락, 다른 지형(특히 물 vs 육지)과는 확실한 분리
        let crowdPenalty = 0;
        let sameTerrainBonus = 0;
        for (const p of placedCoords) {
          const d = Math.hypot(c - p.col, r - p.row);
          if (p.terrain === item.terrain) {
            if (d < 1.15) {
              crowdPenalty += 0.9;
            } else if (d <= 2.4) {
              sameTerrainBonus -= 0.45;
            }
          } else if (
            (p.terrain === 'water' && item.terrain !== 'water') ||
            (p.terrain !== 'water' && item.terrain === 'water')
          ) {
            if (d < 2.2) {
              crowdPenalty += 4.2;
            }
          } else if (d < 1.6) {
            crowdPenalty += 2.2;
          }
        }

        const isEdgeBiome =
          item.terrain === 'forest' ||
          item.terrain === 'snow' ||
          item.terrain === 'mountain' ||
          item.terrain === 'sand' ||
          item.terrain === 'water';
        const edgePenalty =
          !isEdgeBiome && (c === 0 || c === FARM_COLS - 1 || r === 0 || r === FARM_ROWS - 1)
            ? 1.5
            : 0;

        // 십자 메인 길(col=7 또는 row=5)은 가급적 길로 비워둠
        const distCenter = Math.hypot(c - FARM_CENTER_COL, r - FARM_CENTER_ROW);
        const isMainRoad = (c === FARM_CENTER_COL || r === FARM_CENTER_ROW) && distCenter <= 4.8;
        const roadPenalty = isMainRoad ? 1.8 : 0;

        const score =
          anchorDist + startPenalty + crowdPenalty + sameTerrainBonus + edgePenalty + roadPenalty;

        if (score < bestScore) {
          bestScore = score;
          bestTile = { col: c, row: r };
        }
      }
    }

    const chosen = bestTile ?? findNearestFreeTile(anchor.col, anchor.row, occupied);
    occupied.add(tileKey(chosen.col, chosen.row));
    placedCoords.push({ col: chosen.col, row: chosen.row, terrain: item.terrain });

    const px = tileToPixel(chosen.col, chosen.row);
    result.set(item.node.id, {
      col: chosen.col,
      row: chosen.row,
      x: px.x,
      y: px.y,
      terrain: item.terrain,
    });
  }

  return result;
}

// ============================================================================
// 배치된 공간·동물·식물에 맞춘 지형 자동 생성기 (15 x 11 타일 그리드)
// ============================================================================

export interface PlacedTileAssignment {
  node: SystemMapNode;
  col: number;
  row: number;
  terrain: FarmTerrain;
}

/**
 * 배치된 모든 마커(공간·동물·식물)와 중앙 영수 호수·세계수를 바탕으로
 * 각 항목에 어울리는 지형과 주변 자연스러운 농장 타일을 자동 생성합니다.
 */
export function buildFarmTerrainGrid(assignments: PlacedTileAssignment[]): FarmTerrain[][] {
  // 1) 기본 잔디밭 초기화
  const grid: FarmTerrain[][] = Array.from({ length: FARM_ROWS }, () =>
    Array.from({ length: FARM_COLS }, () => 'meadow' as FarmTerrain)
  );

  // 2) 영수 호수를 감싸는 1칸 성역 호숫가 잔디(열 5~9, 행 3~7)
  for (let c = 5; c <= 9; c += 1) {
    for (let r = 3; r <= 7; r += 1) {
      grid[r][c] = 'sanctuary';
    }
  }

  // 북·남·서·동으로 이어지는 흙길
  for (let r = 1; r <= 3; r += 1) {
    grid[r][7] = 'path';
  }
  for (let r = 7; r <= 9; r += 1) {
    grid[r][7] = 'path';
  }
  for (let c = 2; c <= 5; c += 1) {
    grid[5][c] = 'path';
  }
  for (let c = 9; c <= 12; c += 1) {
    grid[5][c] = 'path';
  }

  // 3) 배치된 각 항목의 위치와 어울리는 지형 기록
  const nodeTileSet = new Set<string>();
  const expandCandidates: { col: number; row: number; terrain: FarmTerrain }[] = [];

  for (const item of assignments) {
    if (isCenterLandmarkTile(item.col, item.row)) continue;
    grid[item.row][item.col] = item.terrain;
    nodeTileSet.add(tileKey(item.col, item.row));
    expandCandidates.push({ col: item.col, row: item.row, terrain: item.terrain });
  }

  // 4) 배치된 항목의 지형을 인접 빈 풀밭 타일로 자연스럽게 1칸 확장
  const expandableTerrains = new Set<FarmTerrain>([
    'water',
    'farmland',
    'flower_garden',
    'pasture',
    'forest',
    'snow',
    'sand',
    'mountain',
    'stone_plaza',
  ]);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  const deterministicPick = (c: number, r: number) => ((c * 31 + r * 17) % 5) < 3;

  for (const src of expandCandidates) {
    if (!expandableTerrains.has(src.terrain)) continue;
    for (const [dc, dr] of dirs) {
      const nc = src.col + dc;
      const nr = src.row + dr;
      if (nc < 0 || nc >= FARM_COLS || nr < 0 || nr >= FARM_ROWS) continue;
      if (isCenterLandmarkTile(nc, nr)) continue;
      if (nodeTileSet.has(tileKey(nc, nr))) continue;
      if (grid[nr][nc] !== 'meadow') continue;

      if (
        src.terrain === 'water' ||
        src.terrain === 'pasture' ||
        src.terrain === 'snow' ||
        src.terrain === 'sand' ||
        deterministicPick(nc, nr)
      ) {
        grid[nr][nc] = src.terrain;
      }
    }
  }

  // 5) 중앙 3x3(열 6~8, 행 4~6)은 신성한 영수 호수로 최우선 고정 (정중앙 7,5에 세계수!)
  for (const t of FARM_CENTER_LAKE_TILES) {
    grid[t.row][t.col] = 'sacred_water';
  }

  return grid;
}

// ============================================================================
// 마을 구역 팻말 (한눈에 보는 구역 가이드)
// ============================================================================

export interface FarmZoneSignpost {
  id: string;
  label: string;
  sublabel: string;
  col: number;
  row: number;
  tone: 'center' | 'village' | 'farm' | 'pasture' | 'water' | 'wild';
}

export const FARM_ZONE_SIGNPOSTS: FarmZoneSignpost[] = [
  {
    id: 'zone-village',
    label: '마을 · 나라 구역',
    sublabel: '북쪽 광장',
    col: 7.0,
    row: 0.7,
    tone: 'village',
  },
  {
    id: 'zone-farm',
    label: '농장 · 꽃밭 구역',
    sublabel: '서쪽 경작지',
    col: 2.2,
    row: 5.0,
    tone: 'farm',
  },
  {
    id: 'zone-pasture',
    label: '목장 · 초원 구역',
    sublabel: '동쪽 목초지',
    col: 12.2,
    row: 4.0,
    tone: 'pasture',
  },
  {
    id: 'zone-water',
    label: '호수 · 바다 구역',
    sublabel: '남동쪽 해·수변',
    col: 11.6,
    row: 9.2,
    tone: 'water',
  },
  {
    id: 'zone-wild',
    label: '자연 · 숲 구역',
    sublabel: '북서쪽 육·숲',
    col: 2.0,
    row: 1.0,
    tone: 'wild',
  },
  {
    id: 'zone-sky',
    label: '고지대 · 하늘 구역',
    sublabel: '북동쪽 공·산악',
    col: 12.2,
    row: 0.9,
    tone: 'village',
  },
];

// ============================================================================
// 캐릭터 탐험용 타일 길찾기 (BFS — 100% 로컬 계산)
// ============================================================================

export function findWalkPath(
  start: { col: number; row: number },
  goal: { col: number; row: number },
  blockedTiles: Set<string>
): { col: number; row: number }[] {
  if (start.col === goal.col && start.row === goal.row) return [];

  const targetKey = tileKey(goal.col, goal.row);
  const startKey = tileKey(start.col, start.row);

  // 목표 타일이 막혀 있으면 인접한 가장 가까운 빈 타일을 목적지로 설정
  let effectiveGoal = goal;
  if (blockedTiles.has(targetKey)) {
    const dirs = [
      [0, 1],
      [0, -1],
      [-1, 0],
      [1, 0],
    ];
    let bestAdj: { col: number; row: number; dist: number } | null = null;
    for (const [dc, dr] of dirs) {
      const nc = goal.col + dc;
      const nr = goal.row + dr;
      if (nc < 0 || nc >= FARM_COLS || nr < 0 || nr >= FARM_ROWS) continue;
      const k = tileKey(nc, nr);
      if (blockedTiles.has(k) && k !== startKey) continue;
      const d = Math.hypot(nc - start.col, nr - start.row);
      if (!bestAdj || d < bestAdj.dist) {
        bestAdj = { col: nc, row: nr, dist: d };
      }
    }
    if (!bestAdj) return [];
    effectiveGoal = { col: bestAdj.col, row: bestAdj.row };
  }

  const goalKey = tileKey(effectiveGoal.col, effectiveGoal.row);
  if (goalKey === startKey) return [];

  const queue: { col: number; row: number }[] = [start];
  const parent = new Map<string, string | null>([[startKey, null]]);
  const dirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curKey = tileKey(cur.col, cur.row);
    if (curKey === goalKey) break;

    for (const [dc, dr] of dirs) {
      const nc = cur.col + dc;
      const nr = cur.row + dr;
      if (nc < 0 || nc >= FARM_COLS || nr < 0 || nr >= FARM_ROWS) continue;
      const nk = tileKey(nc, nr);
      if (parent.has(nk)) continue;
      if (blockedTiles.has(nk) && nk !== goalKey) continue;
      parent.set(nk, curKey);
      queue.push({ col: nc, row: nr });
    }
  }

  if (!parent.has(goalKey)) return [];

  const path: { col: number; row: number }[] = [];
  let trace: string | null = goalKey;
  while (trace && trace !== startKey) {
    const [cStr, rStr] = trace.split(',');
    path.unshift({ col: Number(cStr), row: Number(rStr) });
    trace = parent.get(trace) ?? null;
  }
  return path;
}

// ============================================================================
// 건물·공간 내부 들어가기 장면 설정
// ============================================================================

export type InteriorTheme =
  | 'cottage'
  | 'town_hall'
  | 'castle'
  | 'forest_glade'
  | 'water_cove'
  | 'snow_glade'
  | 'desert_oasis'
  | 'mountain_camp'
  | 'flower_pavilion';

export interface InteriorSceneConfig {
  theme: InteriorTheme;
  roomTypeLabel: string;
  ambientLine: string;
}

export function getInteriorSceneConfig(
  kind: SystemMapKind,
  terrain: FarmTerrain
): InteriorSceneConfig {
  if (kind === 'country') {
    return {
      theme: 'castle',
      roomTypeLabel: '왕국 본성 · 알현실',
      ambientLine: '푸른 깃발과 대리석 기둥이 늘어선 웅장한 중심 전당입니다.',
    };
  }
  if (kind === 'city') {
    return {
      theme: 'town_hall',
      roomTypeLabel: '마을 광장 · 회관',
      ambientLine: '따뜻한 등불과 상점가, 마을 게시판이 어우러진 활기찬 공간입니다.',
    };
  }
  if (kind === 'building') {
    return {
      theme: 'cottage',
      roomTypeLabel: '실내 · 아늑한 공간',
      ambientLine: '따스한 나무 바닥과 창가 햇살이 스며드는 아늑한 실내입니다.',
    };
  }

  // 자연·지형 또는 동식물 서식지
  if (terrain === 'water') {
    return {
      theme: 'water_cove',
      roomTypeLabel: '맑은 수변 · 물가',
      ambientLine: '잔잔한 물결과 시원한 물안개가 반짝이는 수변 구역입니다.',
    };
  }
  if (terrain === 'snow') {
    return {
      theme: 'snow_glade',
      roomTypeLabel: '설원 · 눈꽃 쉼터',
      ambientLine: '하얀 눈결정이 고요히 반짝이는 맑은 설원 풍경입니다.',
    };
  }
  if (terrain === 'sand') {
    return {
      theme: 'desert_oasis',
      roomTypeLabel: '사막 · 오아시스',
      ambientLine: '황금빛 모래 언덕 너머 시원한 야자수와 샘이 자리한 오아시스입니다.',
    };
  }
  if (terrain === 'mountain') {
    return {
      theme: 'mountain_camp',
      roomTypeLabel: '고지대 · 산악 전망',
      ambientLine: '바위 능선과 맑은 바람이 불어오는 탁 트인 고지대입니다.',
    };
  }
  if (terrain === 'flower_garden') {
    return {
      theme: 'flower_pavilion',
      roomTypeLabel: '꽃밭 · 정원 쉼터',
      ambientLine: '형형색색의 꽃향기가 가득 퍼지는 화사한 정원입니다.',
    };
  }
  return {
    theme: 'forest_glade',
    roomTypeLabel: '숲속 · 아늑한 빈터',
    ambientLine: '나뭇잎 사이로 햇살이 내려앉는 평화로운 숲속 공간입니다.',
  };
}

