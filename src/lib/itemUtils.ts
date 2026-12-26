import type { NovelEntry } from '../types/novel';

/**
 * 위키백과 기반 대표 대분류 목록 (편집 시 추천 선택용 · 자유 입력도 가능)
 */
export const ITEM_MAJOR_LIST = [
  '음식·요리',
  '음료·주류',
  '생활용품',
  '의류·패션',
  '가구·인테리어',
  '전자·정보기기',
  '화학·의약품',
  '무기·방어구',
  '도구·기계',
  '교통·탈것',
  '소재·광물',
  '오락·문화',
] as const;

export type ItemMajor = (typeof ITEM_MAJOR_LIST)[number];

/**
 * 요리·음식 전용 코스/종류 분류 (중복 선택 가능)
 */
export const FOOD_COURSE_LIST = [
  '오르되브르',
  '메인',
  '수프',
  '고기요리',
  '생선요리',
  '디저트',
  '드링크',
] as const;

export type FoodCourse = (typeof FOOD_COURSE_LIST)[number];

/**
 * 장신구·액세서리 착용 부위/형태 세부 분류
 */
export const ACCESSORY_SLOT_LIST = [
  '머리',
  '귀',
  '목',
  '팔',
  '손',
  '다리',
  '물품',
] as const;

export type AccessorySlot = (typeof ACCESSORY_SLOT_LIST)[number];

const ACCESSORY_SLOT_RULES: { slot: AccessorySlot; regex: RegExp }[] = [
  {
    slot: '머리',
    regex:
      /머리핀|머리끈|머리띠|헤어핀|헤어밴드|헤어클립|집게핀|곱창밴드|슈슈|티아라|왕관|화관|면류관|비녀|뒤꽂이|첩지|족두리|댕기|서클릿|코로넷|헤드피스|머리\s*장식|머리\s*장신구/,
  },
  {
    slot: '귀',
    regex: /귀걸이|이어링|이어커프|귀찌|귀고리|피어싱|귀\s*장식/,
  },
  {
    slot: '목',
    regex: /목걸이|초커|펜던트|넥클리스|로켓\s*목걸이|묵주|염주|목\s*장식|목\s*장신구/,
  },
  {
    slot: '팔',
    regex: /팔찌|뱅글|손목시계|암밴드|암릿|팔\s*장식|팔\s*장신구|손목\s*장식|손목밴드|완장/,
  },
  {
    slot: '손',
    regex: /반지|가락지|너클링|커플링|웨딩링|손가락\s*장식|손\s*장식/,
  },
  {
    slot: '다리',
    regex: /발찌|앵클릿|가터링|발목\s*장식|다리\s*장식|다리\s*장신구/,
  },
  {
    slot: '물품',
    regex:
      /키링|열쇠고리|가방고리|백참|스트랩|브로치|배지|뱃지|코르사주|코사지|넥타이핀|타이핀|커프스버튼|커프스링크|회중시계|노리개|부적|호신부|핸드폰\s*고리|휴대폰\s*고리/,
  },
];

export function inferAccessorySlot(
  rawTitle: string,
  extraText = ''
): AccessorySlot | null {
  const title = rawTitle.trim().toLowerCase();
  if (!title) return null;

  // 1) 제목 직접 매칭 최우선
  for (const { slot, regex } of ACCESSORY_SLOT_RULES) {
    if (regex.test(title)) return slot;
  }

  // 2) 위키 설명·분류 보조 매칭
  const extra = extraText.toLowerCase();
  if (extra) {
    for (const { slot, regex } of ACCESSORY_SLOT_RULES) {
      if (regex.test(extra)) return slot;
    }
    if (/머리에\s*(쓰|꽂|두르|착용|다는)|머리카락/.test(extra)) return '머리';
    if (/귀에\s*(거|끼|착용|다는)|귓불/.test(extra)) return '귀';
    if (/목에\s*(거|두르|차|착용)/.test(extra)) return '목';
    if (/팔목|손목에\s*(차|끼|두르|착용)|팔에\s*(차|끼|착용)/.test(extra)) return '팔';
    if (/손가락에\s*(끼|착용)/.test(extra)) return '손';
    if (/발목에\s*(차|끼|두르|착용)|다리에\s*(차|끼|착용)/.test(extra)) return '다리';
  }

  return null;
}

export function normalizeFoodCourses(input?: string[] | null): FoodCourse[] {
  if (!Array.isArray(input) || input.length === 0) return [];
  const validSet = new Set<FoodCourse>();
  for (const raw of input) {
    if ((FOOD_COURSE_LIST as readonly string[]).includes(raw)) {
      validSet.add(raw as FoodCourse);
    }
  }
  return FOOD_COURSE_LIST.filter((c) => validSet.has(c));
}

export function isFoodOrDrinkCategory(major: string, minor = ''): boolean {
  const m = major.trim();
  if (m === '음식·요리' || m === '음료·주류' || m === '음식') return true;
  return /요리|음식|음료|주류|디저트|식재료|조미료/.test(`${m} ${minor}`);
}

/**
 * 가구·인테리어 공간 용도 분류 (공용 / 방별 전용 · 중복 선택 가능)
 */
export const INTERIOR_ROOM_LIST = [
  '공용',
  '거실',
  '침실',
  '주방',
  '욕실',
  '서재',
  '현관',
] as const;

export type InteriorRoom = (typeof INTERIOR_ROOM_LIST)[number];

export function normalizeInteriorRooms(input?: string[] | null): InteriorRoom[] {
  if (!Array.isArray(input) || input.length === 0) return [];
  const validSet = new Set<InteriorRoom>();
  for (const raw of input) {
    if ((INTERIOR_ROOM_LIST as readonly string[]).includes(raw)) {
      validSet.add(raw as InteriorRoom);
    }
  }
  return INTERIOR_ROOM_LIST.filter((r) => validSet.has(r));
}

export function isInteriorCategory(major: string, minor = ''): boolean {
  const m = major.trim();
  if (m === '가구·인테리어' || m === '인테리어') return true;
  return /가구|인테리어|욕실용품|조명|바닥\/벽/.test(`${m} ${minor}`);
}

export function inferInteriorRooms(
  rawTitle: string,
  major: string,
  categories: string[] = [],
  extraText = ''
): InteriorRoom[] {
  if (!isInteriorCategory(major, categories.join(' '))) {
    return [];
  }

  const title = rawTitle.trim().toLowerCase();
  const catText = categories.join(' ').toLowerCase();
  const found = new Set<InteriorRoom>();

  // 1순위: 제목 + 위키 분류로 방별 전용 용도 판별 (본문 타 방 언급 오매칭 방지: 예 '탁자' 본문의 '식탁')
  const primary = `${title} ${catText}`;
  const checkRooms = (text: string) => {
    if (/샤워기|세면대|세면기|욕조|변기|비데|욕실장|욕실|화장실|수전|수도꼭지|배수구|발매트/.test(text)) {
      found.add('욕실');
    }
    if (/침대|매트리스|베개|이불|담요|침구|화장대|옷장|협탁|드레스룸|모기장|침실/.test(text)) {
      found.add('침실');
    }
    if (/소파|거실장|tv장|티비장|안락의자|리클라이너|러그|카펫|거실/.test(text)) {
      found.add('거실');
    }
    if (/식탁|식탁의자|싱크대|찬장|그릇장|아일랜드|조리대|주방|밥상|교자상/.test(text)) {
      found.add('주방');
    }
    if (/책상|책장|책상의자|서재|작업대|사무용|진열장/.test(text)) {
      found.add('서재');
    }
    if (/신발장|현관문|현관|초인종|도어벨|도어락|우산꽂이/.test(text)) {
      found.add('현관');
    }
  };

  checkRooms(primary);

  // 여러 공간에서 두루 쓰는 일반 가구·인테리어(조명·커튼·시계·선반·의자·탁자·거울·바닥/벽 등)는 공용으로 지정
  const isGeneralShared =
    /조명|전등|형광등|스탠드|무드등|샹들리에|커튼|블라인드|거울|벽지|장판|마루|타일|시계|액자|선반|서랍장|수납장|행거|스툴|벤치|탁자|테이블|쿠션|방석|창문|화분|캐비닛/.test(
      title
    ) ||
    title === '의자' ||
    title === '문';

  // 제목·분류에서 못 잡았고 공용도 아닐 때만 본문 보조 판별
  if (found.size === 0 && !isGeneralShared && extraText) {
    checkRooms(extraText.slice(0, 180).toLowerCase());
  }

  if (found.size === 0 || isGeneralShared) {
    found.add('공용');
  }

  return INTERIOR_ROOM_LIST.filter((r) => found.has(r));
}

export interface ItemMeta {
  major: string;
  minor: string;
  sub: string;
  detail: string;
  isElectronic: boolean;
  courses?: FoodCourse[];
  rooms?: InteriorRoom[];
}

export const DEFAULT_ITEM_META: ItemMeta = {
  major: '기타',
  minor: '',
  sub: '',
  detail: '',
  isElectronic: false,
  courses: [],
  rooms: [],
};

const ITEM_HEADER_REGEX = /^<!--item:(\{[^\n]+\})-->\n?/;

