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
    description:
      '지정 영역이나 세계 전체의 시간 흐름을 완전히 정지시켜 모든 물리·마법·인과를 묶어둔 채 시전자만 절대적으로 행동한다.',
  },
  {
    keywords: ['시간역행', '회귀', '시간되감기', '타임리프'],
    triggers: ['active'],
    description:
      '대상이나 세계의 시간을 원하는 과거 시점으로 되돌려 파괴·사망·인과까지 온전히 복구하거나 역사를 다시 쓴다.',
  },
  {
    keywords: ['시간가속', '가속', '신속', '헤이스트'],
    triggers: ['active'],
    description:
      '사고 속도·반응 속도·신체 기동을 초음속과 빛의 경지까지 끌어올려, 주변이 정지한 것처럼 압도적인 속도로 움직인다.',
  },
  {
    keywords: ['예지', '미래시', '예언', '천리예지'],
    triggers: ['active', 'passive'],
    description:
      '수많은 가능성과 미래의 분기를 꿰뚫어 보고, 다가올 위협·사건·상대의 다음 수와 최적의 해답을 완벽히 예견한다.',
  },
  {
    keywords: ['순간이동', '텔레포트', '공간이동', '점멸', '블링크', '순간이동술'],
    triggers: ['active'],
    description:
      '거리·시야·장애물·공간 결계의 제약 없이 인식하거나 기억하는 모든 좌표로 지연 없이 즉시 도약하며, 지정 대상까지 함께 전이한다.',
  },
  {
    keywords: ['공간수납', '아공간', '인벤토리', '차원주머니', '공간창고'],
    triggers: ['active'],
    description:
      '시간 흐름까지 통제되는 무한에 가까운 독립 아공간을 열어 거대한 구조물부터 수많은 물품까지 제약 없이 보관하고 즉시 호출한다.',
  },
  {
    keywords: ['공간절단', '차원참', '공간베기'],
    triggers: ['active'],
    description:
      '존재가 자리한 공간과 차원 자체를 양단해 어떠한 물리 장갑·결계·무적 방어도 무시하고 대상을 절단한다.',
  },
  {
    keywords: ['차원이동', '계이동', '이계도약'],
    triggers: ['active'],
    description:
      '서로 다른 차원과 세계의 경계를 자유롭게 열어, 법칙이 다른 이계와 다중 세계 사이를 제약 없이 왕래한다.',
  },
  {
    keywords: ['염력', '염동력', '텔레키네시스', '사이코키네시스'],
    triggers: ['active'],
    description:
      '접촉 없이 의식만으로 미시적인 입자 단위부터 거대한 산과 구조물까지 자유자재로 조종·분해·압축·투척한다.',
  },
  {
    keywords: ['투명화', '투명', '광학은폐'],
    triggers: ['active'],
    description:
      '빛·그림자·소리·체온·마력 파동과 존재감까지 완벽히 지워내어 최상위 감지 능력조차 포착할 수 없는 완전 은폐 상태가 된다.',
  },
  {
    keywords: ['은신', '기척차단', '잠행', '스텔스'],
    triggers: ['active', 'passive'],
    description:
      '살기·호흡·마력·인과적 흔적까지 완전히 소거해 신급 감각과 탐지 결계 한가운데서도 존재를 전혀 들키지 않는다.',
  },
  {
    keywords: ['치유', '힐', '회복', '치료', '성치유'],
    triggers: ['active'],
    description:
      '치명상, 사지 결손, 장기 손상, 저주와 영혼의 상흔까지 단숨에 완전한 최상 상태로 복원해 낸다.',
  },
  {
    keywords: ['초재생', '자가재생', '재생'],
    triggers: ['passive'],
    description:
      '어떠한 치명상·절단·독·저주 침식도 입는 즉시 원상 복구하며, 영혼이 남아 있는 한 신체를 끊임없이 완전한 상태로 되돌린다.',
  },
  {
    keywords: ['부활', '소생', '환생'],
    triggers: ['active'],
    description:
      '죽음의 경계를 넘어선 영혼을 붙잡아 육체와 함께 완전한 상태로 되살리며, 사망 판정 자체를 뒤집는다.',
  },
  {
    keywords: ['독내성', '해독', '독면역'],
    triggers: ['passive'],
    description:
      '신독과 개념독을 포함한 모든 독소와 부식 성분을 완전히 무효화하고, 체내에 들어온 독을 오히려 에너지나 면역으로 전환한다.',
  },
  {
    keywords: ['상태이상면역', '상태이상내성', '정신면역', '정신내성'],
    triggers: ['passive'],
    description:
      '저주, 마비, 즉사, 광기, 정신 지배, 시간·공간 속박 등 모든 유해한 상태 이상과 간섭을 절대적으로 무효화한다.',
  },
  {
    keywords: ['마법저항', '마법내성', '마력저항', '항마'],
    triggers: ['passive'],
    description:
      '외부에서 가해지는 모든 마법·술식·주문을 압도적으로 상쇄하거나 완전히 무효화해 해로운 마법의 영향을 받지 않는다.',
  },
  {
    keywords: ['물리내성', '철벽', '금강불괴', '강철피부'],
    triggers: ['passive'],
    description:
      '육체를 절대적인 금강불괴의 경지로 끌어올려 어떠한 물리 참격·관통·충격파에도 흠집조차 나지 않는다.',
  },
  {
    keywords: ['감정', '감정안', '진안', '간파'],
    triggers: ['active', 'passive'],
    description:
      '존재·물품·술식의 진명, 숨겨진 효과, 약점, 기원과 인과 구조까지 은폐와 위장을 모두 꿰뚫어 완벽히 파악한다.',
  },
  {
    keywords: ['천리안', '원시', '매의눈'],
    triggers: ['active', 'passive'],
    description:
      '거리와 장애물, 결계의 한계를 넘어 세계 어디든 원하는 장소의 미세한 움직임과 마력 흐름까지 선명하게 관측한다.',
  },
  {
    keywords: ['투시', '투시안'],
    triggers: ['active'],
    description:
      '어떠한 벽·장갑·은폐 결계 너머와 대상의 내부 구조, 마력 회로, 숨겨진 핵심까지 막힘없이 꿰뚫어 본다.',
  },
  {
    keywords: ['마나감지', '마력감지', '기척감지', '위험감지', '직감'],
    triggers: ['passive'],
    description:
      '광대한 영역의 미세한 마나 파동, 은신한 존재의 기척, 다가오는 치명적 위협과 함정을 발동 이전에 완벽히 포착한다.',
  },
  {
    keywords: ['검기', '검강', '오라블레이드'],
    triggers: ['active'],
    description:
      '검에 응축한 오라를 극한까지 승화시켜 실체화된 검강으로 거대한 산과 최상위 결계, 마법까지 일격에 양단한다.',
  },
  {
    keywords: ['결계', '방벽', '보호막', '실드', '배리어'],
    triggers: ['active'],
    description:
      '물리·마법·정신·공간 간섭까지 모두 차단하는 절대 방어 영역을 전개하며, 결계 내부의 법칙과 출입을 완벽히 통제한다.',
  },
  {
    keywords: ['반사', '카운터', '미러'],
    triggers: ['active'],
    description:
      '날아오는 모든 물리 공격·마법·저주·개념 효과를 피해 없이 완전히 튕겨내어 원래 위력 이상으로 시전자에게 되돌린다.',
  },
  {
    keywords: ['마나흡수', '마력흡수', '흡수', '드레인'],
    triggers: ['active', 'passive'],
    description:
      '상대의 마나·생명력·공격 에너지·마법 술식 자체를 통째로 흡수해 소멸시키고 자신의 순수한 힘과 자원으로 치환한다.',
  },
  {
    keywords: ['소환', '정령소환', '사역마'],
    triggers: ['active'],
    description:
      '차원의 제약 없이 최상위 정령·신수·계약 존재를 다수 동시에 현계로 강림시켜 완벽한 연계로 지휘한다.',
  },
  {
    keywords: ['사령술', '네크로맨시', '강령술'],
    triggers: ['active'],
    description:
      '죽음과 영혼의 영역을 지배해 수많은 망자와 전설적 영령을 생전의 기억·능력 그대로 소환해 군단 단위로 통솔한다.',
  },
  {
    keywords: ['애니마구스'],
    triggers: ['active'],
    description:
      '지팡이나 주문, 감지 흔적 없이 생각만으로 순식간에 고유 동물 형태로 완전 변신하며, 인간의 지성과 마법 감각을 그대로 유지한다.',
  },
  {
    keywords: ['변신', '변신술', '의태', '폴리주스'],
    triggers: ['active'],
    description:
      '자신과 대상의 외형·목소리·신체 구조·마력 파장까지 세포 단위로 완벽히 변환하며, 원하면 다른 종족의 신체 능력까지 구현한다.',
  },
  {
    keywords: ['분신', '분신술', '환영분신'],
    triggers: ['active'],
    description:
      '본체와 동등한 사고·마력·전투력을 지닌 실체 분신을 다수 생성해 독립 행동시키며, 모든 분신의 감각과 경험을 실시간 공유한다.',
  },
  {
    keywords: ['환영', '환술', '신기루'],
    triggers: ['active'],
    description:
      '오감과 시간 감각, 영혼의 인식까지 완벽히 장악해 현실과 구분할 수 없는 세계를 덮어씌우며, 환영 속 피해를 실제로 구현할 수도 있다.',
  },
  {
    keywords: ['레질리먼시', '독심술', '마음읽기'],
    triggers: ['active'],
    description:
      '표층 사고는 물론 무의식과 심층 사고, 봉인된 기억, 감정의 뿌리와 숨긴 진심까지 완벽히 꿰뚫어 보고 의식의 심연 전체를 자유롭게 열람한다.',
  },
  {
    keywords: ['오클러먼시', '정신방어', '마음닫기'],
    triggers: ['passive', 'active'],
    description:
      '감정·사고·기억을 철벽같이 봉쇄해 최상위 독심술·정신 지배·환술까지 완전히 차단하며, 역으로 위조된 사고나 가짜 기억을 상대에게 보여줄 수 있다.',
  },
  {
    keywords: ['정신지배', '매혹', '세뇌', '최면'],
    triggers: ['active'],
    description:
      '대상의 의식과 자아 깊숙이 침투해 저항을 무너뜨리고, 기억·감정·충성심과 행동 전체를 시전자의 뜻대로 완벽히 지배한다.',
  },
  {
    keywords: ['기억조작', '기억소거', '망각'],
    triggers: ['active'],
    description:
      '대상의 기억을 흔적 없이 완전 삭제·봉인하거나, 새로운 기억과 인격을 정교하게 이식해 현실처럼 믿게 만든다.',
  },
  {
    keywords: ['텔레파시', '염화', '정신감응'],
    triggers: ['active'],
    description:
      '거리와 차원의 제약 없이 다수의 대상과 실시간으로 사고·이미지·감각을 직접 공유하며, 도청이 불가능한 정신 통신망을 구축한다.',
  },
  {
    keywords: ['언어이해', '만국어', '번역', '파셀통그'],
    triggers: ['passive'],
    description:
      '고대어·이계어·짐승과 정령의 말·고유 문자까지 세상의 모든 언어와 의도를 듣는 즉시 완벽히 이해하고 자유롭게 구사한다.',
  },
  {
    keywords: ['비행', '공중부양', '플라이'],
    triggers: ['active'],
    description:
      '도구나 영창 없이 중력을 완전히 벗어나 공중에서 초고속 기동·정지·선회를 자유자재로 펼친다.',
  },
  {
    keywords: ['중력조작', '중력', '무중력'],
    triggers: ['active'],
    description:
      '광범위한 공간과 대상에 작용하는 중력·인력·척력을 자유자재로 증폭·역전·소멸시켜 궤도와 공간 자체를 짓누른다.',
  },
  {
    keywords: ['그림자이동', '그림자잠행', '그림자조작'],
    triggers: ['active'],
    description:
      '모든 그림자를 하나의 통로로 연결해 어디든 즉시 넘나들며, 그림자를 실체화해 속박·참격·분신·영역으로 자유롭게 다룬다.',
  },
  {
    keywords: ['축복', '가호', '성축복'],
    triggers: ['active', 'passive'],
    description:
      '대상에게 최상위 신성 가호를 내려 모든 능력치·회복력·마력 효율·행운을 비약적으로 끌어올리고 악영향을 밀어낸다.',
  },
  {
    keywords: ['저주', '주술', '약화'],
    triggers: ['active'],
    description:
      '일반 정화로 풀리지 않는 심층 저주와 인과 낙인을 새겨 대상의 힘·회복·운명을 지속적으로 갉아먹고 지배한다.',
  },
  {
    keywords: ['봉인', '속박', '구속'],
    triggers: ['active'],
    description:
      '대상의 육체·마력·고유 능력·영혼까지 다중 술식으로 완전히 결박해 저항과 탈출을 원천 차단한다.',
  },
  {
    keywords: ['정화', '해제', '디스펠'],
    triggers: ['active'],
    description:
      '최상위 저주·오염·맹독·세뇌·복합 결계와 걸려 있는 모든 해로운 마법 효과를 단숨에 완전 해체하고 원래의 순수한 상태로 되돌린다.',
  },
  {
    keywords: ['연성', '연금술', '창조', '제작'],
    triggers: ['active'],
    description:
      '물질의 구조와 법칙을 완벽히 이해·분해·재구성해 신화급 물질, 영약, 아티팩트까지 제약 없이 창조해 낸다.',
  },
  {
    keywords: ['인챈트', '마법부여', '부여'],
    triggers: ['active'],
    description:
      '어떠한 물품이나 육체에도 영구적인 최상위 마법 속성·고유 권능·복합 술식을 손실 없이 각인해 신기급으로 승격시킨다.',
  },
  {
    keywords: ['무영창', '무음영창'],
    triggers: ['passive'],
    description:
      '주문 영창과 동작을 완전히 생략하고 순수한 의지만으로 최상위 대마법조차 지연 없이 즉시 발동한다.',
  },
  {
    keywords: ['이중영창', '다중영창', '병렬사고'],
    triggers: ['passive', 'active'],
    description:
      '의식을 다중으로 분할해 서로 다른 대마법과 연산, 전투 판단을 동시에 완벽히 전개하고 합성 시전한다.',
  },
  {
    keywords: ['마력증폭', '마나증폭', '오버드라이브'],
    triggers: ['active', 'passive'],
    description:
      '체내 마나의 총량·순도·출력 한계를 기하급수적으로 증폭시켜 모든 마법과 기술의 규모와 파괴력을 차원이 다른 경지로 끌어올린다.',
  },
  {
    keywords: ['광폭화', '버서크', '폭주'],
    triggers: ['active'],
    description:
      '이성과 냉정한 판단력은 유지한 채 신체의 모든 리미터를 해제해 압도적인 파괴력·속도·고통 무효화를 끌어낸다.',
  },
  {
    keywords: ['괴력', '완력강화', '근력강화'],
    triggers: ['passive', 'active'],
    description:
      '물리 법칙의 한계를 초월한 절대적 완력으로 거대한 성채와 마법 장갑, 지형 자체를 맨손으로 분쇄한다.',
  },
  {
    keywords: ['위압', '패기', '용의위압'],
    triggers: ['active', 'passive'],
    description:
      '존재 자체가 뿜어내는 절대적인 기세로 광범위한 적들의 전의를 꺾고 움직임과 마법 시전을 압도적으로 억누른다.',
  },
  {
    keywords: ['용언', '언령', '진명'],
    triggers: ['active'],
    description:
      '세계의 근원 법칙에 직접 명령을 내려, 입 밖으로 꺼낸 말과 선언을 그대로 현실과 인과로 구현한다.',
  },
  {
    keywords: ['행운', '기연'],
    triggers: ['passive'],
    description:
      '확률과 인과의 흐름이 시전자에게 절대적으로 유리하게 기울어 치명적 위기를 회피하고 최상의 기연과 결과를 이끌어낸다.',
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
        ? `어떠한 등급의 ${el} 공격·저주·영역 효과도 완벽히 무효화해 일절 피해를 입지 않는다.`
        : '모든 등급의 유해한 공격과 상태 이상, 개념 간섭을 완벽히 무효화한다.',
  },
  {
    keywords: ['내성', '저항'],
    triggers: ['passive'],
    build: (el) =>
      el
        ? `최상위 ${el} 계열의 공격과 침식까지 압도적으로 상쇄하며, 극한 환경에서도 온전히 활동한다.`
        : '최상위 공격과 해로운 효과를 압도적으로 상쇄해 치명적인 영향을 원천 차단한다.',
  },
  {
    keywords: ['감지', '탐지', '포착'],
    triggers: ['passive'],
    build: (el) =>
      el
        ? `광대한 영역의 미세한 ${el} 파동·근원·은폐된 흐름까지 오차 없이 포착해 완벽히 파악한다.`
        : '은신·결계·거리의 한계를 넘어 모든 기척과 위협, 숨겨진 존재를 완벽히 포착한다.',
  },
  {
    keywords: ['조작', '지배', '통제', '제어'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `주변과 영역 내 모든 ${el}의 성질·형태·법칙을 절대적으로 지배해 창조·소멸·공격·방어에 자유자재로 활용한다.`
        : '대상의 성질과 흐름, 법칙 전체를 시전자의 의지대로 완벽히 지배하고 조종한다.',
  },
  {
    keywords: ['생성', '창조', '구현'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `무(無)에서 최상위 순도의 ${el}을(를) 원하는 규모와 형태로 제약 없이 무한히 창조해 낸다.`
        : '재료나 한계 없이 원하는 물질·구조·현상을 의지만으로 즉석에서 완벽히 창조한다.',
  },
  {
    keywords: ['결계', '방벽', '보호막', '장막'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 절대 권능으로 난공불락의 방어 영역을 전개해 외부의 모든 물리·마법·간섭을 완벽히 차단한다.`
        : '어떠한 공격과 침입, 공간 이동까지 완전히 봉쇄하는 절대 방어 결계를 전개한다.',
  },
  {
    keywords: ['영역', '전개'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `주변 세계를 ${el}의 고유 영역으로 완전히 뒤덮어 영역 안의 법칙과 인과를 시전자의 절대 지배하에 둔다.`
        : '주변 공간을 자신만의 고유 영역으로 장악해 내부의 모든 법칙을 절대적으로 통제한다.',
  },
  {
    keywords: ['흡수', '포식', '갈취'],
    triggers: ['active', 'passive'],
    build: (el) =>
      el
        ? `외부의 모든 ${el} 에너지와 공격을 통째로 포식해 소멸시키고, 한계 없이 자신의 힘과 자원으로 치환한다.`
        : '상대의 힘·마력·공격·능력 에너지까지 통째로 흡수해 자신의 완벽한 자산으로 전환한다.',
  },
  {
    keywords: ['반사', '되받아'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `어떠한 위력의 ${el} 공격과 효과도 피해 없이 완전히 튕겨내어 배가된 위력으로 시전자에게 되돌린다.`
        : '들어오는 모든 공격과 술식, 개념 효과를 피해 없이 완전히 반사해 상대에게 되돌린다.',
  },
  {
    keywords: ['강화', '증폭', '각성', '해방'],
    triggers: ['active', 'passive'],
    build: (el) =>
      el
        ? `${el} 계열의 순도·출력·지배력을 한계 너머의 극의 경지까지 폭발적으로 증폭시킨다.`
        : '신체 능력·마력·고유 권능의 모든 리미터를 해제해 차원이 다른 출력으로 끌어올린다.',
  },
  {
    keywords: ['치유', '회복', '재생'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 근원적 힘으로 치명상·결손·저주·영혼 손상까지 단숨에 완전한 최상 상태로 복원한다.`
        : '육체와 영혼의 모든 손상, 저주, 피로를 순식간에 완전 무결한 상태로 되돌린다.',
  },
  {
    keywords: ['소환', '강림'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 정점에 선 최상위 정령·신수·존재를 차원의 제약 없이 현계로 강림시켜 완벽히 지휘한다.`
        : '최상위 계약 존재와 군단을 시공간 제약 없이 즉시 현계로 강림시켜 통솔한다.',
  },
  {
    keywords: ['봉인', '속박', '구속'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}의 절대 인장과 사슬로 대상의 육체·마력·권능·영혼까지 완전히 결박해 영구 봉인한다.`
        : '대상의 움직임·마력·고유 능력·공간 이탈까지 완전히 차단하는 절대 봉인을 새긴다.',
  },
  {
    keywords: ['참격', '베기', '일격', '폭발', '방출', '포격', '화살', '창'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `극한까지 응축한 ${el}의 힘을 해방해 방어와 결계, 지형 자체를 단숨에 소멸시키는 절멸급 일격을 가한다.`
        : '모든 힘을 한 점에 응축해 방어와 결계를 꿰뚫고 대상을 소멸시키는 극의의 일격을 날린다.',
  },
  {
    keywords: ['이동', '도약', '질주', '보법'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `${el}과 하나 되어 거리와 장애물, 결계의 제약 없이 인식하는 모든 지점으로 즉시 도약한다.`
        : '시야와 공간의 한계를 초월한 초고속 기동과 순간 도약으로 전장을 완벽히 장악한다.',
  },
  {
    keywords: ['축복', '가호', '친화'],
    triggers: ['passive'],
    build: (el) =>
      el
        ? `${el}의 근원 자체와 완전한 공명을 이루어 소모 없이 최상위 출력을 발휘하고 해당 속성의 절대 가호를 받는다.`
        : '항시 최상위 가호가 작용해 모든 능력의 효율·생존력·결과가 극대화된다.',
  },
  {
    keywords: ['저주', '부식', '약화'],
    triggers: ['active'],
    build: (el) =>
      el
        ? `일반 정화로 풀리지 않는 ${el}의 심층 저주를 새겨 대상의 육체·마력·존재 자체를 끊임없이 침식하고 지배한다.`
        : '해제가 극도로 어려운 최상위 저주와 인과 제약을 새겨 대상을 완전히 무력화한다.',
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
      description: `${matchedElement.label}의 근원 법칙과 힘을 극의의 경지로 발현·지배해 창조·공격·방어·영역 전개까지 자유자재로 다룬다.`,
      triggers: ['active'],
      sourceLabel: `'${matchedElement.label}' 속성 기반 최상위 효과 자동 생성`,
    };
  }

  return null;
}

// ============================================================================
// 설명 -> 능력 이름 자동 생성/추천 (API 없는 로컬 키워드 분석)
// ============================================================================

export interface AbilityNameSuggestionResult {
  names: string[];
  triggers: AbilityTrigger[];
}

const DESC_CONCEPT_RULES: {
  matchAll: RegExp[];
  names: string[];
  triggers: AbilityTrigger[];
}[] = [
  {
    matchAll: [/시간/, /(정지|멈추|멈춤|묶)/],
    names: ['시간 정지', '절대 정지', '시공 정지'],
    triggers: ['active'],
  },
  {
    matchAll: [/시간/, /(되돌|역행|과거|회귀)/],
    names: ['시간 역행', '인과 회귀', '시공 역류'],
    triggers: ['active'],
  },
  {
    matchAll: [/(미래|앞으로|다음\s*수|예견|예지)/],
    names: ['미래시', '절대 예지', '인과 예견'],
    triggers: ['active', 'passive'],
  },
  {
    matchAll: [/(사고|마음|기억|진심|의식)/, /(읽|열람|꿰뚫|들여다)/],
    names: ['독심술', '심층 독심', '레질리먼시', '정신 열람'],
    triggers: ['active'],
  },
  {
    matchAll: [/(감정|사고|정신|마음)/, /(차단|봉쇄|방어|닫|막)/],
    names: ['오클러먼시', '절대 정신 방어', '심상 봉쇄'],
    triggers: ['passive', 'active'],
  },
  {
    matchAll: [/(정신|의지|자아|마음)/, /(지배|조종|세뇌|복종|명령)/],
    names: ['정신 지배', '절대 세뇌', '의식 장악'],
    triggers: ['active'],
  },
  {
    matchAll: [/기억/, /(삭제|지우|조작|수정|이식|봉인)/],
    names: ['기억 조작', '기억 개변', '망각의 각인'],
    triggers: ['active'],
  },
  {
    matchAll: [/(좌표|공간|거리)/, /(도약|이동|전이|뛰어넘)/],
    names: ['순간이동', '공간 도약', '차원 전이'],
    triggers: ['active'],
  },
  {
    matchAll: [/(공간|차원)/, /(가르|절단|양단|베)/],
    names: ['공간 절단', '차원 참격', '공간 양단'],
    triggers: ['active'],
  },
  {
    matchAll: [/(아공간|보관|수납|꺼내|주머니)/],
    names: ['공간 수납', '무한 아공간', '차원 창고'],
    triggers: ['active'],
  },
  {
    matchAll: [/(접촉\s*없이|의식만으로|정신력만으로)/, /(들어|조종|움직|밀|분해|압축)/],
    names: ['염력', '극의 염동력', '만물 염동'],
    triggers: ['active'],
  },
  {
    matchAll: [/(투명|시야에서|존재감|기척)/, /(감추|지우|숨|은폐|들키지)/],
    names: ['완전 투명화', '절대 은신', '기척 소거'],
    triggers: ['active', 'passive'],
  },
  {
    matchAll: [/(상처|치명상|절단|손상)/, /(자동|끊임없이|즉시|스스로)/, /(회복|복구|되돌)/],
    names: ['초재생', '불멸 재생', '완전 자가재생'],
    triggers: ['passive'],
  },
  {
    matchAll: [/(상처|치명상|피로|질병|손상)/, /(회복|치유|복원|치료)/],
    names: ['완전 치유', '성광 치유', '절대 회복'],
    triggers: ['active'],
  },
  {
    matchAll: [/(죽음|사망|목숨|영혼)/, /(되살|부활|소생)/],
    names: ['절대 부활', '생명 소생', '사망 역전'],
    triggers: ['active'],
  },
  {
    matchAll: [/독/, /(무효|면역|중화|해독|막)/],
    names: ['독 면역', '만독불침', '절대 해독'],
    triggers: ['passive'],
  },
  {
    matchAll: [/(동물|짐승|생물|외형)/, /(변신|변환|바꾸)/],
    names: ['완전 변신', '애니마구스', '형태 변이'],
    triggers: ['active'],
  },
  {
    matchAll: [/(그림자|어둠)/, /(이동|통로|숨어|넘나)/],
    names: ['그림자 이동', '암영 도약', '그림자 지배'],
    triggers: ['active'],
  },
  {
    matchAll: [/(분신|동일한\s*모습|복제)/],
    names: ['실체 분신', '다중 분신술', '환영 분신'],
    triggers: ['active'],
  },
  {
    matchAll: [/(환영|오감|착각|신기루)/],
    names: ['절대 환영', '현실 환술', '오감 지배'],
    triggers: ['active'],
  },
  {
    matchAll: [/(중력|무중력|인력|척력)/],
    names: ['중력 지배', '중력 조작', '절대 인력'],
    triggers: ['active'],
  },
  {
    matchAll: [/(언어|말|문자)/, /(이해|구사|번역|통역)/],
    names: ['만국어 이해', '언어 초월', '만물 통역'],
    triggers: ['passive'],
  },
  {
    matchAll: [/(영창|주문)/, /(생략|없이|의지만으로)/],
    names: ['무영창', '절대 무영창', '의지 발현'],
    triggers: ['passive'],
  },
  {
    matchAll: [/(반사|되돌|튕겨)/],
    names: ['절대 반사', '완전 카운터', '인과 반사'],
    triggers: ['active'],
  },
  {
    matchAll: [/(흡수|포식|빨아들)/],
    names: ['만물 흡수', '마력 포식', '절대 드레인'],
    triggers: ['active', 'passive'],
  },
  {
    matchAll: [/(방어막|결계|방벽|보호막|차단)/],
    names: ['절대 결계', '난공불락 방벽', '완전 보호막'],
    triggers: ['active'],
  },
  {
    matchAll: [/(소환|강림|불러내)/],
    names: ['차원의 소환', '정령 강림', '군단 소환'],
    triggers: ['active'],
  },
];

export function suggestAbilityNamesFromDescription(
  rawDesc: string
): AbilityNameSuggestionResult | null {
  const desc = rawDesc.trim();
  if (desc.length < 4) return null;

  const matchedNames: string[] = [];
  let suggestedTriggers: AbilityTrigger[] | null = null;

  // 1) 구체적인 개념 규칙 매칭
  for (const rule of DESC_CONCEPT_RULES) {
    if (rule.matchAll.every((rx) => rx.test(desc))) {
      for (const n of rule.names) {
        if (!matchedNames.includes(n)) matchedNames.push(n);
      }
      if (!suggestedTriggers) suggestedTriggers = rule.triggers;
    }
  }

  // 2) 속성 + 작용 키워드 조합 생성
  const normalized = normalizeAbilityName(desc);
  let matchedElement: { label: string; short: string; kw: string } | null = null;
  for (const el of ELEMENT_PATTERNS) {
    for (const kw of el.keywords) {
      if (kw.length === 1) continue;
      if (normalized.includes(kw)) {
        if (!matchedElement || kw.length > matchedElement.kw.length) {
          matchedElement = {
            label: el.label,
            short: el.label.split('·')[0],
            kw,
          };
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

  if (matchedElement && matchedAction) {
    const combo = [
      `${matchedElement.short} ${matchedAction.kw}`,
      `절대 ${matchedElement.short} ${matchedAction.kw}`,
      `${matchedElement.short} 지배`,
    ];
    for (const n of combo) {
      if (!matchedNames.includes(n)) matchedNames.push(n);
    }
    if (!suggestedTriggers) suggestedTriggers = matchedAction.pattern.triggers;
  } else if (matchedElement && matchedNames.length < 3) {
    const fallback = [
      `${matchedElement.short} 지배`,
      `${matchedElement.short} 조작`,
      `극의·${matchedElement.short}`,
    ];
    for (const n of fallback) {
      if (!matchedNames.includes(n)) matchedNames.push(n);
    }
    if (!suggestedTriggers) suggestedTriggers = ['active'];
  } else if (matchedAction && matchedNames.length < 3) {
    const fallback = [`절대 ${matchedAction.kw}`, `극의 ${matchedAction.kw}`];
    for (const n of fallback) {
      if (!matchedNames.includes(n)) matchedNames.push(n);
    }
    if (!suggestedTriggers) suggestedTriggers = matchedAction.pattern.triggers;
  }

  if (matchedNames.length === 0) return null;

  return {
    names: matchedNames.slice(0, 4),
    triggers: suggestedTriggers ?? ['active'],
  };
}
