export interface ColorDictItem {
  ko: string;
  en: string;
  hex: string;
  aliases?: string[];
}

export interface ColorMeta {
  ko: string;
  en: string;
  hex: string;
  rgb: string;
}

export interface RgbTuple {
  r: number;
  g: number;
  b: number;
}

export const COLOR_DICTIONARY: ColorDictItem[] = [
  // 무채색 / 흰색 / 회색 / 검정
  { ko: '하얀색', en: 'White', hex: '#FFFFFF', aliases: ['흰색', '백색', '화이트', '순백'] },
  { ko: '설백색', en: 'Snow', hex: '#FFFAFA', aliases: ['스노우', '눈색'] },
  { ko: '상아색', en: 'Ivory', hex: '#FFFFF0', aliases: ['아이보리'] },
  { ko: '진주색', en: 'Pearl', hex: '#F4F1EA', aliases: ['펄', '백옥색'] },
  { ko: '유령흰색', en: 'Ghost White', hex: '#F8F8FF', aliases: ['고스트화이트'] },
  { ko: '연하늘빛 흰색', en: 'Alice Blue', hex: '#F0F8FF', aliases: ['앨리스블루'] },
  { ko: '아주르 미스트', en: 'Azure Mist', hex: '#F0FFFF', aliases: ['에저미스트'] },
  { ko: '크림색', en: 'Cream', hex: '#FFFDD0', aliases: ['크림'] },
  { ko: '리넨색', en: 'Linen', hex: '#FAF0E6', aliases: ['리넨', '린넨'] },
  { ko: '베이지', en: 'Beige', hex: '#F5F5DC', aliases: ['베이지색'] },
  { ko: '은백색', en: 'White Smoke', hex: '#F5F5F5', aliases: ['화이트스모크', '미백색'] },
  { ko: '백금색', en: 'Platinum', hex: '#E5E4E2', aliases: ['플래티넘'] },
  { ko: '밝은 회색', en: 'Light Gray', hex: '#D3D3D3', aliases: ['연회색', '라이트그레이', 'Light Grey'] },
  { ko: '은색', en: 'Silver', hex: '#C0C0C0', aliases: ['실버', '은빛'] },
  { ko: '회색', en: 'Gray', hex: '#808080', aliases: ['그레이', '잿빛', 'Grey'] },
  { ko: '어두운 회색', en: 'Dim Gray', hex: '#696969', aliases: ['진회색', '딥그레이'] },
  { ko: '슬레이트 그레이', en: 'Slate Gray', hex: '#708090', aliases: ['청회색', '슬레이트'] },
  { ko: '차콜', en: 'Charcoal', hex: '#36454F', aliases: ['차콜그레이', '숯색', '먹색'] },
  { ko: '흑요석색', en: 'Obsidian', hex: '#1B1D24', aliases: ['옵시디언', '칠흑'] },
  { ko: '검은색', en: 'Black', hex: '#000000', aliases: ['검정', '검정색', '블랙', '흑색'] },

  // 하늘색 / 파란색 계열
  { ko: '하늘색', en: 'Sky Blue', hex: '#87CEEB', aliases: ['하늘', '스카이블루', '청천색'] },
  { ko: '연하늘색', en: 'Light Sky Blue', hex: '#87CEFA', aliases: ['연하늘', '라이트스카이블루'] },
  { ko: '진하늘색', en: 'Deep Sky Blue', hex: '#00BFFF', aliases: ['딥스카이블루', '선명한 하늘색'] },
  { ko: '파우더 블루', en: 'Powder Blue', hex: '#B0E0E6', aliases: ['파우더블루', '연청색'] },
  { ko: '연파란색', en: 'Light Blue', hex: '#ADD8E6', aliases: ['라이트블루', '연파랑', '물색'] },
  { ko: '베이비 블루', en: 'Baby Blue', hex: '#89CFF0', aliases: ['베이비블루'] },
  { ko: '아이스 블루', en: 'Ice Blue', hex: '#D6F1FF', aliases: ['아이스블루', '빙청색'] },
  { ko: '도저 블루', en: 'Dodger Blue', hex: '#1E90FF', aliases: ['도저블루'] },
  { ko: '콘플라워 블루', en: 'Cornflower Blue', hex: '#6495ED', aliases: ['수레국화색', '콘플라워'] },
  { ko: '세룰리안', en: 'Cerulean', hex: '#007BA7', aliases: ['세룰리안블루', '청벽색'] },
  { ko: '아주르', en: 'Azure', hex: '#007FFF', aliases: ['아주르블루', '창공색'] },
  { ko: '스틸 블루', en: 'Steel Blue', hex: '#4682B4', aliases: ['스틸블루', '강청색'] },
  { ko: '코발트 블루', en: 'Cobalt Blue', hex: '#0047AB', aliases: ['코발트', '코발트색'] },
  { ko: '사파이어색', en: 'Sapphire', hex: '#0F52BA', aliases: ['사파이어', '청옥색'] },
  { ko: '로열 블루', en: 'Royal Blue', hex: '#4169E1', aliases: ['로열블루', '감청'] },
  { ko: '파란색', en: 'Blue', hex: '#0000FF', aliases: ['파랑', '청색', '블루'] },
  { ko: '울트라마린', en: 'Ultramarine', hex: '#3F00FF', aliases: ['군청색', '청금석색'] },
  { ko: '감청색', en: 'Medium Blue', hex: '#0000CD', aliases: ['쪽빛', '미디엄블루'] },
  { ko: '진파란색', en: 'Dark Blue', hex: '#00008B', aliases: ['다크블루', '진파랑'] },
  { ko: '프러시안 블루', en: 'Prussian Blue', hex: '#003153', aliases: ['프러시안블루', '심해색'] },
  { ko: '남색', en: 'Navy', hex: '#000080', aliases: ['네이비', '네이비블루'] },
  { ko: '미드나잇 블루', en: 'Midnight Blue', hex: '#191970', aliases: ['미드나잇블루', '밤하늘색'] },
  { ko: '페리윙클', en: 'Periwinkle', hex: '#CCCCFF', aliases: ['연청보라'] },

  // 청록 / 민트 / 아쿠아 계열
  { ko: '시안', en: 'Cyan', hex: '#00FFFF', aliases: ['아쿠아', 'Aqua', '청록빛'] },
  { ko: '연시안', en: 'Light Cyan', hex: '#E0FFFF', aliases: ['라이트시안'] },
  { ko: '아쿠아마린', en: 'Aquamarine', hex: '#7FFFD4', aliases: ['아쿠아마린색', '남옥색'] },
  { ko: '터키옥색', en: 'Turquoise', hex: '#40E0D0', aliases: ['터콰이즈', '터키석색'] },
  { ko: '진터키옥색', en: 'Dark Turquoise', hex: '#00CED1', aliases: ['다크터콰이즈'] },
  { ko: '민트색', en: 'Mint', hex: '#98FF98', aliases: ['민트', '박하색'] },
  { ko: '민트 크림', en: 'Mint Cream', hex: '#F5FFFA', aliases: ['민트크림'] },
  { ko: '청록색', en: 'Teal', hex: '#008080', aliases: ['틸', '비색', '청록'] },
  { ko: '진청록색', en: 'Dark Cyan', hex: '#008B8B', aliases: ['다크시안'] },
  { ko: '청자색', en: 'Celadon', hex: '#ACE1AF', aliases: ['셀라돈', '비취빛'] },

  // 초록색 계열
  { ko: '비취색', en: 'Jade', hex: '#00A86B', aliases: ['제이드', '옥색'] },
  { ko: '에메랄드', en: 'Emerald', hex: '#50C878', aliases: ['에메랄드색', '취옥색'] },
  { ko: '연두색', en: 'Yellow Green', hex: '#9ACD32', aliases: ['연두', '옐로우그린'] },
  { ko: '라임색', en: 'Lime', hex: '#00FF00', aliases: ['라임'] },
  { ko: '라임그린', en: 'Lime Green', hex: '#32CD32', aliases: ['라임초록'] },
  { ko: '연초록색', en: 'Light Green', hex: '#90EE90', aliases: ['라이트그린', '연녹색'] },
  { ko: '봄초록색', en: 'Spring Green', hex: '#00FF7F', aliases: ['스프링그린', '새싹색'] },
  { ko: '바다초록색', en: 'Sea Green', hex: '#2E8B57', aliases: ['시그린'] },
  { ko: '세이지 그린', en: 'Sage Green', hex: '#9CAF88', aliases: ['세이지'] },
  { ko: '초록색', en: 'Green', hex: '#008000', aliases: ['초록', '녹색', '그린'] },
  { ko: '숲녹색', en: 'Forest Green', hex: '#228B22', aliases: ['포레스트그린', '숲색'] },
  { ko: '진초록색', en: 'Dark Green', hex: '#006400', aliases: ['다크그린', '진녹색', '송엽색'] },
  { ko: '올리브색', en: 'Olive', hex: '#808000', aliases: ['올리브', '올리브그린'] },
  { ko: '이끼색', en: 'Moss Green', hex: '#8A9A5B', aliases: ['모스그린'] },
  { ko: '카키색', en: 'Khaki', hex: '#C3B091', aliases: ['카키', '국방색'] },
  { ko: '진카키색', en: 'Dark Khaki', hex: '#BDB76B', aliases: ['다크카키'] },

  // 노란색 / 금색 계열
  { ko: '노란색', en: 'Yellow', hex: '#FFFF00', aliases: ['노랑', '황색', '옐로우'] },
  { ko: '연노란색', en: 'Light Yellow', hex: '#FFFFE0', aliases: ['라이트옐로우', '연노랑'] },
  { ko: '레몬색', en: 'Lemon', hex: '#FFF44F', aliases: ['레몬', '레몬옐로우'] },
  { ko: '레몬 쉬폰', en: 'Lemon Chiffon', hex: '#FFFACD', aliases: ['레몬쉬폰'] },
  { ko: '개나리색', en: 'Canary Yellow', hex: '#FFEF00', aliases: ['카나리아'] },
  { ko: '송화색', en: 'Butter Yellow', hex: '#F3E5AB', aliases: ['버터옐로우', '바닐라'] },
  { ko: '금색', en: 'Gold', hex: '#FFD700', aliases: ['골드', '황금색', '금빛'] },
  { ko: '샴페인', en: 'Champagne', hex: '#F7E7CE', aliases: ['샴페인골드'] },
  { ko: '머스타드', en: 'Mustard', hex: '#FFDB58', aliases: ['겨자색', '치자색'] },
  { ko: '호박색', en: 'Amber', hex: '#FFBF00', aliases: ['앰버', '호박빛'] },
  { ko: '황토색', en: 'Ochre', hex: '#CC7722', aliases: ['오커', '황토'] },
  { ko: '골든로드', en: 'Goldenrod', hex: '#DAA520', aliases: ['황금갈색'] },
  { ko: '토파즈색', en: 'Topaz', hex: '#FFC87C', aliases: ['토파즈'] },

  // 주황색 / 살구 / 갈색 계열
  { ko: '주황색', en: 'Orange', hex: '#FFA500', aliases: ['주황', '오렌지', '귤색'] },
  { ko: '진주황색', en: 'Dark Orange', hex: '#FF8C00', aliases: ['다크오렌지'] },
  { ko: '감귤색', en: 'Tangerine', hex: '#F28500', aliases: ['탠저린'] },
  { ko: '살구색', en: 'Apricot', hex: '#FBCEB1', aliases: ['애프리콧', '살구빛'] },
  { ko: '복숭아색', en: 'Peach', hex: '#FFDAB9', aliases: ['피치', '피치퍼프'] },
  { ko: '산호색', en: 'Coral', hex: '#FF7F50', aliases: ['코랄', '코럴'] },
  { ko: '토마토색', en: 'Tomato', hex: '#FF6347', aliases: ['토마토'] },
  { ko: '주홍색', en: 'Orange Red', hex: '#FF4500', aliases: ['오렌지레드', '다홍색', '버밀리온', 'Vermilion'] },
  { ko: '테라코타', en: 'Terracotta', hex: '#E2725B', aliases: ['적토색'] },
  { ko: '연어색', en: 'Salmon', hex: '#FA8072', aliases: ['살몬', '연어빛'] },
  { ko: '구리색', en: 'Copper', hex: '#B87333', aliases: ['코퍼', '동색'] },
  { ko: '청동색', en: 'Bronze', hex: '#CD7F32', aliases: ['브론즈'] },
  { ko: '황갈색', en: 'Tan', hex: '#D2B48C', aliases: ['탄', '모래색'] },
  { ko: '시나몬', en: 'Cinnamon', hex: '#D2691E', aliases: ['초콜릿', 'Chocolate', '계피색'] },
  { ko: '시에나', en: 'Sienna', hex: '#A0522D', aliases: ['적갈색'] },
  { ko: '갈색', en: 'Brown', hex: '#8B4513', aliases: ['브라운', '밤색', '고동색', 'Saddle Brown'] },
  { ko: '다크 브라운', en: 'Dark Brown', hex: '#5C4033', aliases: ['진갈색', '에스프레소'] },

  // 빨간색 / 분홍색 계열
  { ko: '빨간색', en: 'Red', hex: '#FF0000', aliases: ['빨강', '적색', '레드'] },
  { ko: '진홍색', en: 'Crimson', hex: '#DC143C', aliases: ['크림슨', '심홍색', '선홍색'] },
  { ko: '스칼렛', en: 'Scarlet', hex: '#FF2400', aliases: ['주홍', '단청빨강'] },
  { ko: '루비색', en: 'Ruby', hex: '#E0115F', aliases: ['루비', '홍옥색'] },
  { ko: '벽돌빨강', en: 'Firebrick', hex: '#B22222', aliases: ['파이어브릭', '벽돌색'] },
  { ko: '진빨간색', en: 'Dark Red', hex: '#8B0000', aliases: ['다크레드', '암적색', '핏빛'] },
  { ko: '적갈빛 밤색', en: 'Maroon', hex: '#800000', aliases: ['마룬', '자갈색'] },
  { ko: '버건디', en: 'Burgundy', hex: '#800020', aliases: ['버건디색', '와인색', '적포도주색', 'Wine'] },
  { ko: '가넷색', en: 'Garnet', hex: '#733635', aliases: ['가넷', '석류석색'] },
  { ko: '분홍색', en: 'Pink', hex: '#FFC0CB', aliases: ['핑크', '분홍'] },
  { ko: '연분홍색', en: 'Light Pink', hex: '#FFB6C1', aliases: ['라이트핑크', '연분홍', '벚꽃색'] },
  { ko: '파스텔 핑크', en: 'Misty Rose', hex: '#FFE4E1', aliases: ['미스티로즈', '연장미색'] },
  { ko: '장미색', en: 'Rose', hex: '#FF007F', aliases: ['로즈', '홍매색'] },
  { ko: '핫핑크', en: 'Hot Pink', hex: '#FF69B4', aliases: ['진분홍'] },
  { ko: '딥핑크', en: 'Deep Pink', hex: '#FF1493', aliases: ['진분홍색'] },
  { ko: '마젠타', en: 'Magenta', hex: '#FF00FF', aliases: ['푸시아', 'Fuchsia', '자홍색'] },

  // 보라색 계열
  { ko: '라벤더', en: 'Lavender', hex: '#E6E6FA', aliases: ['라벤더색', '연보라빛'] },
  { ko: '연보라색', en: 'Thistle', hex: '#D8BFD8', aliases: ['연보라', '엉겅퀴색'] },
  { ko: '라일락', en: 'Lilac', hex: '#C8A2C8', aliases: ['라일락색'] },
  { ko: '모브', en: 'Mauve', hex: '#E0B0FF', aliases: ['모브색', '연자주'] },
  { ko: '오키드', en: 'Orchid', hex: '#DA70D6', aliases: ['난초색'] },
  { ko: '제비꽃색', en: 'Violet', hex: '#EE82EE', aliases: ['바이올렛'] },
  { ko: '자수정색', en: 'Amethyst', hex: '#9966CC', aliases: ['아메시스트', '자수정'] },
  { ko: '청보라색', en: 'Blue Violet', hex: '#8A2BE2', aliases: ['블루바이올렛'] },
  { ko: '보라색', en: 'Purple', hex: '#800080', aliases: ['보라', '자색', '퍼플'] },
  { ko: '자두색', en: 'Plum', hex: '#8E4585', aliases: ['플럼', '자주색'] },
  { ko: '진보라색', en: 'Dark Violet', hex: '#9400D3', aliases: ['다크바이올렛'] },
  { ko: '인디고', en: 'Indigo', hex: '#4B0082', aliases: ['남보라색', '인디고블루'] },
];

