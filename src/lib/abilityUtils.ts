import type { NovelEntry } from '../types/novel';

export type AbilityOrigin = 'unique' | 'acquired' | 'created';
export type AbilityTrigger = 'active' | 'passive';

export interface AbilityMeta {
  origin: AbilityOrigin;
  triggers: AbilityTrigger[];
}

export const ABILITY_ORIGIN_LIST: AbilityOrigin[] = ['unique', 'acquired', 'created'];

export const ABILITY_ORIGIN_LABELS: Record<AbilityOrigin, string> = {
  unique: '고유',
  acquired: '습득',
  created: '창조',
};

export const ABILITY_TRIGGER_LIST: AbilityTrigger[] = ['active', 'passive'];

export const ABILITY_TRIGGER_LABELS: Record<AbilityTrigger, string> = {
  active: '액티브',
  passive: '패시브',
};

const ABILITY_HEADER_REGEX = /^<!--ability:(\{[^\n]+\})-->\n?/;

export function serializeAbilityContent(meta: AbilityMeta, description: string): string {
  const header = `<!--ability:${JSON.stringify(meta)}-->`;
  return description.trim() ? `${header}\n${description}` : header;
}

export function parseAbilityContent(content: string): {
  meta: AbilityMeta | null;
  description: string;
} {
  const match = content.match(ABILITY_HEADER_REGEX);
  if (!match) {
    return { meta: null, description: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<AbilityMeta>;
    const validOrigin: AbilityOrigin =
      parsed.origin === 'unique' || parsed.origin === 'acquired' || parsed.origin === 'created'
        ? parsed.origin
        : 'unique';
    const validTriggers: AbilityTrigger[] = Array.isArray(parsed.triggers)
      ? parsed.triggers.filter(
          (t): t is AbilityTrigger => t === 'active' || t === 'passive'
        )
      : [];
    return {
      meta: {
        origin: validOrigin,
        triggers: validTriggers.length > 0 ? Array.from(new Set(validTriggers)) : ['active'],
      },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export interface AbilityEntryNode {
  entry: NovelEntry;
  meta: AbilityMeta | null;
  description: string;
}

export interface AbilityOriginSection {
  originKey: AbilityOrigin | 'other';
  label: string;
  items: AbilityEntryNode[];
}

export function groupAbilityEntries(entries: NovelEntry[]): AbilityOriginSection[] {
  const groups = new Map<AbilityOrigin | 'other', AbilityEntryNode[]>();

  for (const entry of entries) {
    const parsed = parseAbilityContent(entry.content);
    const key: AbilityOrigin | 'other' = parsed.meta?.origin ?? 'other';
    const list = groups.get(key) ?? [];
    list.push({ entry, meta: parsed.meta, description: parsed.description });
    groups.set(key, list);
  }

  const order: (AbilityOrigin | 'other')[] = ['unique', 'acquired', 'created', 'other'];
  const sections: AbilityOriginSection[] = [];

  for (const key of order) {
    const items = groups.get(key);
    if (items && items.length > 0) {
      sections.push({
        originKey: key,
        label: key === 'other' ? '기타' : ABILITY_ORIGIN_LABELS[key],
        items,
      });
    }
  }

  return sections;
}

// ============================================================================
// API 없는 로컬 능력 효과 자동 생성 엔진 (대표 사전 + 속성/작용 키워드 조합)
// ============================================================================

export interface AbilitySuggestion {
  description: string;
  triggers: AbilityTrigger[];
  sourceLabel: string;
}

interface AbilityPreset {
  keywords: string[];
  triggers: AbilityTrigger[];
  description: string;
}

const ABILITY_PRESETS: AbilityPreset[] = [
  {
    keywords: ['시간정지', '타임스톱', '시간멈춤'],
    triggers: ['active'],
    description: '일정 범위 또는 주변의 시간 흐름을 완전히 정지시켜 시전자만 자유롭게 행동할 수 있다.',
  },
  {
    keywords: ['시간역행', '회귀', '시간되감기', '타임리프'],
    triggers: ['active'],
    description: '대상이나 주변의 시간을 과거 시점으로 되돌려 손상이나 사건을 복구·재현한다.',
  },
  {
    keywords: ['시간가속', '가속', '신속', '헤이스트'],
    triggers: ['active'],
    description: '시전자 또는 아군의 반응 속도와 이동·행동 속도를 비약적으로 끌어올린다.',
  },
  {
    keywords: ['예지', '미래시', '예언', '천리예지'],
    triggers: ['active', 'passive'],
    description: '가까운 미래나 특정 사건의 전개를 미리 감지하거나 환영 형태로 엿본다.',
  },
  {
    keywords: ['순간이동', '텔레포트', '공간이동', '점멸', '블링크', '순간이동술'],
    triggers: ['active'],
    description: '시야가 닿거나 기억해 둔 좌표로 공간을 뛰어넘어 즉시 이동한다.',
  },
  {
    keywords: ['공간수납', '아공간', '인벤토리', '차원주머니', '공간창고'],
    triggers: ['active'],
    description: '독립된 아공간을 열어 물품을 보관하거나 필요할 때 즉시 꺼내 사용한다.',
  },
  {
    keywords: ['공간절단', '차원참', '공간베기'],
    triggers: ['active'],
    description: '공간 자체를 가르는 일격을 날려 물리 방어와 결계를 무시하고 대상을 베어낸다.',
  },
  {
    keywords: ['차원이동', '계이동', '이계도약'],
    triggers: ['active'],
    description: '서로 다른 차원이나 세계의 경계를 열어 경계 너머로 이동한다.',
  },
  {
    keywords: ['염력', '염동력', '텔레키네시스', '사이코키네시스'],
    triggers: ['active'],
    description: '직접 접촉하지 않고 정신력만으로 물체나 대상을 들어 올리고 밀거나 조종한다.',
  },
  {
    keywords: ['투명화', '투명', '광학은폐'],
    triggers: ['active'],
    description: '빛을 굴절시키거나 존재감을 지워 타인의 시야에서 모습을 완전히 감춘다.',
  },
  {
    keywords: ['은신', '기척차단', '잠행', '스텔스'],
    triggers: ['active', 'passive'],
    description: '발소리, 기척, 마력 파동을 억제해 적의 감지망에 들키지 않고 숨어 이동한다.',
  },
  {
    keywords: ['치유', '힐', '회복', '치료', '성치유'],
    triggers: ['active'],
    description: '대상이나 자신의 외상·출혈·피로를 빠르게 회복시키고 손상된 조직을 복원한다.',
  },
  {
    keywords: ['초재생', '자가재생', '재생'],
    triggers: ['passive'],
    description: '입은 상처와 신체 손상을 별도의 시전 없이 지속적으로 자동 회복한다.',
  },
  {
    keywords: ['부활', '소생', '환생'],
    triggers: ['active'],
    description: '생명이 끊어진 대상을 되살리거나 치명상을 입었을 때 생명을 다시 이어 붙인다.',
  },
  {
    keywords: ['독내성', '해독', '독면역'],
    triggers: ['passive'],
    description: '각종 독소와 맹독의 피해를 크게 경감하거나 체내 독성을 자동으로 중화한다.',
  },
  {
    keywords: ['상태이상면역', '상태이상내성', '정신면역', '정신내성'],
    triggers: ['passive'],
    description: '저주, 마비, 혼란, 정신 간섭 같은 해로운 상태 이상 효과를 막아내거나 약화한다.',
  },
  {
    keywords: ['마법저항', '마법내성', '마력저항', '항마'],
    triggers: ['passive'],
    description: '외부에서 가해지는 마법 공격과 술식의 위력을 크게 감소시킨다.',
  },
  {
    keywords: ['물리내성', '철벽', '금강불괴', '강철피부'],
    triggers: ['passive'],
    description: '신체 내구도를 극대화해 참격·타격 등 물리적 충격을 크게 줄여낸다.',
  },
  {
    keywords: ['감정', '감정안', '진안', '간파'],
    triggers: ['active', 'passive'],
    description: '대상이나 물품의 이름, 등급, 숨겨진 효과와 상태 정보를 파악한다.',
  },
  {
    keywords: ['천리안', '원시', '매의눈'],
    triggers: ['active', 'passive'],
    description: '먼 거리의 광경과 미세한 움직임을 선명하게 포착한다.',
  },
  {
    keywords: ['투시', '투시안'],
    triggers: ['active'],
    description: '벽이나 장애물 너머, 물체의 내부 구조를 꿰뚫어 본다.',
  },
  {
    keywords: ['마나감지', '마력감지', '기척감지', '위험감지', '직감'],
    triggers: ['passive'],
    description: '주변에 흐르는 마나와 생명체의 기척, 다가오는 위협을 본능적으로 포착한다.',
  },
  {
    keywords: ['검기', '검강', '오라블레이드'],
    triggers: ['active'],
    description: '검신에 마나나 오라를 응축해 절삭력과 사거리를 크게 높인 참격을 날린다.',
  },
  {
    keywords: ['결계', '방벽', '보호막', '실드', '배리어'],
    triggers: ['active'],
    description: '마력으로 방어막이나 영역을 전개해 외부 공격과 침입을 차단한다.',
  },
  {
    keywords: ['반사', '카운터', '미러'],
    triggers: ['active'],
    description: '들어오는 공격이나 마법의 일부 또는 전부를 시전자에게 그대로 되돌려 보낸다.',
  },
  {
    keywords: ['마나흡수', '마력흡수', '흡수', '드레인'],
    triggers: ['active', 'passive'],
    description: '상대의 마나·생명력·공격 에너지를 빨아들여 자신의 자원으로 전환한다.',
  },
  {
    keywords: ['소환', '정령소환', '사역마'],
    triggers: ['active'],
    description: '계약한 정령·마수·존재를 현재 공간으로 불러내 전투나 보조를 맡긴다.',
  },
  {
    keywords: ['사령술', '네크로맨시', '강령술'],
    triggers: ['active'],
    description: '망자의 영혼이나 유해를 불러내 조종하고 사령의 힘을 다룬다.',
  },
  {
    keywords: ['애니마구스'],
    triggers: ['active'],
    description: '지팡이 없이도 자신에게 고유하게 정해진 특정 동물의 모습으로 자유롭게 변신한다.',
  },
  {
    keywords: ['변신', '변신술', '의태', '폴리주스'],
    triggers: ['active'],
    description: '자신이나 대상의 외형·신체 구조를 다른 생물이나 형태로 변화시킨다.',
  },
  {
    keywords: ['분신', '분신술', '환영분신'],
    triggers: ['active'],
    description: '자신과 동일한 모습의 분신을 만들어 교란하거나 협공을 펼친다.',
  },
  {
    keywords: ['환영', '환술', '신기루'],
    triggers: ['active'],
    description: '대상의 오감을 속이는 정교한 환영을 만들어 혼란에 빠뜨린다.',
  },
  {
    keywords: ['레질리먼시', '독심술', '마음읽기'],
    triggers: ['active'],
    description: '상대의 표층·심층 사고와 감정, 숨겨진 의도, 깊은 기억까지 파고들어 읽어낸다.',
  },
  {
    keywords: ['오클러먼시', '정신방어', '마음닫기'],
    triggers: ['passive', 'active'],
    description: '감정과 사고를 완벽히 통제해 독심술이나 정신 침투로부터 마음을 방어한다.',
  },
  {
    keywords: ['정신지배', '매혹', '세뇌', '최면'],
    triggers: ['active'],
    description: '상대의 의지를 흔들거나 장악해 시전자의 명령에 따르게 만든다.',
  },
  {
    keywords: ['기억조작', '기억소거', '망각'],
    triggers: ['active'],
    description: '대상의 특정 기억을 지우거나 수정·봉인한다.',
  },
  {
    keywords: ['텔레파시', '염화', '정신감응'],
    triggers: ['active'],
    description: '소리를 내지 않고 떨어진 상대와 생각으로 직접 대화를 주고받는다.',
  },
  {
    keywords: ['언어이해', '만국어', '번역', '파셀통그'],
    triggers: ['passive'],
    description: '배우지 않은 언어나 특수한 종족의 말을 자연스럽게 이해하고 구사한다.',
  },
  {
    keywords: ['비행', '공중부양', '플라이'],
    triggers: ['active'],
    description: '중력의 제약을 벗어나 공중에 떠오르거나 자유롭게 비행한다.',
  },
  {
    keywords: ['중력조작', '중력', '무중력'],
    triggers: ['active'],
    description: '지정 영역이나 대상에 작용하는 중력을 증폭·경감하거나 방향을 뒤바꾼다.',
  },
  {
    keywords: ['그림자이동', '그림자잠행', '그림자조작'],
    triggers: ['active'],
    description: '그림자 속으로 숨어들어 다른 그림자로 이동하거나 어둠을 형상화해 다룬다.',
  },
  {
    keywords: ['축복', '가호', '성축복'],
    triggers: ['active', 'passive'],
    description: '대상에게 긍정적인 가호를 내려 능력치·회복력·행운을 끌어올린다.',
  },
  {
    keywords: ['저주', '주술', '약화'],
    triggers: ['active'],
    description: '대상에게 해로운 낙인이나 제약을 걸어 약화시키거나 지속 피해를 준다.',
  },
  {
    keywords: ['봉인', '속박', '구속'],
    triggers: ['active'],
    description: '대상의 움직임이나 특정 힘·마력을 일정 시간 동안 묶어 봉인한다.',
  },
  {
    keywords: ['정화', '해제', '디스펠'],
    triggers: ['active'],
    description: '오염, 독, 저주, 걸려 있는 마법 효과를 깨끗하게 풀어 제거한다.',
  },
  {
    keywords: ['연성', '연금술', '창조', '제작'],
    triggers: ['active'],
    description: '재료의 성질을 분해·재구성해 새로운 물질이나 도구를 만들어낸다.',
  },
  {
    keywords: ['인챈트', '마법부여', '부여'],
    triggers: ['active'],
    description: '무기나 물품에 마력과 특수 속성을 깃들여 성능을 강화한다.',
  },
  {
    keywords: ['무영창', '무음영창'],
    triggers: ['passive'],
    description: '주문을 소리 내어 외우지 않고도 의지만으로 마법을 즉시 발동한다.',
  },
  {
    keywords: ['이중영창', '다중영창', '병렬사고'],
    triggers: ['passive', 'active'],
    description: '두 개 이상의 사고나 마법 술식을 동시에 전개해 연속·복합 시전한다.',
  },
  {
    keywords: ['마력증폭', '마나증폭', '오버드라이브'],
    triggers: ['active', 'passive'],
    description: '체내 마나 출력과 총량을 끌어올려 모든 마법·기술의 위력을 대폭 강화한다.',
  },
  {
    keywords: ['광폭화', '버서크', '폭주'],
    triggers: ['active'],
    description: '이성을 일부 억누르는 대신 압도적인 근력·속도·고통 둔화를 얻는다.',
  },
  {
    keywords: ['괴력', '완력강화', '근력강화'],
    triggers: ['passive', 'active'],
    description: '인간의 한계를 뛰어넘는 압도적인 물리적 완력과 파괴력을 발휘한다.',
  },
  {
    keywords: ['위압', '패기', '용의위압'],
    triggers: ['active', 'passive'],
    description: '강렬한 기세를 방출해 주변의 적을 위축시키고 행동을 둔화시킨다.',
  },
  {
    keywords: ['용언', '언령', '진명'],
    triggers: ['active'],
    description: '마력이 실린 말로 세계의 법칙에 직접 간섭해 말한 내용을 현실로 구현한다.',
  },
  {
    keywords: ['행운', '기연'],
    triggers: ['passive'],
    description: '위기 상황에서 유리한 우연이 겹치거나 뜻밖의 기회를 얻기 쉬워진다.',
  },
];

const ELEMENT_PATTERNS: { keywords: string[]; label: string }[] = [
  { keywords: ['화염', '불꽃', '홍염', '흑염', '열기', '불', '화'], label: '화염' },
  { keywords: ['빙결', '얼음', '냉기', '서리', '혹한', '눈', '빙'], label: '빙결·냉기' },
  { keywords: ['번개', '뇌전', '전격', '벼락', '천둥', '전류', '뇌'], label: '번개·전격' },
  { keywords: ['바람', '질풍', '폭풍', '돌풍', '태풍', '풍'], label: '바람' },
  { keywords: ['해일', '파도', '수류', '물결', '바다', '물'], label: '물' },
  { keywords: ['대지', '지진', '바위', '암석', '모래', '땅'], label: '대지' },
  { keywords: ['성광', '태양', '섬광', '신성', '빛', '광'], label: '빛' },
  { keywords: ['암흑', '어둠', '그림자', '심연', '칠흑', '암'], label: '어둠·그림자' },
  { keywords: ['시공', '시간'], label: '시간' },
  { keywords: ['공간', '차원'], label: '공간' },
  { keywords: ['중력', '인력', '척력'], label: '중력' },
  { keywords: ['정신', '마음', '기억', '의식', '환상'], label: '정신' },
  { keywords: ['영혼', '사령', '망령', '혼'], label: '영혼' },
  { keywords: ['맹독', '독소', '부식', '독'], label: '독' },
  { keywords: ['선혈', '혈기', '혈액', '피', '혈'], label: '혈기' },
  { keywords: ['마나', '마력', '오라'], label: '마나' },
  { keywords: ['음파', '소리', '진동', '울림'], label: '음파·진동' },
  { keywords: ['금속', '강철', '철'], label: '금속' },
  { keywords: ['식물', '나무', '덩굴', '자연', '숲'], label: '자연·식물' },
  { keywords: ['별빛', '성좌', '은하', '우주', '별'], label: '별빛·성좌' },
  { keywords: ['운명', '인과'], label: '운명·인과' },
];

const ACTION_PATTERNS: {
  keywords: string[];
  triggers: AbilityTrigger[];
  build: (element: string | null) => string;
}[] = [
  {
    keywords: ['면역'],
    triggers: ['passive'],
    build: (el) =>
      el
        ? `${el} 계열의 공격과 해로운 효과를 완전히 무효화한다.`
        : '특정 속성이나 해로운 상태 이상 효과를 완전히 무효화한다.',
  },
  {
    keywords: ['내성', '저항'],
    triggers: ['passive'],
    build: (el) =>
      el
        ? `${el} 계열로부터 받는 피해와 영향을 크게 줄여낸다.`
        : '외부 공격이나 상태 이상으로부터 받는 피해를 크게 경감한다.',
  },
  {
    keywords: ['감지', '탐지', '포착'],
    triggers: ['passive'],
    build: (el) =>
      el
        ? `주변의 ${el} 흐름과 출처를 민감하게 포착해 위치와 강도를 파악한다.`
        : '주변의 기척, 위협, 숨겨진 대상을 예민하게 감지해 파악한다.',
  },
  {
    keywords: ['조작', '지배', '통제', '제어'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 힘과 형태를 의지대로 다루어 공격·방어·보조에 폭넓게 활용한다.`
        : '대상의 흐름이나 성질을 시전자의 의지대로 자유롭게 조종한다.',
  },
  {
    keywords: ['생성', '창조', '구현'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `마나를 소모해 원하는 형태와 규모의 ${el}을(를) 즉시 만들어낸다.`
        : '마나를 매개로 필요한 물체나 현상을 즉석에서 구현한다.',
  },
  {
    keywords: ['결계', '방벽', '보호막', '장막'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 힘으로 방어막이나 영역을 펼쳐 외부 위협을 차단하고 영역 내 아군을 보호한다.`
        : '지정 범위에 방어막을 전개해 외부 공격과 침입을 막아낸다.',
  },
  {
    keywords: ['영역', '전개'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `주변을 ${el}의 영역으로 뒤덮어 시전자에게 유리한 법칙과 지속 효과를 부여한다.`
        : '주변 일정 범위를 자신의 영역으로 장악해 전투 환경을 유리하게 바꾼다.',
  },
  {
    keywords: ['흡수', '포식', '갈취'],
    triggers: ['active', 'passive'],
    build: (el) =>
      el
        ? `${el} 에너지를 빨아들여 피해를 줄이고 자신의 힘이나 마나로 전환한다.`
        : '외부 에너지나 상대의 자원을 흡수해 자신의 힘으로 전환한다.',
  },
  {
    keywords: ['반사', '되받아'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `들어오는 ${el} 공격을 튕겨내어 상대에게 되돌려 보낸다.`
        : '상대의 공격이나 효과를 그대로 되돌려 반격한다.',
  },
  {
    keywords: ['강화', '증폭', '각성', '해방'],
    triggers: ['active', 'passive'],
    build: (el) =>
      el
        ? `${el} 계열의 출력과 위력을 한계 이상으로 끌어올려 성능을 극대화한다.`
        : '신체 능력이나 보유한 힘의 출력을 크게 증폭시킨다.',
  },
  {
    keywords: ['치유', '회복', '재생'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 기운을 불어넣어 상처와 소모된 기력을 빠르게 회복시킨다.`
        : '손상된 신체와 체력을 신속하게 회복시킨다.',
  },
  {
    keywords: ['소환', '강림'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el} 속성을 지닌 존재나 정령을 불러내 전투와 임무를 보조하게 한다.`
        : '계약된 존재나 사역마를 현계로 소환해 지휘한다.',
  },
  {
    keywords: ['봉인', '속박', '구속'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 사슬이나 인장으로 대상을 묶어 움직임과 능력 발동을 차단한다.`
        : '대상의 행동이나 힘을 일정 시간 동안 묶어 봉인한다.',
  },
  {
    keywords: ['참격', '베기', '일격', '폭발', '방출', '포격', '화살', '창'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 힘을 한 점에 응축해 전방의 적에게 강력한 일격을 가한다.`
        : '응축한 힘을 방출해 대상에게 치명적인 타격을 입힌다.',
  },
  {
    keywords: ['이동', '도약', '질주', '보법'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}을(를) 매개로 삼아 일반 이동을 뛰어넘는 속도로 거리를 좁히거나 이탈한다.`
        : '순간적인 기동력으로 원하는 위치까지 빠르게 이동한다.',
  },
  {
    keywords: ['축복', '가호', '친화'],
    triggers: ['passive'],
    build: (el) =>
      el
        ? `${el}과의 친화력이 극대화되어 관련 마법의 효율이 높아지고 소모량이 줄어든다.`
        : '항시 긍정적인 가호가 작용해 능력 발휘와 생존력을 높여준다.',
  },
  {
    keywords: ['저주', '부식', '약화'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 기운이 담긴 저주를 걸어 대상을 지속적으로 약화시키고 피해를 준다.`
        : '대상에게 해로운 제약을 부여해 전투력을 떨어뜨린다.',
  },
];

function normalizeAbilityName(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '');
}

export function suggestAbilityEffect(rawTitle: string): AbilitySuggestion | null {
  const normalized = normalizeAbilityName(rawTitle);
  if (normalized.length < 2) return null;

  // 1) 대표 능력 사전 일치 (긴 키워드 우선)
  let bestPreset: { preset: AbilityPreset; matched: string } | null = null;
  for (const preset of ABILITY_PRESETS) {
    for (const kw of preset.keywords) {
      if (normalized === kw || normalized.includes(kw)) {
        if (!bestPreset || kw.length > bestPreset.matched.length) {
          bestPreset = { preset, matched: kw };
        }
      }
    }
  }

  // 속성 + 작용 조합이 더 구체적인 경우(예: "화염 결계", "빙결 내성")를 위해 속성 탐지
  let matchedElement: { label: string; kw: string } | null = null;
  for (const el of ELEMENT_PATTERNS) {
    for (const kw of el.keywords) {
      if (kw.length === 1 && normalized.length > 3) continue;
      if (normalized.includes(kw)) {
        if (!matchedElement || kw.length > matchedElement.kw.length) {
          matchedElement = { label: el.label, kw };
        }
      }
    }
  }

  let matchedAction: { pattern: (typeof ACTION_PATTERNS)[number]; kw: string } | null = null;
  for (const act of ACTION_PATTERNS) {
    for (const kw of act.keywords) {
      if (normalized.includes(kw)) {
        if (!matchedAction || kw.length > matchedAction.kw.length) {
          matchedAction = { pattern: act, kw };
        }
      }
    }
  }

  // 정확히 사전 항목과 일치하면 사전 우선
  if (bestPreset && bestPreset.matched === normalized) {
    return {
      description: bestPreset.preset.description,
      triggers: bestPreset.preset.triggers,
      sourceLabel: `대표 능력 '${bestPreset.matched}' 효과 자동 입력`,
    };
  }

  // 속성 + 작용 둘 다 있으면 맞춤 조합 생성 (예: "암흑 화염 결계", "빙결 면역")
  if (matchedElement && matchedAction) {
    return {
      description: matchedAction.pattern.build(matchedElement.label),
      triggers: matchedAction.pattern.triggers,
      sourceLabel: `'${matchedElement.label}' + '${matchedAction.kw}' 조합으로 효과 자동 생성`,
    };
  }

  // 대표 능력 부분 일치
  if (bestPreset) {
    return {
      description: bestPreset.preset.description,
      triggers: bestPreset.preset.triggers,
      sourceLabel: `'${bestPreset.matched}' 기반 효과 자동 입력`,
    };
  }

  // 작용만 일치
  if (matchedAction) {
    return {
      description: matchedAction.pattern.build(null),
      triggers: matchedAction.pattern.triggers,
      sourceLabel: `'${matchedAction.kw}' 키워드 기반 효과 자동 생성`,
    };
  }

  // 속성만 일치 (예: "화염", "빙결", "중력")
  if (matchedElement) {
    return {
      description: `${matchedElement.label} 속성의 힘을 발현하고 다루어 공격·방어·보조에 활용한다.`,
      triggers: ['active'],
      sourceLabel: `'${matchedElement.label}' 속성 기반 효과 자동 생성`,
    };
  }

  return null;
}
