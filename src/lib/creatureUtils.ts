import type { NovelEntry } from '../types/novel';

export type CreatureKind = 'animal' | 'plant';
export type CreatureRealm = 'real' | 'fantasy';
export type CreatureHabitat = 'air' | 'land' | 'sea';

export interface CreatureMeta {
  kind: CreatureKind;
  realm?: CreatureRealm;
  habitat?: CreatureHabitat;
  habitats?: CreatureHabitat[];
  x?: number;
  y?: number;
  hasPlaced?: boolean;
}

export const CREATURE_KIND_LIST: CreatureKind[] = ['animal', 'plant'];
export const CREATURE_REALM_LIST: CreatureRealm[] = ['real', 'fantasy'];
export const CREATURE_HABITAT_LIST: CreatureHabitat[] = ['air', 'land', 'sea'];

export const CREATURE_KIND_LABELS: Record<CreatureKind, string> = {
  animal: '동물',
  plant: '식물',
};

export const CREATURE_REALM_LABELS: Record<CreatureRealm, string> = {
  real: '현실',
  fantasy: '판타지',
};

export const CREATURE_HABITAT_LABELS: Record<CreatureHabitat, string> = {
  air: '공',
  land: '육',
  sea: '해',
};

export function normalizeCreatureHabitats(
  input?: CreatureHabitat[] | CreatureHabitat | null
): CreatureHabitat[] {
  const rawList: CreatureHabitat[] = Array.isArray(input)
    ? input
    : input
      ? [input]
      : [];
  const validSet = new Set<CreatureHabitat>();
  for (const h of rawList) {
    if (h === 'air' || h === 'land' || h === 'sea') validSet.add(h);
  }
  const ordered = CREATURE_HABITAT_LIST.filter((h) => validSet.has(h));
  return ordered.length > 0 ? ordered : ['land'];
}

export function getMetaHabitats(meta?: Partial<CreatureMeta> | null): CreatureHabitat[] {
  if (!meta) return ['land'];
  if (Array.isArray(meta.habitats) && meta.habitats.length > 0) {
    return normalizeCreatureHabitats(meta.habitats);
  }
  if (meta.habitat) {
    return normalizeCreatureHabitats(meta.habitat);
  }
  return ['land'];
}

export function formatCreatureHabitatLabel(habitats: CreatureHabitat[]): string {
  return normalizeCreatureHabitats(habitats)
    .map((h) => CREATURE_HABITAT_LABELS[h])
    .join('·');
}

export function getCreatureHabitatComboKey(habitats: CreatureHabitat[]): string {
  return normalizeCreatureHabitats(habitats).join('-');
}

const CREATURE_HEADER_REGEX = /^<!--creature:(\{[^\n]+\})-->\n?/;

export function serializeCreatureContent(meta: CreatureMeta, description: string): string {
  const habitats = getMetaHabitats(meta);
  const payload: CreatureMeta = {
    kind: meta.kind,
    realm: meta.realm === 'fantasy' ? 'fantasy' : 'real',
    habitats,
    habitat: habitats[0],
  };
  if (meta.hasPlaced && typeof meta.x === 'number' && typeof meta.y === 'number') {
    payload.x = Math.round(meta.x);
    payload.y = Math.round(meta.y);
    payload.hasPlaced = true;
  }
  const header = `<!--creature:${JSON.stringify(payload)}-->`;
  return description.trim() ? `${header}\n${description}` : header;
}