export function serializeItemContent(meta: ItemMeta, description: string): string {
  const courses = normalizeFoodCourses(meta.courses);
  const rooms = normalizeInteriorRooms(meta.rooms);
  const cleanMeta: ItemMeta = {
    major: meta.major.trim() || '기타',
    minor: meta.minor.trim(),
    sub: meta.sub.trim(),
    detail: meta.detail.trim(),
    isElectronic: Boolean(meta.isElectronic),
    ...(courses.length > 0 ? { courses } : {}),
    ...(rooms.length > 0 ? { rooms } : {}),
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
    const courses = normalizeFoodCourses(parsed.courses);
    const rooms = normalizeInteriorRooms(parsed.rooms);
    return {
      meta: {
        major:
          typeof parsed.major === 'string' && parsed.major.trim()
            ? parsed.major.trim()
            : '기타',
        minor: typeof parsed.minor === 'string' ? parsed.minor.trim() : '',
        sub: typeof parsed.sub === 'string' ? parsed.sub.trim() : '',
        detail: typeof parsed.detail === 'string' ? parsed.detail.trim() : '',
        isElectronic: Boolean(parsed.isElectronic),
        ...(courses.length > 0 ? { courses } : {}),
        ...(rooms.length > 0 ? { rooms } : {}),
      },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export interface ItemClassificationResult {
  major: string;
  minor: string;
  sub: string;
  isElectronic: boolean;
  courses: FoodCourse[];
  rooms: InteriorRoom[];
  source: 'wiki' | 'wiktionary' | 'fallback';
  wikiTitle?: string;
}

/**
 * 요리·음식·음료에 대해 해당하는 코스/종류 분류(오르되브르, 메인, 수프, 고기요리, 생선요리, 디저트, 드링크)를 자동 판별합니다.
 */
export function inferFoodCourses(
  rawTitle: string,
  major: string,
  categories: string[] = [],
  extraText = ''
): FoodCourse[] {
  if (major === '화학·의약품' || !isFoodOrDrinkCategory(major, categories.join(' '))) {
    return [];
  }

  const title = rawTitle.trim().toLowerCase();
  const catText = categories.join(' ').toLowerCase();
  // 본문 부가 설명의 재료 언급("식혜는 밥을 삭혀...")에 의한 오매칭을 막기 위해 제목+위키분류를 주 기준으로 판별
  const primary = `${title} ${catText}`;
  const found = new Set<FoodCourse>();

  // 1) 드링크 (음료·주류 대분류이거나 명확한 음료·술·차)
  const isDrinkTitle =
    /(주스|에이드|스무디|라떼|커피|아메리카노|카푸치노|에스프레소|콜라|사이다|탄산|우유|두유|식혜|감주|단술|수정과|생수|광천수|와인|포도주|맥주|소주|막걸리|동동주|청주|탁주|약주|곡주|위스키|보드카|칵테일|하이볼|음료|녹차|홍차|보리차|허브차|꽃차|잎차|밀크티|담금주|발효주|증류주|과실주)$/.test(
      title
    ) ||
    title === '물' ||
    title === '차' ||
    title === '술' ||
    (title.length >= 2 &&
      title.endsWith('차') &&
      !/자동차|마차|기차|전차|열차|화물차|승합차/.test(title)) ||
    (title.length >= 2 && title.endsWith('주') && !/우주|진주|영주|연주|행주/.test(title));

  if (
    major === '음료·주류' ||
    isDrinkTitle ||
    /음료|주류|의 술|알코올|발효주|증류주|혼성주|포도주|칵테일|차류|커피|전통주|미주/.test(catText)
  ) {
    found.add('드링크');
    // 음료·주류는 디저트 음료(셰이크·프라푸치노·버블티·스무디) 외에는 깔끔하게 드링크만 유지
    if (/셰이크|쉐이크|프라푸치노|버블티|스무디|아포가토|파르페/.test(primary)) {
      found.add('디저트');
    }
    return FOOD_COURSE_LIST.filter((c) => found.has(c));
  }

  // 양념·조미료·순수 식재료(식초, 간장, 고추장, 소금, 기름 등)는 코스 요리 태그를 억지로 붙이지 않음
  if (
    /^(식초|간장|고추장|된장|쌈장|청국장|소금|설탕|후추|고춧가루|밀가루|전분|참기름|들기름|식용유|올리브유|고추기름|라유|액젓|케첩|마요네즈|머스타드|굴소스|물엿|조청|계란|달걀)$/.test(
      title
    ) ||
    /조미료|향신료|양념|식용유/.test(catText)
  ) {
    return [];
  }

  // 2) 디저트
  if (
    /디저트|후식|제과|제빵|과자|케이크|쿠키|비스킷|크래커|마카롱|초콜릿|브라우니|머핀|도넛|타르트|파이|와플|팬케이크|크레페|티라미수|푸딩|슈크림|사탕|캔디|젤리|아이스크림|빙수|젤라토|샤베트|소르베|카스텔라|식빵|바게트|크루아상|베이글|단팥빵|소보로빵|떡|송편|인절미|백설기|찹쌀떡|경단|호떡|붕어빵|약과|한과|양갱|강정|츄러스|잼|마멀레이드|시럽|꿀|과일청|꽃청|레몬청|유자청/.test(
      primary
    ) ||
    title === '빵' ||
    title === '떡' ||
    (title.length >= 2 && /(빵|떡|잼|청)$/.test(title) && !/관청|경찰청/.test(title))
  ) {
    found.add('디저트');
  }

  // 3) 오르되브르 (전채·에피타이저·샐러드·반찬·핑거푸드)
  if (
    /오르되브르|전채|에피타이저|애피타이저|샐러드|카르파초|카나페|타파스|브루스케타|부르스케타|핑거푸드|전식|김치|깍두기|반찬|나물|무침|장아찌|절임|피클|생채|겉절이|냉채|편육|육회|카프레제/.test(
      primary
    )
  ) {
    found.add('오르되브르');
  }

  // 4) 수프 (수프·스튜·국·탕·찌개·전골·죽 — '사탕', '설탕' 제외!)
  const isSugarWord = /사탕$|설탕$|포도당$|과당$/.test(title);
  if (
    !isSugarWord &&
    (/수프|스프|스튜|포타주|콩소메|차우더|비스크|국물 요리|찌개|전골|미소국|국밥|해장국|설렁탕|곰탕|갈비탕|삼계탕|육개장|매운탕|알탕|어묵탕|감자탕|미역국|콩나물국|된장국|떡국|만둣국|샤브샤브|훠궈|부대찌개|된장찌개|김치찌개|순두부찌개|소고기죽|전복죽|호박죽|팥죽|닭죽/.test(
      primary
    ) ||
      title === '국' ||
      title === '탕' ||
      title === '죽' ||
      (title.length >= 2 &&
        /(국|탕|찌개|죽|수프|스프)$/.test(title) &&
        !/왕국|제국|약국|우체국|한국|중국|미국|영국|프랑스국/.test(title)))
  ) {
    found.add('수프');
  }

  // 5) 고기요리
  if (
    /고기 요리|육류 요리|육류|소고기|쇠고기|돼지고기|닭고기|오리고기|양고기|말고기|스테이크|불고기|갈비|삼겹살|목살|항정살|제육|돈가스|돈까스|치킨|통닭|닭갈비|찜닭|족발|보쌈|수육|바비큐|바베큐|로스트비프|함박|햄버거|육회|삼계탕|갈비탕|설렁탕|곰탕|육개장|순대|소시지|베이컨|장조림|탕수육|깐풍기|유린기|양꼬치|꼬치구이|닭강정|닭볶음탕/.test(
      primary
    ) &&
    !/연어\s*스테이크|참치\s*스테이크|생선\s*스테이크/.test(title)
  ) {
    found.add('고기요리');
  }

  // 6) 생선요리 (생선·해산물 요리)
  if (
    /생선 요리|해산물 요리|어류 요리|생선회|초밥|스시|사시미|고등어|참치|다랑어|연어|광어|우럭|갈치|장어|명태|동태|코다리|대구|꽁치|조기|굴비|전어|도미|방어|가자미|오징어|문어|낙지|주꾸미|새우|꽃게|대게|랍스터|전복|조개|홍합|바지락|해물|매운탕|알탕|생선구이|생선조림|생선가스|아귀찜|해물찜|해물파전|피시 앤드 칩스|어묵/.test(
      primary
    ) ||
    title === '회' ||
    (title.length >= 2 &&
      /(회|초밥|구이)$/.test(title) &&
      /생선|연어|고등어|갈치|장어|참치|광어|우럭|방어|전어|도미|오징어/.test(title))
  ) {
    found.add('생선요리');
  }

  // 7) 메인 (주식·주요리)
  const isMainExplicit =
    /메인|주요리|주식|아시아 요리|쌀 요리|면 요리|국수|라면|라멘|우동|칼국수|냉면|쌀국수|소바|파스타|스파게티|리조또|피자|햄버거|버거|샌드위치|브리또|부리또|타코|카레|짜장면|짬뽕|오므라이스|떡볶이|만두|교자|덮밥|비빔밥|볶음밥|김밥|초밥|스시|주먹밥|도시락|스테이크|불고기|갈비|삼겹살|돈가스|돈까스|치킨|제육|보쌈|족발|수육|탕수육|갈비탕|삼계탕|국밥|전골|샤브샤브|생선구이|생선조림|아귀찜/.test(
      primary
    ) ||
    title === '밥' ||
    (title.length >= 2 && /밥$/.test(title));

  if (isMainExplicit && !found.has('디저트')) {
    found.add('메인');
  } else if (
    major === '음식·요리' &&
    found.size === 0 &&
    (/요리/.test(catText) || /요리|음식/.test(extraText.slice(0, 120)))
  ) {
    found.add('메인');
  } else if (
    major === '음식·요리' &&
    !found.has('디저트') &&
    !found.has('오르되브르') &&
    !found.has('수프') &&
    (found.has('고기요리') || found.has('생선요리'))
  ) {
    found.add('메인');
  }

  return FOOD_COURSE_LIST.filter((c) => found.has(c));
}

export function isMedicalOrChemicalCategory(major: string, minor: string): boolean {
  const combined = `${major} ${minor}`;
  return /화학|의약|의학|약품|독극|위험물|응급/.test(combined);
}

// ============================================================================
// 위키백과(ko.wikipedia.org) 기준 자동 분류 엔진
// ============================================================================

const WIKI_ITEM_CACHE = new Map<string, ItemClassificationResult | null>();

const ELECTRONIC_HINT_PREFIXES = ['전자', '전기', '스마트', '전동', '디지털', '무선', '자동'];

const ELECTRONIC_TITLE_REGEX =
  /로봇|에어컨|냉장고|세탁기|건조기|청소기|선풍기|가습기|제습기|공기청정기|전자레인지|오븐|에어프라이어|밥솥|전기포트|커피포트|커피머신|토스터|믹서기|블렌더|드라이기|고데기|다리미|비데|정수기|인덕션|히터|난로|전화기|전화$|핸드폰|휴대폰|스마트폰|태블릿|노트북|컴퓨터|모니터|키보드|마우스|프린터|스캐너|공유기|이어폰|에어팟|헤드폰|헤드셋|스피커|마이크|카메라|캠코더|라디오|텔레비전|^tv$|프로젝터|조명|전등|형광등|스탠드|무드등|초인종|도어벨|도어락|충전기|보조배터리|멀티탭|콘센트|드론|스마트워치|게임기/;

const ELECTRONIC_WIKI_HINTS = [
  '전자기기',
  '전자 기기',
  '전자제품',
  '전자 제품',
  '가전제품',
  '가전 제품',
  '전기 제품',
  '전기 신호',
  '전기신호',
  '정보 기기',
  '정보기기',
  '통신 기기',
  '이동통신',
  '무선망',
  '무선주파수',
  '휴대 전화',
  '휴대전화',
  '전화기',
  '스마트폰',
  '컴퓨터',
  '음향 기기',
  '영상 기기',
  '로봇공학',
  '프로그래밍',
  '전동',
  '배터리로 작동',
  '전기를 이용',
  '전력으로 작동',
  '디지털 기기',
  '반도체',
  '게임기',
  '도어벨',
];

interface WikiDomainRule {
  major: ItemMajor;
  isElectronicDefault?: boolean;
  keywords: string[];
}

/**
 * 위키백과 분류·설명을 자연스러운 백과사전식 대분류(12대 영역)로 매핑합니다.
 * 중분류·소분류는 실제 위키백과 문서의 분류명에서 직접 추출합니다.
 */
const WIKI_DOMAIN_RULES: WikiDomainRule[] = [
  {
    major: '전자·정보기기',
    isElectronicDefault: true,
    keywords: [
      '정보 기기',
      '정보기기',
      '전자기기',
      '전자 기기',
      '전자 제품',
      '전자제품',
      '가전제품',
      '가전 제품',
      '휴대 전화',
      '휴대전화',
      '핸드폰',
      '휴대폰',
      '전화기',
      '이동통신',
      '무선망',
      '화상 통화',
      '스마트폰',
      '컴퓨터',
      '통신 기기',
      '음향 기기',
      '영상 기기',
      '디스플레이',
      '카메라',
      '게임기',
      '비디오 게임 콘솔',
      '오디오',
      '전자 공학',
      '로봇공학',
      '로봇',
      '도어벨',
      '초인종',
      '배터리',
      '충전기',
      '가전',
    ],
  },
  {
    major: '화학·의약품',
    keywords: [
      '화합물',
      '화학 물질',
      '무기산',
      '유기산',
      '염화물',
      '산화물',
      '수산화물',
      '황산염',
      '질산염',
      '알칼리',
      '용액',
      '시약',
      '연금술 물질',
      '의약품',
      '약물',
      '항생제',
      '진통제',
      '해열제',
      '소염제',
      '소독제',
      '살균제',
      '마취제',
      '수면제',
      '해독제',
      '독극물',
      '독소',
      '독약',
      '의료 기기',
      '의료 용품',
      '응급 처치',
      '약리학',
      '제약',
      '백신',
      '연고',
      '붕대',
    ],
  },
  {
    major: '무기·방어구',
    keywords: [
      '무기',
      '도검',
      '냉병기',
      '근접 무기',
      '원거리 무기',
      '총기',
      '소총',
      '권총',
      '기관총',
      '산탄총',
      '화포',
      '대포',
      '활',
      '석궁',
      '창',
      '도끼',
      '방어구',
      '갑옷',
      '갑주',
      '방패',
      '투구',
      '폭발물',
      '폭탄',
      '핵무기',
      '탄약',
      '미사일',
      '군사 장비',
      '병기',
    ],
  },
  {
    major: '음료·주류',
    keywords: [
      '음료',
      '발효 음료',
      '쌀 음료',
      '주류',
      '술',
      '의 술',
      '한국의 술',
      '일본의 술',
      '중국의 술',
      '알코올 음료',
      '발효주',
      '증류주',
      '혼성주',
      '담금주',
      '과실주',
      '포도주',
      '와인',
      '맥주',
      '동동주',
      '막걸리',
      '소주',
      '청주',
      '탁주',
      '약주',
      '곡주',
      '미주',
      '단술',
      '감주',
      '식혜',
      '칵테일',
      '차 (음료)',
      '차류',
      '녹차',
      '홍차',
      '허브차',
      '커피',
      '주스',
      '탄산 음료',
      '청량 음료',
      '유음료',
      '생수',
      '광천수',
      '전통주',
    ],
  },
  {
    major: '음식·요리',
    keywords: [
      '요리',
      '음식',
      '식품',
      '밥',
      '쌀 요리',
      '면 요리',
      '국수',
      '라면',
      '국물 요리',
      '국',
      '탕',
      '찌개',
      '죽',
      '수프',
      '고기 요리',
      '생선 요리',
      '해산물 요리',
      '채소 요리',
      '빵',
      '제빵',
      '떡',
      '과자',
      '사탕',
      '디저트',
      '후식',
      '아이스크림',
      '빙과',
      '조미료',
      '양념',
      '소스',
      '향신료',
      '장류',
      '식초',
      '식용유',
      '김치',
      '반찬',
      '전통 음식',
      '인스턴트 식품',
      '가공식품',
      '유제품',
      '식재료',
      '잼',
      '청',
      '시럽',
    ],
  },
  {
    major: '의류·패션',
    keywords: [
      '의류',
      '복식',
      '옷',
      '한복',
      '양복',
      '정장',
      '제복',
      '속옷',
      '외투',
      '상의',
      '하의',
      '바지',
      '치마',
      '원피스',
      '신발',
      '구두',
      '모자',
      '장갑',
      '양말',
      '장신구',
      '액세서리',
      '보석류',
      '안경',
      '손목시계',
      '가방',
      '패션',
    ],
  },
  {
    major: '가구·인테리어',
    keywords: [
      '가구',
      '의자',
      '소파',
      '안락의자',
      '테이블',
      '식탁',
      '책상',
      '침대',
      '침구',
      '수납',
      '옷장',
      '책장',
      '서랍장',
      '조명',
      '조명 기구',
      '욕실',
      '화장실',
      '화장실 설비',
      '세면대',
      '세면기',
      '욕조',
      '변기',
      '바닥재',
      '벽지',
      '인테리어',
      '실내 장식',
      '커튼',
      '카펫',
      '문',
      '문 (건축)',
      '건축물',
      '출입구',
      '창문',
      '난방 기구',
      '냉방 기구',
    ],
  },
  {
    major: '교통·탈것',
    keywords: [
      '자동차',
      '승용차',
      '화물차',
      '버스',
      '차량',
      '철도',
      '열차',
      '기차',
      '선박',
      '배',
      '보트',
      '잠수함',
      '항공기',
      '비행기',
      '헬리콥터',
      '비행선',
      '우주선',
      '자전거',
      '오토바이',
      '이륜차',
      '마차',
      '수레',
      '탈것',
      '교통수단',
      '운송 수단',
    ],
  },
  {
    major: '생활용품',
    keywords: [
      '주방용품',
      '조리용기',
      '조리도구',
      '조리 용구',
      '조리 기구',
      '식기',
      '그릇',
      '수저',
      '젓가락',
      '포크',
      '칼붙이',
      '위생용품',
      '구강위생용품',
      '청결용품',
      '목욕',
      '세면',
      '세면도구',
      '화장품',
      '비누',
      '칫솔',
      '치약',
      '세제',
      '세탁',
      '청소',
      '샴푸',
      '수건',
      '우산',
      '양산',
      '우산과 양산',
      '우산·양산',
      '방수',
      '문방구',
      '사무·문구용품',
      '필기구',
      '종이 제품',
      '종이·인쇄물',
      '포장',
      '포장재',
      '상자',
      '박스',
      '마개',
      '뚜껑',
      '용기',
      '생활용품',
      '일용품',
      '가정용품',
      '생활잡화',
      '식기·커트러리',
      '청소 도구',
    ],
  },
  {
    major: '도구·기계',
    keywords: [
      '공구',
      '수공구',
      '전동 공구',
      '날붙이',
      '절삭 도구',
      '절삭 공구',
      '도구',
      '농기구',
      '기계',
      '장치',
      '측정 기기',
      '계측기',
      '광학 기기',
      '시계',
      '열쇠',
      '자물쇠',
      '스포츠 용품',
      '등산 용품',
      '캠핑 용품',
      '낚시 용품',
      '작업 도구',
    ],
  },
  {
    major: '소재·광물',
    keywords: [
      '광물',
      '광석',
      '암석',
      '석재',
      '금속',
      '합금',
      '원소',
      '보석',
      '준보석',
      '목재',
      '섬유',
      '직물',
      '가죽',
      '플라스틱',
      '고분자',
      '합성 수지',
      '고무',
      '유리',
      '도자기',
      '세라믹',
      '건축 자재',
      '건축 재료',
      '토목 재료',
      '접착제',
      '염료',
      '안료',
      '화석 연료',
      '석유',
      '석유 제품',
      '액체 연료',
      '자동차용 연료',
      '연료',
      '휘발유',
      '경유',
      '등유',
      '윤활유',
      '엔진오일',
      '마찰학',
      '기름',
      '천연 소재',
      '원료',
      '재료',
    ],
  },
  {
    major: '오락·문화',
    keywords: [
      '장난감',
      '완구',
      '인형',
      '보드게임',
      '카드',
      '카드 게임',
      '퍼즐',
      '악기',
      '현악기',
      '타악기',
      '관악기',
      '건반악기',
      '서적',
      '책',
      '출판물',
      '미술품',
      '미술 재료',
      '공예품',
      '취미',
    ],
  },
];

const WIKI_NOISE_CATEGORY_REGEX =
  /동음이의어|동명이인|토막글|넘겨주기|위키백과|위키데이터|출처|정비|삭제|보호|사용된 문서|문서$|외래어|한자어|차용어|고유어|신조어|약어|준말|어휘|세기|연도|년대|시대|역사$|문화$|기원|발명품|도입|출시|설치$|폐지$|유행$|맛의 방주|등재 음식|문화유산|무형유산|전례용품|발암 물질|비목재 임산물|모노아민 산화|브랜드|기업|제조사|상표|인물|작가|가수|배우|영화|드라마|노래|음반|만화|애니메이션|비디오 게임$|소설$|웹툰|광고|신원|인간 관계|해부학|생리학|클라우드 클라이언트|운영 체제|소프트웨어$|프로토콜|목록$|별\s*분류|위키미디어|한국어|영어|일본어|중국어|프랑스어|독일어/;

const WIKI_CATEGORY_LABEL_REWRITE: Record<string, string> = {
  문방구: '사무·문구용품',
  '종이 제품': '종이·인쇄물',
  '우산과 양산': '우산·양산',
  조리용기: '조리도구',
  '조리 용구': '조리도구',
  '조리 기구': '조리도구',
  칼붙이: '식기·커트러리',
  일용품: '생활잡화',
  가정용품: '생활잡화',
  '화장실 설비': '욕실용품',
  '정보 기기': '정보기기',
  '휴대 전화': '휴대전화',
  '전자 기기': '전자기기',
  '전자 제품': '전자제품',
  '가전 제품': '가전제품',
  날붙이: '절삭 도구',
};

function normalizeWikiCategoryLabel(raw: string): string {
  const cleaned = raw
    .replace(/^분류:/, '')
    .replace(/\s*\([^)]*\)\s*/g, '')
    .replace(/\s*분류$/, '')
    .trim();
  return WIKI_CATEGORY_LABEL_REWRITE[cleaned] ?? cleaned;
}

function cleanWikiCategories(
  rawCategories: string[],
  articleTitle: string,
  originalQuery: string
): string[] {
  const normArticle = normalizeWikiCategoryLabel(articleTitle).toLowerCase();
  const normQuery = normalizeWikiCategoryLabel(originalQuery).toLowerCase();
  // "우산과 양산"처럼 문서 제목 자체가 여러 사물을 묶은 상위 분류명일 때는 분류에서 제외하지 않음
  const isCompoundArticleTitle = /(과 |와 | 및 |·)/.test(articleTitle);

  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const raw of rawCategories) {
    if (WIKI_NOISE_CATEGORY_REGEX.test(raw)) continue;
    const label = normalizeWikiCategoryLabel(raw);
    if (!label || label.length < 2) continue;
    const lower = label.toLowerCase();
    if (lower === normQuery) continue;
    if (!isCompoundArticleTitle && lower === normArticle) continue;
    if (seen.has(lower)) continue;
    seen.add(lower);
    cleaned.push(label);
  }

  return cleaned;
}

function pickMinorAndSubFromWikiCategories(
  cleanedCats: string[],
  major: string,
  domainKeywords: string[]
): { minor: string; sub: string } {
  const normMajor = major.toLowerCase();
  const majorParts = normMajor.split('·').map((s) => s.trim());

  // 대분류 이름과 완전히 똑같은 분류는 제외 (단, 다른 후보가 있으면)
  const candidates = cleanedCats.filter((cat) => {
    const low = cat.toLowerCase();
    return low !== normMajor;
  });

  if (candidates.length === 0) {
    return { minor: '', sub: '' };
  }

  // 대분류 영역 키워드와 관련도가 높은 위키 분류를 우선 정렬
  // 같은 관련도면 간결한 상위 개념(길이가 짧고 포괄적인 분류)을 중분류, 구체적 분류를 소분류로 배치
  const scored = candidates.map((cat, idx) => {
    const low = cat.toLowerCase();
    let score = 0;
    for (const kw of domainKeywords) {
      const lkw = kw.toLowerCase();
      if (low === lkw) score += 6;
      else if (low.includes(lkw) || lkw.includes(low)) score += 3;
    }
    if (majorParts.some((p) => p && low === p)) {
      score += 1; // 포괄적이면 중분류 후보로 무난
    }
    if (low.startsWith('한국의 ')) {
      score += 1; // 동점 시 한국어권 분류 우선 (예: 소주의 '한국의 술')
    }
    return { cat, score, idx };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.cat.length !== b.cat.length) return a.cat.length - b.cat.length;
    return a.idx - b.idx;
  });

  const minor = scored[0]?.cat ?? '';
  const minorNoCountry = minor.replace(/^[가-힣]+의\s+/, '');
  const subCandidate = scored.slice(1).find((item) => {
    const low = item.cat.toLowerCase();
    const minLow = minor.toLowerCase();
    // 대분류와 무관한 다른 영역 분류(예: 우산의 '장신구')가 소분류로 딸려오지 않도록 관련도 > 0 우선
    if (scored[0].score > 0 && item.score === 0) return false;
    // '한국의 조미료 > 중국의 조미료', '한국의 쌀 요리 > 태국의 쌀 요리'처럼 지역명만 다른 동일 분류 중복 방지
    const itemNoCountry = item.cat.replace(/^[가-힣]+의\s+/, '');
    if (minorNoCountry && itemNoCountry === minorNoCountry) return false;
    return low !== minLow && !majorParts.includes(low);
  });

  let finalMinor = minor;
  let finalSub = subCandidate?.cat ?? '';

  // 상위·하위 순서 보정 (예: '조리도구 > 주방용품' → '주방용품 > 조리도구')
  if (major === '생활용품' && finalMinor === '조리도구' && finalSub === '주방용품') {
    finalMinor = '주방용품';
    finalSub = '조리도구';
  }

  // 위키에 소분류 성격(예: '의자', '승용차')만 1개 있을 때는 자연스러운 중분류로 감싸 3단계 유지
  if (finalMinor && !finalSub) {
    if (major === '가구·인테리어' && /^(의자|테이블|책상|식탁|침대|침구|수납|소파)$/.test(finalMinor)) {
      finalSub = finalMinor;
      finalMinor = '가구';
    } else if (major === '의류·패션' && /^(상의|하의|외투|정장|제복|속옷|한복|양복)$/.test(finalMinor)) {
      finalSub = finalMinor;
      finalMinor = '의류';
    } else if (major === '생활용품' && /^(식기|조리도구|그릇|컵)$/.test(finalMinor)) {
      finalSub = finalMinor;
      finalMinor = '주방용품';
    }
  }

  return {
    minor: finalMinor,
    sub: finalSub,
  };
}