// ============================================================================
// HEX / RGB 수학 변환 및 파싱
// ============================================================================

export function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function rgbToHex({ r, g, b }: RgbTuple): string {
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function formatRgb({ r, g, b }: RgbTuple): string {
  return `rgb(${clampByte(r)}, ${clampByte(g)}, ${clampByte(b)})`;
}

export function parseHex(raw: string): RgbTuple | null {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

export function parseRgb(raw: string): RgbTuple | null {
  const trimmed = raw.trim();
  const match = trimmed.match(
    /^(?:rgba?\s*\(\s*)?(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*(?:,\s*[\d.]+\s*)?\))?$/i
  );
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  if (r > 255 || g > 255 || b > 255) return null;
  return { r, g, b };
}

// ============================================================================
// CIELAB 지각 색차 기반 가장 가까운 색 이름 매칭
// ============================================================================

interface LabTuple {
  l: number;
  a: number;
  b: number;
}

function rgbToLab({ r, g, b }: RgbTuple): LabTuple {
  const linearize = (channel: number) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };

  const rl = linearize(r);
  const gl = linearize(g);
  const bl = linearize(b);

  // sRGB D65 -> XYZ
  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = rl * 0.2126729 + gl * 0.7151522 + bl * 0.072175;
  const z = (rl * 0.0193339 + gl * 0.119192 + bl * 0.9503041) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

const PRECOMPUTED_LAB = COLOR_DICTIONARY.map((item) => {
  const rgb = parseHex(item.hex)!;
  return {
    item,
    lab: rgbToLab(rgb),
  };
});

export interface NearestColorMatch {
  item: ColorDictItem;
  distance: number;
  isExact: boolean;
}

export function findNearestColor(rgb: RgbTuple): NearestColorMatch {
  const target = rgbToLab(rgb);
  let best = PRECOMPUTED_LAB[0];
  let minDist = Infinity;

  for (const entry of PRECOMPUTED_LAB) {
    const dl = target.l - entry.lab.l;
    const da = target.a - entry.lab.a;
    const db = target.b - entry.lab.b;
    const dist = Math.sqrt(dl * dl + da * da + db * db);
    if (dist < minDist) {
      minDist = dist;
      best = entry;
    }
  }

  return {
    item: best.item,
    distance: minDist,
    isExact: minDist < 1.2,
  };
}

export function resolveColorFromRgb(rgb: RgbTuple): {
  meta: ColorMeta;
  isExactName: boolean;
} {
  const nearest = findNearestColor(rgb);
  return {
    meta: {
      ko: nearest.item.ko,
      en: nearest.item.en,
      hex: rgbToHex(rgb),
      rgb: formatRgb(rgb),
    },
    isExactName: nearest.isExact,
  };
}

function normalizeQuery(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, '');
}

export function findColorByName(query: string): ColorDictItem | null {
  const q = normalizeQuery(query);
  if (!q) return null;

  for (const item of COLOR_DICTIONARY) {
    if (normalizeQuery(item.ko) === q || normalizeQuery(item.en) === q) {
      return item;
    }
    if (item.aliases?.some((a) => normalizeQuery(a) === q)) {
      return item;
    }
  }
  return null;
}

export function searchColors(query: string, limit = 8): ColorDictItem[] {
  const q = normalizeQuery(query);
  if (!q) return COLOR_DICTIONARY.slice(0, limit);

  const scored: { item: ColorDictItem; score: number }[] = [];

  for (const item of COLOR_DICTIONARY) {
    const ko = normalizeQuery(item.ko);
    const en = normalizeQuery(item.en);
    const hex = item.hex.toLowerCase();
    const aliases = (item.aliases ?? []).map(normalizeQuery);

    let score = 0;
    if (ko === q || en === q || aliases.includes(q)) {
      score = 100;
    } else if (ko.startsWith(q) || en.startsWith(q) || aliases.some((a) => a.startsWith(q))) {
      score = 70;
    } else if (
      ko.includes(q) ||
      en.includes(q) ||
      hex.includes(q) ||
      aliases.some((a) => a.includes(q))
    ) {
      score = 40;
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.item);
}

/** 배경색 위에 흰색/어두운 텍스트 중 가독성이 높은 색을 반환 */
export function getContrastTextColor(hex: string): '#FFFFFF' | '#182B3D' {
  const rgb = parseHex(hex);
  if (!rgb) return '#182B3D';
  const yiq = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
  return yiq >= 158 ? '#182B3D' : '#FFFFFF';
}

// ============================================================================
// novel_entries.content 직렬화 / 역직렬화 (추가 DB 마이그레이션 불필요)
// ============================================================================

const COLOR_HEADER_REGEX = /^<!--color:(\{[^\n]+\})-->\n?/;

export function serializeColorContent(meta: ColorMeta, memo: string): string {
  const header = `<!--color:${JSON.stringify(meta)}-->`;
  return memo.trim() ? `${header}\n${memo}` : header;
}

export function parseColorContent(content: string): {
  meta: ColorMeta | null;
  memo: string;
} {
  const match = content.match(COLOR_HEADER_REGEX);
  if (!match) {
    return { meta: null, memo: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<ColorMeta>;
    if (parsed && typeof parsed.hex === 'string') {
      const rgb = parseHex(parsed.hex);
      return {
        meta: {
          ko: typeof parsed.ko === 'string' ? parsed.ko : '',
          en: typeof parsed.en === 'string' ? parsed.en : '',
          hex: rgb ? rgbToHex(rgb) : parsed.hex,
          rgb: typeof parsed.rgb === 'string' ? parsed.rgb : rgb ? formatRgb(rgb) : '',
        },
        memo: content.slice(match[0].length),
      };
    }
  } catch {
    // 잘못된 JSON 헤더는 일반 텍스트로 처리
  }
  return { meta: null, memo: content };
}
