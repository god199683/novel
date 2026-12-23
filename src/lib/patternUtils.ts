export type PatternKind = 'shape' | 'pattern';

export interface PatternMeta {
  kind: PatternKind;
  name: string;
  classification: string;
}

export const PATTERN_KIND_LABELS: Record<PatternKind, string> = {
  shape: '모양',
  pattern: '무늬',
};

export const PATTERN_CLASSIFICATION_LIST = [
  '동물',
  '환상·신수',
  '식물·꽃',
  '천체·자연',
  '기하·도형',
  '기하·패턴',
  '상징·문장',
  '사물·무기',
  '캐릭터',
  '기타',
] as const;

interface ClassificationRule {
  classification: string;
  keywords: string[];
}

const CLASSIFICATION_RULES: ClassificationRule[] = [
  {
    classification: '캐릭터',
    keywords: [
      '뽀로로', '크롱', '잔망루피', '루피', '포비', '에디', '패티', '핑크퐁', '아기상어',
      '카카오프렌즈', '라이언', '어피치', '춘식이', '프로도', '라인프렌즈', '코니', '샐리',
      '헬로키티', '키티', '마이멜로디', '쿠로미', '시나모롤', '폼폼푸린', '포차코', '산리오',
      '피카츄', '포켓몬', '이브이', '파이리', '꼬부기', '이상해씨', '잠만보', '도라에몽',
      '짱구', '흰둥이', '미키마우스', '미니마우스', '미키', '곰돌이푸', '스누피', '찰리브라운',
      '토토로', '지브리', '가오나시', '스폰지밥', '뚱이', '심슨', '미니언즈', '미니언',
      '엘사', '올라프', '디즈니', '마리오', '루이지', '커비', '소닉', '치이카와', '하치와레',
      '우사기', '몰랑이', '몰랑', '펭수', '벨리곰', '최고심', '망그러진곰', '티니핑', '하츄핑',
      '또봇', '타요', '로보카폴리', '스파이더맨', '배트맨', '아이언맨', '캐릭터', '마스코트',
      'pororo', 'pikachu', 'pokemon', 'kitty', 'kuromi', 'cinnamoroll', 'mymelody', 'sanrio',
      'mickey', 'snoopy', 'totoro', 'spongebob', 'minion', 'mario', 'kirby', 'sonic',
      'chiikawa', 'doraemon', 'character', 'mascot',
    ],
  },
  {
    classification: '환상·신수',
    keywords: [
      '드래곤', '청룡', '백호', '주작', '현무', '불사조', '피닉스', '봉황', '페가수스', '유니콘',
      '그리핀', '그리폰', '구미호', '해태', '키메라', '히드라', '크라켄', '와이번', '바실리스크',
      '스핑크스', '인어', '요정', '정령', '천사', '악마', '사신', '슬라임', '골렘', '케르베로스',
      '리바이어던', '베히모스', '신수', '환수', '마수', '용문양', '용무늬', '용',
      'dragon', 'phoenix', 'unicorn', 'pegasus', 'griffin', 'mermaid', 'angel', 'demon', 'fairy',
    ],
  },
  {
    classification: '동물',
    keywords: [
      '호랑이', '호피', '사자', '늑대', '여우', '고양이', '강아지', '토끼', '사슴', '순록',
      '얼룩말', '지브라', '표범', '레오파드', '치타', '재규어', '코끼리', '기린', '뱀피', '악어',
      '거북이', '거북', '개구리', '도마뱀', '독수리', '까마귀', '올빼미', '부엉이', '백조', '제비',
      '비둘기', '공작', '깃털', '나비', '잠자리', '거미줄', '거미', '전갈', '딱정벌레', '고래',
      '돌고래', '상어', '물고기', '잉어', '해마', '문어', '해파리', '조개', '소라', '불가사리',
      '박쥐', '다람쥐', '염소', '황소', '멧돼지', '원숭이', '판다', '반딧불', '발바닥', '발톱',
      '비늘', '곰', '뱀', '새', '매', '학', '말', '양', '소', '개', '벌', '쥐', '뿔', '동물',
      'wolf', 'lion', 'tiger', 'fox', 'cat', 'dog', 'rabbit', 'deer', 'bear', 'bird', 'eagle',
      'owl', 'crow', 'raven', 'swan', 'snake', 'butterfly', 'whale', 'dolphin', 'shark', 'fish',
      'leopard', 'zebra', 'spider', 'scorpion', 'bat', 'feather', 'paw', 'scale',
    ],
  },
  {
    classification: '식물·꽃',
    keywords: [
      '무궁화', '히비스커스', '진달래', '철쭉', '개나리', '목련', '능소화', '해당화', '물망초',
      '프리지아', '아네모네', '금잔화', '메리골드', '봉선화', '채송화', '유채꽃', '붓꽃', '아이리스',
      '다알리아', '달리아', '치자꽃', '들꽃', '야생화', '억새', '갈대', '연잎', '단풍잎', '낙엽',
      '올리브', '유칼립투스', '로즈마리', '벚나무', '은행나무', '단풍나무', '자작나무', '참나무',
      '야자수', '야자', '새싹', '씨앗', '화관', '꽃다발', '부케', '딸기', '체리', '복숭아', '무화과',
      '장미', '연꽃', '벚꽃', '매화', '난초', '국화', '백합', '해바라기', '튤립', '수선화',
      '라벤더', '안개꽃', '동백', '모란', '작약', '민들레', '제비꽃', '은방울꽃', '수국', '데이지',
      '라일락', '코스모스', '나팔꽃', '카네이션', '꽃무늬', '꽃잎', '꽃봉오리', '플로럴',
      '나뭇잎', '이파리', '단풍', '은행잎', '네잎클로버', '클로버', '월계수', '월계관',
      '가시덩굴', '덩굴무늬', '덩굴', '넝쿨', '담쟁이', '당초', '소나무', '대나무', '버드나무',
      '세계수', '나무', '뿌리', '나뭇가지', '이끼', '버섯', '열매', '사과', '포도', '석류',
      '도토리', '솔방울', '선인장', '보리', '꽃', '잎', '풀', '숲', '가시', '식물',
      'hibiscus', 'azalea', 'magnolia', 'iris', 'dahlia', 'freesia', 'anemone', 'marigold',
      'rose', 'lotus', 'lily', 'cherry', 'flower', 'floral', 'blossom', 'leaf', 'vine', 'tree',
      'clover', 'laurel', 'ivy', 'petal', 'thorn', 'plant', 'botanical', 'olive', 'reed', 'maple',
    ],
  },
  {
    classification: '천체·자연',
    keywords: [
      '초승달', '보름달', '반달', '그믐달', '월식', '일식', '별자리', '북극성', '별빛', '유성',
      '혜성', '태양', '햇살', '은하수', '은하', '성운', '우주', '행성', '토성', '뭉게구름', '구름',
      '안개', '무지개', '빗방울', '물방울', '물결', '파도', '소용돌이', '회오리', '폭포', '바다',
      '호수', '불꽃', '화염', '불씨', '연기', '번개', '벼락', '천둥', '바람', '태풍', '눈꽃',
      '눈송이', '얼음', '고드름', '서리', '결정', '크리스탈', '봉우리', '바위', '사막', '오로라',
      '별', '달', '해', '비', '물', '강', '불', '눈', '산', '돌', '땅', '자연',
      'star', 'moon', 'crescent', 'sun', 'eclipse', 'cloud', 'wave', 'water', 'fire', 'flame',
      'lightning', 'thunder', 'snow', 'snowflake', 'ice', 'frost', 'crystal', 'wind', 'galaxy',
      'aurora', 'rain', 'mountain', 'nature',
    ],
  },
  {
    classification: '기하·패턴',
    keywords: [
      '줄무늬', '스트라이프', '세로줄', '가로줄', '사선', '빗금', '타탄체크', '깅엄체크',
      '체크무늬', '체크', '타탄', '깅엄', '하운드투스', '격자무늬', '격자', '바둑판', '체커보드',
      '물방울무늬', '폴카도트', '땡땡이', '도트', '아가일', '지그재그', '셰브론', '헤링본',
      '페이즐리', '모자이크', '아라베스크', '다마스크', '퀼트', '그물무늬', '그물', '망사',
      '벌집무늬', '벌집', '육각무늬', '카모', '위장무늬', '대리석무늬', '마블', '옴브레',
      '그라데이션', '타이다이', '테셀레이션', '패턴',
      'stripe', 'check', 'plaid', 'tartan', 'gingham', 'houndstooth', 'dot', 'polka', 'argyle',
      'zigzag', 'chevron', 'herringbone', 'paisley', 'mosaic', 'arabesque', 'honeycomb', 'camo',
      'marble', 'grid', 'gradient', 'ombre', 'pattern',
    ],
  },
  {
    classification: '기하·도형',
    keywords: [
      '동그라미', '반원', '타원', '역삼각형', '삼각형', '세모', '정사각형', '직사각형', '사각형',
      '네모', '마름모', '다이아몬드', '오각형', '육각형', '육각', '칠각형', '팔각형', '다각형',
      '오망성', '육망성', '칠망성', '팔망성', '별모양', '직선', '곡선', '점선', '나선', '스파이럴',
      '고리', '무한대', '뫼비우스', '하트', '스페이드', '큐브', '피라미드', '원뿔', '프리즘',
      '원', '선', '점', '링', '도형',
      'circle', 'oval', 'triangle', 'square', 'rectangle', 'diamond', 'hexagon', 'pentagon',
      'octagon', 'spiral', 'heart', 'polygon', 'pentagram', 'hexagram', 'infinity', 'cube',
      'pyramid', 'ring', 'shape',
    ],
  },
  {
    classification: '상징·문장',
    keywords: [
      '왕관', '티아라', '성십자', '십자가', '앙크', '열쇠', '자물쇠', '천사날개', '악마날개',
      '날개', '눈동자', '제3의눈', '해골', '두개골', '심장', '모래시계', '시계', '나침반', '저울',
      '천칭', '방패', '문장', '가문', '엠블럼', '리본', '매듭', '연화문', '만다라', '마법진',
      '진법', '술식', '룬문자', '룬', '인장', '도장', '낙인', '성흔', '표식', '태극', '음양',
      '오행', '토템', '가면', '깃발', '횃불', '성배', '닻', '상징',
      'crown', 'tiara', 'cross', 'ankh', 'key', 'lock', 'wing', 'eye', 'skull', 'hourglass',
      'compass', 'scale', 'anchor', 'shield', 'ribbon', 'knot', 'mandala', 'rune', 'seal',
      'crest', 'emblem', 'mask', 'chalice', 'symbol',
    ],
  },
  {
    classification: '사물·무기',
    keywords: [
      '대검', '단검', '쌍검', '지팡이', '완드', '스태프', '채찍', '망치', '해머', '화살', '대포',
      '갑옷', '투구', '사슬', '체인', '반지', '목걸이', '귀걸이', '팔찌', '보석', '보옥', '구슬',
      '수정구', '거울', '마도서', '두루마리', '깃펜', '방울', '등불', '랜턴', '촛불', '촛대',
      '포션', '유리병', '톱니바퀴', '톱니', '수레바퀴', '바퀴', '하프', '바이올린', '피리',
      '카드', '주사위', '체스', '우산', '부채', '바늘', '가위', '검', '칼', '창', '도끼', '활',
      '낫', '총', '책', '펜', '붓', '종', '병', '실',
      'sword', 'dagger', 'spear', 'axe', 'bow', 'arrow', 'staff', 'wand', 'scythe', 'hammer',
      'chain', 'ring', 'gem', 'jewel', 'mirror', 'book', 'scroll', 'quill', 'bell', 'lantern',
      'candle', 'gear', 'harp', 'chess', 'fan', 'weapon',
    ],
  },
];

