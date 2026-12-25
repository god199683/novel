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

export interface ItemClassificationResult {
  major: string;
  minor: string;
  sub: string;
  isElectronic: boolean;
}

type ItemRule = {
  keywords: string[];
  major: string;
  minor: string;
  sub: string;
  isElectronic?: boolean;
};

/**
 * 물품 이름 기반 자동 분류 사전 (대분류 · 중분류 · 소분류 · 전자기기 여부)
 * 구체적인 단어가 먼저 매칭되도록 긴 키워드 우선 검사합니다.
 */
const ITEM_CLASSIFICATION_RULES: ItemRule[] = [
  // ─── 1. 물품 ─────────────────────────────────────────────────────────────
  {
    keywords: ['명함'],
    major: '물품',
    minor: '기타',
    sub: '',
  },
  {
    keywords: ['우산', '양산', '우비', '레인코트', '방수포', '장화', '방수커버', '방수팩'],
    major: '물품',
    minor: '방수용품',
    sub: '',
  },
  {
    keywords: ['염산', '황산', '질산', '청산가리', '독극물', '극약', '독약', '유독물질', '맹독'],
    major: '물품',
    minor: '의학용품',
    sub: '위험물',
  },
  {
    keywords: [
      '연고',
      '소독약',
      '알약',
      '해독제',
      '진통제',
      '항생제',
      '감기약',
      '두통약',
      '소화제',
      '안약',
      '파스',
      '비타민',
      '포션',
      '회복약',
      '영약',
      '물약',
      '치료약',
    ],
    major: '물품',
    minor: '의학용품',
    sub: '약품',
  },
  {
    keywords: [
      '붕대',
      '반창고',
      '거즈',
      '주사기',
      '청진기',
      '체온계',
      '구급상자',
      '구급함',
      '응급키트',
      '핀셋',
      '의료용가위',
      '들것',
      '부목',
      '혈압계',
    ],
    major: '물품',
    minor: '의학용품',
    sub: '응급도구',
  },
  {
    keywords: ['로봇', '드론', 'rc카', '게임기', '콘솔'],
    major: '물품',
    minor: '장난감',
    sub: '',
    isElectronic: true,
  },
  {
    keywords: [
      '장난감',
      '인형',
      '봉제인형',
      '레고',
      '블록',
      '퍼즐',
      '피규어',
      '보드게임',
      '카드게임',
      '팽이',
      '요요',
      '슬라임',
      '풍선',
      '딱지',
      '구슬',
      '연',
    ],
    major: '물품',
    minor: '장난감',
    sub: '',
  },
  {
    keywords: ['레이저건', '레일건', '플라즈마건', '테이저건', '스턴건'],
    major: '물품',
    minor: '전투용품',
    sub: '원거리 무기',
    isElectronic: true,
  },
  {
    keywords: [
      '총',
      '권총',
      '소총',
      '저격총',
      '기관총',
      '기관단총',
      '샷건',
      '산탄총',
      '리볼버',
      '활',
      '장궁',
      '단궁',
      '석궁',
      '화살',
      '볼트',
      '핵',
      '핵폭탄',
      '핵미사일',
      '미사일',
      '수류탄',
      '폭탄',
      '포탄',
      '대포',
      '박격포',
      '투창',
      '표창',
      '수리검',
      '다트',
      '새총',
      '탄약',
      '총알',
    ],
    major: '물품',
    minor: '전투용품',
    sub: '원거리 무기',
  },
  {
    keywords: [
      '장검',
      '단검',
      '대검',
      '양손검',
      '한손검',
      '세검',
      '레이피어',
      '일본도',
      '카타나',
      '태도',
      '도검',
      '군도',
      '검',
      '칼',
      '단도',
      '창',
      '장창',
      '삼지창',
      '할버드',
      '도끼',
      '전투도끼',
      '철퇴',
      '둔기',
      '곤봉',
      '전투망치',
      '워해머',
      '채찍',
      '너클',
      '사슬낫',
      '전투낫',
      '마법봉',
      '지팡이',
      '스태프',
      '완드',
    ],
    major: '물품',
    minor: '전투용품',
    sub: '근접 무기',
  },
  {
    keywords: [
      '방패',
      '갑옷',
      '판금갑옷',
      '가죽갑옷',
      '사슬갑옷',
      '투구',
      '헬멧',
      '방탄복',
      '방탄조끼',
      '방탄모',
      '흉갑',
      '건틀릿',
      '경갑',
      '중갑',
      '보호대',
    ],
    major: '물품',
    minor: '전투용품',
    sub: '방어구',
  },
  {
    keywords: ['밥공기', '국그릇', '면기', '대접', '접시', '볼', '사발', '찬기', '그릇'],
    major: '물품',
    minor: '주방용품',
    sub: '그릇',
  },
  {
    keywords: [
      '수저',
      '젓가락',
      '포크',
      '숟가락',
      '티스푼',
      '디저트포크',
      '식기',
      '머그컵',
      '컵',
      '유리잔',
      '물컵',
      '와인잔',
      '소주잔',
      '맥주잔',
      '텀블러',
      '보온병',
      '물병',
      '식판',
      '도시락통',
      '반찬통',
      '밀폐용기',
    ],
    major: '물품',
    minor: '주방용품',
    sub: '식기',
  },
  {
    keywords: [
      '전기밥솥',
      '밥솥',
      '전자레인지',
      '에어프라이어',
      '오븐',
      '토스터',
      '믹서기',
      '블렌더',
      '커피포트',
      '전기포트',
      '커피머신',
      '인덕션',
      '핫플레이트',
      '식기세척기',
    ],
    major: '물품',
    minor: '주방용품',
    sub: '조리도구',
    isElectronic: true,
  },
  {
    keywords: [
      '냄비',
      '프라이팬',
      '후라이팬',
      '웍',
      '뚝배기',
      '찜기',
      '압력솥',
      '솥',
      '도마',
      '식칼',
      '과도',
      '빵칼',
      '주방가위',
      '국자',
      '뒤집개',
      '주걱',
      '집게',
      '거품기',
      '채반',
      '강판',
      '절구',
      '주전자',
      '계량컵',
      '계량스푼',
      '감자칼',
      '오프너',
      '행주',
      '키친타월',
      '호일',
      '랩',
    ],
    major: '물품',
    minor: '주방용품',
    sub: '조리도구',
  },
  {
    keywords: ['바디워시', '바디로션', '바디클렌저', '바디스크럽', '바디오일', '입욕제', '배쓰밤'],
    major: '물품',
    minor: '청결용품',
    sub: '바디',
  },
  {
    keywords: ['헤어드라이어', '드라이기', '고데기', '매직기', '바리깡', '전기면도기'],
    major: '물품',
    minor: '청결용품',
    sub: '헤어',
    isElectronic: true,
  },
  {
    keywords: [
      '샴푸',
      '린스',
      '트리트먼트',
      '컨디셔너',
      '헤어에센스',
      '헤어오일',
      '헤어미스트',
      '헤어왁스',
      '헤어스프레이',
      '헤어젤',
      '빗',
      '헤어브러시',
    ],
    major: '물품',
    minor: '청결용품',
    sub: '헤어',
  },
  {
    keywords: ['세탁세제', '섬유유연제', '표백제', '빨래비누', '세탁망', '빨래건조대', '건조대', '빨래집게', '다림질', '섬유탈취제'],
    major: '물품',
    minor: '청결용품',
    sub: '세탁',
  },
  {
    keywords: [
      '비누',
      '샤워볼',
      '수건',
      '타월',
      '목욕수건',
      '치약',
      '칫솔',
      '가글',
      '구강청결제',
      '치실',
      '면도기',
      '클렌징폼',
      '클렌징오일',
      '세안제',
      '물티슈',
      '휴지',
      '화장지',
      '티슈',
      '손소독제',
      '때타월',
      '샤워타월',
      '면봉',
      '화장솜',
    ],
    major: '물품',
    minor: '청결용품',
    sub: '',
  },
  {
    keywords: [
      '박스',
      '종이박스',
      '택배박스',
      '상자',
      '쇼핑백',
      '포대',
      '쌀포대',
      '비닐봉지',
      '비닐봉투',
      '종이봉투',
      '봉투',
      '지퍼백',
      '포장지',
      '뽁뽁이',
      '에어캡',
      '박스테이프',
      '테이프',
      '파우치',
      '에코백',
      '장바구니',
      '보자기',
      '가방',
      '백팩',
      '캐리어',
      '트렁크',
    ],
    major: '물품',
    minor: '포장용품',
    sub: '',
  },

  // ─── 2. 음식 ─────────────────────────────────────────────────────────────
  {
    keywords: ['생수', '광천수', '탄산수', '약수'],
    major: '음식',
    minor: '드링크',
    sub: '',
  },
  {
    keywords: [
      '감주',
      '식혜',
      '수정과',
      '주스',
      '오렌지주스',
      '사과주스',
      '포도주스',
      '토마토주스',
      '콜라',
      '사이다',
      '탄산음료',
      '에이드',
      '레모네이드',
      '스무디',
      '우유',
      '초코우유',
      '딸기우유',
      '바나나우유',
      '두유',
      '요구르트',
      '요거트',
      '커피',
      '아메리카노',
      '카페라떼',
      '라떼',
      '카푸치노',
      '에스프레소',
      '콜드브루',
      '코코아',
      '핫초코',
      '밀크티',
      '버블티',
      '이온음료',
      '에너지드링크',
      '미숫가루',
      '콩국',
      '음료수',
    ],
    major: '음식',
    minor: '드링크',
    sub: '음료',
  },
  {
    keywords: [
      '고추주',
      '캡사이신 침출주',
      '침출주',
      '무궁화주',
      '화주',
      '담금주',
      '매실주',
      '인삼주',
      '복분자주',
      '오미자주',
      '국화주',
      '진달래주',
      '벚꽃주',
      '산사춘',
      '과실주',
      '약주',
    ],
    major: '음식',
    minor: '드링크',
    sub: '담금주',
  },
  {
    keywords: ['동동주', '막걸리', '소주', '청주', '탁주', '발효주', '정종', '과하주', '이강주', '안동소주'],
    major: '음식',
    minor: '드링크',
    sub: '발효주',
  },
  {
    keywords: [
      '맥주',
      '생맥주',
      '흑맥주',
      '와인',
      '레드와인',
      '화이트와인',
      '샴페인',
      '위스키',
      '보드카',
      '브랜디',
      '코냑',
      '데킬라',
      '테킬라',
      '하이볼',
      '칵테일',
      '사케',
      '고량주',
      '백주',
      '럼주',
      '진토닉',
      '술',
    ],
    major: '음식',
    minor: '드링크',
    sub: '주류',
  },
  {
    keywords: [
      '고추차',
      '고춧잎차',
      '누룽지차',
      '현미차',
      '무궁화꽃차',
      '무궁화잎차',
      '녹차',
      '홍차',
      '보리차',
      '옥수수차',
      '옥수수수염차',
      '둥굴레차',
      '유자차',
      '생강차',
      '대추차',
      '모과차',
      '국화차',
      '캐모마일',
      '페퍼민트',
      '허브티',
      '허브차',
      '말차',
      '우롱차',
      '보이차',
      '루이보스',
      '얼그레이',
      '쌍화차',
      '율무차',
      '오미자차',
      '매실차',
      '자스민차',
      '레몬차',
    ],
    major: '음식',
    minor: '드링크',
    sub: '차류',
  },
  {
    keywords: [
      '솜사탕',
      '사탕',
      '캔디',
      '롤리팝',
      '막대사탕',
      '달고나',
      '카라멜',
      '캐러멜',
      '젤리',
      '구미',
      '마시멜로',
      '엿',
      '강정',
      '약과',
      '한과',
      '양갱',
      '껌',
    ],
    major: '음식',
    minor: '디저트',
    sub: '사탕류',
  },
  {
    keywords: ['아이스크림', '빙수', '팥빙수', '망고빙수', '샤베트', '젤라토', '소르베', '아이스바', '소프트콘'],
    major: '음식',
    minor: '디저트',
    sub: '아이스크림',
  },
  {
    keywords: [
      '케이크',
      '치즈케이크',
      '초코케이크',
      '쿠키',
      '비스킷',
      '크래커',
      '마카롱',
      '초콜릿',
      '브라우니',
      '머핀',
      '컵케이크',
      '도넛',
      '타르트',
      '파이',
      '애플파이',
      '와플',
      '크레페',
      '팬케이크',
      '식빵',
      '바게트',
      '크루아상',
      '베이글',
      '단팥빵',
      '소보로빵',
      '카스텔라',
      '롤케이크',
      '티라미수',
      '푸딩',
      '슈크림',
      '빵',
      '과자',
      '스낵',
      '떡',
      '송편',
      '인절미',
      '백설기',
      '찹쌀떡',
      '경단',
      '호떡',
      '붕어빵',
      '호두과자',
      '츄러스',
    ],
    major: '음식',
    minor: '디저트',
    sub: '제과',
  },
  {
    keywords: [
      '고추잼',
      '칠리잼',
      '페퍼잼',
      '무궁화꽃잼',
      '쌀잼',
      '라이스 밀크',
      '딸기잼',
      '사과잼',
      '포도잼',
      '블루베리잼',
      '살구잼',
      '마멀레이드',
      '땅콩버터',
      '스프레드',
    ],
    major: '음식',
    minor: '디저트/재료',
    sub: '잼',
  },
  {
    keywords: [
      '무궁화꽃청',
      '쌀조청',
      '물엿',
      '조청',
      '레몬청',
      '자몽청',
      '유자청',
      '매실청',
      '딸기청',
      '생강청',
      '배도라지청',
      '모과청',
      '오미자청',
      '꿀',
      '벌꿀',
      '아카시아꿀',
      '올리고당',
      '메이플시럽',
      '초코시럽',
      '시럽',
    ],
    major: '음식',
    minor: '디저트/재료',
    sub: '청',
  },
  {
    keywords: [
      '라면',
      '컵라면',
      '짜파게티',
      '비빔면',
      '즉석밥',
      '햇반',
      '레토르트',
      '인스턴트',
      '컵밥',
      '우동',
      '칼국수',
      '잔치국수',
      '비빔국수',
      '냉면',
      '물냉면',
      '비빔냉면',
      '쌀국수',
      '라멘',
      '소바',
      '쫄면',
    ],
    major: '음식',
    minor: '메인/수프',
    sub: '인스턴트',
  },
  {
    keywords: [
      '죽',
      '소고기죽',
      '전복죽',
      '야채죽',
      '호박죽',
      '팥죽',
      '닭죽',
      '미역국',
      '된장국',
      '콩나물국',
      '소고기무국',
      '떡국',
      '만둣국',
      '된장찌개',
      '김치찌개',
      '순두부찌개',
      '부대찌개',
      '청국장찌개',
      '갈비탕',
      '설렁탕',
      '곰탕',
      '삼계탕',
      '육개장',
      '감자탕',
      '해장국',
      '순대국',
      '국밥',
      '매운탕',
      '알탕',
      '어묵탕',
      '수프',
      '스프',
      '스튜',
      '미소국',
      '콘수프',
      '양송이스프',
      '오르되브르',
      '샐러드',
    ],
    major: '음식',
    minor: '메인/수프',
    sub: '국/탕',
  },
  {
    keywords: [
      '브리또',
      '부리또',
      '타코',
      '케사디아',
      '스테이크',
      '불고기',
      '갈비',
      '갈비찜',
      '삼겹살',
      '목살',
      '제육볶음',
      '돈가스',
      '돈까스',
      '치킨',
      '통닭',
      '닭갈비',
      '찜닭',
      '족발',
      '보쌈',
      '수육',
      '회',
      '생선회',
      '초밥',
      '스시',
      '생선구이',
      '고등어구이',
      '갈치구이',
      '장어구이',
      '햄버거',
      '버거',
      '피자',
      '샌드위치',
      '토스트',
      '핫도그',
      '김밥',
      '주먹밥',
      '비빔밥',
      '볶음밥',
      '덮밥',
      '오므라이스',
      '카레',
      '카레라이스',
      '짜장면',
      '짬뽕',
      '탕수육',
      '파스타',
      '스파게티',
      '리조또',
      '떡볶이',
      '순대',
      '튀김',
      '잡채',
      '파전',
      '김치전',
      '부침개',
      '빈대떡',
      '만두',
      '군만두',
      '찐만두',
      '교자',
      '계란말이',
      '오믈렛',
    ],
    major: '음식',
    minor: '메인/고기·생선',
    sub: '',
  },
  {
    keywords: ['고추기름', '라유', '참기름', '들기름', '식용유', '올리브유', '올리브오일', '카놀라유', '포도씨유', '해바라기유', '버터', '마가린', '라드'],
    major: '음식',
    minor: '재료',
    sub: '기름',
  },
  {
    keywords: ['고추장', '된장', '쌈장', '청국장', '춘장', '두반장', '초고추장', '막장'],
    major: '음식',
    minor: '재료',
    sub: '장',
  },
  {
    keywords: [
      '식초',
      '간장',
      '진간장',
      '국간장',
      '양조간장',
      '어간장',
      '케첩',
      '마요네즈',
      '머스타드',
      '굴소스',
      '데리야끼소스',
      '돈까스소스',
      '칠리소스',
      '핫소스',
      '타바스코',
      '드레싱',
      '소금',
      '천일염',
      '맛소금',
      '설탕',
      '흑설탕',
      '후추',
      '고춧가루',
      '카레가루',
      '밀가루',
      '중력분',
      '강력분',
      '박력분',
      '부침가루',
      '튀김가루',
      '전분',
      '녹말',
      '빵가루',
      '다시다',
      '액젓',
      '멸치액젓',
      '까나리액젓',
      '새우젓',
      '맛술',
      '미림',
      '요리당',
      '와사비',
      '겨자',
      '계피가루',
      '시나몬',
    ],
    major: '음식',
    minor: '재료',
    sub: '소스류',
  },
  {
    keywords: ['계란', '달걀', '메추리알', '오리알', '타조알', '명란', '날치알', '연어알', '캐비어'],
    major: '음식',
    minor: '재료',
    sub: '알류',
  },
  {
    keywords: ['면', '소면', '중면', '당면', '파스타면', '우동면', '칼국수면', '메밀면', '스파게티면', '면사리', '라면사리', '쌀국수면'],
    major: '음식',
    minor: '재료',
    sub: '면',
  },
  {
    keywords: [
      '참치',
      '참치캔',
      '통조림',
      '스팸',
      '런천미트',
      '햄',
      '소시지',
      '베이컨',
      '김치',
      '배추김치',
      '깍두기',
      '열무김치',
      '장아찌',
      '피클',
      '단무지',
      '젓갈',
      '오징어젓',
      '명란젓',
      '육포',
      '어포',
      '건어물',
      '치즈',
      '두부',
      '어묵',
      '맛살',
      '단팥',
    ],
    major: '음식',
    minor: '재료',
    sub: '보존식품',
  },
  {
    keywords: [
      '소고기',
      '쇠고기',
      '돼지고기',
      '닭고기',
      '오리고기',
      '양고기',
      '말고기',
      '안심',
      '등심',
      '채끝',
      '차돌박이',
      '양지',
      '사태',
      '항정살',
      '갈매기살',
      '앞다리살',
      '뒷다리살',
      '닭가슴살',
      '닭다리',
      '닭봉',
      '닭날개',
      '고기',
    ],
    major: '음식',
    minor: '재료',
    sub: '고기류',
  },
  {
    keywords: ['멸치', '다시마', '미역', '김', '건새우', '진미채', '오징어채', '황태', '북어', '조갯살', '바지락', '홍합', '새우살', '게살', '해산물', '해물'],
    major: '음식',
    minor: '재료',
    sub: '해산물',
  },

  // ─── 3. 의류 ─────────────────────────────────────────────────────────────
  {
    keywords: ['속옷', '팬티', '브래지어', '브라', '런닝', '내복', '내의', '히트텍', '잠옷', '파자마', '양말', '스타킹', '타이츠', '레깅스', '덧신'],
    major: '의류',
    minor: '내의',
    sub: '',
  },
  {
    keywords: [
      '양복',
      '재킷',
      '자켓',
      '정장',
      '수트',
      '슈트',
      '제복',
      '교복',
      '군복',
      '경찰복',
      '작업복',
      '한복',
      '드레스',
      '원피스',
      '투피스',
      '셔츠',
      '와이셔츠',
      '티셔츠',
      '반팔',
      '긴팔',
      '블라우스',
      '맨투맨',
      '후드티',
      '후드집업',
      '니트',
      '스웨터',
      '가디건',
      '조끼',
      '베스트',
      '코트',
      '트렌치코트',
      '패딩',
      '점퍼',
      '야상',
      '바람막이',
      '망토',
      '케이프',
      '로브',
      '바지',
      '청바지',
      '슬랙스',
      '면바지',
      '반바지',
      '치마',
      '스커트',
      '운동복',
      '트레이닝복',
      '수영복',
      '앞치마',
      '가운',
      '옷',
    ],
    major: '의류',
    minor: '상하의',
    sub: '',
  },
  {
    keywords: ['이어폰', '무선이어폰', '헤드폰', '헤드셋', '에어팟', '버즈', '보청기'],
    major: '의류',
    minor: '액세서리',
    sub: '귀',
    isElectronic: true,
  },
  {
    keywords: ['귀걸이', '피어싱', '이어커프', '귀마개'],
    major: '의류',
    minor: '액세서리',
    sub: '귀',
  },
  {
    keywords: ['목걸이', '펜던트', '초커', '스카프', '머플러', '목도리', '넥타이', '나비넥타이', '보타이', '넥워머'],
    major: '의류',
    minor: '액세서리',
    sub: '목',
  },
  {
    keywords: ['스마트워치', '애플워치', '갤럭시워치', '스마트밴드'],
    major: '의류',
    minor: '액세서리',
    sub: '손',
    isElectronic: true,
  },
  {
    keywords: ['반지', '가락지', '팔찌', '뱅글', '손목시계', '회중시계', '장갑', '벙어리장갑', '손목보호대'],
    major: '의류',
    minor: '액세서리',
    sub: '손',
  },
  {
    keywords: ['핸드폰', '휴대폰', '휴대전화', '스마트폰', '아이폰', '갤럭시', '태블릿', '아이패드', '노트북', '랩톱', '무전기', '카메라'],
    major: '의류',
    minor: '액세서리',
    sub: '물품',
    isElectronic: true,
  },
  {
    keywords: [
      '지갑',
      '카드지갑',
      '장지갑',
      '안경',
      '선글라스',
      '고글',
      '모자',
      '야구모자',
      '비니',
      '베레모',
      '중절모',
      '밀짚모자',
      '왕관',
      '티아라',
      '머리핀',
      '헤어핀',
      '머리끈',
      '헤어밴드',
      '머리띠',
      '벨트',
      '허리띠',
      '브로치',
      '뱃지',
      '배지',
      '부채',
      '손수건',
      '열쇠고리',
      '키링',
      '신발',
      '운동화',
      '구두',
      '로퍼',
      '부츠',
      '워커',
      '슬리퍼',
      '샌들',
      '하이힐',
      '스니커즈',
    ],
    major: '의류',
    minor: '액세서리',
    sub: '물품',
  },

  // ─── 4. 인테리어 ─────────────────────────────────────────────────────────
  {
    keywords: [
      'tv',
      '텔레비전',
      '티비',
      '냉장고',
      '김치냉장고',
      '냉동고',
      '에어컨',
      '선풍기',
      '서큘레이터',
      '공기청정기',
      '가습기',
      '제습기',
      '청소기',
      '로봇청소기',
      '세탁기',
      '건조기',
      '스타일러',
      '전화기',
      '인터폰',
      '초인종',
      '도어락',
      '조명',
      '스탠드',
      '무드등',
      '형광등',
      '샹들리에',
      '전구',
      '컴퓨터',
      '데스크톱',
      '모니터',
      '스피커',
      '프린터',
      '공유기',
      '히터',
      '전기장판',
      '온수매트',
      '정수기',
      '프로젝터',
    ],
    major: '인테리어',
    minor: '가구',
    sub: '공용',
    isElectronic: true,
  },
  {
    keywords: ['소파', '쇼파', '식탁의자', '의자', '스툴', '벤치', '안락의자', '리클라이너', '흔들의자', '사무용의자', '게이밍의자', '좌식의자'],
    major: '인테리어',
    minor: '가구',
    sub: '의자류',
  },
  {
    keywords: ['식탁', '탁자', '테이블', '책상', '화장대', '티테이블', '사이드테이블', '협탁', '작업대', '교탁', '아일랜드식탁', '좌탁'],
    major: '인테리어',
    minor: '가구',
    sub: '테이블류',
  },
  {
    keywords: ['옷장', '장롱', '붙박이장', '책장', '책꽂이', '서랍장', '수납장', '신발장', '선반', '행거', '금고', '찬장', '진열장', '보관함', '캐비닛'],
    major: '인테리어',
    minor: '가구',
    sub: '수납',
  },
  {
    keywords: ['비데'],
    major: '인테리어',
    minor: '가구',
    sub: '욕실',
    isElectronic: true,
  },
  {
    keywords: ['샤워기', '세면대', '욕실장', '욕조', '변기', '좌변기', '수전', '수도꼭지', '욕실거울', '수건걸이', '배수구'],
    major: '인테리어',
    minor: '가구',
    sub: '욕실',
  },
  {
    keywords: [
      '문',
      '현관문',
      '방문',
      '창문',
      '시계',
      '벽시계',
      '탁상시계',
      '괘종시계',
      '침대',
      '매트리스',
      '이불',
      '베개',
      '쿠션',
      '커튼',
      '블라인드',
      '카펫',
      '러그',
      '액자',
      '거울',
      '전신거울',
      '화분',
      '벽난로',
      '난로',
      '발판',
      '우산꽂이',
    ],
    major: '인테리어',
    minor: '가구',
    sub: '공용',
  },
  {
    keywords: ['아스팔트', '마루', '원목마루', '강화마루', '장판', '타일', '바닥타일', '데코타일', '보도블록', '바닥재'],
    major: '인테리어',
    minor: '바닥/벽',
    sub: '바닥',
  },
  {
    keywords: ['벽지', '도배지', '페인트', '석고보드', '방음재', '파티션', '가벽', '벽타일'],
    major: '인테리어',
    minor: '바닥/벽',
    sub: '벽',
  },
  {
    keywords: ['천장재', '몰딩', '우물천장'],
    major: '인테리어',
    minor: '바닥/벽',
    sub: '천장',
  },

  // ─── 5. 제작재료 ─────────────────────────────────────────────────────────
  {
    keywords: ['대리석', '옥', '비취', '호박석', '흑요석', '석영', '화강석'],
    major: '제작재료',
    minor: '자연물',
    sub: '석재/인테리어/조각',
  },
  {
    keywords: [
      '바위',
      '돌',
      '돌멩이',
      '자갈',
      '화강암',
      '현무암',
      '석회암',
      '철광석',
      '구리광석',
      '금광석',
      '은광석',
      '광석',
      '원석',
      '미스릴',
      '오리할콘',
      '아다만티움',
      '수정',
      '크리스탈',
      '보석',
      '다이아몬드',
      '루비',
      '사파이어',
      '에메랄드',
      '마석',
    ],
    major: '제작재료',
    minor: '자연물',
    sub: '건축/공예/산업/토목',
  },
  {
    keywords: ['물', '모래', '흙', '점토', '진흙', '황토', '원목', '목재', '통나무', '장작', '숯', '석탄', '원유', '천연고무'],
    major: '제작재료',
    minor: '자연물',
    sub: '건축/공예/산업/요리',
  },
  {
    keywords: [
      '시멘트',
      '콘크리트',
      '철근',
      '강철',
      '철판',
      '강판',
      '알루미늄',
      '유리',
      '강화유리',
      '합판',
      '판자',
      '벽돌',
      '기와',
      '파이프',
      '배관',
      '못',
      '나사',
      '볼트',
      '너트',
      '경첩',
      '와이어',
      '철사',
    ],
    major: '제작재료',
    minor: '제작품/합성',
    sub: '건축/토목',
  },
  {
    keywords: [
      '번호판',
      '종이',
      '한지',
      '양피지',
      '가죽',
      '인조가죽',
      '천',
      '원단',
      '직물',
      '비단',
      '실크',
      '면직물',
      '실',
      '실타래',
      '털실',
      '끈',
      '로프',
      '밧줄',
      '잉크',
      '먹물',
      '물감',
      '접착제',
      '본드',
      '풀',
      '펜',
      '연필',
      '볼펜',
      '만년필',
      '지우개',
      '공책',
      '노트',
      '도장',
      '인장',
      '스탬프',
      '스티커',
      '라벨',
    ],
    major: '제작재료',
    minor: '제작품/합성',
    sub: '공예/문구/산업/인쇄',
  },
  {
    keywords: ['배터리', '충전지', '리튬배터리', '회로기판', '반도체', '마이크로칩', '센서', '모터'],
    major: '제작재료',
    minor: '제작품/합성',
    sub: '공예/산업/요리/화학',
    isElectronic: true,
  },
  {
    keywords: [
      '마개',
      '병마개',
      '욕조마개',
      '코르크',
      '플라스틱',
      '고무',
      '실리콘',
      '합금',
      '화약',
      '윤활유',
      '알코올',
      '에탄올',
      '아세톤',
      '수지',
      '레진',
      '왁스',
      '밀랍',
      '염료',
      '향료',
      '건전지',
      '전선',
    ],
    major: '제작재료',
    minor: '제작품/합성',
    sub: '공예/산업/요리/화학',
  },

  // ─── 6. 탈것 ─────────────────────────────────────────────────────────────
  {
    keywords: ['전기차', '전기자동차', '하이브리드차', '자율주행차'],
    major: '탈것',
    minor: '육',
    sub: '차량',
    isElectronic: true,
  },
  {
    keywords: [
      '세단',
      'suv',
      '트럭',
      '화물차',
      '승합차',
      '밴',
      '버스',
      '택시',
      '스포츠카',
      '슈퍼카',
      '경차',
      '자동차',
      '승용차',
      '리무진',
      '지프',
      '소방차',
      '구급차',
      '경찰차',
      '탱크',
      '전차',
      '장갑차',
      '기차',
      '열차',
      '지하철',
      '전철',
      '트램',
      '포크레인',
      '굴착기',
      '지게차',
      '트랙터',
    ],
    major: '탈것',
    minor: '육',
    sub: '차량',
  },
  {
    keywords: ['마차', '수레', '달구지', '손수레', '리어카', '인력거', '가마', '썰매', '개썰매'],
    major: '탈것',
    minor: '육',
    sub: '마차',
  },
  {
    keywords: ['전동킥보드', '전기자전거', '전동스쿠터', '세그웨이', '전동휠'],
    major: '탈것',
    minor: '육',
    sub: '이륜',
    isElectronic: true,
  },
  {
    keywords: ['자전거', '오토바이', '스쿠터', '바이크', '모터사이클', '킥보드', '외발자전거'],
    major: '탈것',
    minor: '육',
    sub: '이륜',
  },
  {
    keywords: ['여객선', '화물선', '유람선', '크루즈', '범선', '군함', '전함', '구축함', '항공모함', '잠수함', '어선', '요트', '페리', '선박', '배'],
    major: '탈것',
    minor: '해',
    sub: '선박',
  },
  {
    keywords: ['보트', '모터보트', '고무보트', '구명보트', '카약', '카누', '뗏목', '나룻배', '제트스키', '수상오토바이'],
    major: '탈것',
    minor: '해',
    sub: '보트',
  },
  {
    keywords: ['비행선', '열기구', '기구', '비공정'],
    major: '탈것',
    minor: '공',
    sub: '비행선',
  },
  {
    keywords: ['비행기', '여객기', '전투기', '폭격기', '헬리콥터', '헬기', '글라이더', '경비행기', '항공기', '우주선', '로켓', '셔틀'],
    major: '탈것',
    minor: '공',
    sub: '항공기',
  },
];