function inferSubFromText(text: string, major: string, minLow: string): string | null {
  const pick = (candidate: string) => (candidate.toLowerCase() === minLow ? null : candidate);

  switch (major) {
    case '음식·요리':
      if (/^(밥|쌀)$|덮밥|비빔밥|볶음밥|김밥|주먹밥|도시락|누룽지|쌀밥|곡물|쌀 요리|아시아 요리/.test(text)) return pick('밥·곡물');
      if (/^(국|탕|죽)$|찌개|전골|수프|스프|스튜|국물|미역국|된장국|갈비탕|삼계탕|설렁탕|매운탕|국밥/.test(text)) return pick('국·탕·수프');
      if (/국수|라면|라멘|우동|파스타|스파게티|냉면|소바|면 요리|면류/.test(text)) return pick('면류');
      if (/^(빵|떡)$|케이크|쿠키|과자|사탕|초콜릿|아이스크림|빙수|푸딩|타르트|파이|디저트|후식|식빵|바게트|(?:잼|청)(?:$|\s)/.test(text) && !/관청|경찰청/.test(text)) return pick('디저트·제과');
      if (/김치|반찬|나물|샐러드|전채|오르되브르|절임|장아찌/.test(text)) return pick('반찬·전채');
      if (/고기|소고기|돼지고기|닭고기|스테이크|불고기|갈비|삼겹살|치킨|돈가스|돈까스/.test(text)) return pick('육류 요리');
      if (/생선|해산물|생선회|초밥|스시|오징어|참치|연어|고등어|새우|조개/.test(text)) return pick('해산물 요리');
      if (/식용유|참기름|들기름|올리브유|포도씨유|카놀라유|콩기름|고추기름|라유|식물성 기름|기름|오일/.test(text)) return pick('식용유·기름');
      if (/소스|양념|조미료|식초|간장|고추장|된장|소금|설탕|향신료/.test(text)) return pick('양념·조미료');
      return null;
    case '음료·주류':
      if (/^술$|맥주|와인|포도주|소주|막걸리|청주|위스키|보드카|칵테일|발효주|증류주|담금주|주류|알코올/.test(text)) return pick('주류');
      if (/^차$|녹차|홍차|보리차|허브차|꽃차|잎차|차류|전통차/.test(text)) return pick('차류');
      if (/커피|아메리카노|라떼|에스프레소|카푸치노/.test(text)) return pick('커피');
      if (/^물$|주스|에이드|스무디|콜라|사이다|탄산|우유|두유|생수|음료/.test(text)) return pick('비알코올 음료');
      return null;
    case '생활용품':
      if (/^(컵|잔)$|밥공기|그릇|접시|수저|숟가락|젓가락|포크|머그컵|종이컵|물병|텀블러|보온병|식기/.test(text)) return pick('식기');
      if (/^(웍|솥)$|냄비|프라이팬|후라이팬|가마솥|도마|국자|주걱|채반|조리|주방/.test(text)) return pick('조리도구');
      if (/^빗$|샴푸|린스|트리트먼트|헤어|머리빗|모발/.test(text)) return pick('헤어용품');
      if (/샤워|목욕|바디|비누|수건|타월|치약|칫솔|세안|클렌징|면도|화장|위생/.test(text)) return pick('목욕·세면');
      if (/세제|빨래|세탁|청소|빗자루|걸레|휴지통|쓰레기통/.test(text)) return pick('세탁·청소');
      if (/우산|양산|우비|레인코트|방수/.test(text)) return pick('우천·방수용품');
      if (/볼펜|연필|샤프|만년필|형광펜|필기|지우개/.test(text)) return pick('필기구');
      if (/명함|번호표|노트|공책|수첩|종이|카드|문방구|사무/.test(text)) return pick('종이·인쇄물');
      if (/박스|상자|쇼핑백|봉투|포대|지퍼백|마개|뚜껑|포장|용기|가방/.test(text)) return pick('포장·보관용품');
      return null;
    case '의류·패션':
      if (/속옷|내의|내복|팬티|잠옷|파자마|양말/.test(text)) return pick('속옷·잠옷');
      if (/양복|정장|슈트|수트|제복|교복|유니폼/.test(text)) return pick('정장·제복');
      if (/코트|패딩|재킷|자켓|점퍼|외투|가디건|망토/.test(text)) return pick('외투·아우터');
      if (/바지|청바지|반바지|치마|스커트/.test(text)) return pick('하의');
      if (/셔츠|티셔츠|블라우스|니트|스웨터|후드|맨투맨/.test(text)) return pick('상의');
      if (/원피스|드레스|한복|로브/.test(text)) return pick('한벌옷');
      if (/신발|운동화|구두|부츠|장화|슬리퍼|샌들/.test(text)) return pick('신발류');
      if (/모자|캡|비니|안경|선글라스/.test(text)) return pick('모자·아이웨어');
      return null;
    case '가구·인테리어':
      if (/의자|소파|스툴|벤치/.test(text)) return pick('의자류');
      if (/식탁|책상|탁자|테이블|화장대|협탁/.test(text)) return pick('테이블류');
      if (/옷장|책장|서랍장|신발장|욕실장|수납장|진열장|선반|캐비닛/.test(text)) return pick('수납가구');
      if (/침대|매트리스|베개|이불|담요|쿠션|침구/.test(text)) return pick('침구류');
      if (/샤워기|세면대|욕조|변기|수전|욕실/.test(text)) return pick('욕실 설비');
      if (/조명|전등|형광등|스탠드|무드등|랜턴/.test(text)) return pick('조명 기구');
      if (/^문$|바닥|마루|장판|타일|벽지|커튼|카펫|거울|현관문|창문/.test(text)) return pick('내장·장식재');
      return null;
    case '전자·정보기기':
      if (/스마트폰|휴대폰|핸드폰|전화기|통신/.test(text)) return pick('통신·휴대기기');
      if (/컴퓨터|노트북|태블릿|모니터|키보드|마우스|프린터/.test(text)) return pick('컴퓨터·주변기기');
      if (/이어폰|헤드폰|스피커|마이크|tv|텔레비전|카메라|음향|영상/.test(text)) return pick('음향·영상');
      if (/에어컨|선풍기|히터|난로|가습기|제습기|공기청정기/.test(text)) return pick('냉난방·공조');
      if (/냉장고|전자레인지|오븐|밥솥|에어프라이어|믹서기|커피머신|토스터|정수기/.test(text)) return pick('주방가전');
      if (/세탁기|건조기|청소기|다리미|드라이기|고데기/.test(text)) return pick('생활가전');
      return null;
    case '화학·의약품':
      if (/염산|황산|질산|불산|강산|강염기|독극물|독약|맹독|포르말린|암모니아|가성소다|위험/.test(text)) return pick('위험물·화학약품');
      if (/포션|회복약|영약|물약|비약|엘릭서/.test(text)) return pick('물약·비약');
      if (/연고|파스|소독|안약|외용/.test(text)) return pick('외용약');
      if (/붕대|거즈|반창고|주사기|구급|의료 기기/.test(text)) return pick('응급·의료도구');
      return null;
    case '무기·방어구':
      if (/^(총|활)$|소총|권총|석궁|화살|미사일|폭탄|핵무기|화포|총기/.test(text)) return pick('원거리·화기');
      if (/갑옷|갑주|방패|투구|방탄|아머/.test(text)) return pick('방어구');
      if (/^(검|칼|창)$|도검|단검|도끼|망치|지팡이|완드/.test(text)) return pick('근접 무기');
      return null;
    case '도구·기계':
      if (/^(칼|톱|낫)$|나이프|가위|도끼|절삭/.test(text)) return pick('절삭 도구');
      if (/드라이버|스패너|렌치|펜치|망치|드릴|공구/.test(text)) return pick('작업 공구');
      if (/온도계|저울|줄자|삼각자|시계|나침반|망원경|현미경|측정/.test(text)) return pick('측정·광학 기기');
      return null;
    case '교통·탈것':
      if (/세단|suv|승용차|경차|스포츠카|택시|버스|트럭|자동차/.test(text)) return pick('승용·상용차');
      if (/자전거|오토바이|스쿠터|킥보드|이륜/.test(text)) return pick('이륜차');
      if (/기차|열차|지하철|전철|트램/.test(text)) return pick('철도 차량');
      if (/마차|수레|손수레|가마/.test(text)) return pick('인력·마차');
      if (/^배$|선박|보트|요트|잠수함/.test(text)) return pick('선박·수상');
      if (/비행기|항공기|헬기|헬리콥터|비행선|우주선/.test(text)) return pick('항공·우주');
      return null;
    case '소재·광물':
      if (/휘발유|경유|등유|중유|석유|원유|항공유|연료|가솔린|디젤/.test(text)) return pick('석유·연료');
      if (/엔진오일|윤활유|기계유|그리스|마찰학/.test(text)) return pick('윤활유·공업유');
      if (/^기름$|유지/.test(text)) return pick('유지·기름');
      if (/^(철|금|은)$|마나석|광석|광물|금속|강철|구리|합금|황금|백금|알루미늄/.test(text)) return pick('광물·금속');
      if (/^(옥|돌)$|암석|바위|대리석|화강암|석재|보석|수정|유리|도자기/.test(text)) return pick('석재·보석');
      if (/^(실|천)$|목재|원목|합판|가죽|원단|섬유|종이/.test(text)) return pick('천연·섬유 소재');
      if (/아스팔트|시멘트|콘크리트|벽돌|플라스틱|고무|접착제|페인트/.test(text)) return pick('합성·건축 소재');
      return null;
    case '오락·문화':
      if (/장난감|완구|인형|피규어|로봇|레고|퍼즐|보드게임/.test(text)) return pick('완구·게임');
      if (/피아노|기타|바이올린|드럼|플루트|악기/.test(text)) return pick('악기');
      if (/^책$|서적|소설|만화|잡지|신문|출판/.test(text)) return pick('도서·출판물');
      return null;
    default:
      return null;
  }
}