interface FlatKeyword {
  classification: string;
  keyword: string;
  normalized: string;
}

// 긴 키워드 우선 매칭으로 복합어 정확도를 높입니다 (예: '꽃무늬' -> 식물·꽃, '호피무늬' -> 동물)
const SORTED_KEYWORDS: FlatKeyword[] = CLASSIFICATION_RULES.flatMap((rule) =>
  rule.keywords.map((keyword) => ({
    classification: rule.classification,
    keyword,
    normalized: keyword.toLowerCase().replace(/\s+/g, ''),
  }))
).sort((a, b) => b.normalized.length - a.normalized.length);

export function classifyPattern(
  rawName: string,
  kind: PatternKind
): { classification: string; matchedKeyword: string | null } {
  const normalized = rawName.trim().toLowerCase().replace(/\s+/g, '');
  if (!normalized) {
    return { classification: kind === 'pattern' ? '기하·패턴' : '기타', matchedKeyword: null };
  }

  // 1) 완전 일치 우선
  for (const item of SORTED_KEYWORDS) {
    if (normalized === item.normalized) {
      return { classification: item.classification, matchedKeyword: item.keyword };
    }
  }

  // 2) 복합어/부분 문자열 일치 (긴 키워드 우선)
  for (const item of SORTED_KEYWORDS) {
    // 1글자 영문/한글 키워드는 오탐 방지를 위해 경계/접미로만 허용하거나 2글자 이상 우선
    if (item.normalized.length === 1) {
      // 한글 1글자는 단어 자체이거나 'OO무늬'/'OO모양' 형태일 때만 매칭
      const stripped = normalized.replace(/(무늬|모양|문양|패턴)$/g, '');
      if (stripped === item.normalized || stripped.endsWith(item.normalized)) {
        return { classification: item.classification, matchedKeyword: item.keyword };
      }
      continue;
    }
    if (normalized.includes(item.normalized)) {
      return { classification: item.classification, matchedKeyword: item.keyword };
    }
  }

  return { classification: '기타', matchedKeyword: null };
}

