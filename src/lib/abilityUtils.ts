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
  // ================= 시간 / 예지 =================
  {
    keywords: ['시간정지', '타임스톱', '시간멈춤'],
    triggers: ['active'],
    description:
      '지정 영역이나 세계 전체의 시간 흐름을 완전히 정지시켜 모든 물리·마법·인과를 묶어둔 채 시전자만 절대적으로 행동한다.',
  },
  {
    keywords: ['시간역행', '시간되감기'],
    triggers: ['active'],
    description:
      '특정 대상이나 영역의 시간 축을 과거로 되돌려 파괴·부상·소멸한 현상까지 원래 상태 그대로 복원한다.',
  },
  {
    keywords: ['회귀', '타임리프'],
    triggers: ['active'],
    description:
      '현재의 기억과 경험을 모두 유지한 채 시전자의 의식과 존재를 과거의 특정 분기점으로 완전히 되돌려 역사를 다시 쓴다.',
  },
  {
    keywords: ['시간가속'],
    triggers: ['active'],
    description:
      '자신이나 지정 대상의 시간 흐름 자체를 수십 배 이상 가속해, 타인에게 정지한 것처럼 보이는 초월적 속도로 행동한다.',
  },
  {
    keywords: ['시간둔화', '시간감속'],
    triggers: ['active'],
    description:
      '상대나 지정 영역의 시간 흐름을 극단적으로 늦추어 사고·공격·마법 발동과 투사체까지 사실상 정지에 가깝게 묶는다.',
  },
  {
    keywords: ['가속', '신속', '헤이스트'],
    triggers: ['active'],
    description:
      '신체의 순발력·반응 속도·이동 기동을 빛의 경지까지 끌어올려 연격과 회피에서 절대적 우위를 점한다.',
  },
  {
    keywords: ['미래시'],
    triggers: ['active', 'passive'],
    description:
      '앞으로 일어날 수많은 미래의 분기와 결과를 눈으로 보듯 선명히 관측해, 모든 공격과 사건을 발생 이전에 완벽히 대응한다.',
  },
  {
    keywords: ['예지', '예언'],
    triggers: ['active', 'passive'],
    description:
      '인과율의 흐름을 읽어 다가올 중대한 사건·위협·운명의 전환점을 미리 간파하고 필연적인 결말까지 예견한다.',
  },
  {
    keywords: ['과거시'],
    triggers: ['active'],
    description:
      '장소나 사물, 인물에 새겨진 시간의 잔향을 읽어 과거에 벌어졌던 모든 사건과 대화, 진실을 그대로 재생해 본다.',
  },

  // ================= 공간 / 이동 / 중력 =================
  {
    keywords: ['순간이동', '텔레포트', '공간이동'],
    triggers: ['active'],
    description:
      '거리·시야·장애물·공간 결계의 제약 없이 인식하거나 기억하는 모든 좌표로 지연 없이 즉시 도약하며, 지정 대상까지 함께 전이한다.',
  },
  {
    keywords: ['점멸', '블링크'],
    triggers: ['active'],
    description:
      '선딜레이와 마력 흔적 없이 초근거리·중거리 사이를 연속 순간 도약해 적의 시야와 사각을 완벽히 농락한다.',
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
    keywords: ['공간왜곡'],
    triggers: ['active'],
    description:
      '주변 공간의 거리·방향·좌표를 자유롭게 뒤틀어 날아오는 공격을 빗나가게 하거나 적을 끝없는 미궁 속에 가둔다.',
  },
  {
    keywords: ['차원이동', '이계도약'],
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
    keywords: ['비행', '플라이'],
    triggers: ['active'],
    description:
      '도구나 영창 없이 창공을 자유자재로 누비며 초고속 직선 기동·급선회·공중 전투를 완벽히 수행한다.',
  },
  {
    keywords: ['공중부양', '부유'],
    triggers: ['active'],
    description:
      '자신이나 지정 대상을 지면과 중력에서 자유롭게 띄워 올려 추락·지형 제약·바닥 함정을 완전히 무력화한다.',
  },
  {
    keywords: ['중력조작', '중력'],
    triggers: ['active'],
    description:
      '광범위한 공간과 대상에 작용하는 중력·인력·척력을 자유자재로 증폭·역전시켜 궤도와 공간 자체를 압도적으로 짓누른다.',
  },
  {
    keywords: ['무중력'],
    triggers: ['active'],
    description:
      '지정 영역의 중력을 완전히 소멸시켜 적의 균형과 기동을 무너뜨리고 모든 물체와 공격의 관성을 지배한다.',
  },

  // ================= 은폐 / 감각 / 안구 =================
  {
    keywords: ['투명화', '투명', '광학은폐'],
    triggers: ['active'],
    description:
      '빛과 그림자를 완벽히 굴절·소거해 어떠한 시각·광학 수단으로도 형체를 일절 포착할 수 없는 완전 투명 상태가 된다.',
  },
  {
    keywords: ['은신', '잠행', '스텔스'],
    triggers: ['active', 'passive'],
    description:
      '주변 환경과 일체화해 시야·발소리·냄새·기척을 모두 감추고, 전투 한가운데서도 감지망에 걸리지 않고 이동한다.',
  },
  {
    keywords: ['기척차단'],
    triggers: ['passive', 'active'],
    description:
      '살기·호흡·체온·마력 파동·인과적 흔적까지 완전히 지워내어 최상위 감지 능력조차 존재 여부를 인식하지 못하게 만든다.',
  },
  {
    keywords: ['감정', '감정안'],
    triggers: ['active', 'passive'],
    description:
      '대상·물품·술식의 진명, 등급, 숨겨진 옵션, 구성 성분과 상태 정보를 은폐와 위장을 뚫고 완벽히 판독한다.',
  },
  {
    keywords: ['진안'],
    triggers: ['passive', 'active'],
    description:
      '모든 환술·변신·위장·거짓을 일순간에 꿰뚫어 사물과 존재의 본질적인 진실과 근원 구조를 그대로 직시한다.',
  },
  {
    keywords: ['간파'],
    triggers: ['passive', 'active'],
    description:
      '상대의 미세한 근육 움직임·마력 흐름·전투 습관을 읽어 공격 궤적과 결정적 약점을 사전에 완벽히 꿰뚫어 본다.',
  },
  {
    keywords: ['심안'],
    triggers: ['passive'],
    description:
      '시각에 의존하지 않고 의식과 직감만으로 사방의 공간·기류·살기·보이지 않는 공격까지 입체적으로 완벽히 파악한다.',
  },
  {
    keywords: ['마안'],
    triggers: ['active', 'passive'],
    description:
      '시선이 닿은 대상에게 마력을 직접 투사해 마력 회로를 해독하거나 석화·속박·붕괴 같은 고유 권능을 즉시 발동한다.',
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
    keywords: ['마나감지', '마력감지'],
    triggers: ['passive'],
    description:
      '광대한 영역에 흐르는 마나의 농도·속성·술식 구조와 숨겨진 마법진을 오차 없이 정밀하게 포착한다.',
  },
  {
    keywords: ['기척감지'],
    triggers: ['passive'],
    description:
      '은신하거나 투명화된 존재를 포함해 주변 모든 생명체의 위치·수·적의·강함을 본능적으로 완벽히 파악한다.',
  },
  {
    keywords: ['위험감지'],
    triggers: ['passive'],
    description:
      '치명적인 기습·함정·저주·암살 시도가 발동하기 직전에 그 방향과 위력을 즉각 경고해 치명상을 원천 회피한다.',
  },
  {
    keywords: ['직감'],
    triggers: ['passive'],
    description:
      '논리와 계산을 뛰어넘는 초월적 감각으로 혼돈 속에서도 언제나 가장 유리한 선택과 최적의 회피 경로를 본능적으로 찾아낸다.',
  },

  // ================= 생명 / 치유 / 내성 / 방어 =================
  {
    keywords: ['치유', '힐', '치료', '성치유'],
    triggers: ['active'],
    description:
      '타인이나 자신의 치명상, 사지 결손, 장기 손상, 저주와 영혼의 상흔까지 단숨에 완전한 최상 상태로 복원해 낸다.',
  },
  {
    keywords: ['회복'],
    triggers: ['active', 'passive'],
    description:
      '소모된 체력·마나·정신력과 피로를 폭발적인 속도로 되돌려 장기전에서도 지치지 않는 최상의 컨디션을 유지한다.',
  },
  {
    keywords: ['초재생'],
    triggers: ['passive'],
    description:
      '사지 절단·장기 파열·독과 저주 침식까지 입는 즉시 순식간에 원상 복구하며, 영혼이 남아 있는 한 불멸에 가까운 재생력을 발휘한다.',
  },
  {
    keywords: ['자가재생', '재생'],
    triggers: ['passive'],
    description:
      '별도의 시전 없이 체내 생명력이 상시 작동해 입은 외상과 내상을 지속적으로 빠르게 복원한다.',
  },
  {
    keywords: ['부활', '소생'],
    triggers: ['active'],
    description:
      '죽음의 경계를 넘어선 영혼을 붙잡아 육체와 함께 완전한 상태로 되살리며, 사망 판정 자체를 뒤집는다.',
  },
  {
    keywords: ['환생'],
    triggers: ['passive', 'active'],
    description:
      '육체가 소멸하더라도 영혼과 핵심 기억·권능을 보존한 채 새로운 육체나 생명으로 다시 태어나 존재를 이어간다.',
  },
  {
    keywords: ['독면역'],
    triggers: ['passive'],
    description:
      '신독과 개념독을 포함한 모든 독소와 맹독을 완벽히 무효화하며, 체내에 들어온 독을 오히려 에너지로 흡수·전환한다.',
  },
  {
    keywords: ['독내성'],
    triggers: ['passive'],
    description:
      '강력한 독소와 부식 성분의 피해를 압도적으로 경감하고, 중독되더라도 신체가 빠르게 항체를 형성해 무력화한다.',
  },
  {
    keywords: ['해독'],
    triggers: ['active'],
    description:
      '대상이나 자신에게 침투한 치명적인 맹독·신경독·마독의 구조를 분해해 흔적 없이 완전히 정화한다.',
  },
  {
    keywords: ['상태이상면역', '상태이상내성'],
    triggers: ['passive'],
    description:
      '저주, 마비, 석화, 즉사, 출혈, 혼란, 속박 등 모든 유해한 상태 이상 효과를 절대적으로 무효화한다.',
  },
  {
    keywords: ['정신면역', '정신내성'],
    triggers: ['passive'],
    description:
      '정신 지배, 세뇌, 최면, 공포, 광기, 환술 등 의식을 흔드는 모든 정신 계열 간섭을 완전히 무효화한다.',
  },
  {
    keywords: ['마법저항', '마법내성', '마력저항'],
    triggers: ['passive'],
    description:
      '외부에서 가해지는 모든 속성 마법과 고위 술식의 위력을 압도적으로 감쇄시켜 치명적인 마법 피해를 차단한다.',
  },
  {
    keywords: ['항마'],
    triggers: ['passive', 'active'],
    description:
      '접촉하거나 다가오는 마력 구조 자체를 붕괴·소멸시켜 최상위 마법과 저주조차 시전자 앞에서 무효화한다.',
  },
  {
    keywords: ['금강불괴'],
    triggers: ['passive'],
    description:
      '육체 전체를 파괴 불가능한 절대 경지로 승화시켜 어떠한 물리 참격·관통·충격파에도 상처 하나 입지 않는다.',
  },
  {
    keywords: ['철벽', '물리내성', '강철피부'],
    triggers: ['passive', 'active'],
    description:
      '피부와 근골의 방어력을 극대화해 강철 이상의 내구도로 모든 물리 타격과 칼날을 튕겨낸다.',
  },

  // ================= 전투 / 결계 / 흡수 / 소환 =================
  {
    keywords: ['검기'],
    triggers: ['active'],
    description:
      '검신에 마나와 오라를 응축해 칼날의 절삭력과 사거리를 비약적으로 끌어올려 원거리까지 날카로운 참격을 날린다.',
  },
  {
    keywords: ['검강'],
    triggers: ['active'],
    description:
      '검기를 극한까지 고밀도로 실체화해 빛나는 강기(罡氣)로 거대한 산과 최상위 결계, 대마법까지 일격에 양단한다.',
  },
  {
    keywords: ['결계'],
    triggers: ['active'],
    description:
      '지정 영역에 물리·마법·정신·공간 간섭까지 모두 차단하는 절대 영역을 전개하고, 내부의 법칙과 출입을 완벽히 통제한다.',
  },
  {
    keywords: ['방벽'],
    triggers: ['active'],
    description:
      '전방이나 원하는 위치에 난공불락의 마력 장벽을 즉시 세워 대군의 포격과 최상위 일격을 정면으로 완벽히 막아낸다.',
  },
  {
    keywords: ['보호막', '실드', '배리어'],
    triggers: ['active', 'passive'],
    description:
      '자신이나 아군의 몸을 빈틈없이 감싸는 고밀도 방어막을 전개해 외부의 모든 물리·속성 충격을 대신 흡수한다.',
  },
  {
    keywords: ['반사', '미러'],
    triggers: ['active'],
    description:
      '날아오는 모든 물리 공격·마법·저주·개념 효과를 피해 없이 완전히 튕겨내어 배가된 위력으로 시전자에게 되돌린다.',
  },
  {
    keywords: ['카운터'],
    triggers: ['active'],
    description:
      '상대의 공격이 닿는 찰나의 빈틈을 포착해 들어온 힘을 무력화하는 동시에 치명적인 반격을 즉각 꽂아 넣는다.',
  },
  {
    keywords: ['마나흡수', '마력흡수'],
    triggers: ['active', 'passive'],
    description:
      '상대의 마나와 날아오는 마법 술식의 마력 자체를 통째로 빨아들여 소멸시키고 자신의 순수 마력으로 치환한다.',
  },
  {
    keywords: ['생명력흡수', '흡혈', '드레인'],
    triggers: ['active'],
    description:
      '상대의 생명력과 기력을 강제로 흡수해 상대를 급격히 쇠약하게 만드는 동시에 자신의 상처와 활력을 즉시 회복한다.',
  },
  {
    keywords: ['흡수'],
    triggers: ['active', 'passive'],
    description:
      '외부에서 가해지는 에너지·속성 공격·힘을 통째로 포식해 피해를 무효화하고 자신의 힘과 자원으로 전환한다.',
  },
  {
    keywords: ['정령소환'],
    triggers: ['active'],
    description:
      '원소의 정점에 선 최상위 대정령들과 공명해 차원의 제약 없이 현계로 강림시키고 자연 법칙을 함께 지배한다.',
  },
  {
    keywords: ['사역마'],
    triggers: ['active', 'passive'],
    description:
      '영혼으로 결속된 고유 사역마를 언제든 호출해 시야·감각을 실시간 공유하며 정찰·보조·협공을 완벽히 수행한다.',
  },
  {
    keywords: ['소환'],
    triggers: ['active'],
    description:
      '시공간의 제약을 넘어 계약한 신수·환수·존재들을 다수 동시에 현계로 불러내 완벽한 연계로 지휘한다.',
  },
  {
    keywords: ['사령술', '네크로맨시'],
    triggers: ['active'],
    description:
      '죽음과 사령의 법칙을 지배해 수많은 망자와 전설적 영령을 생전의 전투력 그대로 일으켜 군단 단위로 통솔한다.',
  },
  {
    keywords: ['강령술'],
    triggers: ['active'],
    description:
      '저승의 영혼이나 위대한 선인의 영령을 현계나 자신의 육체에 강림시켜 그 지식·기억·고유 능력을 직접 행사한다.',
  },

  // ================= 변신 / 분신 / 환영 =================
  {
    keywords: ['애니마구스'],
    triggers: ['active'],
    description:
      '지팡이나 주문, 감지 흔적 없이 생각만으로 순식간에 고유 동물 형태로 완전 변신하며, 인간의 지성과 마법 감각을 그대로 유지한다.',
  },
  {
    keywords: ['변신', '변신술'],
    triggers: ['active'],
    description:
      '자신과 대상의 외형·목소리·신체 구조·종족 특성까지 세포 단위로 완벽히 변환해 원하는 형태와 능력을 자유롭게 구현한다.',
  },
  {
    keywords: ['의태'],
    triggers: ['active'],
    description:
      '특정 인물·생물·사물의 겉모습뿐 아니라 버릇·목소리·기척·마력 파장까지 오차 없이 완벽히 모방해 정체를 속인다.',
  },
  {
    keywords: ['분신', '분신술', '환영분신'],
    triggers: ['active'],
    description:
      '본체와 동등한 사고·마력·전투력을 지닌 실체 분신을 다수 생성해 독립 행동시키며, 모든 분신의 감각과 경험을 실시간 공유한다.',
  },
  {
    keywords: ['환영', '신기루'],
    triggers: ['active'],
    description:
      '시각·청각·촉각 등 오감을 완벽히 속이는 정교한 가상을 공간에 투영해 현실과 구분할 수 없는 착각을 일으킨다.',
  },
  {
    keywords: ['환술'],
    triggers: ['active'],
    description:
      '대상의 의식과 시간 감각까지 장악해 완벽한 가상 세계를 덮어씌우며, 환술 속에서 입은 충격과 피해를 현실로 구현한다.',
  },

  // ================= 정신 / 언어 / 그림자 =================
  {
    keywords: ['레질리먼시'],
    triggers: ['active'],
    description:
      '시선이나 의식 접촉만으로 상대의 표층·심층 사고, 감정, 봉인된 기억까지 깊이 파고들어 의식의 심연을 완벽히 열람한다.',
  },
  {
    keywords: ['독심술', '마음읽기'],
    triggers: ['active', 'passive'],
    description:
      '표층 사고는 물론 무의식과 심층 사고, 숨긴 진심과 계획, 감정의 뿌리까지 거리와 위장을 뚫고 완벽히 읽어낸다.',
  },
  {
    keywords: ['오클러먼시'],
    triggers: ['passive', 'active'],
    description:
      '감정·사고·기억을 철벽같이 봉쇄해 최상위 레질리먼시와 정신 침투를 완전히 차단하며, 역으로 위조된 사고나 가짜 기억을 상대에게 보여준다.',
  },
  {
    keywords: ['정신방어', '마음닫기'],
    triggers: ['passive', 'active'],
    description:
      '자아와 정신 영역에 난공불락의 방벽을 둘러 모든 독심술·세뇌·정신 충격·환술 침투를 원천 차단한다.',
  },
  {
    keywords: ['정신지배'],
    triggers: ['active'],
    description:
      '대상의 의식과 자아 깊숙이 침투해 저항을 완전히 무너뜨리고, 사고와 행동 전체를 시전자의 뜻대로 완벽히 조종한다.',
  },
  {
    keywords: ['매혹'],
    triggers: ['active', 'passive'],
    description:
      '압도적인 매력과 감정의 파동으로 대상의 경계심과 적의를 녹여내어 깊은 호감과 자발적인 헌신을 이끌어낸다.',
  },
  {
    keywords: ['세뇌'],
    triggers: ['active'],
    description:
      '대상의 가치관·신념·기억의 연결을 근본적으로 재편성해 시전자에 대한 절대적 충성과 새로운 인식을 영구적으로 심는다.',
  },
  {
    keywords: ['최면'],
    triggers: ['active'],
    description:
      '시선·목소리·암시를 매개로 대상의 의식을 깊은 최면 상태로 유도해 특정 조건에서 지정된 행동을 무의식적으로 실행하게 만든다.',
  },
  {
    keywords: ['기억조작'],
    triggers: ['active'],
    description:
      '대상의 기억을 정교하게 편집·재구성하거나 완전히 새로운 가짜 기억을 이식해 실제 경험처럼 믿게 만든다.',
  },
  {
    keywords: ['기억소거', '망각'],
    triggers: ['active'],
    description:
      '대상이나 다수의 의식에서 지정한 사건·인물·지식에 관한 기억을 부작용과 흔적 없이 완벽히 지워낸다.',
  },
  {
    keywords: ['텔레파시', '염화', '정신감응'],
    triggers: ['active'],
    description:
      '거리와 차원의 제약 없이 다수의 대상과 실시간으로 사고·이미지·감각을 직접 공유하며, 도청이 불가능한 정신 통신망을 구축한다.',
  },
  {
    keywords: ['만국어', '언어이해', '번역'],
    triggers: ['passive'],
    description:
      '고대어·이계어·고유 문자·동식물과 정령의 의사까지 세상의 모든 언어를 듣는 즉시 완벽히 이해하고 자유롭게 구사한다.',
  },
  {
    keywords: ['파셀통그'],
    triggers: ['passive'],
    description:
      '모든 뱀과 파충류 계열 마법 생물의 언어를 선천적으로 이해·구사하며, 의지를 실어 명령하고 교감한다.',
  },
  {
    keywords: ['그림자이동', '그림자잠행'],
    triggers: ['active'],
    description:
      '세상의 모든 그림자를 하나의 통로로 연결해 그림자 속으로 숨어들고 원하는 그림자 위치로 즉시 넘나든다.',
  },
  {
    keywords: ['그림자조작'],
    triggers: ['active'],
    description:
      '어둠과 그림자를 자유롭게 실체화해 칼날·사슬·방벽·분신·영역으로 형상화하며, 그림자를 밟아 대상의 본체까지 속박한다.',
  },

  // ================= 축복 / 저주 / 봉인 / 정화 / 제작 =================
  {
    keywords: ['축복', '성축복'],
    triggers: ['active'],
    description:
      '대상에게 최상위 신성 축복을 부여해 모든 능력치·회복력·마력 효율을 비약적으로 끌어올리고 해로운 기운을 몰아낸다.',
  },
  {
    keywords: ['가호'],
    triggers: ['passive'],
    description:
      '초월적 존재나 세계의 가호가 상시 깃들어 치명적 위협에서 보호받고 모든 시도에서 최상의 효율과 생존력을 유지한다.',
  },
  {
    keywords: ['저주'],
    triggers: ['active'],
    description:
      '일반 정화로 풀리지 않는 심층 저주와 인과 낙인을 새겨 대상의 힘·생명력·운명을 지속적으로 갉아먹고 무력화한다.',
  },
  {
    keywords: ['주술'],
    triggers: ['active'],
    description:
      '매개체·진명·언령을 이용해 원거리에서도 대상의 육체와 운명에 정교한 제약·고통·지배 술식을 걸어 조종한다.',
  },
  {
    keywords: ['봉인'],
    triggers: ['active'],
    description:
      '대상의 고유 능력·마력·영혼·존재 자체를 다중 술식과 인장 속에 영구적으로 가두어 발현과 탈출을 원천 차단한다.',
  },
  {
    keywords: ['속박', '구속'],
    triggers: ['active'],
    description:
      '보이지 않는 마력 사슬과 공간 압력으로 대상의 육체와 움직임을 즉각 결박해 저항과 회피를 완전히 봉쇄한다.',
  },
  {
    keywords: ['정화'],
    triggers: ['active'],
    description:
      '최상위 저주·오염·맹독·타락·사악한 기운을 근원부터 완전히 씻어내어 대상과 공간을 본래의 순수한 상태로 되돌린다.',
  },
  {
    keywords: ['해제', '디스펠'],
    triggers: ['active'],
    description:
      '전개된 마법·결계·강화 버프·세뇌·복합 술식의 마력 구조를 즉시 분석하고 단숨에 완전 해체한다.',
  },
  {
    keywords: ['연금술'],
    triggers: ['active'],
    description:
      '만물의 원소와 등가 법칙을 극의까지 통달해 물질을 변환하고 현자의 돌·최상위 영약·신화급 합금을 자유롭게 제련한다.',
  },
  {
    keywords: ['연성'],
    triggers: ['active'],
    description:
      '접촉하거나 인식한 물질의 분자·마력 구조를 순식간에 분해하고 원하는 형태와 성질의 구조물·무기로 즉시 재구축한다.',
  },
  {
    keywords: ['창조'],
    triggers: ['active'],
    description:
      '재료와 기존 법칙의 제약을 넘어 순수한 마력과 의지만으로 무(無)에서 신화급 물품·생명·법칙까지 완전하게 창조해 낸다.',
  },
  {
    keywords: ['인챈트', '마법부여'],
    triggers: ['active'],
    description:
      '어떠한 물품이나 육체에도 영구적인 최상위 마법 속성·고유 권능·복합 술식을 손실 없이 각인해 신기급으로 승격시킨다.',
  },

  // ================= 마법 / 신체 / 권능 =================
  {
    keywords: ['무영창', '무음영창'],
    triggers: ['passive'],
    description:
      '주문 영창과 동작을 완전히 생략하고 순수한 의지만으로 최상위 대마법조차 지연 없이 즉시 발동한다.',
  },
  {
    keywords: ['이중영창', '다중영창'],
    triggers: ['passive', 'active'],
    description:
      '서로 다른 고위 마법과 술식을 동시에 전개·연결해 연쇄 발동하거나 융합 대마법으로 합성 시전한다.',
  },
  {
    keywords: ['병렬사고'],
    triggers: ['passive'],
    description:
      '의식을 여러 갈래의 독립된 사고 회로로 분할해 전투 판단·마법 연산·다중 시전을 동시에 오차 없이 처리한다.',
  },
  {
    keywords: ['멀티태스킹', 'multitasking', '다중작업', '동시수행', '동시처리', '병렬처리'],
    triggers: ['passive'],
    description:
      '서로 다른 다수의 행동·신체 동작·마법 시전·감각 탐색·복합 업무를 집중력 분산이나 효율 저하 없이 동시에 완벽한 숙련도로 수행한다.',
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
    keywords: ['위압', '용의위압'],
    triggers: ['active', 'passive'],
    description:
      '존재 자체가 뿜어내는 압도적인 공포와 기세로 광범위한 적들의 전의를 꺾고 움직임과 마법 시전을 완전히 억누른다.',
  },
  {
    keywords: ['패기'],
    triggers: ['active', 'passive'],
    description:
      '강철 같은 의지를 물리적·정신적 파동으로 실체화해 약자를 일순간에 제압하고, 공격과 방어에 절대적인 관통력을 싣는다.',
  },
  {
    keywords: ['용언'],
    triggers: ['active'],
    description:
      '용족의 근원 언어로 세계의 마나와 법칙에 직접 명령을 내려, 선언한 현상을 거대한 규모와 절대 위력으로 즉시 구현한다.',
  },
  {
    keywords: ['언령'],
    triggers: ['active'],
    description:
      '마력이 실린 말 한마디로 대상의 행동·상태·현실의 인과를 강제해 입 밖으로 꺼낸 선언을 그대로 현실화한다.',
  },
  {
    keywords: ['행운'],
    triggers: ['passive'],
    description:
      '확률과 우연의 흐름이 시전자에게 절대적으로 유리하게 작용해 치명적 위기를 기적처럼 회피하고 언제나 최선의 결과를 얻는다.',
  },
  {
    keywords: ['기연'],
    triggers: ['passive'],
    description:
      '운명의 이끌림으로 숨겨진 비보·전설적 스승·희귀한 인연과 성장의 기회가 시전자에게 자연스럽게 모여든다.',
  },

  // ================= 공간 지각 / 초감각 / 탐지 =================
  {
    keywords: ['공간지각능력', '공간지각', '입체지각', '3차원지각', '초공간지각'],
    triggers: ['passive'],
    description:
      '주변 공간의 거리·좌표·고저·구조·사각지대와 모든 물체의 궤적·속도를 3차원 입체 지도처럼 단 한 치의 오차도 없이 완벽하게 파악한다.',
  },
  {
    keywords: ['전방위감지', '360도감지', '전방위시야', '사각없음'],
    triggers: ['passive'],
    description:
      '시야의 방향과 사각지대, 장애물과 어둠의 제약 없이 사방 360도 전 영역의 움직임과 기습 공격을 동시에 감지한다.',
  },
  {
    keywords: ['살기감지', '적의감지', '암살감지'],
    triggers: ['passive'],
    description:
      '적의 살기·적의·기습 의도와 공격 발동 직전의 미세한 파동까지 거리와 은신을 뚫고 즉각 포착한다.',
  },
  {
    keywords: ['진실감지', '거짓말탐지', '거짓간파', '진위판별'],
    triggers: ['passive'],
    description:
      '상대의 말·표정·목소리·의식 파동에서 진실과 거짓, 숨긴 의도와 모순을 단 한 치의 오차도 없이 즉시 판별한다.',
  },
  {
    keywords: ['약점간파', '구조파악', '구조분석', '급소간파'],
    triggers: ['passive', 'active'],
    description:
      '대상의 육체·갑옷·결계·마법 술식·물체의 내부 구조와 치명적 약점·붕괴 지점을 한눈에 꿰뚫어 본다.',
  },
  {
    keywords: ['초청각', '천리청', '절대청각'],
    triggers: ['passive'],
    description:
      '수 킬로미터 밖의 속삭임, 벽 너머의 심장 박동, 미세한 기류와 음파 진동까지 원하는 소리만 선명하게 골라 듣는다.',
  },
  {
    keywords: ['열감지', '열시야', '적외선시야'],
    triggers: ['passive'],
    description:
      '물체와 생명체가 발산하는 미세한 열 에너지 분포를 시각적으로 포착해 암흑·연막·투명 은신 속의 대상까지 정확히 찾아낸다.',
  },
  {
    keywords: ['야간시야', '암시', '다크비전'],
    triggers: ['passive'],
    description:
      '빛이 전혀 없는 칠흑 같은 어둠과 심연 속에서도 대낮처럼 선명하게 색채와 거리, 미세한 움직임을 식별한다.',
  },
  {
    keywords: ['사이코메트리', '사물감응', '잔류사념', '기억감응'],
    triggers: ['active'],
    description:
      '사물이나 장소에 닿는 것만으로 그곳에 스며든 과거의 장면·소유자의 기억·감정·사건의 전말을 생생하게 읽어낸다.',
  },
  {
    keywords: ['공감각', '초감각', '육감'],
    triggers: ['passive'],
    description:
      '오감을 초월해 마력·감정·소리·살기·시간의 흐름까지 색채와 파동, 감촉으로 통합 지각하며 극한의 감각 민감도를 발휘한다.',
  },

  // ================= 언어 / 소통 / 명령 =================
  {
    keywords: ['다중언어출력', '다중언어', '언어출력', '다중발화', '동시통역', '동시번역'],
    triggers: ['active', 'passive'],
    description:
      '하나의 발화나 문장을 다수의 청자 각각에게 그들의 모국어·고유 언어로 동시에 출력·전달하며, 세상의 모든 언어를 완벽한 억양과 뉘앙스로 자유롭게 구사한다.',
  },
  {
    keywords: ['만물교감', '동물대화', '식물교감', '자연교감'],
    triggers: ['passive', 'active'],
    description:
      '인간뿐 아니라 모든 동물·식물·마수·정령·자연의 의사와 감정을 언어의 장벽 없이 직접 교감하고 의지를 전달한다.',
  },
  {
    keywords: ['절대명령', '강제명령', '기어스', '절대복종'],
    triggers: ['active'],
    description:
      '의지를 실어 내린 단 한 마디의 명령에 인과적 강제력을 부여해 대상의 의지와 저항을 초월해 반드시 이행하게 만든다.',
  },

  // ================= 사고 / 연산 / 기억 / 해답 =================
  {
    keywords: ['앤서토커', 'answertalker', '답을말하는자', '해답도출', '절대해답'],
    triggers: ['passive', 'active'],
    description:
      '마주한 모든 질문·수수께끼·전술 상황·인과 문제에 대해 조건과 원리를 초월하여 가장 정확하고 완벽한 최적의 해답을 즉각 직관적으로 도출한다.',
  },
  {
    keywords: ['고속사고', '초고속사고', '사고가속', '사고속도증폭'],
    triggers: ['passive', 'active'],
    description:
      '사고 처리 속도를 수백·수천 배 이상으로 가속해 찰나의 1초를 영원처럼 활용하며, 전장의 모든 변수 분석과 대응 전략 수립을 순식간에 끝마친다.',
  },
  {
    keywords: ['완전기억', '절대기억', '초기억력', '포토그래픽메모리', '영상기억'],
    triggers: ['passive'],
    description:
      '한 번 보고 듣거나 경험한 모든 정보·문서·장면·감각을 평생 망각 없이 원본 그대로 완벽히 저장하고 필요할 때 즉각 재생한다.',
  },
  {
    keywords: ['절대계산', '초연산', '미래연산', '확률계산', '전술연산', '벡터연산'],
    triggers: ['passive', 'active'],
    description:
      '물리 궤적·마력 수식·확률 변수·다수의 적 움직임까지 슈퍼컴퓨터를 초월하는 정밀도로 실시간 연산해 단 한 치의 오차 없는 최적 결과를 이끌어낸다.',
  },
  {
    keywords: ['평정심', '냉정침착', '명경지수', '감정통제', '부동심'],
    triggers: ['passive'],
    description:
      '어떠한 공포·분노·고통·정신 간섭과 절체절명의 위기 속에서도 감정이 흔들리지 않고 완벽히 차분하고 이성적인 판단 상태를 유지한다.',
  },
  {
    keywords: ['초집중', '극한집중', '몰입'],
    triggers: ['active'],
    description:
      '의식을 한 점에 극한까지 집중해 외부의 소음과 잡념을 완전히 차단하고, 신체 반응·정밀 조작·학습·전투 효율을 한계 이상으로 끌어올린다.',
  },
  {
    keywords: ['초학습', '천재적학습', '즉시습득', '속독', '속습'],
    triggers: ['passive'],
    description:
      '어떤 학문·무술·마법·기술이든 한 번 보거나 접하는 것만으로 원리를 완전히 체득해 단시간에 달인의 경지로 승화시킨다.',
  },

  // ================= 인식 은폐 / 정보 차단 =================
  {
    keywords: ['인식저해', '인식방해', '존재감은폐', '존재감소거'],
    triggers: ['passive', 'active'],
    description:
      '시야에 버젓이 존재해도 타인의 뇌가 시전자를 인지·주목하지 못하게 만들어 감시망과 기억에서 자연스럽게 지워진다.',
  },
  {
    keywords: ['인식조작', '인지왜곡'],
    triggers: ['active'],
    description:
      '대상이 보고 듣는 외형·거리·아군과 적의 구분·상황 인식 자체를 시전자의 의도대로 왜곡·조작한다.',
  },
  {
    keywords: ['흔적말소', '정보차단', '추적불가'],
    triggers: ['passive', 'active'],
    description:
      '발자국·체취·마력 잔재·예언과 점술의 실마리까지 시전자가 남긴 모든 물리적·마법적 흔적과 정보 추적을 완전히 소거한다.',
  },

  // ================= 초월 / 메타 / 시스템 =================
  {
    keywords: ['전지전능'],
    triggers: ['active', 'passive'],
    description:
      '세상의 모든 진리와 인과를 완벽히 꿰뚫어 아는 전지와, 의지하는 모든 것을 제약 없이 창조·개변·소멸시키는 전능을 동시에 행사하는 궁극의 권능이다.',
  },
  {
    keywords: ['전지', '전지의눈', '만물지식'],
    triggers: ['passive'],
    description:
      '과거·현재·미래와 모든 차원의 법칙·지식·비밀·인과를 한계 없이 꿰뚫어 알며, 모르는 것이 존재하지 않는 절대 지혜에 도달한다.',
  },
  {
    keywords: ['전능', '절대권능', '만능'],
    triggers: ['active', 'passive'],
    description:
      '물리 법칙·마법 체계·시간과 공간·생사의 제약마저 초월해 의지하는 모든 현상을 조건 없이 현실로 구현한다.',
  },
  {
    keywords: ['무한마력', '마력무한', '무한마나', '마나무한'],
    triggers: ['passive'],
    description:
      '마력이 고갈되지 않고 무한히 샘솟아 최상위 마법과 고유 능력을 대가나 휴식 없이 영구적으로 연속 발동한다.',
  },
  {
    keywords: ['즉사면역', '즉사내성', '불사'],
    triggers: ['passive'],
    description:
      '즉사 마법·저주·개념적 사망 판정과 치명적 급소 일격을 원천 무효화해 어떤 수단으로도 단번에 쓰러지지 않는다.',
  },
  {
    keywords: ['물리면역', '물리무효'],
    triggers: ['passive'],
    description:
      '검·총탄·충격파·폭발 등 모든 물리적 타격과 운동 에너지를 완전히 무효화해 상처 하나 입지 않는다.',
  },
  {
    keywords: ['마법면역', '마법무효', '절대마법면역'],
    triggers: ['passive'],
    description:
      '위계와 속성을 불문하고 외부에서 가해지는 모든 마법·술식·저주·마력 간섭을 완벽히 무효화한다.',
  },
  {
    keywords: ['능력복제', '스킬복제', '능력모방', '카피', '모방'],
    triggers: ['active'],
    description:
      '한 번 보거나 겪은 타인의 고유 능력·스킬·무술·마법의 구조를 즉각 분석해 원본과 동등하거나 그 이상의 출력으로 완벽히 복제해 사용한다.',
  },
  {
    keywords: ['능력강탈', '스킬강탈', '권능강탈', '능력약탈'],
    triggers: ['active'],
    description:
      '대상이 지닌 고유 능력·스킬·마력 특성을 뿌리째 빼앗아 자신의 것으로 완전히 흡수·귀속시킨다.',
  },
  {
    keywords: ['능력부여', '스킬부여', '권능부여'],
    triggers: ['active'],
    description:
      '자신이 지닌 능력이나 새롭게 창조한 스킬·특성을 타인이나 물체에 부여해 각성·강화시킨다.',
  },
  {
    keywords: ['한계돌파', '성장가속', '초성장', '무한성장'],
    triggers: ['passive', 'active'],
    description:
      '종족·신체·마력·스킬 숙련도의 성장 상한선을 완전히 해제해 경험과 단련에 비례해 끝없이 진화하고 강해진다.',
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
  {
    matchAll: [/(3차원|입체|거리|좌표|사각지대|궤적)/, /(파악|지각|인식|감지)/],
    names: ['공간지각능력', '초공간 지각', '전방위 감지'],
    triggers: ['passive'],
  },
  {
    matchAll: [/(해답|정답|답을|최적해)/, /(도출|알아내|찾아|직관)/],
    names: ['앤서토커', '절대 해답', '진리 도출'],
    triggers: ['passive', 'active'],
  },
  {
    matchAll: [/(다중|동시|여러|모든\s*언어)/, /(출력|발화|통역|전달|구사)/],
    names: ['다중 언어 출력', '동시 통역', '만국어 구사'],
    triggers: ['active', 'passive'],
  },
  {
    matchAll: [/(다수|여러|서로\s*다른)/, /(행동|작업|업무|과업|동작)/, /(동시에|병렬|분산\s*없이)/],
    names: ['멀티태스킹', '다중 수행', '완전 동시처리'],
    triggers: ['passive'],
  },
  {
    matchAll: [/(사고|생각)/, /(가속|고속|빠르게|병렬|동시에)/],
    names: ['고속 사고', '병렬 사고', '사고 가속'],
    triggers: ['passive', 'active'],
  },
  {
    matchAll: [/(한\s*번\s*본|망각\s*없이|완벽히\s*기억|원본\s*그대로)/],
    names: ['완전 기억', '절대 기억', '포토그래픽 메모리'],
    triggers: ['passive'],
  },
  {
    matchAll: [/(연산|계산|확률|궤적)/, /(실시간|정밀|오차\s*없이)/],
    names: ['절대 계산', '초연산', '전술 연산'],
    triggers: ['passive', 'active'],
  },
  {
    matchAll: [/(인식|존재감)/, /(저해|방해|인지.*못|지워|은폐)/],
    names: ['인식 저해', '존재감 은폐', '기척 차단'],
    triggers: ['passive', 'active'],
  },
  {
    matchAll: [/(능력|스킬)/, /(복제|모방|베껴|따라)/],
    names: ['능력 복제', '완전 모방', '스킬 카피'],
    triggers: ['active'],
  },
  {
    matchAll: [/(능력|스킬|권능)/, /(빼앗|강탈|약탈|흡수)/],
    names: ['능력 강탈', '스킬 약탈', '권능 탈취'],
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