// 단어 길이 내림차순 인덱스 사전 구축 (정확 일치 → 긴 포함 키워드 순으로 매칭)
interface FlatItemKeyword {
  kw: string;
  rule: ItemRule;
}

const FLAT_ITEM_KEYWORDS: FlatItemKeyword[] = ITEM_CLASSIFICATION_RULES.flatMap((rule) =>
  rule.keywords.map((kw) => ({ kw: kw.toLowerCase(), rule }))
).sort((a, b) => b.kw.length - a.kw.length);

const EXACT_ITEM_MAP = new Map<string, ItemRule>();
for (const entry of FLAT_ITEM_KEYWORDS) {
  if (!EXACT_ITEM_MAP.has(entry.kw)) {
    EXACT_ITEM_MAP.set(entry.kw, entry.rule);
  }
}

const ELECTRONIC_HINT_PREFIXES = ['전자', '전기', '스마트', '전동', '디지털', '무선', '자동'];

/**
 * 물품 제목을 분석해 가장 어울리는 대분류 · 중분류 · 소분류 · 전자기기 여부를 자동 추론합니다.
 * 일치하는 규칙이 없으면 null을 반환합니다.
 */
export function inferItemClassification(rawTitle: string): ItemClassificationResult | null {
  const clean = rawTitle.trim().toLowerCase();
  if (!clean) return null;

  const hasElectronicPrefix = ELECTRONIC_HINT_PREFIXES.some((p) => clean.includes(p));

  // 1) 정확 일치 최우선 (1글자 단어 '총', '핵', '문', '물', '배', '면', '죽', '검', '칼', '창', '활' 포함)
  const exact = EXACT_ITEM_MAP.get(clean);
  if (exact) {
    return {
      major: exact.major,
      minor: exact.minor,
      sub: exact.sub,
      isElectronic: Boolean(exact.isElectronic || hasElectronicPrefix),
    };
  }

  // 2) 공백/슬래시로 나뉜 단어 중 정확 일치
  const tokens = clean.split(/[\s,/()·\-_]+/).filter(Boolean);
  for (const token of tokens) {
    const tokenHit = EXACT_ITEM_MAP.get(token);
    if (tokenHit) {
      return {
        major: tokenHit.major,
        minor: tokenHit.minor,
        sub: tokenHit.sub,
        isElectronic: Boolean(tokenHit.isElectronic || hasElectronicPrefix),
      };
    }
  }

  // 3) 2글자 이상 키워드 포함 매칭 (긴 키워드 우선)
  for (const { kw, rule } of FLAT_ITEM_KEYWORDS) {
    if (kw.length < 2) continue;
    if (clean.includes(kw)) {
      return {
        major: rule.major,
        minor: rule.minor,
        sub: rule.sub,
        isElectronic: Boolean(rule.isElectronic || hasElectronicPrefix),
      };
    }
  }

  // 4) 접미사 패턴 규칙 (신조어·창작 물품명 자동 분류: 예 "장미꽃잼", "별빛청", "은빛잎차", "마력검")
  if (clean.endsWith('잼') && clean.length >= 2) {
    return { major: '음식', minor: '디저트/재료', sub: '잼', isElectronic: false };
  }
  if (clean.endsWith('청') && clean.length >= 2 && !clean.endsWith('관청') && !clean.endsWith('경찰청')) {
    return { major: '음식', minor: '디저트/재료', sub: '청', isElectronic: false };
  }
  if ((clean.endsWith('꽃차') || clean.endsWith('잎차') || clean.endsWith('차')) && clean.length >= 2) {
    if (!clean.endsWith('자동차') && !clean.endsWith('마차') && !clean.endsWith('기차') && !clean.endsWith('전차') && !clean.endsWith('승합차') && !clean.endsWith('화물차')) {
      return { major: '음식', minor: '드링크', sub: '차류', isElectronic: false };
    }
  }
  if (clean.endsWith('주') && clean.length >= 2 && !clean.endsWith('우주') && !clean.endsWith('진주') && !clean.endsWith('영주')) {
    return { major: '음식', minor: '드링크', sub: '담금주', isElectronic: false };
  }
  if (clean.endsWith('국') || clean.endsWith('탕') || clean.endsWith('찌개') || clean.endsWith('죽')) {
    if (clean.length >= 2 && !clean.endsWith('왕국') && !clean.endsWith('제국') && !clean.endsWith('약국') && !clean.endsWith('우체국')) {
      return { major: '음식', minor: '메인/수프', sub: '국/탕', isElectronic: false };
    }
  }
  if (clean.endsWith('기름') || clean.endsWith('오일')) {
    return { major: '음식', minor: '재료', sub: '기름', isElectronic: false };
  }
  if (clean.endsWith('소스') || clean.endsWith('드레싱')) {
    return { major: '음식', minor: '재료', sub: '소스류', isElectronic: false };
  }
  if (clean.endsWith('의자')) {
    return { major: '인테리어', minor: '가구', sub: '의자류', isElectronic: hasElectronicPrefix };
  }
  if (clean.endsWith('테이블') || clean.endsWith('식탁') || clean.endsWith('책상')) {
    return { major: '인테리어', minor: '가구', sub: '테이블류', isElectronic: hasElectronicPrefix };
  }
  if (clean.endsWith('검') || clean.endsWith('도끼') || clean.endsWith('단검') || clean.endsWith('장창')) {
    return { major: '물품', minor: '전투용품', sub: '근접 무기', isElectronic: hasElectronicPrefix };
  }
  if (clean.endsWith('총') || clean.endsWith('활') || clean.endsWith('석궁')) {
    return { major: '물품', minor: '전투용품', sub: '원거리 무기', isElectronic: hasElectronicPrefix };
  }
  if (clean.endsWith('복') && clean.length >= 2 && !clean.endsWith('회복') && !clean.endsWith('행복') && !clean.endsWith('축복')) {
    return { major: '의류', minor: '상하의', sub: '', isElectronic: false };
  }

  return null;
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