// ============================================================================
// novel_entries.content 직렬화 / 역직렬화 (추가 DB 마이그레이션 불필요)
// ============================================================================

const PATTERN_HEADER_REGEX = /^<!--pattern:(\{[^\n]+\})-->\n?/;

export function serializePatternContent(meta: PatternMeta, memo: string): string {
  const header = `<!--pattern:${JSON.stringify(meta)}-->`;
  return memo.trim() ? `${header}\n${memo}` : header;
}

export function parsePatternContent(content: string): {
  meta: PatternMeta | null;
  memo: string;
} {
  const match = content.match(PATTERN_HEADER_REGEX);
  if (!match) {
    return { meta: null, memo: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<PatternMeta>;
    if (parsed && (parsed.kind === 'shape' || parsed.kind === 'pattern')) {
      return {
        meta: {
          kind: parsed.kind,
          name: typeof parsed.name === 'string' ? parsed.name : '',
          classification:
            typeof parsed.classification === 'string' && parsed.classification.trim()
              ? parsed.classification.trim()
              : '기타',
        },
        memo: content.slice(match[0].length),
      };
    }
  } catch {
    // 일반 텍스트로 처리
  }
  return { meta: null, memo: content };
}

export interface PatternEntryNode {
  entry: import('../types/novel').NovelEntry;
  meta: PatternMeta | null;
  classification: string;
}

export interface PatternClassificationSection {
  classification: string;
  items: PatternEntryNode[];
}

export function groupPatternEntries(
  entries: import('../types/novel').NovelEntry[]
): PatternClassificationSection[] {
  const map = new Map<string, PatternEntryNode[]>();

  for (const entry of entries) {
    const parsed = parsePatternContent(entry.content);
    const classification = parsed.meta?.classification?.trim() || '기타';
    const list = map.get(classification) ?? [];
    list.push({ entry, meta: parsed.meta, classification });
    map.set(classification, list);
  }

  const orderIndex = (cls: string) => {
    const idx = (PATTERN_CLASSIFICATION_LIST as readonly string[]).indexOf(cls);
    return idx >= 0 ? idx : 999;
  };

  return Array.from(map.entries())
    .sort(([a], [b]) => {
      const ia = orderIndex(a);
      const ib = orderIndex(b);
      if (ia !== ib) return ia - ib;
      return a.localeCompare(b, 'ko');
    })
    .map(([classification, items]) => ({ classification, items }));
}