const DEFAULT_SUB_BY_MAJOR: Record<string, string> = {
  '음식·요리': '일반 요리',
  '음료·주류': '일반 음료',
  생활용품: '일상 잡화',
  '의류·패션': '일반 의류',
  '가구·인테리어': '실내 가구',
  '전자·정보기기': '일반 전자기기',
  '화학·의약품': '화학물질·약품',
  '무기·방어구': '전투 장비',
  '도구·기계': '일반 도구',
  '교통·탈것': '이동 수단',
  '소재·광물': '일반 소재',
  '오락·문화': '취미·문화용품',
};

/**
 * 위키백과 분류가 1~2단계만 있을 때 제목·중분류를 최우선으로(본문 오매칭 방지) 3단계 소분류를 보완합니다.
 */
function inferMissingSubCategory(
  rawTitle: string,
  major: string,
  minor: string,
  extraText = ''
): string {
  const minLow = minor.toLowerCase();

  // 1순위: 제목 + 중분류만으로 판별 (위키 본문 부가 설명에 의한 오매칭 차단: 예 '수건' 본문의 '그릇')
  const primaryHit = inferSubFromText(`${rawTitle} ${minor}`.toLowerCase(), major, minLow);
  if (primaryHit) return primaryHit;

  // 2순위: 제목·중분류에서 못 잡았을 때만 위키 설명·본문 보조 판별
  if (extraText) {
    const secondaryHit = inferSubFromText(extraText.slice(0, 180).toLowerCase(), major, minLow);
    if (secondaryHit) return secondaryHit;
  }

  const fallback = DEFAULT_SUB_BY_MAJOR[major] ?? '';
  return fallback.toLowerCase() === minLow ? '' : fallback;
}