export function parseCreatureContent(content: string): {
  meta: CreatureMeta | null;
  description: string;
} {
  const match = content.match(CREATURE_HEADER_REGEX);
  if (!match) {
    return { meta: null, description: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<CreatureMeta>;
    const kind: CreatureKind =
      parsed.kind === 'animal' || parsed.kind === 'plant' ? parsed.kind : 'animal';
    const realm: CreatureRealm = parsed.realm === 'fantasy' ? 'fantasy' : 'real';
    const habitats = getMetaHabitats(parsed);
    const hasCoords =
      Boolean(parsed.hasPlaced) &&
      typeof parsed.x === 'number' &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === 'number' &&
      Number.isFinite(parsed.y);
    return {
      meta: hasCoords
        ? { kind, realm, habitats, habitat: habitats[0], x: parsed.x, y: parsed.y, hasPlaced: true }
        : { kind, realm, habitats, habitat: habitats[0] },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export interface CreatureEntryNode {
  entry: NovelEntry;
  meta: CreatureMeta | null;
  description: string;
}

export interface CreatureHabitatSubGroup {
  habitatKey: string;
  label: string;
  items: CreatureEntryNode[];
}

export interface CreatureRealmSubGroup {
  realmKey: CreatureRealm;
  label: string;
  count: number;
  items: CreatureEntryNode[];
  habitats: CreatureHabitatSubGroup[];
}

export interface CreatureKindSection {
  kindKey: CreatureKind | 'other';
  label: string;
  count: number;
  items: CreatureEntryNode[];
  realms: CreatureRealmSubGroup[];
}

const HABITAT_COMBO_ORDER = [
  'air',
  'land',
  'sea',
  'air-land',
  'air-sea',
  'land-sea',
  'air-land-sea',
];

function buildHabitatGroups(items: CreatureEntryNode[]): CreatureHabitatSubGroup[] {
  const map = new Map<string, { label: string; items: CreatureEntryNode[] }>();
  for (const item of items) {
    const habs = getMetaHabitats(item.meta);
    const key = getCreatureHabitatComboKey(habs);
    const existing = map.get(key);
    if (existing) {
      existing.items.push(item);
    } else {
      map.set(key, {
        label: formatCreatureHabitatLabel(habs),
        items: [item],
      });
    }
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => {
      const ia = HABITAT_COMBO_ORDER.indexOf(a);
      const ib = HABITAT_COMBO_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      return a.localeCompare(b);
    })
    .map(([habitatKey, val]) => ({
      habitatKey,
      label: val.label,
      items: val.items,
    }));
}

export function groupCreatureEntries(entries: NovelEntry[]): CreatureKindSection[] {
  const groups = new Map<CreatureKind | 'other', CreatureEntryNode[]>();

  for (const entry of entries) {
    const parsed = parseCreatureContent(entry.content);
    const key: CreatureKind | 'other' = parsed.meta?.kind ?? 'other';
    const list = groups.get(key) ?? [];
    list.push({ entry, meta: parsed.meta, description: parsed.description });
    groups.set(key, list);
  }

  const order: (CreatureKind | 'other')[] = ['animal', 'plant', 'other'];
  const sections: CreatureKindSection[] = [];

  for (const key of order) {
    const items = groups.get(key);
    if (items && items.length > 0) {
      const realItems = items.filter((i) => (i.meta?.realm ?? 'real') === 'real');
      const fantasyItems = items.filter((i) => i.meta?.realm === 'fantasy');
      const realms: CreatureRealmSubGroup[] = [];
      if (realItems.length > 0) {
        realms.push({
          realmKey: 'real',
          label: CREATURE_REALM_LABELS.real,
          count: realItems.length,
          items: realItems,
          habitats: buildHabitatGroups(realItems),
        });
      }
      if (fantasyItems.length > 0) {
        realms.push({
          realmKey: 'fantasy',
          label: CREATURE_REALM_LABELS.fantasy,
          count: fantasyItems.length,
          items: fantasyItems,
          habitats: buildHabitatGroups(fantasyItems),
        });
      }
      sections.push({
        kindKey: key,
        label: key === 'other' ? '미분류' : CREATURE_KIND_LABELS[key],
        count: items.length,
        items,
        realms,
      });
    }
  }

  return sections;
}

// ============================================================================
// 동물 · 식물 자동 채우기 엔진 (현실 / 판타지 구분 + 섭취/가공 부산물 + 사육/재배법)
// ============================================================================

interface CreatureProfileFields {
  summary: string;
  parts?: string;
  edible: string;
  craftable: string;
  care: string;
}

interface CreaturePresetEntry {
  keywords: string[];
  kind: CreatureKind;
  real?: CreatureProfileFields;
  fantasy?: CreatureProfileFields;
}

export interface CreatureAutoFillResult {
  kind: CreatureKind;
  habitats: CreatureHabitat[];
  defaultRealm: CreatureRealm;
  hasBothRealms: boolean;
  realDescription: string | null;
  fantasyDescription: string | null;
  source: 'local' | 'wiki';
}

const ALL_THREE_HABITAT_KEYWORDS = ['고룡', '청룡', '신수'];

const AIR_LAND_HABITAT_KEYWORDS = [
  '독수리',
  '매',
  '수리',
  '부엉이',
  '올빼미',
  '까마귀',
  '참새',
  '비둘기',
  '제비',
  '학',
  '두루미',
  '앵무새',
  '까치',
  '딱따구리',
  '벌새',
  '박쥐',
  '꿀벌',
  '벌',
  '나비',
  '잠자리',
  '반딧불이',
  '드래곤',
  '용',
  '비룡',
  '와이번',
  '그리핀',
  '그리폰',
  '페가수스',
  '피닉스',
  '불사조',
  '봉황',
  '정령',
  '페어리',
  '요정',
  '하피',
];

const AIR_SEA_HABITAT_KEYWORDS = ['갈매기', '백조', '물수리', '알바트로스', '펠리컨', '해룡'];

const LAND_SEA_HABITAT_KEYWORDS = [
  '개구리',
  '두꺼비',
  '도롱뇽',
  '거북',
  '거북이',
  '바다거북',
  '악어',
  '수달',
  '해달',
  '물개',
  '바다표범',
  '바다사자',
  '펭귄',
  '오리',
  '청둥오리',
  '집오리',
  '거위',
  '하마',
  '갈대',
  '맹그로브',
  '게',
  '꽃게',
];

const PURE_SEA_HABITAT_KEYWORDS = [
  '오징어',
  '문어',
  '낙지',
  '주꾸미',
  '참치',
  '다랑어',
  '연어',
  '고등어',
  '물고기',
  '잉어',
  '금붕어',
  '붕어',
  '송어',
  '광어',
  '우럭',
  '장어',
  '멸치',
  '갈치',
  '고래',
  '돌고래',
  '상어',
  '가오리',
  '해파리',
  '불가사리',
  '새우',
  '랍스터',
  '조개',
  '전복',
  '소라',
  '굴',
  '바지락',
  '홍합',
  '크라켄',
  '인어',
  '리바이어던',
  '연꽃',
  '수련',
  '해초',
  '미역',
  '다시마',
  '김',
  '산호',
  '수초',
  '부레옥잠',
];

function matchKeywordList(title: string, keywords: string[]): boolean {
  return keywords.some((kw) => (kw.length === 1 ? title === kw : title.includes(kw)));
}

export function inferCreatureHabitats(rawTitle: string, extraText = ''): CreatureHabitat[] {
  const cleanTitle = rawTitle.trim().toLowerCase();
  const combined = `${cleanTitle} ${extraText.toLowerCase()}`;

  if (matchKeywordList(cleanTitle, ALL_THREE_HABITAT_KEYWORDS)) {
    return ['air', 'land', 'sea'];
  }
  if (matchKeywordList(cleanTitle, AIR_SEA_HABITAT_KEYWORDS)) {
    return ['air', 'sea'];
  }
  if (matchKeywordList(cleanTitle, LAND_SEA_HABITAT_KEYWORDS)) {
    return ['land', 'sea'];
  }
  if (matchKeywordList(cleanTitle, PURE_SEA_HABITAT_KEYWORDS)) {
    return ['sea'];
  }
  if (matchKeywordList(cleanTitle, AIR_LAND_HABITAT_KEYWORDS)) {
    return ['air', 'land'];
  }

  // 보조 텍스트(위키 설명/분류) 판별
  if (/양서류|수륙양용|물과 육지|기각류|물새/.test(combined)) {
    return ['land', 'sea'];
  }
  if (/해조류|어류|심해|두족류|어패류|갑각류|연체동물|수생 식물/.test(combined)) {
    return ['sea'];
  }
  if (/조류|맹금류|비행|날개|하늘을 날/.test(combined) && !/닭|타조|펭귄/.test(cleanTitle)) {
    return ['air', 'land'];
  }

  return ['land'];
}

function formatCreatureDescription(
  kind: CreatureKind,
  realm: CreatureRealm,
  fields: CreatureProfileFields
): string {
  const careLabel = kind === 'animal' ? '사육·관리 방법' : '재배·관리 방법';
  const tag = `${CREATURE_REALM_LABELS[realm]} · ${CREATURE_KIND_LABELS[kind]}`;
  const lines = [`• 구분·특징 (${tag}): ${fields.summary}`];
  if (fields.parts) {
    lines.push(`• 기본 세부 부위: ${fields.parts}`);
  }
  lines.push(
    `• 섭취 가능 부산물: ${fields.edible}`,
    `• 가공 가능 부산물: ${fields.craftable}`,
    `• ${careLabel}: ${fields.care}`
  );
  return lines.join('\n');
}

const CREATURE_PRESETS: CreaturePresetEntry[] = [
  // ─── 현실 + 판타지 공존 동물 ──────────────────────────────────────────────
  {
    keywords: ['소', '젖소', '황소', '한우', '송아지'],
    kind: 'animal',
    real: {
      summary: '온순하고 힘이 센 대형 반추 가축. 농경, 운반, 낙농·축산 전반에 폭넓게 활용된다.',
      parts: '안심, 등심(윗등심·꽃등심·아래등심·살치살), 채끝, 목심, 앞다리(부채살·꾸리살·갈비덧살), 우둔(홍두깨살), 설도(보섭살·설깃살·도가니살), 양지(차돌박이·업진살·치마살), 사태(아롱사태), 갈비(본갈비·꽃갈비·참갈비·안창살·토시살·제비추리), 특수부위(우설·곱창·대창·막창·양·천엽·간·허파·사골·우족·소꼬리)',
      edible: '부위별 소고기(구이·스테이크·국거리·불고기·장조림·육회), 우유(치즈·버터·요거트·생크림 원료), 사골·잡뼈·우족·꼬리(곰탕·설렁탕), 우설·곱창·대창·막창·양·간',
      craftable: '소가죽(의류·구두·가방·안장·갑옷 내피), 소뿔(단추·공예품·활 보강재), 뼈·아교(접착제), 우지(비누·양초·기름), 퇴비',
      care: '넓은 축사와 통풍이 잘되는 초지 필요. 건초·사료·깨끗한 물을 규칙적으로 급여하고 발굽 관리 및 정기 예방접종을 실시한다.',
    },
    fantasy: {
      summary: '마력 초지에서 자라며 몸집과 근력이 비약적으로 강화된 마수·신수 계열 소(황금우·마력우).',
      parts: '마력 안심·꽃등심·살치살·채끝·부채살·차돌박이·갈비(안창·토시)·우설·마력 사골·황금뿔·강화 가죽·마핵',
      edible: '부위별 마력 소고기(체력·근력 일시 증폭 최고급 요리), 성유(회복·정화 효능의 유제품 원료), 마력 사골·골수',
      craftable: '강화 우피(중급 방어구·가방 소재), 황금 마력 뿔(완드·나팔·방어 아티팩트), 마나석, 정제 마력 아교',
      care: '마나초가 섞인 건초와 영수·청정수를 급여한다. 발정기·위협 시 돌진력이 매우 강하므로 강화 목책과 결계 울타리가 필요하다.',
    },
  },
  {
    keywords: ['강아지', '개', '사냥개', '군견'],
    kind: 'animal',
    real: {
      summary: '후각·청각이 뛰어나고 사회성과 충성심이 높은 반려·사역 동물. 경비·수색·목양·안내에 능하다.',
      parts: '두부(코·귀·송곳니), 목, 등·몸통, 앞다리·뒷다리, 발바닥(육구)·발톱, 꼬리, 피모(속털·겉털)',
      edible: '일반적으로 식용하지 않는 반려·사역 동물(일부 문화권 외 섭취 부적합)',
      craftable: '털실(일부 장모종 빗질 털 수공예), 냄새 추적·경비·목양 등 노동·탐지 능력 활용',
      care: '균형 잡힌 사료와 신선한 물, 매일 산책과 사회화 훈련이 필수. 정기 구충·예방접종과 깨끗한 잠자리를 제공한다.',
    },
    fantasy: {
      summary: '주인의 마력에 공명해 성장하는 사역마·마견(실버 하운드·마력견). 위험 감지 및 마력 추적에 탁월하다.',
      parts: '마력 후각기관(코), 은빛 피모(속털·겉털), 송곳니·발톱, 육구, 꼬리, 마핵',
      edible: '섭취 불가 (계약·동반 개체)',
      craftable: '탈모기 은빛 털(탐지 부적·방한 직물), 마력 감응 송곳니(자연 탈락 시 호신 부적)',
      care: '육류 사료와 소량의 F~E급 마나석 가루를 급여하면 성장 속도와 유대감이 높아진다. 주인과의 마력 교감 훈련이 중요하다.',
    },
  },
  {
    keywords: ['고양이', '야옹이', '들고양이'],
    kind: 'animal',
    real: {
      summary: '민첩하고 야행성 성향이 강한 소형 육식 반려동물. 설치류 구제와 실내 반려에 적합하다.',
      parts: '두부(귀·야간 시야 눈·수염·송곳니), 유연한 척추·몸통, 앞발·뒷발(육구·접이식 발톱), 꼬리, 피모',
      edible: '섭취 불가 (반려동물)',
      craftable: '자연 탈락 수염·털(소형 펠트 공예), 창고·농가 쥐 퇴치 역할',
      care: '고단백 육식 사료와 충분한 수분, 청결한 모래 화장실과 높은 수직 공간(캣타워)·은신처를 제공한다.',
    },
    fantasy: {
      summary: '영혼과 정령을 볼 수 있는 영묘(靈猫)·마법사의 사역마. 야간 정찰과 저주 감지에 뛰어나다.',
      parts: '영안(눈), 마력 감지 수염, 은신 피모, 발톱·육구, 꼬리, 마핵',
      edible: '섭취 불가 (계약·영물 개체)',
      craftable: '마력 털(은신 망토 안감·점술 도구), 자연 탈락 수염(결계 감지 촉매)',
      care: '생선·육류와 함께 마력이 스민 우유나 캣닙 허브를 주면 호감도가 오른다. 구속을 싫어하므로 자유로운 영역을 보장해야 한다.',
    },
  },
  {
    keywords: ['말', '조랑말', '군마', '경주마'],
    kind: 'animal',
    real: {
      summary: '주행 속도와 지구력이 뛰어난 대형 초식 가축. 기마·마차 운송·농업에 핵심적이다.',
      parts: '안심, 등심, 갈비살(마갈비), 목심, 앞다리, 우둔, 사태, 갈기 밑 지방(코우네·차돌), 우설, 갈기·꼬리털(말총), 발굽, 가죽',
      edible: '부위별 말고기(안심·등심·육회·마갈비·코우네 등 일부 지역 식용), 마유(발효유·마유주 원료)',
      craftable: '말가죽(안장·구두·가방), 말총(활시위·바이올린 활·붓·체), 말기름(보습 연고·가죽 보호제), 발굽·편자·퇴비',
      care: '넓은 마구간과 방목장, 양질의 건초·귀리·소금 블록과 충분한 물이 필요하다. 매일 빗질과 발굽(편자) 점검이 필수다.',
    },
    fantasy: {
      summary: '바람 속성 마력을 품어 험지와 장거리를 지치지 않고 달리는 준마·마도마.',
      parts: '질풍 갈기·꼬리털(말총), 마력 발굽, 강인한 근육·힘줄, 마력 유선',
      edible: '일반적으로 탑승용 파트너로 식용하지 않으나, 성마의 젖은 고급 마력 회복 유제품 원료로 쓰인다.',
      craftable: '질풍 말총(고급 활시위·마법 붓), 탈락 발굽 각질(신속 포션 촉매), 마력 기름',
      care: '귀리와 마력 건초를 급여하며, 마력 편자를 장착해 주면 주행 속도와 충격 흡수가 크게 향상된다.',
    },
  },
  {
    keywords: ['양', '면양', '산양'],
    kind: 'animal',
    real: {
      summary: '무리 생활을 하며 온순한 중형 초식 가축. 양털과 육류·유제품 생산에 널리 사육된다.',
      parts: '프렌치랙(등갈비), 숄더랙(어깨갈비), 안심, 등심(로인), 목심, 앞다리(숄더), 뒷다리(레그), 삼겹(뱃살), 사태(섕크), 양족, 내장, 양모·가죽',
      edible: '부위별 양고기(프렌치랙·숄더랙 스테이크, 양꼬치용 앞다리·삼겹, 스튜용 사태), 양젖(페타·리코타 치즈, 요거트 원료)',
      craftable: '양털/울(모직물·니트·담요·코트), 라놀린(양모 기름 · 보습 연고·화장품), 양가죽(장갑·양피지), 양창자(전통 현악기 줄)',
      care: '배수가 잘되는 초지와 목책이 필요하며, 봄철 정기 털 깎기와 기생충 구제·발굽 관리를 병행한다.',
    },
    fantasy: {
      summary: '구름처럼 부드럽고 마력 보온성이 뛰어난 마모(魔毛)를 지닌 황금양·구름양.',
      parts: '마모(황금 양털), 마력 프렌치랙·등심·안심·사태, 황금 라놀린 유선, 마력 가죽',
      edible: '마력 양고기(냉기 저항 상승 스테이크·스튜), 구름 양젖(숙면·안정 효능의 고급 음료)',
      craftable: '마력 양털(방한·마법 저항 로브 원단), 황금 라놀린(고급 치유 연고 기제), 마법 양피지(스크롤 제작)',
      care: '고산 초원이나 맑은 바람이 부는 목장에서 사육하며, 보름달 무렵 전용 마력 가위로 털을 깎아야 광택과 저항력이 유지된다.',
    },
  },
  {
    keywords: ['돼지', '멧돼지', '흑돼지'],
    kind: 'animal',
    real: {
      summary: '번식력과 성장 속도가 빠른 잡식성 가축. 육류 가공과 식량 공급의 핵심 축종이다.',
      parts: '삼겹살(오겹살·갈매기살·토시살), 목심(목살), 앞다리(전지·항정살·부채살), 뒷다리(후지·볼기살·설깃살·도가니살), 안심, 등심(가브리살), 갈비(등갈비·쪽갈비), 특수부위(족발·껍데기·볼살·관자놀이·오돌뼈·곱창·막창·등뼈·사골)',
      edible: '부위별 돼지고기(구이·수육·보쌈·돈가스·찌개), 햄·베이컨·소시지 원료, 라드(돼지기름), 족발·껍데기·선지·내장(순대·곱창)',
      craftable: '돼지가죽(신발 안감·장갑·가방), 돈모(브러시·붓), 뼈(골분 비료·아교), 젤라틴(식품·약품 캡슐)',
      care: '청결하고 온습도가 조절된 돈사와 균형 잡힌 곡물·채소 사료, 충분한 음수 공급 및 위생 관리가 중요하다.',
    },
    fantasy: {
      summary: '단단한 엄니와 마력 외피를 지닌 강철 멧돼지·송로 돼지. 땅속 희귀 약초와 마나석을 잘 찾아낸다.',
      parts: '마력 삼겹살·목살·항정살·가브리살·갈매기살·등갈비·강철 가죽·엄니(어금니)·마핵',
      edible: '부위별 마력 돈육(스태미나·근력 회복 요리 최상급 재료), 마력 라드(고급 조리유)',
      craftable: '강철 돈피(질긴 경갑·방패 가죽), 엄니(단검·장신구·연금 가루), 마나석, 약초 탐지 활용',
      care: '도토리·뿌리작물과 광물성 사료를 함께 급여한다. 저돌적이므로 튼튼한 돌담이나 철제 목책 안에서 관리한다.',
    },
  },
  {
    keywords: ['닭', '병아리', '수탉', '암탉'],
    kind: 'animal',
    real: {
      summary: '사육 효율이 높고 달걀과 육류를 꾸준히 공급하는 대표 가금류.',
      parts: '가슴살, 안심, 다리(북채/닭봉·넓적다리/정육), 날개(윙·봉), 목살, 특수부위(닭발·근위/모래집·염통·간·연골/오돌뼈·껍질·닭뼈), 계란(흰자·노른자·난각)',
      edible: '부위별 닭고기(백숙·삼계탕·구이·튀김·닭갈비), 계란(요리·제과 필수 식재료), 닭발·모래집·염통·연골·닭육수',
      craftable: '깃털(베개·이불 충전재, 깃펜, 장식, 셔틀콕), 계란 껍데기(칼슘 비료·석회 원료), 계분(고급 퇴비)',
      care: '포식자로부터 안전한 닭장과 횃대, 산란 상자를 갖추고 곡물·채소·조개껍질(칼슘)·깨끗한 물을 매일 급여한다.',
    },
    fantasy: {
      summary: '새벽빛을 머금은 마력 알을 낳는 성계(聖鷄)·불꽃닭. 저급 어둠·해충을 쫓는 울음소리를 지닌다.',
      parts: '성계 가슴살·다리·날개·근위·염통, 빛나는 깃털, 마력 계란(마력 노른자·흰자·난각)',
      edible: '마력 계란(마력 회복·피로 해소 최상급 식재료), 성계 육류(고급 보양식)',
      craftable: '빛나는 깃털(화살 깃·마법 깃펜·보온 망토), 마력 난각 가루(연금술 중화제)',
      care: '햇빛이 잘 드는 청결한 계사에 모래 목욕 공간을 마련하고, 곡물과 약초 씨앗을 섞어 급여한다.',
    },
  },
  {
    keywords: ['토끼', '산토끼', '집토끼'],
    kind: 'animal',
    real: {
      summary: '청각이 예민하고 번식력이 강한 초식 포유류. 반려·모피·축산 등 다양하게 사육된다.',
      parts: '등심(안장살/새들), 뒷다리살, 앞다리살, 갈비살, 간·내장, 모피·가죽',
      edible: '부위별 토끼고기(안장살·뒷다리살 등 저지방 고단백 육류)',
      craftable: '토끼털/앙고라 모피(방한 의류·목도리·장갑·펠트 모자), 토끼가죽(부드러운 안감)',
      care: '티모시 건초를 주식으로 신선한 채소·물을 급여한다. 앞니가 계속 자라므로 이갈이용 나무를 두고 스트레스와 습기를 피한다.',
    },
    fantasy: {
      summary: '도약력과 기척 은폐가 뛰어난 뿔토끼·달토끼. 마력 약초를 즐겨 먹으며 행운의 상징으로 여겨진다.',
      parts: '작은 이마 뿔, 은빛 모피, 뒷다리 근육(도약근), 긴 귀',
      edible: '일반적으로 길들여 키우며, 야생 뿔토끼 뒷다리·등심 육류는 민첩성 보조 요리에 쓰인다.',
      craftable: '은빛 토끼털(방한·은신 망토), 뿔토끼의 작은 뿔(해독·행운 부적·연금 촉매)',
      care: '신선한 허브·마나초와 깨끗한 물을 급여하며, 점프력이 높으므로 천장이 덮인 넓은 초원 우리에서 관리한다.',
    },
  },
  {
    keywords: ['오리', '청둥오리', '집오리'],
    kind: 'animal',
    real: {
      summary: '물갈퀴와 방수 깃털을 지닌 수금류 가축. 논농사 해충 구제(오리농법)에도 활용된다.',
      parts: '가슴살(로스·훈제), 다리살(정육), 안심, 날개, 목살, 특수부위(오리발·근위/똥집·간·껍질·지방층·뼈), 오리알, 방수 깃털·솜털(덕다운)',
      edible: '부위별 오리고기(훈제·로스·주물럭·오리탕), 오리알(염장알·요리), 오리기름(고급 요리유), 오리발·근위',
      craftable: '덕다운/오리털(패딩·이불·침낭 충전재), 방수 깃털(화살 깃·방수 소품), 오리 기름(가죽 방수제)',
      care: '얕은 연못이나 물놀이 수조가 있는 사육장이 이상적이다. 곡물·수초·채소를 급여하고 바닥을 건조하게 유지한다.',
    },
    fantasy: {
      summary: '수질 정화 능력을 지닌 맑은 물오리. 머무는 연못의 오염을 자연스럽게 정화한다.',
      parts: '방수 정화 깃털·덕다운, 물갈퀴, 마력 오리알, 가슴살·다리살',
      edible: '마력 오리알(수속성 저항·피로 회복 요리), 오리고기',
      craftable: '절대 방수 덕다운(비·냉기 완전 차단 외투·침낭), 정화 깃털(물 정화 부적)',
      care: '영수나 맑은 연못가에서 방목하면 알아서 수초와 수서 곤충을 먹으며 번식한다.',
    },
  },
  {
    keywords: ['늑대', '이리', '회색늑대'],
    kind: 'animal',
    real: {
      summary: '무리 사냥과 뛰어난 협동심을 지닌 대형 개과 야생 육식동물. 생태계 최상위 포식자 중 하나다.',
      parts: '두부(주둥이·송곳니·귀), 목털(갈기), 등·어깨 근육, 앞다리·뒷다리, 발톱·힘줄, 꼬리, 이중 모피(가죽)',
      edible: '일반적으로 식용하지 않는 야생 맹수',
      craftable: '늑대 모피(극한지 방한 외투·망토), 송곳니·발톱(전통 장신구·부적), 힘줄(전통 활·끈)',
      care: '야생 보호종으로 일반 사육은 불가하며, 전문 보호 구역에서 넓은 영역·생육 급여·무리 사회 구조 유지가 필요하다.',
    },
    fantasy: {
      summary: '달빛 아래 마력이 증폭되는 은빛 늑대·다이어 울프. 냉기나 바람 속성을 다루며 강인한 충성심을 보인다.',
      parts: '은빛 이중 모피·갈기, 마력 송곳니·발톱, 마력 힘줄, 꼬리, 속성 마핵',
      edible: '일반적으로 식용하지 않으며 사냥·계약 대상이다.',
      craftable: '은빛 늑대 모피(냉기·마법 저항 고급 망토), 마력 송곳니·발톱(단검·화살촉), 마나석, 힘줄(마법 활시위)',
      care: '새끼 때부터 주인의 마력을 각인시켜 길들여야 한다. 생육과 마력 간식을 급여하고 넓은 숲·초원 활동 반경을 보장해야 한다.',
    },
  },
  {
    keywords: ['여우', '붉은여우', '북극여우'],
    kind: 'animal',
    real: {
      summary: '영리하고 감각이 예민한 중소형 개과 동물. 단독 또는 소규모 가족 단위로 숲과 들판에 서식한다.',
      parts: '뾰족한 귀·주둥이, 송곳니, 가느다란 사지·발톱, 풍성한 꼬리, 부드러운 모피',
      edible: '식용 부적합 (야생동물)',
      craftable: '여우털 모피(목도리·방한 장식 — 현대에는 윤리적 사유로 인조모피 대체 권장)',
      care: '야생성이 강하고 영역 냄새가 있어 일반 가정 사육은 어렵다. 전문 시설에서 넓은 흙바닥과 은신처·육식/잡식 균형 식단이 필요하다.',
    },
    fantasy: {
      summary: '환술과 화염·영력을 다루는 영호(靈狐)·은여우. 영리해 인간의 말을 이해하거나 축복을 내린다.',
      parts: '영력 귀·눈, 은빛 영모(털), 환술 꼬리, 여우구슬(영핵)',
      edible: '섭취 불가 (영물·계약 개체)',
      craftable: '자연 탈락 꼬리털(환술 촉매·고급 마법 붓), 영혼 구슬/여우구슬(마력 증폭 아티팩트)',
      care: '과일·유부·구운 고기와 맑은 영수를 즐긴다. 강압적 복종보다 동등한 신뢰와 계약을 맺어야 곁에 머문다.',
    },
  },
  {
    keywords: ['사슴', '꽃사슴', '순록', '엘크'],
    kind: 'animal',
    real: {
      summary: '우아한 뿔과 빠른 발을 지닌 초식 포유류. 숲과 초원에 무리 지어 서식한다.',
      parts: '안심, 등심(백스트랩), 뒷다리(우둔·사태), 앞다리, 갈비, 녹용(어린 뿔)·녹각(굳은 뿔), 사슴힘줄, 가죽',
      edible: '부위별 사슴고기(안심·등심 등 저지방 고급 육류), 녹용(보양 한약재), 순록 젖(극지방 유제품)',
      craftable: '사슴가죽(세무/벅스킨 · 매우 부드러운 장갑·의류·렌즈 닦이), 사슴뿔(칼자루·단추·공예품)',
      care: '높은 울타리가 있는 조용한 숲·초지 사육장이 필요하다. 건초·나뭇잎·곡물·미네랄 염분을 급여하고 놀라지 않게 관리한다.',
    },
    fantasy: {
      summary: '숲의 수호자로 불리는 백록(白鹿)·성수 사슴. 뿔에서 치유와 정화의 빛이 피어난다.',
      parts: '성록 뿔(마력 녹용·녹각), 은빛 털, 발굽, 치유 이끼 흔적',
      edible: '신성 개체는 사냥 금기. 자연 탈락한 마력 녹용만 최고급 회복·수명 연장 영약 재료로 귀하게 쓰인다.',
      craftable: '자연 탈락 성록 뿔(치유 지팡이·성유물·정화 부적), 발자국 이끼(약초 배양 촉매)',
      care: '세계수나 성역 숲 인근에서 방목하며 영수와 약초 잎을 먹인다. 오염된 마기가 없는 평온한 환경이 필수다.',
    },
  },
  {
    keywords: ['호랑이', '백호', '표범'],
    kind: 'animal',
    real: {
      summary: '압도적인 근력과 은신 사냥 능력을 지닌 대형 고양잇과 최상위 포식자.',
      parts: '두부(송곳니·수염·귀), 목·어깨 근육, 앞발·뒷발(발톱·육구), 등·허리 근육, 꼬리, 줄무늬 모피·가죽, 뼈(호골)',
      edible: '식용 불가 (멸종위기 야생 보호종)',
      craftable: '현대에는 법적 보호종으로 거래 금지. 역사적·소설 설정상 모피·발톱·수염이 용맹의 상징으로 다뤄졌다.',
      care: '국제 멸종위기 보호종으로 개인 사육 불가. 전문 보호 구역에서 광활한 서식지와 생육 공급이 필요하다.',
    },
    fantasy: {
      summary: '산군의 위엄과 뇌전·바람의 기운을 두른 영호·백호. 포효만으로 하급 마수를 제압한다.',
      parts: '영호 모피·가죽, 파마 발톱·송곳니, 영력 수염, 호골(뼈), 호안석·마핵',
      edible: '섭취 불가 (수호 신수·고위 마수)',
      craftable: '마력 털·가죽(최상급 방어구·위압 망토), 호안석·마핵, 자연 탈락 발톱(파마 단검)',
      care: '강한 자의 기백을 인정할 때만 동행한다. 고등급 마수 육류와 맑은 산기운·넓은 산림 영역이 필요하다.',
    },
  },
  {
    keywords: ['곰', '반달곰', '북극곰'],
    kind: 'animal',
    real: {
      summary: '강대한 완력과 두꺼운 지방·모피를 지닌 대형 잡식성 포유류. 겨울잠을 자는 종이 많다.',
      parts: '두부(송곳니), 목·어깨(등심), 앞다리·뒷다리, 앞발바닥(웅장), 뱃살·피하지방(곰기름), 쓸개(웅담), 두꺼운 모피·가죽, 발톱',
      edible: '일부 지역 전통 수렵 육류 외 현대에는 대부분 보호종으로 섭취하지 않음',
      craftable: '두꺼운 모피·가죽(극한지 방한구 — 보호종은 거래 금지), 발톱',
      care: '위험성이 큰 야생동물로 개인 사육 불가. 전문 보호 시설에서 넓은 활동 공간, 과일·어류·견과류·육류 균형 식단이 필요하다.',
    },
    fantasy: {
      summary: '대지 속성 마력을 두른 바위곰·빙하곰. 방어력과 괴력이 뛰어나 성벽도 부술 위력을 지닌다.',
      parts: '대지 모피·가죽, 마력 등심·어깨살·앞발(웅장), 마력 곰기름, 강철 발톱, 상급 마핵',
      edible: '고급 마수 곰고기(방어력·체력 강화 요리), 마력 곰기름(동상 치료 연고)',
      craftable: '대지 곰가죽(중갑급 방어력·극한 방한), 발톱(강철급 도끼·건틀릿), 상급 마나석',
      care: '꿀·마력 열매·대형 어류를 매우 좋아한다. 유년기부터 길들이면 든든한 수호수가 되며 동면용 동굴형 안식처가 필요하다.',
    },
  },
  {
    keywords: ['독수리', '매', '수리', '부엉이', '올빼미', '까마귀'],
    kind: 'animal',
    real: {
      summary: '탁월한 시력·청력과 비행 능력을 지닌 맹금류 및 지능 높은 조류.',
      parts: '갈고리 부리, 예리한 안구, 날개(칼깃·덮깃·솜털), 흉근(가슴 근육), 꼬리깃, 발·발톱',
      edible: '식용하지 않는 야생 조류',
      craftable: '자연 탈락 깃털(화살 깃, 깃펜, 장식 공예), 매사냥·정찰·전서 활용',
      care: '법적 보호종은 사육 불가. 허가된 매사냥·보호 시설에서는 넓은 비행 공간, 횃대, 신선한 육류 급여와 비행 훈련이 필요하다.',
    },
    fantasy: {
      summary: '하늘을 정찰하고 장거리 서신·마력 통신을 전달하는 마법 맹금·전령조(부엉이·풍신매·그림자까마귀).',
      parts: '천리안(안구), 바람 칼깃·꼬리깃, 부리·발톱, 마핵',
      edible: '섭취 불가 (정찰·전령 파트너)',
      craftable: '바람 깃털(마법 화살 깃·비행 부적·마도 깃펜), 시야 공유 수정 촉매',
      care: '높은 탑이나 나무 위 둥지(횃대)를 제공하고 신선한 고기와 소량의 마력 먹이를 주며 신호 훈련을 한다.',
    },
  },
  {
    keywords: ['오징어', '문어', '낙지'],
    kind: 'animal',
    real: {
      summary: '유연한 촉수와 먹물 주머니를 지닌 해양 두족류. 위장 능력과 지능이 매우 뛰어나다.',
      parts: '몸통살(외투막), 다리(완족 8개·촉완 2개), 지느러미(귀), 껍질(표피), 입(까치발·주둥이 근육), 눈알 주변 살, 누두(수관), 연골(두부·누두 연골/난코츠), 먹물주머니, 내장(간·중장선), 생식소(알·이리), 알집, 연갑(오징어 뼈), 이빨(부리), 빨판 링',
      edible: '몸통살(회·숙회·건오징어·오징어채), 다리(구이·튀김·숏다리), 지느러미(귀구이), 입(버터구이), 연골(난코츠 튀김), 먹물(파스타·빵 착색), 내장(내장젓갈), 알·이리·알집(조림·탕)',
      craftable: '연갑(칼슘 보충재·키토산 원료), 이빨·빨판 링(키틴·바이오 소재), 먹물(천연 세피아 잉크·염료), 내장유(오메가-3·윤활유), 표피 콜라겐(화장품·의료), 아가미·자숙수(타우린 추출)',
      care: '원형 대형 해수 수조(수온 12~20℃, 염분 32~35psu, 강한 용존산소와 유수 순환)가 필요하며 살아있는 소형 어류·새우를 급여한다.',
    },
    fantasy: {
      summary: '심해 마력을 머금어 발광하거나 거대화하는 발광 오징어·미니 크라켄.',
      parts: '발광 외투막, 마력 촉수·흡반, 지느러미, 마력 먹물주머니, 키틴 부리, 연갑, 수속성 마핵',
      edible: '마력 몸통살·다리·연골(수중 호흡·피로 회복 고급 해산물), 마력 먹물(고급 마력 요리·비약 재료)',
      craftable: '마법 먹물(마법 스크롤·마법진 필기용 최고급 잉크), 흡반 가죽(등반·접착 장갑), 발광 색소포(은신 염료), 수속성 마나석',
      care: '영수가 섞인 청정 해수 연못이나 마력 수조에서 사육하며 작은 어패류를 먹인다.',
    },
  },
  {
    keywords: ['참치', '다랑어', '참다랑어', '눈다랑어', '황다랑어'],
    kind: 'animal',
    real: {
      summary: '대양을 고속으로 회유하는 대형 적색육 어류. 부위마다 지방 함량과 식감이 극명하게 달라 최고급 횟감으로 꼽힌다.',
      parts: '대뱃살(오도로), 중뱃살(주도로), 속살(아카미 · 등살·붉은살), 배꼽살(가마밑 뱃살), 가마살(가마도로 · 아가미 뒤쪽), 볼살(호호니쿠), 머리살(정수리살/두육), 턱살(아고), 눈살(안구 주변 근육·눈다랑어 눈알), 꼬리살(오노미), 내장(위·알·이리), 껍질·지느러미·뼈',
      edible: '부위별 생참치 회·초밥(오도로·주도로·아카미·배꼽살·가마도로), 볼살·머리살·턱살·꼬리살 구이·조림, 참치캔 통조림, 어유(EPA·DHA 오메가-3), 가쓰오부시류 가공',
      craftable: '참치 어유(건강기능식품·사료), 껍질·뼈 콜라겐(화장품·젤라틴), 어분(양식 사료·고급 유기질 비료)',
      care: '시속 수십 km로 끊임없이 헤엄쳐야 호흡하는 회유성 어류로, 초대형 원형 해상 가두리 양식장(수온 18~26℃, 풍부한 용존산소)에서 고등어·오징어 등 생사료를 급여한다.',
    },
    fantasy: {
      summary: '마력 해류를 가르며 번개처럼 유영하는 대양의 마력 다랑어(청휘참치).',
      parts: '마력 대뱃살(오도로)·중뱃살(주도로)·속살(아카미)·가마살·머리살·보석 비늘·수속성 마핵',
      edible: '부위별 마력 참치회·초밥(마력 즉시 회복·민첩성 상승 최고급 요리), 마력 어유(고급 회복 연고)',
      craftable: '보석 비늘·어피(방수·수속성 저항 경갑 코팅), 마력 지느러미(수중 가속 포션 재료), 수속성 마나석',
      care: '영수가 유입되는 넓은 해수 수로·성역 바다에서 방목하며 마력 소형 어류를 먹인다.',
    },
  },
  {
    keywords: ['연어', '송어'],
    kind: 'animal',
    real: {
      summary: '바다에서 자라 강으로 거슬러 올라와 산란하는 회귀성 어류. 부드러운 주황빛 육질과 풍부한 오메가-3가 특징이다.',
      parts: '뱃살(하라스), 등살(필렛), 가마살(아가미 뒤쪽), 머리살(연어머리), 볼살, 꼬리살, 껍질, 연어알(이쿠라), 연어 이리(정소), 중골(뼈)',
      edible: '연어 등살·뱃살(회·초밥·훈제연어·스테이크), 연어머리·가마살 구이·조림, 연어알(이쿠라 덮밥·초밥), 연어 껍질 튀김, 중골 육수',
      craftable: '연어 정소 DNA(PDRN 피부 재생 화장품·의료 원료), 어피 콜라겐·가죽, 연어 오일(반려동물·건강 영양제)',
      care: '차가운 청정수(수온 8~15℃)와 높은 용존산소가 필수이며, 유어기는 담수·성어기는 해수 순환 양식장에서 고단백 사료를 급여한다.',
    },
    fantasy: {
      summary: '영수가 흐르는 폭포를 거슬러 오르며 황금빛 비늘을 얻는 회귀 영물 연어.',
      parts: '황금 뱃살·등살·가마살·황금 연어알(이쿠라)·정화 정소·빛나는 비늘',
      edible: '황금 연어회·연어알(체력·마력 회복 및 피부 재생 효과), 연어머리 보양탕',
      craftable: '마력 PDRN 진액(최상급 상처 재생 연고·미용 영약), 황금 비늘(방수 장신구)',
      care: '맑은 영수가 흐르는 시원한 계곡 수로·연못에서 기르면 알아서 번성한다.',
    },
  },
  {
    keywords: ['고등어', '물고기', '잉어', '금붕어', '광어', '우럭'],
    kind: 'animal',
    real: {
      summary: '유선형 몸매와 빠른 유영력을 지닌 대표 담수·해수 어류. 식량·관상·생태 유지에 중요한 역할을 한다.',
      parts: '등살(필렛), 뱃살, 지느러미살(광어 엔가와 등), 가마살, 머리(어두), 볼살, 꼬리, 껍질, 알(어란)·이리, 뼈·지느러미',
      edible: '부위별 어육(회·초밥·구이·조림·매운탕), 지느러미살·볼살·어두 특수부위, 어란, 어유(오메가-3), 액젓·어묵 원료',
      craftable: '어피(특수 가죽 공예), 비늘(천연 진주광택 안료·콜라겐), 어분(사료·고급 유기질 비료)',
      care: '어종에 맞는 수질(해수/담수), 수온, 여과기·산소 공급이 필수이며, 과다 급여를 피해 하루 1~2회 전용 사료를 준다.',
    },
    fantasy: {
      summary: '맑은 영수나 마력 해류에 서식하며 비늘이 보석처럼 빛나는 영물 어류(황금잉어·마력어).',
      parts: '마력 등살·뱃살·지느러미살·보석 비늘·수속성 마핵',
      edible: '마력 어육(마력 회복·민첩 강화 고급 회·구이), 마력 어유(회복 연고)',
      craftable: '보석 비늘(방수 장신구·수속성 방어구 코팅), 마력 지느러미(수영 속도 포션 재료), 수속성 마나석',
      care: '마력이 흐르는 넓은 연못이나 영수 수로에 방사해 키우며 수초와 정제 마력 사료를 급여한다.',
    },
  },
  {
    keywords: ['고래', '돌고래', '상어'],
    kind: 'animal',
    real: {
      summary: '광활한 대양을 회유하는 대형 해양 포유류 및 연골어류. 해양 생태계의 핵심 종이다.',
      parts: '고래(등살·뱃살/우네·꼬리살/오바케·수염판·피하지방/블러버·용연향) / 상어(지느러미/샥스핀·등살·뱃살·상어피/사메가와·이빨·연골·간유)',
      edible: '대부분 국제 보호종으로 포획·식용 금지 (일부 합법 어종 외 보호 대상)',
      craftable: '용연향(향유고래 자연 배출물 · 최고급 천연 향수 고정제), 상어 가죽(사메가와 · 전통 검자루 미끄럼 방지재)',
      care: '광대한 바다에 서식하는 야생동물로 일반 사육 불가. 해양 보호구역 보전이 원칙이다.',
    },
    fantasy: {
      summary: '구름 바다나 대양을 유영하며 성가 같은 울음소리로 폭풍을 잠재우는 성고래·천공고래.',
      parts: '성고래 수염판, 천공 지느러미, 빛나는 외피, 성고래 용연향, 거대 수속성 마핵',
      edible: '신성 보호종으로 식용 금기',
      craftable: '성고래 용연향(전설급 향료·정신 안정 아티팩트), 자연 탈락 수염·비늘(대형 선박 결계재)',
      care: '사육 대상이 아닌 대자연의 수호자. 맑은 대양과 영수가 흘러드는 성역 바다를 보전하면 선박을 호위해 준다.',
    },
  },
  {
    keywords: ['꿀벌', '벌'],
    kind: 'animal',
    real: {
      summary: '식물의 수분을 돕고 꿀과 밀랍을 생산하는 사회성 익충. 농업 생태계의 필수 존재다.',
      parts: '더듬이·겹눈·주둥이, 가슴·날개(2쌍), 뒷다리 꽃가루바구니, 복부(밀랍샘·꿀위·독침), 벌집(밀랍·프로폴리스·로열젤리)',
      edible: '벌꿀(아카시아꿀·잡화꿀), 로열젤리, 화분(꽃가루), 프로폴리스(건강기능식품)',
      craftable: '밀랍/비즈왁스(양초, 화장품, 가죽·목재 광택제, 방수포 코팅), 봉독(화장품·의료 연구)',
      care: '햇볕이 잘 들고 바람이 적은 꽃밭 근처에 벌통을 설치한다. 농약을 피하고 월동 먹이(설탕물·꿀)와 응애 방제를 관리한다.',
    },
    fantasy: {
      summary: '마력 꽃밭에서 마나 꿀을 채집하는 황금벌·정령벌. 여왕벌을 중심으로 정교한 마법 벌집을 짓는다.',
      parts: '황금 날개, 마력 꽃가루바구니, 밀랍샘, 마력 독침, 황금 벌집(마나꿀·로열젤리·프로폴리스)',
      edible: '마나 꿀(고급 회복·마력 보충 감미료), 황금 로열젤리(스탯·회복 영약 재료), 마력 프로폴리스(강력 해독·면역)',
      craftable: '마력 밀랍(마법 양초·봉인 왁스·방수 스크롤 코팅), 정제 봉독(마비·치료 약재)',
      care: '무궁화·라벤더·마나초 꽃밭 곁에 나무 벌통을 두면 알아서 번성하며, 여왕벌이 안정되도록 소음과 연기를 최소화한다.',
    },
  },
  {
    keywords: ['누에', '누에나방'],
    kind: 'animal',
    real: {
      summary: '뽕잎을 먹고 자라며 고치에서 최고급 천연 실크(비단실)를 뽑아내는 가축화 곤충.',
      parts: '유충(누에몸·견사선), 고치(명주실/생사), 번데기, 성충(누에나방), 알(잠종)',
      edible: '번데기(고단백 식용), 동결건조 누에 가루(혈당 관리 건강식품)',
      craftable: '명주실/실크(최고급 비단 원단·의류·의료용 봉합사), 실크 아미노산(화장품·헤어 제품)',
      care: '농약 없는 신선한 뽕잎을 매일 공급하고, 청결하고 통풍이 잘되는 24~26℃ 실내에서 습도와 개미·해충을 차단해 기른다.',
    },
    fantasy: {
      summary: '마력 뽕잎을 먹고 강철보다 질긴 마법 비단실을 자아내는 성누에·은실누에.',
      parts: '성누에 유충(마력 견사선), 은빛 마법 고치(마력 비단실), 마력 번데기',
      edible: '마력 번데기(소량 마력 회복 간식)',
      craftable: '마법 비단실(마법 저항 로브·방검 의복·강력한 마법 활시위·봉인 매듭)',
      care: '영수로 기른 마력 뽕잎을 급여하고 정숙한 온실 사육장에서 키우면 빛나는 은빛 고치를 맺는다.',
    },
  },

  // ─── 순수 판타지 동물 ────────────────────────────────────────────────────
  {
    keywords: ['드래곤', '용', '고룡', '비룡'],
    kind: 'animal',
    fantasy: {
      summary: '최정점의 지성·마력·비행 능력과 브레스를 지닌 신화급 환상종. 속성(화·빙·뇌·성·암 등)에 따라 생태가 다르다.',
      parts: '용린(비늘)·역린, 용각(뿔), 용아(이빨)·발톱, 날개막, 용골(뼈), 용근(힘줄), 드래곤 하트(심장·마핵), 용혈, 브레스 기관',
      edible: '일반인은 섭취 불가(강렬한 마력 독성). 초월자 전용으로 극소량 정제한 용육·용혈은 영구적 신체 강화 영약이 된다.',
      craftable: '용린·역린(신화급 방어구), 용골·용각·용아(최강 무기·지팡이), 드래곤 하트(EX급 동력핵·마나석), 날개막·용가죽',
      care: '사육 대상이 아닌 대등한 계약·교류 존재. 해츨링(유년기)의 경우 광대한 영역, 고순도 마나석, 깊은 신뢰가 필수다.',
    },
  },
  {
    keywords: ['와이번'],
    kind: 'animal',
    fantasy: {
      summary: '두 날개와 독침 꼬리를 지닌 중~상급 비룡종. 드래곤보다 지능은 낮지만 기동력과 공격성이 뛰어나다.',
      parts: '등심·다리살(육류), 비늘 가죽, 날개막, 꼬리 독침·독선, 송곳니·발톱, 마핵',
      edible: '독선을 완전히 제거한 와이번 등심·다리 육류는 고단백 전투 식량으로 쓰인다.',
      craftable: '와이번 가죽(경량 비행 갑옷·망토), 날개막(방수 글라이더·천막), 독침(고급 독약·해독제 원료), A~B급 마나석',
      care: '고산 절벽 둥지에서 부화한 어린 개체만 조련 가능. 대량의 육류와 공중 비행 훈련, 강력한 조련사의 카리스마가 필요하다.',
    },
  },
  {
    keywords: ['그리핀', '그리폰'],
    kind: 'animal',
    fantasy: {
      summary: '독수리의 머리와 날개, 사자의 몸을 지닌 고귀한 하늘의 수호수. 왕실 기사단의 최상급 기수로 활약한다.',
      parts: '독수리 머리(갈고리 부리·천리안), 황금 날개(칼깃·솜털), 사자 상체·뒷다리, 앞발톱·뒷발톱, 꼬리, 바람 마핵',
      edible: '고귀한 파트너 수호수로 식용하지 않는다.',
      craftable: '자연 탈락 황금 깃털(신속·비행 아티팩트·마법 깃펜), 부리·발톱(자연 탈락 시 부적)',
      care: '높은 탑·절벽형 둥지와 넓은 비행장, 신선한 고급 육류를 제공해야 한다. 자존심이 강해 예의와 신뢰로 길들인다.',
    },
  },
  {
    keywords: ['유니콘'],
    kind: 'animal',
    fantasy: {
      summary: '이마에 나선형 순백의 뿔을 지닌 성스러운 환상종. 모든 독과 저주를 정화하는 능력을 지닌다.',
      parts: '나선형 순백 뿔(정화각), 은빛 갈기·꼬리털(말총), 순백 모피, 성스러운 발굽, 정화 마핵',
      edible: '성수로서 사냥·식용 절대 금기',
      craftable: '자연 탈락 갈기·꼬리털(최상급 지팡이 심재·정화 로브), 뿔 가루(자연 탈락 시 만능 해독제·정화 영약)',
      care: '오염 없는 성역 숲과 맑은 영수가 필수. 순수한 마음을 지닌 자에게만 곁을 허락하며 약초와 과일을 즐겨 먹는다.',
    },
  },
  {
    keywords: ['페가수스'],
    kind: 'animal',
    fantasy: {
      summary: '순백의 거대한 날개를 지닌 천마(天馬). 구름 위를 달리며 폭풍 속에서도 안정적으로 비행한다.',
      parts: '순백 날개(칼깃·솜털), 갈기·꼬리털(말총), 천마 발굽, 질풍 근육·힘줄, 바람 마핵',
      edible: '식용 불가 (신성 기수)',
      craftable: '자연 탈락 날개 깃털(비행 부적·경량화 마법 촉매), 마력 말총(성스러운 악기 현·활시위)',
      care: '고지대 초원과 개방된 하늘, 최상급 귀리·과일·맑은 샘물이 필요하며 신뢰를 쌓은 기수만 태운다.',
    },
  },
  {
    keywords: ['피닉스', '불사조', '봉황'],
    kind: 'animal',
    fantasy: {
      summary: '재에서 영원히 부활하는 태양과 불꽃의 신수. 눈물에는 치명상을 되살리는 기적의 치유력이 깃든다.',
      parts: '불꽃 날개(화염 깃털·꼬리깃), 볏, 부리·발톱, 치유의 눈물샘, 환생의 재, 태양 마핵',
      edible: '신수로서 섭취 절대 금기. 피닉스의 눈물 한 방울만 기적의 만병통치 영약으로 쓰인다.',
      craftable: '자연 탈락 불꽃 깃털(최고급 지팡이 심재·화염 면역 망토·영구 발열석), 환생의 재(고급 연금 촉매)',
      care: '화산 정상이나 태양빛이 가득한 높은 성역 둥지. 불꽃 열매와 고순도 마나를 머금고 스스로 살아간다.',
    },
  },
  {
    keywords: ['슬라임'],
    kind: 'animal',
    fantasy: {
      summary: '반투명 젤리 형태의 하급~특수 마수. 섭취한 물질의 성질을 흡수·분해해 다양한 속성 아종으로 진화한다.',
      parts: '외피막(점액막), 반투명 젤리 체액(점액), 소화공포, 중심 마핵(마나석)',
      edible: '정제된 청정 슬라임 젤리(과일·약초만 먹여 기른 식용종 한정 · 디저트·회복 젤리 재료)',
      craftable: '슬라임 점액(보습 연고·접착제·윤활유·포션 안정제), 마핵/F~D급 마나석, 폐기물 분해 정화',
      care: '습기가 유지되는 유리 수조나 통에서 과일 껍질·약초·물만 주면 쉽게 번식한다. 산성·독성 개체는 내산성 용기에 격리한다.',
    },
  },
  {
    keywords: ['크라켄'],
    kind: 'animal',
    fantasy: {
      summary: '심해에서 대형 선박마저 통째로 휘감는 신화급 거대 두족류 마수.',
      parts: '초대형 외투막(몸통), 거대 촉수·강화 빨판, 심해 지느러미, 강철 키틴 부리, 심해 먹물주머니, 초대형 연갑, 심해 수속성 마핵',
      edible: '최상급 해산물 요리로 쓰이는 크라켄 다리 살(엄청난 스태미나·수속성 마력 보충)',
      craftable: '심해 흑먹물(S급 마법진·저주/봉인 잉크), 강인한 촉수 가죽(방수·물리 저항 갑옷), S~SS급 수속성 마나석',
      care: '성체는 사육 불가. 극히 드물게 유체를 대형 마력 수조·해저 결계에서 기를 경우 대량의 어류와 수속성 마나석이 필요하다.',
    },
  },
  {
    keywords: ['구미호'],
    kind: 'animal',
    fantasy: {
      summary: '아홉 개의 꼬리와 천년의 영력을 지닌 지성 영물. 둔갑술·환술·여우불을 자유자재로 다룬다.',
      parts: '영안(눈), 여우귀, 아홉 꼬리(영모), 여우구슬(천년 영핵), 여우불 기운',
      edible: '지성 영물로 식용 불가',
      craftable: '자연 탈락 영모(최상급 환술·결계 부적), 여우구슬(지혜와 마력을 증폭하는 신물)',
      care: '사육 대상이 아닌 계약·동반자. 맑은 영수와 맛있는 음식, 진심 어린 신뢰와 약속 준수가 가장 중요하다.',
    },
  },
  {
    keywords: ['정령', '페어리', '요정'],
    kind: 'animal',
    fantasy: {
      summary: '자연의 원소(물·불·바람·땅·빛·숲)가 응축되어 태어난 영적 존재. 식물의 성장과 마법 증폭을 돕는다.',
      parts: '반투명 빛날개, 정령 인분(가루), 원소 결정체(정령석·핵), 영체 오라',
      edible: '섭취 불가 (정령계 존재)',
      craftable: '정령의 가루/인분(비행·치유·발광 포션 촉매), 정령석(속성 마법 증폭 아티팩트)',
      care: '깨끗한 자연 환경, 꽃밭, 맑은 영수, 달콤한 과일꿀과 즐거운 음악을 좋아하며 오염된 기운을 멀리한다.',
    },
  },

  // ─── 현실 + 판타지 공존 식물 ──────────────────────────────────────────────
  {
    keywords: ['무궁화'],
    kind: 'plant',
    real: {
      summary: '여름부터 가을까지 매일 새로운 꽃을 피우고 지는 생명력 강한 낙엽 관목. 한국의 국화다.',
      parts: '꽃잎, 꽃받침·수술, 어린잎·성숙잎, 줄기·수피(껍질), 뿌리껍질(목근피), 씨앗(목근자)',
      edible: '무궁화 꽃잎·어린잎(무궁화꽃차·무궁화잎차·무궁화꽃잼·무궁화꽃청·무궁화주·식초·화전 재료)',
      craftable: '껍질 섬유(전통 제지·끈), 뿌리껍질/목근피(전통 한방 피부 약재), 씨앗(목근자 약재), 꽃잎 천연 염료·향료·화장품 추출물',
      care: '햇빛이 잘 들고 배수가 좋은 양지 토양에 심는다. 내한성과 생명력이 강하며 봄철 가지치기와 진딧물 방제만 챙기면 잘 자란다.',
    },
    fantasy: {
      summary: '시들지 않는 무한한 재생의 마력을 품은 영원화(永遠花) 무궁화. 영수 곁에서 피면 정화 광채를 띤다.',
      parts: '영원화 꽃잎, 정화 어린잎, 성목 줄기·수피, 목근피(뿌리껍질), 마력 씨앗',
      edible: '성화 무궁화차·꽃청·꽃잼(체력·마력 지속 재생, 피로·상태이상 완화), 무궁화 화주(고급 버프 주류)',
      craftable: '목근피 정화 약재(고급 치유 연고·해독 포션 원료), 영원화 꽃잎 염료(마법 저항 의복 염색), 지팡이 장식 촉매',
      care: '햇살이 풍부한 정원에 심고 영수를 주 1~2회 주면 사계절 내내 마력이 깃든 꽃이 끊임없이 피어난다.',
    },
  },
  {
    keywords: ['고추', '청양고추', '홍고추'],
    kind: 'plant',
    real: {
      summary: '캡사이신 성분이 풍부해 강렬한 매운맛과 비타민 C를 지닌 대표 향신·채소 작물.',
      parts: '과육(풋고추·홍고추), 태좌(흰 심지 · 캡사이신 집중), 고추씨, 고춧잎, 꼭지, 줄기·뿌리',
      edible: '풋고추·홍고추, 고춧가루, 고추장, 고추기름(라유), 고추잼·고추차·고춧잎차·고추주, 고춧잎 나물·장아찌',
      craftable: '태좌·씨 캡사이신 추출물(온열 파스·진통 연고 원료, 천연 해충 기피제, 호신용 스프레이), 천연 적색 색소',
      care: '햇볕이 충분하고 배수가 좋은 비옥한 밭에 봄철 모종을 심는다. 지주대를 세워 쓰러짐을 막고 탄저병 예방과 적정 관수를 유지한다.',
    },
    fantasy: {
      summary: '화염 마력이 응축된 화염 고추(플레임 페퍼). 한 알만 먹어도 극한의 추위를 견딜 열기가 솟구친다.',
      parts: '화염 과육, 고농축 화염 태좌·씨, 화염 고춧잎, 꼭지',
      edible: '화염 고추장·고추기름·고추잼(냉기 면역·공격력 상승 요리), 캡사이신 침출주(혹한 돌파용 특수 주류)',
      craftable: '고농축 화염 캡사이신(발열 파스·화속성 폭탄 촉매·해충 완전 차단 훈증제), 화염 적색 염료',
      care: '따뜻하고 햇볕이 강한 화산토·비옥 밭에서 키우며 물 빠짐을 철저히 관리한다. 수확 시 화상 방지 장갑을 착용하는 것이 안전하다.',
    },
  },
  {
    keywords: ['벼', '쌀', '현미', '찹쌀'],
    kind: 'plant',
    real: {
      summary: '아시아 및 세계 인류의 핵심 주식 곡물을 생산하는 화본과 작물.',
      parts: '알곡(백미·현미·쌀눈/배아), 쌀겨(미강), 왕겨(겉껍질), 볏짚(줄기·잎), 벼뿌리',
      edible: '백미·현미·찹쌀(밥·죽·떡·쌀국수), 누룽지·현미차, 쌀조청·물엿·쌀잼·식초, 막걸리·동동주·청주·소주 양조 원료, 미강유',
      craftable: '볏짚(가축 사료, 초가·짚신·새끼줄·퇴비), 왕겨(훈탄·배양토·단열재), 쌀겨(천연 세안제·비누), 쌀전분 풀',
      care: '일조량이 풍부하고 관개수가 확보된 논에서 봄 모내기 후 물 관리·잡초 방제를 거쳐 가을 황금빛으로 익었을 때 수확·탈곡한다.',
    },
    fantasy: {
      summary: '풍요의 마력을 머금어 한 공기만으로 하루의 마력과 기력을 채워 주는 황금벼·영미(靈米).',
      parts: '황금 알곡(영미·마력 쌀눈), 황금 쌀겨(미강), 왕겨, 황금 볏짚',
      edible: '영미밥·쌀조청·라이스밀크(체력·마력 동시 회복), 신주 막걸리·청주(버프·피로 완전 회복 주류)',
      craftable: '황금 볏짚(결계 금줄·축복 공예·고급 마력 가축 사료), 영미 쌀겨(피부 재생 고급 비누)',
      care: '영수가 흘러드는 비옥한 계단식 논에서 재배하면 병충해 없이 굵은 황금 이삭이 맺힌다.',
    },
  },
  {
    keywords: ['밀', '보리', '귀리'],
    kind: 'plant',
    real: {
      summary: '빵·면·맥주·사료의 근간이 되는 대표 맥류 곡물.',
      parts: '이삭(알곡 · 배유·배아/밀눈·밀기울/껍질), 까끄라기, 줄기·잎(밀짚·보릿짚), 뿌리',
      edible: '밀가루(빵·케이크·쿠키·면·만두피·부침가루), 보리차·보리밥·엿기름(식혜·조청 원료), 맥주·위스키 맥아, 오트밀',
      craftable: '밀짚·보릿짚(밀짚모자, 바구니 공예, 가축 깔짚·사료, 퇴비), 글루텐·전분 접착제',
      care: '배수가 잘되는 넓은 밭에 가을 또는 봄에 파종한다. 서늘한 기후에서도 잘 자라며 이삭이 노랗게 여물면 건조해 수확한다.',
    },
    fantasy: {
      summary: '황금빛 이삭이 바람에 흔들리며 풍요의 기운을 퍼뜨리는 태양밀·마력 보리.',
      parts: '황금 이삭(마력 알곡·밀눈·밀기울), 태양 밀짚(줄기)',
      edible: '마력 빵·비스킷(장기 원정용 고열량·부패 방지 식량), 황금 맥아(고급 마력 맥주·위스키 원료)',
      craftable: '태양 밀짚(햇빛·더위 차단 마법 밀짚모자, 축복 공예품), 마력 전분(스크롤 접합 풀)',
      care: '햇살이 탁 트인 서쪽 대농지에 파종하면 빠르게 성장해 연 2회 수확도 가능하다.',
    },
  },
  {
    keywords: ['장미'],
    kind: 'plant',
    real: {
      summary: '화려한 꽃잎과 매혹적인 향기, 날카로운 가시를 지닌 관상·향료용 화목.',
      parts: '꽃잎, 꽃받침·수술, 로즈힙(열매·씨앗), 잎, 가시, 줄기·가지, 뿌리',
      edible: '식용 장미 꽃잎(장미차·로즈시럽·장미잼·로즈워터·디저트 장식), 로즈힙 열매(비타민 C 풍부한 허브차)',
      craftable: '로즈 에센셜 오일(최고급 향수·화장품·아로마테라피), 천연 붉은·분홍 염료, 포푸리·드라이플라워',
      care: '하루 6시간 이상 햇빛과 통풍이 좋은 비옥한 토양에 심는다. 물은 뿌리 쪽에 주고, 진딧물·흑점병 예방과 겨울 전정을 실시한다.',
    },
    fantasy: {
      summary: '가시에 매혹·수면의 마력이 깃들고 꽃잎에서 은은한 마력 향기가 흐르는 마장미·수정장미.',
      parts: '수정 꽃잎, 마력 로즈힙, 강철·마비 가시, 잎·줄기',
      edible: '마장미 로즈티·시럽(매력 상승·정신 안정·피로 회복), 마력 로즈힙(고급 회복 차)',
      craftable: '마력 로즈 오일(매혹·진정 향수 및 고급 포션 향료), 강철 가시(마비 침·결계 울타리), 고급 마법 염료',
      care: '영양 풍부한 정원 흙에 심고 아침 이슬과 영수를 주면 꽃잎이 보석처럼 빛난다. 수확 시 가죽 장갑을 착용한다.',
    },
  },
  {
    keywords: ['연꽃', '수련'],
    kind: 'plant',
    real: {
      summary: '진흙 속에서도 청정한 꽃을 피우는 다년생 수생 식물. 뿌리부터 씨앗까지 버릴 곳이 없다.',
      parts: '연꽃잎, 연밥(꽃턱), 연자육(씨앗·연자심), 연잎, 연줄기(연사 섬유), 연근(뿌리줄기)',
      edible: '연근(조림·튀김·차), 연잎(연잎밥·연잎차), 연자육(연꽃 씨앗 · 약선 요리·차), 연꽃잎(연꽃차)',
      craftable: '연잎 천연 포장재(향균·방수), 연근 줄기 섬유(고급 연사 직물), 한방 지혈·진정 약재',
      care: '햇빛이 잘 드는 수심 20~50cm 연못이나 대형 수련 화분의 진흙 바닥에 뿌리줄기를 심고 수질을 관리한다.',
    },
    fantasy: {
      summary: '영수 위에 피어나 주변의 독기와 저주를 맑게 씻어 내는 정화연(淨化蓮)·천년연꽃.',
      parts: '정화 연꽃잎, 영수 이슬, 정화 연자육, 방수 연잎, 연사 줄기, 마력 연근',
      edible: '정화 연꽃차·연자육(독소 중화, 정신 맑힘, 내공·마력 순도 상승), 마력 연근',
      craftable: '정화 연잎(포션·성수 보관용 방수 포장), 연꽃 이슬(최상급 해독제·안약 원료), 연사 비단',
      care: '영수나 맑은 성수 연못에 띄워 두면 스스로 뿌리를 내리고 수질을 최상으로 유지하며 개화한다.',
    },
  },
  {
    keywords: ['인삼', '산삼', '홍삼'],
    kind: 'plant',
    real: {
      summary: '사포닌(진세노사이드)이 풍부해 면역력 증진과 원기 회복에 탁월한 대표 약용 뿌리식물.',
      parts: '뇌두(뿌리 머리), 동체(몸통 뿌리), 지근(곁뿌리), 세근(잔뿌리/미삼), 줄기, 잎, 진생베리(열매·씨앗)',
      edible: '수삼·홍삼·백삼(삼계탕, 인삼차, 인삼정과, 인삼주, 홍삼액·진액)',
      craftable: '한방 보양 약재·화장품 항노화 추출물, 건강기능식품 원료',
      care: '반그늘(차광막)과 서늘하고 배수가 뛰어난 부엽토에서 4~6년간 정성껏 재배한다. 연작을 피하고 습해·병해를 철저히 막는다.',
    },
    fantasy: {
      summary: '수백 년간 대지의 정기를 빨아들인 천년삼·영삼(靈蔘). 극한의 수령에 이르면 스스로 땅속을 이동한다.',
      parts: '영삼 뇌두, 정기 동체(몸통), 지근·세근(잔뿌리), 영삼 잎, 진생베리(영과)',
      edible: '생식 또는 영삼탕·영삼주(치명상 회복, 마력량 영구 증가, 수명 연장 최상급 영약)',
      craftable: 'S~SSS급 영약·회춘 포션 핵심 주재료, 마력 순환 개선 환약',
      care: '마력이 짙은 깊은 숲 반그늘 부엽토에서 영수로 가꾼다. 수확 시 뿌리가 다치지 않게 나무 도구를 사용한다.',
    },
  },
  {
    keywords: ['소나무', '참나무', '자작나무', '대나무', '나무'],
    kind: 'plant',
    real: {
      summary: '목재·열매·수액·잎까지 생활과 건축 전반에 쓰이는 유용한 수목류.',
      parts: '잎(솔잎·활엽), 꽃·꽃가루(송화가루), 열매·종자(잣·도토리·솔방울), 잔가지, 줄기(심재·변재), 수피(나무껍질), 수액·송진, 뿌리(죽순 포함)',
      edible: '솔잎(솔잎차·송편 향), 잣·도토리(묵·식재료), 죽순(요리), 자작나무 수액(음료)',
      craftable: '건축·가구용 목재, 펄프·종이, 송진(접착제·방수제·현악기 송진), 대나무 공예(활·바구니·악기), 숯·장작',
      care: '햇빛과 배수가 좋은 토양에 식재한다. 초기 2~3년만 잡초와 가뭄을 관리하면 뿌리가 깊어져 스스로 울창하게 자란다.',
    },
    fantasy: {
      summary: '마력을 머금어 단단함과 전도성이 뛰어난 마목(魔木)·정령수 계열 수목.',
      parts: '정령 잎, 마력 열매·종자, 마목 심재·변재(목재), 수피, 정령 수액·마력 송진, 뿌리',
      edible: '정령 수액(마력 회복 음료), 마력 잣·도토리·죽순(고급 전투 식량)',
      craftable: '지팡이·활·마도선박용 최고급 목재, 마력 송진(아티팩트 접착·코팅제), 마법 종이 펄프, 고화력 마력 숯',
      care: '숲 구역의 마력 토양에 심고 주기적으로 정령의 가루나 영수를 주면 단단하고 빛나는 고급 목재로 성장한다.',
    },
  },
  {
    keywords: ['버섯', '표고버섯', '송이버섯', '영지버섯'],
    kind: 'plant',
    real: {
      summary: '숲의 습하고 서늘한 그늘에서 유기물을 분해하며 자라는 균류. 감칠맛과 약리 성분이 풍부하다.',
      parts: '갓(자실체 상단), 주름살(포자층), 대(줄기·밑동), 포자, 균사체',
      edible: '식용 버섯(표고·송이·느타리·팽이 · 구이·전골·육수·건조 보존식품), 영지버섯 차(약용)',
      craftable: '천연 조미료 분말, 한방 면역 약재, 균사체 가죽·친환경 포장재, 천연 염료',
      care: '직사광선을 피한 서늘하고 습도 높은 공간(배지·참나무 원목)에서 환기와 수분 분무를 유지해 재배한다. 독버섯 혼입에 주의.',
    },
    fantasy: {
      summary: '어두운 숲이나 동굴에서 푸른빛·보랏빛으로 발광하는 발광버섯·마력버섯.',
      parts: '발광 갓, 주름살, 마력 대(줄기), 발광 포자, 마력 균사체',
      edible: '정제 발광버섯(야간 시야 확보·마력 회복 요리), 영지 마력차(독성 종은 절대 섭취 금지)',
      craftable: '영구 발광 가루(동굴 조명·마법 잉크), 포자 연막·수면/해독 포션 원료, 마력 균사체 가죽',
      care: '그늘진 숲 바닥이나 습한 지하 재배실에서 마력이 스민 원목 배지에 종균을 접종해 수확한다.',
    },
  },
  {
    keywords: ['라벤더', '허브', '약초', '민트', '로즈마리'],
    kind: 'plant',
    real: {
      summary: '향기로운 정유와 약리 성분을 지닌 허브·약용 식물. 요리·차·아로마·의약에 폭넓게 쓰인다.',
      parts: '꽃봉오리·꽃이삭, 잎(정유선), 줄기, 씨앗, 뿌리',
      edible: '허브티(심신 안정·소화 촉진), 육류·생선 잡내 제거 향신료, 시럽·디저트 토핑',
      craftable: '에센셜 오일(향수·입욕제·수면 보조), 천연 방충제, 비누·연고·화장품 원료, 포푸리',
      care: '햇빛이 잘 들고 배수가 뛰어난 사질토에 심는다. 과습을 피하고 겉흙이 마르면 물을 주며 잎을 수시로 수확하면 풍성해진다.',
    },
    fantasy: {
      summary: '치유·해독·정신 안정 마력이 깃든 치유초·마력 허브. 모든 연금술과 포션의 기초가 된다.',
      parts: '마력 꽃봉오리, 치유 잎(정유선), 줄기, 마력 씨앗·뿌리',
      edible: '마력 허브차(정신력·마력 회복, 저주·불안 진정), 고급 약선 향신료',
      craftable: '하급~상급 회복 포션·해독제·치유 연고 주원료, 정화 향료, 마수 기피 훈증제',
      care: '통풍과 일조가 좋은 꽃밭·약초원에서 영수를 희석해 물주면 약효와 순도가 배가된다.',
    },
  },
  {
    keywords: ['사과', '포도', '딸기', '복숭아', '배', '귤', '오렌지', '레몬'],
    kind: 'plant',
    real: {
      summary: '풍부한 과즙과 비타민·당분을 지닌 대표 과수·과일 작물.',
      parts: '과육, 과피(껍질), 과즙, 과심·씨앗, 꼭지, 꽃·잎, 과수 가지·목재',
      edible: '생과일, 주스·에이드·스무디, 잼·과일청·시럽, 과실주(와인·사이다·담금주), 식초, 건과일·파이 재료',
      craftable: '과피 에센셜 오일(천연 향료·세정제), 과수 목재(훈연 칩·소품 공예), 천연 염료·펙틴 추출',
      care: '햇빛이 잘 들고 배수 좋은 과수원·밭에 심어 가지치기·적과·병해충 방제와 적절한 수분 공급으로 당도를 높인다.',
    },
    fantasy: {
      summary: '마력 햇살을 머금어 황금빛 과즙이 흐르는 마력 과실(황금사과·성포도·마력딸기).',
      parts: '황금 과육, 마력 과즙·과피, 마력 씨앗, 과수 목재·잎',
      edible: '생과·마력 주스·잼·청(체력·마력 즉시 회복, 활력 증진), 전설급 마력 와인·과실주 원료',
      craftable: '마력 과즙 에센스(고급 향수·포션 감미 촉매), 과수 목재(고급 지팡이·훈연재)',
      care: '비옥한 과수원에서 영수로 가꾸고 정령이나 꿀벌이 수분을 도우면 최상급 마력 과실이 열린다.',
    },
  },

  // ─── 순수 판타지 식물 ────────────────────────────────────────────────────
  {
    keywords: ['세계수', '엘더트리', '성수목'],
    kind: 'plant',
    fantasy: {
      summary: '대지와 하늘을 잇고 세계 전체에 맑은 마력을 순환시키는 신화급 거목. 영수의 한가운데 뿌리내린다.',
      parts: '세계수 잎, 아침 이슬, 세계수 열매, 성목 가지·수피, 신성 수액, 대지 뿌리',
      edible: '세계수의 열매·아침 이슬(불로·완전 치유·마력 근원 각성 — 극히 드물게 자발적으로 내어줄 때만 섭취 가능)',
      craftable: '자연 탈락 가지(신화급 지팡이·성유물), 세계수 잎(만능 해독·결계 부적), 수액(EX급 엘릭서 원료)',
      care: '인위가 아닌 신성한 영수와 자연의 조화로 스스로 성장한다. 성역의 오염을 막고 경외심으로 수호해야 한다.',
    },
  },
  {
    keywords: ['만드라고라', '만드레이크'],
    kind: 'plant',
    fantasy: {
      summary: '뿌리가 사람 형상을 닮은 희귀 마법 약초. 땅에서 뽑힐 때 정신을 뒤흔드는 치명적 비명(음파)을 지른다.',
      parts: '인형 뿌리(머리·몸통·잔뿌리), 잎, 보랏빛 꽃, 작은 열매, 수액',
      edible: '고도의 연금 정제 과정을 거친 추출물만 석화 해제·치명상 치유 영약으로 사용 (생식 시 강한 환각·독성)',
      craftable: '석화 해제제·최상급 재생 포션·영혼 안정제 핵심 원료, 저주 해제 촉매',
      care: '습하고 마력이 짙은 반그늘 약초원에 심는다. 수확 시 반드시 방음 귀마개나 침묵 결계를 펼친 뒤 뽑아야 안전하다.',
    },
  },
  {
    keywords: ['월광초', '월광화', '달빛꽃'],
    kind: 'plant',
    fantasy: {
      summary: '보름달 빛을 받을 때만 은백색으로 투명하게 피어나는 야행성 마법 약초.',
      parts: '은백색 꽃잎, 달빛 이슬, 은빛 잎·줄기, 씨앗, 뿌리',
      edible: '월광차·이슬 정제액(마력 회복, 정신 집중력 극대화, 불면·악몽 치유)',
      craftable: '마력 회복 포션·투명화 약물·정신 보호 아티팩트 원료, 은빛 야광 염료',
      care: '낮에는 서늘한 그늘을 유지하고 밤에는 달빛이 온전히 닿는 트인 화단에서 맑은 밤이슬·영수로 가꾼다.',
    },
  },
  {
    keywords: ['마나초', '마력초'],
    kind: 'plant',
    fantasy: {
      summary: '대기 중의 마나를 잎에 응축해 푸른빛으로 은은히 빛나는 대표 마법 약초. 마력 목축과 연금술의 기본 자원이다.',
      parts: '마나 응축 잎, 푸른 꽃잎, 줄기, 씨앗, 뿌리',
      edible: '마나초 차·샐러드(소량 마력 즉시 보충, 마력 가축 최애 사료)',
      craftable: '기본 마나 포션 주재료, 마법 잉크·마력 실 염료, 저급 마나석 정제 보조 촉매',
      care: '마력이 흐르는 밭이나 영수 인근에 씨를 뿌리면 잡초처럼 잘 자란다. 개화 직전 마력 농도가 가장 높을 때 수확한다.',
    },
  },
  {
    keywords: ['빙설화', '설화', '서리꽃'],
    kind: 'plant',
    fantasy: {
      summary: '만년설과 빙하에서만 얼음 결정처럼 피어나는 극한지 마법 꽃.',
      parts: '얼음 결정 꽃잎, 서리 수술, 냉기 줄기·잎, 설화 뿌리',
      edible: '빙설차(화독 제거, 극한의 더위·화염 저항 일시 부여)',
      craftable: '냉기 포션·화상 특효 영약·빙속성 마법 촉매, 영구 냉각 보관함 소재',
      care: '영하의 설원이나 냉기 결계가 쳐진 화단에서 키워야 시들지 않는다. 채집 시 냉기 보존함에 즉시 담는다.',
    },
  },
];

// ============================================================================
// 로컬 사전 검색 + 무료 위키백과/위키낱말사전 폴백 (현실 & 판타지 동시 생성)
// ============================================================================

const WIKI_CREATURE_CACHE = new Map<string, CreatureAutoFillResult | null>();

function findLocalCreaturePreset(rawTitle: string): CreaturePresetEntry | null {
  const clean = rawTitle.trim().toLowerCase();
  if (!clean) return null;

  // 1) 정확 일치
  for (const p of CREATURE_PRESETS) {
    if (p.keywords.some((kw) => kw.toLowerCase() === clean)) return p;
  }
  // 2) 공백/괄호 토큰 정확 일치
  const tokens = clean.split(/[\s,/()·\-_]+/).filter(Boolean);
  for (const token of tokens) {
    for (const p of CREATURE_PRESETS) {
      if (p.keywords.some((kw) => kw.toLowerCase() === token)) return p;
    }
  }
  // 3) 2글자 이상 긴 키워드 포함 매칭
  let best: CreaturePresetEntry | null = null;
  let bestLen = 0;
  for (const p of CREATURE_PRESETS) {
    for (const kw of p.keywords) {
      const lkw = kw.toLowerCase();
      if (lkw.length >= 2 && clean.includes(lkw) && lkw.length > bestLen) {
        bestLen = lkw.length;
        best = p;
      }
    }
  }
  return best;
}

export function inferLocalCreatureProfile(rawTitle: string): CreatureAutoFillResult | null {
  const preset = findLocalCreaturePreset(rawTitle);
  if (!preset) return null;

  const hasReal = Boolean(preset.real);
  const hasFantasy = Boolean(preset.fantasy);
  const realDesc =
    preset.kind === 'plant' && preset.real
      ? formatCreatureDescription(preset.kind, 'real', preset.real)
      : null;
  const fantasyDesc =
    preset.kind === 'plant' && preset.fantasy
      ? formatCreatureDescription(preset.kind, 'fantasy', preset.fantasy)
      : null;

  return {
    kind: preset.kind,
    habitats: inferCreatureHabitats(rawTitle),
    defaultRealm: hasReal ? 'real' : 'fantasy',
    hasBothRealms: hasReal && hasFantasy,
    realDescription: realDesc,
    fantasyDescription: fantasyDesc,
    source: 'local',
  };
}

function trimConcise(text: string, maxLen = 150): string {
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

function buildDynamicDescriptionsFromWiki(
  title: string,
  extract: string,
  categories: string[]
): CreatureAutoFillResult {
  const combined = `${title} ${categories.join(' ')} ${extract}`.toLowerCase();

  const isPlant =
    /식물|꽃|나무|풀|채소|과일|곡물|버섯|균류|이끼|해조|속씨식물|겉씨식물|관목|교목|허브|약초/.test(
      combined
    ) && !/포유류|조류|어류|파충류|양서류|곤충|갑각류|연체동물|동물계/.test(combined);
  const kind: CreatureKind = isPlant ? 'plant' : 'animal';

  const isPureFantasy =
    /전설의 생물|신화의 생물|상상의 동물|가공의 생물|판타지|요괴|괴물|신수|환상종|드래곤|몬스터/.test(
      combined
    );

  const summary = trimConcise(extract);

  if (isPureFantasy) {
    const fantasyFields: CreatureProfileFields =
      kind === 'animal'
        ? {
            summary,
            parts: '두부(뿔·송곳니·부리), 외피(비늘·모피·깃털), 날개·지느러미, 사지·발톱·힘줄, 내장·혈액, 속성 마핵(마나석)',
            edible: '일반적인 식용 대상이 아니거나, 특수 정제를 거친 부위만 고위 보양·각성 재료로 제한적으로 활용된다.',
            craftable: '고유 비늘·털·뿔·깃털·마핵(마나석) 등은 마법 장비, 아티팩트, 포션 촉매로 가공된다.',
            care: '야생·신성 개체는 일반 사육이 어려우며, 유년기 계약이나 전용 성역·마력 먹이 공급 및 결계 관리가 필요하다.',
          }
        : {
            summary,
            parts: '마력 꽃잎·꽃받침, 잎, 줄기·수피, 열매·씨앗, 뿌리, 마력 수액·이슬',
            edible: '정제된 열매·잎·수액은 마력 회복·치유·버프용 비약이나 특수 차 재료로 활용된다. (미정제 독성 주의)',
            craftable: '줄기·목재·꽃잎·뿌리는 포션 주원료, 마법 촉매, 지팡이·부적·마법 염료로 가공된다.',
            care: '마력이 흐르는 전용 토양·화단에서 영수나 마력수를 주며 속성 환경에 맞춰 재배한다.',
          };

    return {
      kind,
      habitats: inferCreatureHabitats(title, `${categories.join(' ')} ${extract}`),
      defaultRealm: 'fantasy',
      hasBothRealms: false,
      realDescription: null,
      fantasyDescription:
        kind === 'plant' ? formatCreatureDescription(kind, 'fantasy', fantasyFields) : null,
      source: 'wiki',
    };
  }

  // 현실 생명체 → 현실 버전 + 판타지 마력 아종 버전 둘 다 자동 구성 (생물군별 기본 세부 부위 포함!)
  const isCephalopod = /두족류|오징어|문어|낙지|주꾸미/.test(combined);
  const isCrustacean = /갑각류|새우|게|랍스터|가재/.test(combined);
  const isAquatic = /어류|바다|해양|물고기|민물|수생|갑각류|연체동물|고래|조개|새우|게/.test(combined);
  const isBird = /조류|새|맹금|오리|닭|비둘기|기러기/.test(combined);
  const isEdibleHint = /식용|요리|채소|과일|곡물|가축|양식|어획|재배|식재료|열매|허브|약초/.test(combined);

  const inferredRealParts =
    kind === 'animal'
      ? isCephalopod
        ? '몸통살(외투막), 다리(완족·촉완), 지느러미(귀), 껍질(표피), 입(부리·근육), 연골, 먹물주머니, 내장, 알·이리'
        : isCrustacean
          ? '몸통살(꼬리살), 집게발·다리살, 내장(장), 알, 껍질(갑각 · 키틴·육수)'
          : isAquatic
            ? '등살(필렛), 뱃살, 가마살, 지느러미살, 머리(어두)·볼살, 꼬리살, 껍질, 알(어란)·이리, 뼈·비늘'
            : isBird
              ? '가슴살, 안심, 다리(북채·넓적다리), 날개(윙·봉), 목살, 발, 근위·염통·간, 껍질, 깃털·알'
              : '안심, 등심, 목심, 앞다리, 뒷다리(우둔·사태), 갈비, 뱃살, 특수부위(내장·뼈·꼬리), 가죽·털·뿔'
      : '꽃잎·꽃받침, 어린잎·성숙잎, 줄기·가지, 수피(껍질), 열매(과육·과피), 씨앗(종자), 뿌리(근피), 수액';

  const realFields: CreatureProfileFields =
    kind === 'animal'
      ? {
          summary,
          parts: inferredRealParts,
          edible: isEdibleHint
            ? `${title}의 가식 부위(육류·어육·알·유제품 등 해당 종의 일반 식재료로 활용)`
            : '일반적으로 식용하지 않는 야생·관상·반려 개체 (보호종 여부 확인 필요)',
          craftable: isAquatic
            ? '비늘·껍질·어유·콜라겐 등 수산 가공 원료 및 공예 소재'
            : isBird
              ? '자연 탈락 깃털(충전재·장식·공예), 분뇨 퇴비'
              : '가죽·털·뿔·뼈·기름 등 천연 가공 소재 (법적 보호종은 채취 금지)',
          care: isAquatic
            ? '적정 수온·염도(담수/해수)·여과와 산소 공급이 유지되는 수조·양식장에서 전용 사료를 급여해 관리한다.'
            : '서식 습성에 맞는 청결한 사육 공간, 균형 잡힌 먹이와 깨끗한 물, 정기 위생·건강 관리를 제공한다.',
        }
      : {
          summary,
          parts: inferredRealParts,
          edible: isEdibleHint
            ? `${title}의 식용 부위(열매·잎·뿌리·씨앗·꽃잎 등 요리·차·잼·청 재료)`
            : '주로 관상·조경·약용 목적이며 식용 전 독성 여부를 반드시 확인해야 한다.',
          craftable: '목재·섬유·천연 염료·향료(에센셜 오일)·약재·퇴비 등 다양한 천연 가공 원료',
          care: isAquatic
            ? '햇빛이 드는 청정 연못·수조에 심어 수질과 수심을 일정하게 유지한다.'
            : '일조량과 배수가 알맞은 토양에 심고 겉흙 상태에 맞춰 물주기와 병해충·가지치기를 관리한다.',
        };

  const fantasyFields: CreatureProfileFields =
    kind === 'animal'
      ? {
          summary: `${title}이(가) 짙은 마력 환경에 적응해 각성한 판타지 마력 아종. 고유 속성 마력과 강화된 신체 능력을 지닌다.`,
          parts: `마력 ${inferredRealParts}, 속성 마핵(마나석)`,
          edible: isEdibleHint
            ? `마력이 응축된 ${title}의 식용 부위(체력·마력 회복 및 속성 저항 요리 재료)`
            : '일반 식용보다는 길들이기·사역마 계약 대상이며 특수 정제 시에만 비약 재료로 쓰인다.',
          craftable: `마력 ${isBird ? '깃털' : isAquatic ? '비늘·진액' : '가죽·털·뿔'}, 속성 마나석(마핵), 마법 장비·포션 촉매`,
          care: '일반 먹이에 소량의 마나초·마력 사료와 영수를 곁들여 급여하며, 마력 영역 울타리와 신뢰 기반 조련이 필요하다.',
        }
      : {
          summary: `${title}이(가) 영수와 마력 토양을 머금고 진화한 판타지 마법 식물. 은은한 마력 광채와 강화된 약효를 띤다.`,
          parts: `마력 ${inferredRealParts}`,
          edible: `마력 ${title}의 열매·잎·꽃·뿌리(마력 보충 차·청·잼 및 회복·버프 요리 재료)`,
          craftable: '포션·해독제 핵심 약재, 마법 염료·향료, 지팡이·아티팩트 제작 촉매',
          care: '마력이 깃든 비옥한 화단·농지에서 영수를 희석해 관수하고, 마력 농도가 가장 높은 시기에 수확한다.',
        };

  return {
    kind,
    habitats: inferCreatureHabitats(title, `${categories.join(' ')} ${extract}`),
    defaultRealm: 'real',
    hasBothRealms: true,
    realDescription:
      kind === 'plant' ? formatCreatureDescription(kind, 'real', realFields) : null,
    fantasyDescription:
      kind === 'plant' ? formatCreatureDescription(kind, 'fantasy', fantasyFields) : null,
    source: 'wiki',
  };
}

/**
 * 동물·식물 이름을 분석해 현실/판타지 구분, 섭취/가공 부산물, 사육·재배법을 자동 생성합니다.
 * 로컬 사전(0ms) 우선 → 없는 생물은 무료 한국어 위키백과·위키낱말사전 자동 조회!
 */
export async function lookupCreatureProfile(
  rawTitle: string
): Promise<CreatureAutoFillResult | null> {
  const clean = rawTitle.trim();
  if (!clean) return null;

  const local = inferLocalCreatureProfile(clean);
  if (local) return local;

  if (clean.length < 2) return null;

  const cacheKey = clean.toLowerCase();
  if (WIKI_CREATURE_CACHE.has(cacheKey)) {
    return WIKI_CREATURE_CACHE.get(cacheKey) ?? null;
  }

  try {
    const wikiUrl =
      `https://ko.wikipedia.org/w/api.php?action=query&prop=extracts|categories` +
      `&exintro=1&explaintext=1&exchars=420&cllimit=25&redirects=1` +
      `&titles=${encodeURIComponent(clean)}&format=json&origin=*`;
    const res = await fetch(wikiUrl, {
      headers: { 'Api-User-Agent': 'NovelArchiveApp/1.0' },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              missing?: string;
              title?: string;
              extract?: string;
              categories?: { title: string }[];
            }
          >;
        };
      };
      const first = data.query?.pages ? Object.values(data.query.pages)[0] : null;
      if (first && !('missing' in first) && first.extract) {
        const categories = (first.categories ?? []).map((c) => c.title.replace(/^분류:/, ''));
        const built = buildDynamicDescriptionsFromWiki(
          first.title ?? clean,
          first.extract,
          categories
        );
        WIKI_CREATURE_CACHE.set(cacheKey, built);
        return built;
      }
    }
  } catch {
    // fallback to wiktionary
  }

  try {
    const wiktUrl =
      `https://ko.wiktionary.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exchars=320` +
      `&titles=${encodeURIComponent(clean)}&format=json&origin=*`;
    const res = await fetch(wiktUrl, {
      headers: { 'Api-User-Agent': 'NovelArchiveApp/1.0' },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        query?: { pages?: Record<string, { missing?: string; extract?: string }> };
      };
      const first = data.query?.pages ? Object.values(data.query.pages)[0] : null;
      if (first && !('missing' in first) && first.extract) {
        const built = buildDynamicDescriptionsFromWiki(clean, first.extract, []);
        WIKI_CREATURE_CACHE.set(cacheKey, built);
        return built;
      }
    }
  } catch {
    // ignore
  }

  WIKI_CREATURE_CACHE.set(cacheKey, null);
  return null;
}