function classifyFromWikiData(
  articleTitle: string,
  extract: string,
  description: string,
  rawCategories: string[],
  originalQuery: string,
  source: 'wiki' | 'wiktionary'
): ItemClassificationResult | null {
  const cleanedCats = cleanWikiCategories(rawCategories, articleTitle, originalQuery);
  const catText = cleanedCats.join(' ').toLowerCase();
  const descText = description.toLowerCase();
  const introText = `${articleTitle} ${extract.slice(0, 320)}`.toLowerCase();
  const combined = `${catText} ${descText} ${introText}`.trim();

  if (!combined) return null;

  const isElectronic =
    ELECTRONIC_HINT_PREFIXES.some((p) => originalQuery.toLowerCase().includes(p)) ||
    ELECTRONIC_TITLE_REGEX.test(originalQuery.trim().toLowerCase()) ||
    ELECTRONIC_WIKI_HINTS.some((kw) => combined.includes(kw));

  let bestRule: WikiDomainRule | null = null;
  let bestScore = 0;

  for (const rule of WIKI_DOMAIN_RULES) {
    let score = 0;
    const isMaterialDomain = rule.major === '소재·광물';
    for (const kw of rule.keywords) {
      const lkw = kw.toLowerCase();
      // 1글자 키워드('창', '활', '배', '차', '국', '술', '검', '문' 등)는 오매칭 방지를 위해 분류·문서제목 정확 일치만 허용
      if (lkw.length < 2) {
        if (articleTitle.toLowerCase() === lkw) score += 10;
        for (const cat of cleanedCats) {
          if (cat.toLowerCase() === lkw) score += 6;
        }
        continue;
      }
      // 2글자 이상 키워드는 위키 분류 > 짧은 설명 > 본문 순으로 가중치 부여
      for (const cat of cleanedCats) {
        const lcat = cat.toLowerCase();
        if (lcat === lkw) score += 6;
        else if (lcat.includes(lkw)) score += 4;
      }
      if (articleTitle.toLowerCase().includes(lkw)) score += 4;
      if (descText.includes(lkw)) score += 3;
      // 소재·광물은 "상자는 나무·금속·플라스틱으로 만든 용기" 같은 본문 재질 설명에 오매칭되지 않도록 본문 점수 제외
      if (!isMaterialDomain && introText.includes(lkw)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  // 1) 대표 위키 대분류 매칭 성공 → 대분류는 위키 대영역, 중·소분류는 실제 위키백과 분류명 사용!
  if (bestRule && bestScore > 0) {
    let { minor, sub } = pickMinorAndSubFromWikiCategories(
      cleanedCats,
      bestRule.major,
      bestRule.keywords
    );

    // 장신구·액세서리는 착용 부위/형태(머리·귀·목·팔·손·다리·물품)로 소분류 자동 지정
    const titleAccessorySlot = inferAccessorySlot(originalQuery || articleTitle);
    const isAccessoryCategory =
      bestRule.major === '의류·패션' &&
      (Boolean(titleAccessorySlot) ||
        /장신구|액세서리|보석류/.test(`${minor} ${sub} ${catText}`));
    const cleanOriginal = (originalQuery || articleTitle).trim();
    const isSweetenerTitle =
      /^(물엿|조청|쌀조청|올리고당|시럽|메이플시럽|설탕|흑설탕|백설탕|꿀|벌꿀|아카시아꿀)$/.test(
        cleanOriginal
      );
    let finalMajor: string = bestRule.major;

    if (isAccessoryCategory) {
      minor = '장신구';
      sub =
        titleAccessorySlot ??
        inferAccessorySlot(cleanOriginal, `${catText} ${descText} ${introText}`) ??
        '물품';
    } else if (isSweetenerTitle) {
      // 위키에서 물엿→엿(곡물 요리), 조청→쌀 요리, 꿀→비목재 임산물 등으로 흩어지는 감미료·당류를 깔끔하게 통일
      finalMajor = '음식·요리';
      minor = '조미료·감미료';
      sub = '당류·시럽';
    } else if (/^(식용유|참기름|들기름|올리브유|포도씨유|카놀라유|해바라기유|콩기름|옥수수유|고추기름|라유)$/.test(cleanOriginal)) {
      finalMajor = '음식·요리';
      minor = '조미료·식재료';
      sub = '식용유·기름';
    } else if (/^(휘발유|경유|등유|중유|석유|원유|항공유|엔진오일|윤활유|기계유)$/.test(cleanOriginal)) {
      finalMajor = '소재·광물';
      minor = '연료·유류';
      sub = /엔진오일|윤활유|기계유/.test(cleanOriginal) ? '윤활유·공업유' : '석유·연료';
    } else if (cleanOriginal === '기름') {
      finalMajor = '소재·광물';
      minor = '유지·유류';
      sub = '식용·공업 공용';
    } else if (cleanOriginal === '물') {
      finalMajor = '음료·주류';
      minor = '비알코올 음료';
      sub = '음용수';
    } else if (/^(계란|달걀|오리알|메추리알)$/.test(cleanOriginal)) {
      finalMajor = '음식·요리';
      minor = '식재료';
      sub = '알류';
    } else if (/^(마개|병마개|욕조마개)$/.test(cleanOriginal)) {
      finalMajor = '생활용품';
      minor = '포장·용기';
      sub = '포장·보관용품';
    } else {
      // 위키 분류가 문서명과 같아서 중분류가 비었을 때 자연스러운 중분류 보완
      if (!minor) {
        if (bestRule.major === '전자·정보기기') {
          if (/전화|핸드폰|휴대폰|스마트폰|통신/.test(combined)) minor = '통신기기';
          else if (/로봇/.test(combined)) minor = '로봇·자동화';
          else if (/초인종|도어벨|도어락|가전|냉장고|세탁기|에어컨/.test(combined)) minor = '생활가전';
          else minor = '전자기기';
        } else if (bestRule.major === '가구·인테리어') {
          if (/조명|전등|형광등|스탠드|무드등/.test(combined)) minor = '조명';
          else if (/욕실|샤워|세면|욕조|변기/.test(combined)) minor = '욕실용품';
          else minor = '가구';
        } else {
          minor = normalizeWikiCategoryLabel(articleTitle) || bestRule.major.split('·')[0];
        }
      }
      if (!sub) {
        sub = inferMissingSubCategory(
          originalQuery || articleTitle,
          bestRule.major,
          minor,
          `${catText} ${descText} ${introText}`
        );
      }
    }

    const courses = inferFoodCourses(
      originalQuery || articleTitle,
      finalMajor,
      cleanedCats,
      `${description} ${extract}`
    );
    const rooms = inferInteriorRooms(
      originalQuery || articleTitle,
      finalMajor,
      cleanedCats,
      `${description} ${extract}`
    );
    return {
      major: finalMajor,
      minor,
      sub,
      isElectronic: Boolean(bestRule.isElectronicDefault || isElectronic),
      courses,
      rooms,
      source,
      wikiTitle: articleTitle,
    };
  }

  // 2) 대영역 규칙에 안 걸려도 위키백과 문서에 유효한 분류가 있으면 위키 분류 자체를 그대로 사용!
  if (cleanedCats.length > 0) {
    const courses = inferFoodCourses(
      originalQuery || articleTitle,
      cleanedCats[0],
      cleanedCats,
      `${description} ${extract}`
    );
    const rooms = inferInteriorRooms(
      originalQuery || articleTitle,
      cleanedCats[0],
      cleanedCats,
      `${description} ${extract}`
    );
    return {
      major: cleanedCats[0],
      minor: cleanedCats[1] ?? '',
      sub: cleanedCats[2] ?? '',
      isElectronic,
      courses,
      rooms,
      source,
      wikiTitle: articleTitle,
    };
  }

  return null;
}

interface RawWikiPage {
  title: string;
  extract: string;
  description: string;
  categories: string[];
  isDisambiguation: boolean;
}

async function fetchSingleWikiPage(title: string): Promise<RawWikiPage | null> {
  try {
    // 주의: links를 prop에 함께 넣으면 MediaWiki가 categories를 다음 페이지(continue)로 밀어버리므로 절대 섞지 않음
    // 또한 브라우저 CORS 프리플라이트 방지를 위해 커스텀 헤더 없이 origin=* 단순 GET 사용
    const url =
      `https://ko.wikipedia.org/w/api.php?action=query&prop=extracts|categories|description` +
      `&exintro=1&explaintext=1&exchars=360&clshow=!hidden&cllimit=30&redirects=1` +
      `&titles=${encodeURIComponent(title)}&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            missing?: string;
            title?: string;
            extract?: string;
            description?: string;
            categories?: { title: string }[];
          }
        >;
      };
    };
    const pages = data.query?.pages;
    if (!pages) return null;
    const first = Object.values(pages)[0];
    if (!first || 'missing' in first) return null;

    const categories = (first.categories ?? [])
      .map((c) => c.title.replace(/^분류:/, ''))
      .filter(Boolean);
    const extract = first.extract ?? '';
    const description = first.description ?? '';
    const isNonItemPage =
      categories.some((c) => /동음이의어|동명이인|대한민국의 시|대한민국의 군|대한민국의 구|행정 구역|설치$|폐지$/.test(c)) ||
      /동음이의어|행정 구역|대한민국의 시/.test(description) ||
      /다음을 가리킨다|다음 뜻으로 쓰인다/.test(extract.slice(0, 100));

    return {
      title: first.title ?? title,
      extract,
      description,
      categories,
      isDisambiguation: isNonItemPage,
    };
  } catch {
    return null;
  }
}

async function fetchDisambiguationLinks(title: string): Promise<string[]> {
  try {
    const url =
      `https://ko.wikipedia.org/w/api.php?action=query&prop=links` +
      `&plnamespace=0&pllimit=40&redirects=1&titles=${encodeURIComponent(title)}&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: {
        pages?: Record<string, { links?: { title: string }[] }>;
      };
    };
    const first = data.query?.pages ? Object.values(data.query.pages)[0] : null;
    return (first?.links ?? []).map((l) => l.title).filter(Boolean);
  } catch {
    return [];
  }
}

const ITEM_SEARCH_BOOST_REGEX =
  /도구|무기|도검|나이프|음식|요리|음료|술|차|과일|의류|복식|가구|교통|선박|차량|자동차|화합물|물질|의약품|악기|기구|용품|용기|장비|장치|기기|광물|소재|재료|완구|장난감|식품/;

const ITEM_SEARCH_PENALTY_REGEX =
  /동음이의|동명이인|해부학|생리학|성씨|영화|드라마|음반|노래|싱글|배우|가수|선수|정치인|인물|행정구역|소설|웹툰|만화|애니메이션|게임$|방송|텔레비전|유튜버|그룹|밴드/;

function pickBestDisambiguationLink(query: string, links: string[]): string | null {
  const cleanQ = query.trim().toLowerCase();
  let best: string | null = null;
  let bestScore = -999;

  for (const link of links) {
    const low = link.toLowerCase();
    if (low === cleanQ) continue;
    if (ITEM_SEARCH_PENALTY_REGEX.test(link)) continue;

    let score = 0;
    const isDisambigForm = low.startsWith(`${cleanQ} (`);
    if (isDisambigForm) score += 5;
    if (ITEM_SEARCH_BOOST_REGEX.test(link)) score += 10;

    if (score > bestScore) {
      bestScore = score;
      best = link;
    }
  }

  return bestScore >= 10 ? best : null;
}

async function searchBestWikiItemTitle(
  query: string,
  fromDisambiguation: boolean
): Promise<string | null> {
  try {
    // intitle 검색으로 제목에 실제 해당 단어가 들어간 문서만 후보로 조회 (무관한 책·애니메이션 오매칭 방지)
    const srQuery = fromDisambiguation ? `intitle:${query}` : `intitle:"${query}"`;
    const url =
      `https://ko.wikipedia.org/w/api.php?action=query&list=search` +
      `&srsearch=${encodeURIComponent(srQuery)}&srlimit=10&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        search?: { title: string; snippet?: string }[];
      };
    };
    const list = data.query?.search ?? [];
    if (list.length === 0) return null;

    const cleanQ = query.trim().toLowerCase();
    let bestTitle: string | null = null;
    let bestScore = -999;

    for (const item of list) {
      const t = item.title;
      const tLow = t.toLowerCase();
      const tBase = normalizeWikiCategoryLabel(t).toLowerCase();
      const snippet = (item.snippet ?? '').replace(/<[^>]+>/g, '');
      if (tLow === cleanQ) continue;

      const isDisambigForm = tLow.startsWith(`${cleanQ} (`);
      const isCloseTitle =
        isDisambigForm ||
        tBase === cleanQ ||
        (cleanQ.length >= 2 && (tBase.includes(cleanQ) || cleanQ.includes(tBase)));

      // 동음이의어 해소 시에는 반드시 "단어 (구분)" 형태만 허용 (예: "칼 (도구)", "배 (선박)")
      if (fromDisambiguation && !isDisambigForm) continue;
      if (!fromDisambiguation && !isCloseTitle) continue;

      let score = 0;
      if (isDisambigForm) {
        score += 5;
        if (ITEM_SEARCH_BOOST_REGEX.test(t)) score += 8;
      } else if (tBase === cleanQ) {
        score += 6;
      } else {
        score += 2;
      }

      if (ITEM_SEARCH_BOOST_REGEX.test(snippet)) score += 3;
      if (ITEM_SEARCH_PENALTY_REGEX.test(t)) score -= 12;
      if (ITEM_SEARCH_PENALTY_REGEX.test(snippet)) score -= 5;

      if (score > bestScore) {
        bestScore = score;
        bestTitle = t;
      }
    }

    return bestScore >= 4 ? bestTitle : null;
  } catch {
    return null;
  }
}

async function fetchWiktionaryItemPage(title: string): Promise<string | null> {
  try {
    const url =
      `https://ko.wiktionary.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exchars=320` +
      `&titles=${encodeURIComponent(title)}&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<string, { missing?: string; extract?: string }>;
      };
    };
    const first = data.query?.pages ? Object.values(data.query.pages)[0] : null;
    if (!first || 'missing' in first || !first.extract) return null;
    return first.extract;
  } catch {
    return null;
  }
}

interface EverydayFallbackRule {
  major: ItemMajor;
  minor: string;
  sub?: string;
  isElectronic?: boolean;
  regex: RegExp;
}

/**
 * 한국어 위키백과·위키낱말사전에 단독 문서가 없는 일상 복합어(예: "밥공기", "샤워볼", "욕실장", "식탁의자", "번호표")
 * 및 창작·판타지 물품용 폴백 분류 (위키백과 12대 분류 체계와 동일한 구조)
 */
const EVERYDAY_FALLBACK_RULES: EverydayFallbackRule[] = [
  // 음료·주류 (위키 미존재·지연 시 폴백)
  {
    major: '음료·주류',
    minor: '주류',
    sub: '발효·전통주',
    regex: /동동주|막걸리|소주|청주|탁주|약주|곡주|맥주|와인|포도주|샴페인|위스키|보드카|브랜디|칵테일|하이볼|사케|고량주|담금주|과실주|화주|침출주|발효주|증류주/,
  },
  {
    major: '음료·주류',
    minor: '비알코올 음료',
    sub: '음료·차',
    regex: /생수|광천수|탄산수|식혜|감주|단술|수정과|주스|에이드|스무디|콜라|사이다|우유|두유|요구르트|요거트|커피|아메리카노|라떼|에스프레소|카푸치노|녹차|홍차|보리차|현미차|누룽지차|허브차|꽃차|잎차|밀크티/,
  },

  // 음식·요리 (위키 미존재·지연 시 폴백)
  {
    major: '음식·요리',
    minor: '양념·조미료',
    sub: '장·소스·기름',
    regex: /식초|간장|고추장|된장|쌈장|청국장|초고추장|고추기름|라유|참기름|들기름|식용유|올리브유|버터|마가린|케첩|마요네즈|머스타드|굴소스|소금|설탕|후추|고춧가루|밀가루|전분|액젓|물엿|조청/,
  },
  {
    major: '음식·요리',
    minor: '면류',
    sub: '면 요리',
    regex: /라면|컵라면|라멘|우동|칼국수|국수|냉면|쌀국수|소바|파스타|스파게티|짜장면|짬뽕|쫄면|비빔면/,
  },
  {
    major: '음식·요리',
    minor: '국·탕·수프',
    sub: '국물 요리',
    regex: /^죽$|소고기죽|전복죽|호박죽|팥죽|닭죽|미역국|된장국|콩나물국|떡국|만둣국|김치찌개|된장찌개|부대찌개|순두부찌개|갈비탕|설렁탕|곰탕|삼계탕|육개장|매운탕|해장국|국밥|수프|스프|스튜/,
  },
  {
    major: '음식·요리',
    minor: '디저트·제과',
    sub: '과자·빵·떡',
    regex: /솜사탕|사탕|캔디|초콜릿|젤리|푸딩|아이스크림|빙수|케이크|쿠키|비스킷|마카롱|도넛|와플|타르트|파이|식빵|바게트|크루아상|베이글|과자|송편|인절미|백설기|찹쌀떡|호떡|붕어빵|약과|양갱|강정/,
  },
  {
    major: '음식·요리',
    minor: '일반 요리',
    sub: '식사·반찬',
    regex: /브리또|부리또|타코|피자|햄버거|샌드위치|토스트|스테이크|불고기|갈비|삼겹살|돈가스|돈까스|치킨|제육|족발|보쌈|수육|초밥|스시|김밥|비빔밥|볶음밥|덮밥|주먹밥|도시락|카레|떡볶이|만두|교자|잡채|파전|김치전|계란말이|오믈렛|샐러드|김치|깍두기|계란|달걀/,
  },

  // 전자·정보기기
  {
    major: '전자·정보기기',
    minor: '가전제품',
    isElectronic: true,
    regex:
      /냉장고|세탁기|건조기|에어컨|선풍기|가습기|제습기|공기청정기|청소기|전자레인지|오븐|에어프라이어|밥솥|전기포트|커피포트|커피머신|토스터|믹서기|블렌더|드라이기|헤어드라이어|고데기|다리미|비데|식기세척기|정수기|인덕션|전기장판|온수매트|히터|난로|초인종|도어락/,
  },
  {
    major: '전자·정보기기',
    minor: '정보기기',
    isElectronic: true,
    regex:
      /핸드폰|휴대폰|스마트폰|태블릿|노트북|컴퓨터|모니터|키보드|마우스|프린터|스캐너|공유기|충전기|보조배터리|멀티탭|콘센트|어댑터|케이블|usb|드론|로봇|스마트워치|네비게이션|블랙박스/,
  },
  {
    major: '전자·정보기기',
    minor: '음향·영상 기기',
    isElectronic: true,
    regex: /이어폰|에어팟|헤드폰|헤드셋|스피커|마이크|텔레비전|^tv$|프로젝터|카메라|캠코더|라디오|앰프/,
  },

  // 생활용품 (주방·위생·포장·사무)
  {
    major: '생활용품',
    minor: '주방용품',
    sub: '식기',
    regex:
      /밥공기|국그릇|그릇|국공기|대접|사발|접시|보울|수저|숟가락|젓가락|포크|스푼|나이프|머그컵|종이컵|물컵|^컵$|유리잔|술잔|찻잔|^잔$|물병|텀블러|보온병|도시락통|반찬통|밀폐용기|쟁반|빨대/,
  },
  {
    major: '생활용품',
    minor: '주방용품',
    sub: '조리도구',
    regex:
      /냄비|프라이팬|후라이팬|^웍$|가마솥|^솥$|찜기|주전자|도마|국자|주걱|뒤집개|거품기|채반|강판|계량컵|식칼|과도|빵칼|칼갈이|냄비받침|행주|수세미|고무장갑|앞치마|키친타월|쿠킹호일|쿠킹랩|식품랩|^랩$/,
  },
  {
    major: '생활용품',
    minor: '위생용품',
    sub: '목욕·세면',
    regex:
      /샤워볼|샤워타월|때타월|때밀이|바디워시|바디로션|바디클렌저|샴푸|린스|트리트먼트|컨디셔너|비누|클렌징|세안제|치약|칫솔|치실|가글|구강청결제|면도기|수건|타월|목욕가운|화장솜|면봉|물티슈|휴지|화장지|티슈|손소독제|향수|화장품|스킨|로션|크림|선크림|립밤|손거울|^빗$|머리빗|헤어브러시/,
  },
  {
    major: '생활용품',
    minor: '위생용품',
    sub: '세탁·청소',
    regex:
      /세제|섬유유연제|표백제|세탁망|빨래집게|빨래건조대|건조대|옷걸이|빗자루|대걸레|밀대|걸레|쓰레받기|휴지통|쓰레기통|방향제|탈취제|제습제/,
  },
  {
    major: '생활용품',
    minor: '포장·용기',
    sub: '포장·보관용품',
    regex:
      /박스$|상자$|쇼핑백|에코백|비닐봉지|비닐봉투|종이봉투|봉투$|지퍼백|쌀포대|마대|보자기|포장지|뽁뽁이|에어캡|테이프$|병마개|욕조마개|마개$|뚜껑$|바구니$|파우치|캐리어|백팩|배낭|가방$/,
  },
  {
    major: '생활용품',
    minor: '사무·문구용품',
    sub: '종이·인쇄물',
    regex:
      /번호표|명함|입장권|티켓|영수증|도장|인주|볼펜|연필|샤프|지우개|형광펜|사인펜|매직|마커|만년필|가위|커터칼|스테이플러|클립|문서집게|줄자|삼각자|노트$|공책|수첩|다이어리|메모지|포스트잇|바인더|달력|카드$/,
  },
  {
    major: '생활용품',
    minor: '우산·양산',
    sub: '우천·방수용품',
    regex: /우산|양산|우비|레인코트|방수포|방수팩|방수커버/,
  },

  // 가구·인테리어
  {
    major: '가구·인테리어',
    minor: '가구',
    sub: '의자',
    regex: /의자|소파|스툴|벤치|안락의자|좌식의자|책상의자|식탁의자|캠핑의자/,
  },
  {
    major: '가구·인테리어',
    minor: '가구',
    sub: '테이블',
    regex: /식탁|책상|탁자|테이블|화장대|협탁|작업대|좌탁|밥상|교자상/,
  },
  {
    major: '가구·인테리어',
    minor: '가구',
    sub: '수납',
    regex: /옷장|책장|서랍장|신발장|욕실장|수납장|진열장|장식장|선반|행거|캐비닛|금고|찬장|그릇장/,
  },
  {
    major: '가구·인테리어',
    minor: '가구',
    sub: '침구',
    regex: /침대|매트리스|베개|이불|담요|쿠션|방석|이불요|^요$|침낭|모기장/,
  },
  {
    major: '가구·인테리어',
    minor: '욕실용품',
    sub: '욕실 설비',
    regex: /샤워기|세면대|욕조|변기|수도꼭지|수전|배수구|발매트/,
  },
  {
    major: '가구·인테리어',
    minor: '조명',
    sub: '조명 기구',
    regex: /조명|전등|형광등|스탠드|무드등|가로등|샹들리에|전구|랜턴|손전등|촛대/,
  },
  {
    major: '가구·인테리어',
    minor: '인테리어',
    sub: '내장·장식재',
    regex: /거울|커튼|블라인드|카펫|러그|발매트|현관매트|벽지|장판|마루|타일|^문$|현관문|방문|창문|벽시계|탁상시계|^시계$|액자|화분/,
  },

  // 의류·패션
  {
    major: '의류·패션',
    minor: '의류',
    sub: '속옷·잠옷',
    regex: /속옷|내의|내복|팬티|런닝|브래지어|브라|잠옷|파자마|양말|스타킹|레깅스/,
  },
  {
    major: '의류·패션',
    minor: '신발',
    sub: '신발류',
    regex: /신발|운동화|구두|부츠|장화|슬리퍼|샌들|로퍼|워커|등산화|실내화|짚신|고무신/,
  },
  {
    major: '의류·패션',
    minor: '의류',
    regex:
      /티셔츠|셔츠|블라우스|니트|스웨터|후드|맨투맨|가디건|재킷|자켓|코트|패딩|점퍼|조끼|바지|청바지|반바지|치마|스커트|원피스|양복|정장|제복|교복|유니폼|한복|수영복|운동복|작업복|군복|망토|로브|드레스|모자|비니|안경|선글라스|장갑|목도리|머플러|스카프|넥타이|벨트|허리띠/,
  },

  // 무기·방어구 (단음절·일반 무기 폴백)
  {
    major: '무기·방어구',
    minor: '원거리 무기',
    sub: '총기·화기',
    regex: /^총$|권총|소총|기관총|산탄총|저격총|총기|대포|화포|미사일|폭탄|수류탄|^핵$|핵폭탄|핵무기|^활$|석궁|화살/,
  },
  {
    major: '무기·방어구',
    minor: '근접 무기',
    sub: '도검·창',
    regex: /^검$|^창$|도검|장검|대검|단검|일본도|세검|레이피어|도끼|전투망치|창날|지팡이|완드/,
  },
  {
    major: '무기·방어구',
    minor: '방어구',
    sub: '방어구',
    regex: /갑옷|갑주|방패|투구|방탄복|방탄조끼|아머/,
  },

  // 도구·기계
  {
    major: '도구·기계',
    minor: '공구',
    regex: /드라이버|스패너|렌치|펜치|니퍼|플라이어|드릴|^톱$|망치|장도리|^삽$|^낫$|괭이|호미|곡괭이|도끼|^끌$|대패|사포|^못$|나사|볼트|너트|열쇠|자물쇠|나침반|돋보기|망원경|현미경|저울|온도계|체온계/,
  },

  // 오락·문화
  {
    major: '오락·문화',
    minor: '장난감·완구',
    sub: '완구·게임',
    regex: /장난감|완구|인형|피규어|레고|블록|퍼즐|보드게임|주사위|윷놀이|팽이|방패연|축구공|농구공|야구공|배구공|탁구공/,
  },
  {
    major: '오락·문화',
    minor: '서적·악기',
    regex: /^책$|서적|소설책|만화책|교과서|사전$|잡지|신문|피아노|통기타|일렉기타|어쿠스틱기타|바이올린|플루트|드럼|하모니카|리코더|장구|큰북|작은북/,
  },

  // 교통·탈것
  {
    major: '교통·탈것',
    minor: '차량',
    regex: /자동차|세단|^suv$|트럭|버스|택시|기차|열차|지하철|자전거|오토바이|스쿠터|킥보드|마차|수레|손수레|유모차|휠체어|선박|보트|요트|비행기|헬기|헬리콥터|비행선/,
  },

  // 소재·광물
  {
    major: '소재·광물',
    minor: '연료·유류',
    regex: /휘발유|경유|등유|중유|석유|원유|항공유|엔진오일|윤활유|기계유|연료|^기름$/,
  },
  {
    major: '소재·광물',
    minor: '건축·공예 소재',
    regex: /대리석|화강암|아스팔트|시멘트|콘크리트|벽돌|유리|목재|합판|원목|가죽|원단|면천|재봉실|뜨개실|명주실|밧줄|노끈|철사|철판|강철|구리|알루미늄|플라스틱|고무|접착제|본드|페인트|물감|잉크|양초|향초|밀랍초|선향|인센스/,
  },
];

function inferOfflineFallbackClassification(rawTitle: string): ItemClassificationResult | null {
  const clean = rawTitle.trim().toLowerCase();
  if (!clean) return null;

  const isElectronic = ELECTRONIC_HINT_PREFIXES.some((p) => clean.includes(p));

  // 1) 판타지·약품·화학물질·광물 특수 규칙
  if (/염산|황산|질산|왕수|불산|수산화나트륨|가성소다|암모니아|포르말린|청산가리|과산화수소|독극물|극약|독약|맹독|유독물질/.test(clean)) {
    return {
      major: '화학·의약품',
      minor: '화학물질',
      sub: '위험물·화학약품',
      isElectronic: false,
      courses: [],
      rooms: [],
      source: 'fallback',
    };
  }
  if (/포션|회복약|영약|물약|치료약|해독제|비약|엘릭서|소독약|진통제|항생제|감기약|소화제|안약|연고|파스|붕대|거즈|반창고|주사기|구급상자|구급함/.test(clean)) {
    return {
      major: '화학·의약품',
      minor: '의약품',
      sub: inferMissingSubCategory(rawTitle, '화학·의약품', '의약품'),
      isElectronic: false,
      courses: [],
      rooms: [],
      source: 'fallback',
    };
  }
  if (/마나석|마정석|영석|정령석|광석|광물|원석|주괴|잉곳/.test(clean)) {
    return { major: '소재·광물', minor: '광물', sub: '광석·결정', isElectronic: false, courses: [], rooms: [], source: 'fallback' };
  }

  // 2) 장신구 부위별 자동 분류
  const accessorySlot = inferAccessorySlot(rawTitle);
  if (accessorySlot) {
    return {
      major: '의류·패션',
      minor: '장신구',
      sub: accessorySlot,
      isElectronic,
      courses: [],
      rooms: [],
      source: 'fallback',
    };
  }

  // 3) 일상 복합어·생활용품·가구·가전·의류·공구·완구 폴백 (항상 3단계 대·중·소분류 채움)
  for (const rule of EVERYDAY_FALLBACK_RULES) {
    if (rule.regex.test(clean)) {
      const sub =
        rule.sub || inferMissingSubCategory(rawTitle, rule.major, rule.minor);
      const courses = inferFoodCourses(rawTitle, rule.major, [rule.minor, sub]);
      const rooms = inferInteriorRooms(rawTitle, rule.major, [rule.minor, sub]);
      return {
        major: rule.major,
        minor: rule.minor,
        sub,
        isElectronic: Boolean(rule.isElectronic || isElectronic),
        courses,
        rooms,
        source: 'fallback',
      };
    }
  }

  // 4) 무기·방어구·음식·음료·의류 접미사 규칙
  if (
    clean.length >= 2 &&
    (clean.endsWith('검') ||
      clean.endsWith('도검') ||
      clean.endsWith('단검') ||
      clean.endsWith('도끼') ||
      clean.endsWith('창') ||
      clean.endsWith('지팡이') ||
      clean.endsWith('완드') ||
      clean.endsWith('망치'))
  ) {
    const sub =
      clean.endsWith('지팡이') || clean.endsWith('완드')
        ? '마법 무기'
        : clean.endsWith('도끼') || clean.endsWith('망치')
          ? '둔기·도끼'
          : clean.endsWith('창')
            ? '장병기'
            : '도검';
    return { major: '무기·방어구', minor: '근접 무기', sub, isElectronic, courses: [], rooms: [], source: 'fallback' };
  }
  if (
    clean.length >= 2 &&
    (clean.endsWith('총') || clean.endsWith('활') || clean.endsWith('석궁') || clean.endsWith('화살'))
  ) {
    const sub = clean.endsWith('총') ? '총기' : '활·투사체';
    return { major: '무기·방어구', minor: '원거리 무기', sub, isElectronic, courses: [], rooms: [], source: 'fallback' };
  }
  if (
    clean.length >= 2 &&
    (clean.endsWith('갑옷') || clean.endsWith('방패') || clean.endsWith('투구') || clean.endsWith('아머'))
  ) {
    const sub = clean.endsWith('방패') ? '방패' : clean.endsWith('투구') ? '투구' : '갑옷';
    return { major: '무기·방어구', minor: '방어구', sub, isElectronic, courses: [], rooms: [], source: 'fallback' };
  }
  if (
    clean.length >= 2 &&
    (clean.endsWith('밥') ||
      clean.endsWith('국') ||
      clean.endsWith('탕') ||
      clean.endsWith('찌개') ||
      clean.endsWith('죽') ||
      clean.endsWith('구이') ||
      clean.endsWith('볶음') ||
      clean.endsWith('조림') ||
      clean.endsWith('김치') ||
      clean.endsWith('빵') ||
      clean.endsWith('떡') ||
      clean.endsWith('잼') ||
      clean.endsWith('청') ||
      clean.endsWith('케이크') ||
      clean.endsWith('쿠키')) &&
    !clean.endsWith('왕국') &&
    !clean.endsWith('제국') &&
    !clean.endsWith('약국') &&
    !clean.endsWith('관청') &&
    !clean.endsWith('경찰청')
  ) {
    const courses = inferFoodCourses(rawTitle, '음식·요리');
    return {
      major: '음식·요리',
      minor: '요리',
      sub: inferMissingSubCategory(rawTitle, '음식·요리', '요리'),
      isElectronic: false,
      courses,
      rooms: [],
      source: 'fallback',
    };
  }
  if (
    clean.length >= 2 &&
    (clean.endsWith('차') ||
      clean.endsWith('주') ||
      clean.endsWith('주스') ||
      clean.endsWith('에이드') ||
      clean.endsWith('라떼') ||
      clean.endsWith('커피') ||
      clean.endsWith('우유')) &&
    !clean.endsWith('자동차') &&
    !clean.endsWith('마차') &&
    !clean.endsWith('기차') &&
    !clean.endsWith('전차') &&
    !clean.endsWith('우주') &&
    !clean.endsWith('진주') &&
    !clean.endsWith('영주')
  ) {
    const minor = clean.endsWith('주') ? '주류' : clean.endsWith('차') ? '차류' : '비알코올 음료';
    const sub = clean.endsWith('주') ? '발효·담금주' : clean.endsWith('차') ? '전통·허브차' : '일반 음료';
    return { major: '음료·주류', minor, sub, isElectronic: false, courses: ['드링크'], rooms: [], source: 'fallback' };
  }
  if (
    clean.length >= 2 &&
    (clean.endsWith('복') || clean.endsWith('옷') || clean.endsWith('망토') || clean.endsWith('로브') || clean.endsWith('드레스')) &&
    !clean.endsWith('회복') &&
    !clean.endsWith('행복') &&
    !clean.endsWith('축복')
  ) {
    return {
      major: '의류·패션',
      minor: '의류',
      sub: inferMissingSubCategory(rawTitle, '의류·패션', '의류'),
      isElectronic: false,
      courses: [],
      rooms: [],
      source: 'fallback',
    };
  }
  if (isElectronic) {
    return { major: '전자·정보기기', minor: '전자기기', sub: '일반 전자기기', isElectronic: true, courses: [], rooms: [], source: 'fallback' };
  }

  return null;
}

/**
 * 물품 제목을 **한국어 위키백과(ko.wikipedia.org) 기준**으로 자동 분류합니다.
 * 1) 위키백과 문서 조회 (동음이의어·미존재 시 위키 검색 자동 해소) → 위키 대분류·중분류·소분류·전자기기 판별
 * 2) 위키낱말사전 폴백
 * 3) 창작·판타지 신조어(위키에 없는 단어) 폴백
 */
export async function lookupItemClassification(
  rawTitle: string
): Promise<ItemClassificationResult | null> {
  const clean = rawTitle.trim();
  if (!clean) return null;

  // 완성형 한글 1글자(예: "밥", "칼", "물", "배") 이상 허용 · 미완성 자모("ㅂ", "ㅏ")만 제외
  const isSearchable =
    (clean.length >= 2 || /^[가-힣]$/.test(clean)) && !/[ㄱ-ㅎㅏ-ㅣ]/.test(clean);
  if (!isSearchable) return null;

  const cacheKey = clean.toLowerCase();
  if (WIKI_ITEM_CACHE.has(cacheKey)) {
    return WIKI_ITEM_CACHE.get(cacheKey) ?? null;
  }

  // 1) 한국어 위키백과 직접 조회
  let wikiPage = await fetchSingleWikiPage(clean);

  // 동음이의어 문서이거나 문서가 없으면 동음이의 링크 / 위키백과 검색으로 가장 적합한 사물 문서 찾기
  if (!wikiPage || wikiPage.isDisambiguation) {
    let linkTarget: string | null = null;
    if (wikiPage?.isDisambiguation) {
      const links = await fetchDisambiguationLinks(wikiPage.title);
      linkTarget = pickBestDisambiguationLink(clean, links);
    }
    const resolvedTitle =
      linkTarget ?? (await searchBestWikiItemTitle(clean, Boolean(wikiPage?.isDisambiguation)));
    if (resolvedTitle) {
      const resolvedPage = await fetchSingleWikiPage(resolvedTitle);
      if (resolvedPage && !resolvedPage.isDisambiguation) {
        wikiPage = resolvedPage;
      }
    }
  }

  if (wikiPage && !wikiPage.isDisambiguation) {
    const inferred = classifyFromWikiData(
      wikiPage.title,
      wikiPage.extract,
      wikiPage.description,
      wikiPage.categories,
      clean,
      'wiki'
    );
    if (inferred) {
      WIKI_ITEM_CACHE.set(cacheKey, inferred);
      return inferred;
    }
  }

  // 2) 한국어 위키낱말사전 폴백
  const wiktExtract = await fetchWiktionaryItemPage(clean);
  if (wiktExtract) {
    const inferred = classifyFromWikiData(clean, wiktExtract, '', [], clean, 'wiktionary');
    if (inferred) {
      WIKI_ITEM_CACHE.set(cacheKey, inferred);
      return inferred;
    }
  }

  // 3) 창작·판타지 신조어 폴백 (위키에 등재되지 않은 단어)
  const fallback = inferOfflineFallbackClassification(clean);
  if (fallback) {
    WIKI_ITEM_CACHE.set(cacheKey, fallback);
  }
  return fallback;
}

// ============================================================================
// 약품 · 위험물 · 응급도구 전용 설명 자동 채우기 (효과·사용법·주의사항·해독/응급대처)
// ============================================================================

interface MedicalDescriptionPreset {
  keywords: string[];
  effect: string;
  usage: string;
  caution: string;
  antidote: string;
}

const MEDICAL_ITEM_DESCRIPTION_PRESETS: MedicalDescriptionPreset[] = [
  {
    keywords: ['염산'],
    effect: '강한 산성과 부식성을 지닌 염화수소 수용액. 금속·석회질·유기물을 빠르게 녹이며 자극적인 산성 증기를 발생시킨다.',
    usage: '실험실 시약, 금속 표면 세척(산세), pH 조절 및 산업용 가공에 소량 희석해 사용한다.',
    caution: '피부·점막·눈 접촉 시 심각한 화학 화상을 일으키며, 증기 흡입 시 호흡기 손상 위험이 크다. 표백제(락스)와 혼합 시 유독한 염소 가스가 발생하므로 절대 혼합 금지.',
    antidote: '피부·눈에 닿으면 즉시 흐르는 깨끗한 물로 15분 이상 충분히 세척하고 오염된 의복을 제거한다. 삼켰을 때 억지로 구토를 유발하지 말고 즉시 전문 의료 조치를 받는다.',
  },
  {
    keywords: ['황산'],
    effect: '강력한 부식성과 탈수 작용을 가진 강산. 유기물의 수분을 빼앗아 탄화시키며 물과 만날 때 강한 발열 반응을 일으킨다.',
    usage: '화학 공업 원료, 축전지 전해액, 실험실 탈수제·촉매 등으로 보호 장비를 착용한 상태에서 사용한다.',
    caution: '진한 황산에 물을 직접 부으면 급격히 끓어 튀므로 반드시 다량의 물에 황산을 천천히 소량씩 희석해야 한다. 피부 접촉 시 깊은 화학 화상 유발.',
    antidote: '즉시 다량의 흐르는 물로 15~20분 이상 세척하고 환기된 곳으로 이동한다. 흡입·섭취 시 억지 구토를 피하고 신속히 의료기관으로 이송한다.',
  },
  {
    keywords: ['질산'],
    effect: '강한 산성과 산화력을 동시에 지닌 무기산. 구리 등 금속과 반응해 유독한 적갈색 이산화질소 가스를 발생시킨다.',
    usage: '금속 정련·부식 가공, 화학 분석 시약 및 산업용 원료로 환기 시설(후드) 내에서 취급한다.',
    caution: '피부에 닿으면 노랗게 변색되며 심한 화상을 입힌다. 유기물·가연성 물질과 접촉 시 발화 위험이 있고 빛에 의해 분해되므로 갈색 차광병에 보관한다.',
    antidote: '접촉 부위를 즉시 다량의 흐르는 물로 15분 이상 씻어 내고, 가스 흡입 시 즉시 신선한 공기가 있는 곳으로 대피해 산소 공급 및 의료 진료를 받는다.',
  },
  {
    keywords: ['불산'],
    effect: '유리까지 녹일 정도로 침투력이 매우 강한 위험 산성 물질. 피부 깊숙이 스며들어 체내 칼슘과 결합한다.',
    usage: '특수 반도체 세정·유리 식각 등 전문 산업 설비 내에서 완전 밀폐 보호구를 착용하고 사용한다.',
    caution: '접촉 직후 통증이 약해 보여도 시간이 지나며 심부 조직 괴사와 전신 중독(저칼슘혈증)을 일으킬 수 있어 극도로 위험하다.',
    antidote: '즉시 다량의 물로 세척한 뒤 전용 글루콘산칼슘 겔을 도포하고 지체 없이 응급 의료기관으로 이송한다.',
  },
  {
    keywords: ['수산화나트륨', '가성소다'],
    effect: '강한 알칼리성(강염기) 물질로 지방·단백질을 녹이는 부식성이 매우 강하다.',
    usage: '비누 제조, 배수구 세정, 화학 실험 중화제 등에 보호 장갑·보안경을 착용하고 사용한다.',
    caution: '눈에 들어가면 실명 위험이 높으며 물에 녹을 때 강한 열을 발생시킨다. 알루미늄 등 금속과 반응해 수소 가스를 낼 수 있다.',
    antidote: '즉시 흐르는 물로 20분 이상 충분히 세척하고 산성 용액으로 직접 중화하지 말며(발열 위험) 즉시 의료 진료를 받는다.',
  },
  {
    keywords: ['암모니아', '암모니아수'],
    effect: '코를 찌르는 강한 자극취를 지닌 알칼리성 기체·수용액. 고농도에서는 점막과 호흡기를 강하게 자극한다.',
    usage: '화학 공업 원료, 냉매, 극소량 희석 세정제나 실신 시 자극용(기절 회복) 등으로 쓰인다.',
    caution: '밀폐 공간에서 흡입하면 기도 부종·호흡 곤란을 일으킬 수 있으며 표백제와 절대 혼합해서는 안 된다.',
    antidote: '즉시 환기가 잘되는 신선한 장소로 이동하고, 피부·눈 접촉 시 다량의 물로 15분 이상 세척한 뒤 의료 진료를 받는다.',
  },
  {
    keywords: ['포르말린'],
    effect: '강한 방부·살균 효과를 지닌 포름알데히드 수용액. 생체 조직의 부패를 막고 고정한다.',
    usage: '표본 보존, 특수 소독·방부 처리 등에 밀폐 환기 상태에서 제한적으로 사용한다.',
    caution: '휘발성 자극 증기가 눈·호흡기를 강하게 손상시키며 독성 및 발암 위험이 있어 맨손·무환기 취급을 금한다.',
    antidote: '신선한 공기로 즉시 대피하고 접촉 부위는 비누와 물로 충분히 세척한다. 섭취 시 구토를 유도하지 말고 즉시 응급 처치를 받는다.',
  },
  {
    keywords: ['청산가리', '독극물', '극약', '독약', '맹독', '유독물질'],
    effect: '소량만으로도 생체의 호흡·신경·대사 기능을 급격히 저해하는 치명적 독성 물질.',
    usage: '특수 산업·금속 정련 등 법적 통제 하의 제한적 용도 외에는 취급이 엄격히 금지된다. (소설 설정용 위험 약물)',
    caution: '피부 흡수·흡입·섭취 모두 치명적이며, 산성 물질과 접촉 시 유독 가스가 발생할 수 있어 이중 밀봉·격리 보관해야 한다.',
    antidote: '즉시 오염원에서 격리하고 기도 확보·산소 공급을 시행하며, 해당 독소에 맞는 전문 해독제(시안화물 해독 키트, 활성탄 등)를 의료진이 즉시 투여해야 한다.',
  },
  {
    keywords: ['과산화수소'],
    effect: '거품을 일으키며 산소를 방출해 상처 부위의 이물질과 세균을 씻어 내는 산화성 소독제.',
    usage: '찰과상·가벼운 상처 표면에 소량 도포해 이물질을 제거한 뒤 깨끗한 거즈로 닦아낸다.',
    caution: '깊은 상처나 점막·눈에 반복 사용하면 정상 세포까지 손상시켜 회복을 늦출 수 있다. 고농도(공업용)는 강한 화상 위험.',
    antidote: '눈이나 입에 들어갔을 때 즉시 다량의 맑은 물로 헹구고, 고농도 노출·섭취 시 즉시 의료 진료를 받는다.',
  },
  {
    keywords: ['소독약', '포비돈', '빨간약', '소독용알코올'],
    effect: '세균·바이러스·진균을 폭넓게 제거해 상처 감염을 예방하는 외용 살균 소독제.',
    usage: '상처 주변을 물로 먼저 세척한 뒤 면봉이나 거즈에 묻혀 상처 가장자리에서 바깥쪽으로 얇게 바른다.',
    caution: '눈·점막·넓은 화상 부위에는 직접 사용하지 않으며, 요오드 알레르기나 갑상선 질환자는 포비돈 계열 사용에 주의한다.',
    antidote: '눈에 들어가면 즉시 생리식염수나 맑은 물로 충분히 세척하고, 과민 반응(발진·부기)이 생기면 사용을 중단하고 진료를 받는다.',
  },
  {
    keywords: ['연고'],
    effect: '상처 부위의 세균 증식을 억제하고 습윤 환경을 유지해 피부 재생과 감염 예방을 돕는 외용 약제.',
    usage: '손과 상처 부위를 깨끗이 씻은 뒤 하루 1~3회 환부에 얇게 펴 바르고 필요 시 거즈나 밴드로 보호한다.',
    caution: '눈 주위·깊은 자상·심한 화상에는 임의 사용을 피하고, 항생제·스테로이드 성분 연고는 장기 남용 시 내성·피부 위축 우려가 있다.',
    antidote: '발진·가려움 등 알레르기 반응 시 즉시 닦아내고 사용을 중단하며, 오인 섭취 시 입을 헹구고 의료 상담을 받는다.',
  },
  {
    keywords: ['진통제', '두통약', '해열제', '소염제'],
    effect: '통증 신호 전달과 염증·발열 반응을 억제해 두통, 근육통, 치통, 발열 증상을 완화한다.',
    usage: '정해진 1회 용량을 물과 함께 식후(위장 보호 권장)에 복용하며 복용 간격과 일일 최대량을 지킨다.',
    caution: '과다 복용 시 간 손상(아세트아미노펜 계열)이나 위장 출혈·신장 부담(NSAIDs 계열) 위험이 있으며 음주와 병용을 금한다.',
    antidote: '과량 복용이 의심되면 즉시 응급실로 이동하며, 아세트아미노펜 과다 복용에는 N-아세틸시스테인(NAC) 해독제가 쓰인다.',
  },
  {
    keywords: ['항생제'],
    effect: '세균의 세포벽 합성이나 단백질 생성을 차단해 세균성 감염 질환을 치료하는 전문 약물.',
    usage: '의사 처방에 따라 정해진 시간 간격과 전체 복용 기간을 끝까지 지켜 복용한다.',
    caution: '임의 중단 시 항생제 내성균이 생길 수 있으며 바이러스성 일반 감기에는 효과가 없다. 페니실린 등 알레르기 병력 확인 필수.',
    antidote: '두드러기·호흡곤란(아나필락시스) 발생 시 즉시 복용을 중단하고 에피네프린 투여 등 응급 의료 조치를 받는다.',
  },
  {
    keywords: ['감기약'],
    effect: '콧물, 기침, 가래, 인후통, 발열 등 복합 감기 증상을 완화하는 대증 치료제.',
    usage: '증상에 맞는 제품을 선택해 식후 정해진 용량대로 복용하며, 동일 성분 중복 복용을 피한다.',
    caution: '항히스타민 성분으로 인해 심한 졸음이 올 수 있어 운전·위험 기계 조작 전 복용에 주의하며 음주를 삼간다.',
    antidote: '과다 복용으로 심한 어지럼·심계항진·호흡 저하가 나타나면 즉시 복용을 중단하고 의료기관에서 대증·해독 처치를 받는다.',
  },
  {
    keywords: ['소화제', '지사제'],
    effect: '위장 운동을 돕고 소화 효소를 보충해 소화불량·복부 팽만·속쓰림(또는 급성 설사)을 완화한다.',
    usage: '식후 또는 증상 발생 시 정해진 용량을 충분한 물과 함께 복용한다.',
    caution: '고열·혈변을 동반한 감염성 장염에 지사제를 임의로 쓰면 병원균 배출이 지연될 수 있어 주의가 필요하다.',
    antidote: '복통 악화나 알레르기 반응 시 복용을 멈추고 수분을 보충하며 전문 진료를 받는다.',
  },
  {
    keywords: ['안약', '점안액'],
    effect: '안구 건조, 충혈, 피로, 알레르기성 가려움이나 결막염 증상을 완화하는 점안용 액제.',
    usage: '손을 깨끗이 씻은 뒤 아래 눈꺼풀을 살짝 당겨 1~2방울 점안하고 1분간 눈을 감고 있는다.',
    caution: '용기 끝이 눈·속눈썹에 닿지 않게 주의하고, 개봉 후 권장 기한(보통 1개월)이 지난 제품이나 타인과 공유 사용을 금한다.',
    antidote: '심한 따가움·시야 흐림이 지속되면 즉시 생리식염수로 눈을 씻어 내고 안과 진료를 받는다.',
  },
  {
    keywords: ['파스'],
    effect: '소염·진통 성분과 냉·온감 자극으로 타박상, 염좌, 근육통, 관절통을 국소적으로 완화한다.',
    usage: '통증 부위의 땀과 물기를 닦은 뒤 1일 1~2회 부착하며, 급성 부기에는 냉파스·만성 결림에는 온파스를 사용한다.',
    caution: '상처·습진·점막 부위에 붙이지 말고, 같은 자리에 장시간 연속 부착하면 접촉성 피부염이나 저온 화상을 유발할 수 있다.',
    antidote: '발적·가려움·물집이 생기면 즉시 떼어내고 찬물로 진정한 뒤 필요 시 피부과 진료를 받는다.',
  },
  {
    keywords: ['비타민', '영양제'],
    effect: '신체 대사·면역 기능 유지와 피로 회복에 필요한 필수 미량 영양소를 보충한다.',
    usage: '성분 특성(지용성은 식후, 수용성은 식전·식후)에 맞춰 권장 일일 섭취량을 물과 함께 복용한다.',
    caution: '지용성 비타민(A·D·E·K)이나 철분 등은 과잉 섭취 시 체내 축적 부작용이 생길 수 있으므로 권장량을 지킨다.',
    antidote: '과다 복용으로 구역·복통이 나타나면 섭취를 중단하고 수분을 충분히 섭취하며 필요 시 의료 상담을 받는다.',
  },
  {
    keywords: ['수면제'],
    effect: '중추신경계 흥분을 가라앉혀 입면을 돕거나 수면 유지를 보조하는 진정·수면 약물.',
    usage: '취침 직전 정해진 최소 유효량만 복용하고 복용 후 즉시 잠자리에 든다.',
    caution: '의존성·내성·기억 공백 및 다음 날 잔여 졸음 위험이 있어 음주·다른 진정제와 병용을 절대 금한다.',
    antidote: '과다 복용 시 호흡 억제 위험이 크므로 즉시 응급실로 이송하며(벤조디아제핀 계열은 플루마제닐 등 전문 길항제 사용).',
  },
  {
    keywords: ['마취제'],
    effect: '신경 신호 전달을 일시적으로 차단해 국소 또는 전신의 통증 감각과 의식을 억제한다.',
    usage: '수술·시술 시 전문 의료인이 체중과 활력 징후를 감시하며 정밀한 용량으로 투여한다.',
    caution: '과량 투여 시 호흡 정지, 혈압 급강하, 부정맥 등 치명적 합병증 위험이 있어 비전문가 사용을 엄격히 금한다.',
    antidote: '즉시 투여를 중단하고 기도 확보·산소 환기 및 지질 유제(국소마취제 독성) 등 응급 길항 처치를 시행한다.',
  },
  {
    keywords: ['해독제'],
    effect: '체내에 흡수된 독소·독극물과 결합하거나 작용을 길항해 독성을 중화·배출시키는 치료 약물.',
    usage: '중독 원인 물질을 확인한 뒤 정해진 경로(경구 또는 주사)로 가능한 한 신속히 투여한다.',
    caution: '독소 종류마다 맞는 해독제가 다르므로 오남용 시 효과가 없거나 부작용을 일으킬 수 있다.',
    antidote: '과민 반응 발생 시 투여를 중단하고 수액·산소 공급 등 대증 치료로 전환한다.',
  },
  {
    keywords: ['포션', '회복약', '영약', '물약', '치료약'],
    effect: '응축된 약효·마력 성분으로 체력·상처·마력 또는 상태 이상을 단시간에 회복시키는 액체형 비약.',
    usage: '부상이나 소모 직후 병째 음용하거나 외상용의 경우 상처 부위에 직접 도포해 사용한다.',
    caution: '단시간에 과다 음용하면 마력 역류·약물 내성·체내 과부하(포션 중독)가 발생할 수 있으며, 등급이 높을수록 신체에 가해지는 반동이 크다.',
    antidote: '과다 복용 시 추가 음용을 멈추고 맑은 물이나 정화수(영수)를 마셔 체내 잔류 마력을 배출하며 안정을 취한다.',
  },
  {
    keywords: ['지혈제'],
    effect: '혈액 응고를 촉진해 외상 부위의 출혈을 신속하게 멎게 하는 응급 지혈 약품.',
    usage: '출혈 부위에 직접 뿌리거나 거즈에 적셔 단단히 압박한다.',
    caution: '눈·체강 내부 사용을 피하고, 동맥성 대량 출혈에는 지혈대·압박 붕대와 병행해 즉시 전문 치료를 받아야 한다.',
    antidote: '과도한 혈전이나 자극 증상 시 생리식염수로 세척하고 의료진의 처치를 받는다.',
  },
  {
    keywords: ['붕대', '거즈'],
    effect: '상처 부위를 외부 오염으로부터 보호하고 출혈 압박 및 관절 고정에 쓰이는 기본 응급 드레싱.',
    usage: '상처 소독 후 멸균 거즈를 대고 말단에서 심장 방향으로 균일한 압력으로 감아 고정한다.',
    caution: '너무 꽉 감으면 혈액 순환 장애(저림·청색증)가 생기며, 젖거나 오염된 붕대는 감염 방지를 위해 즉시 교체한다.',
    antidote: '손끝·발끝이 차갑거나 보랏빛으로 변하면 즉시 붕대를 느슨하게 풀어 혈류를 회복시킨다.',
  },
  {
    keywords: ['반창고'],
    effect: '작은 베임·찰과상을 외부 세균과 마찰로부터 보호하는 점착형 간이 드레싱.',
    usage: '상처를 깨끗이 씻고 물기를 제거한 뒤 중앙 패드가 상처에 닿도록 붙인다.',
    caution: '습기가 차거나 오염되면 하루 1~2회 교체하며, 점착제 알레르기가 있으면 저자극 테이프를 사용한다.',
    antidote: '부착 부위가 붉게 붓거나 진물이 심해지면 즉시 제거하고 소독 후 진료를 받는다.',
  },
  {
    keywords: ['주사기'],
    effect: '약액을 혈관·근육·피하에 정확히 주입하거나 체액을 채취하는 의료용 기구.',
    usage: '멸균 포장된 새 주사기를 사용해 공기를 빼낸 뒤 소독된 부위에 정해진 각도로 투여한다.',
    caution: '재사용은 혈액 매개 감염 위험이 매우 크므로 1회 사용 후 반드시 전용 폐기물 통에 밀봉 폐기한다.',
    antidote: '바늘 찔림 사고 시 즉시 흐르는 물과 비누로 씻어 내고 감염 예방 진료를 받는다.',
  },
  {
    keywords: ['구급상자', '구급함', '응급키트'],
    effect: '소독약, 연고, 붕대, 반창고, 진통제 등 기초 응급처치 물품을 한데 모아 둔 휴대·비치용 키트.',
    usage: '외상·화상·급성 통증 발생 시 상황에 맞는 소독·지혈·보호 도구를 꺼내 신속히 1차 처치한다.',
    caution: '내부 약품의 유통기한과 멸균 포장 파손 여부를 정기적으로 점검하고 직사광선·습기를 피해 보관한다.',
    antidote: '응급 처치는 어디까지나 1차 대응이므로 중상·중독·의식 저하 시 즉시 전문 의료기관으로 이송한다.',
  },
];

function formatMedicalDescription(p: Omit<MedicalDescriptionPreset, 'keywords'>): string {
  return [
    `• 효과·특성: ${p.effect}`,
    `• 사용법·용도: ${p.usage}`,
    `• 주의사항: ${p.caution}`,
    `• 해독·응급대처: ${p.antidote}`,
  ].join('\n');
}

export function findLocalMedicalItemDescription(rawTitle: string): string | null {
  const clean = rawTitle.trim().toLowerCase();
  if (!clean) return null;

  for (const preset of MEDICAL_ITEM_DESCRIPTION_PRESETS) {
    if (preset.keywords.some((kw) => kw.toLowerCase() === clean)) {
      return formatMedicalDescription(preset);
    }
  }
  let bestPreset: MedicalDescriptionPreset | null = null;
  let bestLen = 0;
  for (const preset of MEDICAL_ITEM_DESCRIPTION_PRESETS) {
    for (const kw of preset.keywords) {
      const lkw = kw.toLowerCase();
      if (lkw.length >= 2 && clean.includes(lkw) && lkw.length > bestLen) {
        bestLen = lkw.length;
        bestPreset = preset;
      }
    }
  }
  return bestPreset ? formatMedicalDescription(bestPreset) : null;
}

function trimOneOrTwoSentences(text: string, maxLen = 155): string {
  const cleaned = text
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const sentences = cleaned.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    let out = sentences[0].trim();
    if (sentences.length > 1 && out.length + sentences[1].trim().length + 1 <= maxLen) {
      out = `${out} ${sentences[1].trim()}`;
    }
    if (out.length <= maxLen) return out;
  }
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 1).trim()}…` : cleaned;
}

export async function lookupMedicalItemDescription(
  rawTitle: string,
  subHint = ''
): Promise<string | null> {
  const clean = rawTitle.trim();
  if (!clean) return null;

  const local = findLocalMedicalItemDescription(clean);
  if (local) return local;

  const isSearchable =
    (clean.length >= 2 || /^[가-힣]$/.test(clean)) && !/[ㄱ-ㅎㅏ-ㅣ]/.test(clean);
  if (!isSearchable) return null;

  const wikiPage = await fetchSingleWikiPage(clean);
  const wiktExtract = wikiPage && !wikiPage.isDisambiguation ? null : await fetchWiktionaryItemPage(clean);
  const rawExtract = (wikiPage && !wikiPage.isDisambiguation ? wikiPage.extract : '') || wiktExtract || '';
  if (!rawExtract) return null;

  const conciseEffect = trimOneOrTwoSentences(rawExtract);
  if (!conciseEffect) return null;

  const isHazardous =
    /위험물|무기산|강산|염화물|독극/.test(subHint) ||
    /강산|강염기|부식|유독|독성|독극물|맹독|치사|발암/.test(rawExtract);
  const isTool =
    /응급도구|의료 기기/.test(subHint) || /의료 기기|의료기기|기구|도구|붕대|거즈/.test(rawExtract);

  if (isHazardous) {
    return formatMedicalDescription({
      effect: conciseEffect,
      usage: '전문 시설이나 환기 장비·보호구(장갑·보안경)를 갖춘 상태에서 정해진 용도로만 제한적으로 취급한다.',
      caution: '피부·눈 접촉 및 증기 흡입 시 화상·중독 위험이 높으며, 다른 화학약품과 임의 혼합을 절대 금한다.',
      antidote: '접촉 시 즉시 다량의 흐르는 물로 15분 이상 세척하고 환기된 곳으로 대피한다. 섭취 시 억지 구토를 피하고 즉시 전문 의료 조치를 받는다.',
    });
  }

  if (isTool) {
    return formatMedicalDescription({
      effect: conciseEffect,
      usage: '사용 전 청결·멸균 상태를 확인하고 목적에 맞는 부위에 올바른 절차로 적용한다.',
      caution: '오염되거나 손상된 도구는 감염·2차 손상 위험이 있으므로 재사용을 피하고 청결하게 보관한다.',
      antidote: '사용 중 통증·출혈 악화나 이상 반응이 생기면 즉시 사용을 중단하고 전문 의료 처치를 받는다.',
    });
  }

  return formatMedicalDescription({
    effect: conciseEffect,
    usage: '정해진 용법·용량과 투여 경로(경구·외용 등)를 지켜 증상에 맞게 사용한다.',
    caution: '과다 사용·임의 병용·음주와의 동시 복용을 피하고, 알레르기 병력이 있으면 사용 전 성분을 반드시 확인한다.',
    antidote: '과량 복용이나 발진·호흡곤란 등 이상 반응 발생 시 즉시 사용을 중단하고 전문 의료기관에서 해독·대증 치료를 받는다.',
  });
}

// ============================================================================
// 물품 목록 트리 그룹핑 (대분류 -> 중분류 -> 소분류, ㄱㄴㄷ순)
// ============================================================================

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

export function groupItemEntries(entries: NovelEntry[]): ItemMajorSection[] {
  const majorMap = new Map<string, Map<string, Map<string, ItemEntryNode[]>>>();

  for (const entry of entries) {
    const parsed = parseItemContent(entry.content);
    const major = parsed.meta?.major || '기타';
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
            label: minorKey || '일반',
            count,
            subs,
          };
        });

      const count = minors.reduce((sum, m) => sum + m.count, 0);
      return { major, count, minors };
    });
}
