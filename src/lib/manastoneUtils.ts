export type ManaStoneGrade =
  | 'F'
  | 'E'
  | 'D'
  | 'C'
  | 'B'
  | 'A'
  | 'S'
  | 'SS'
  | 'SSS'
  | 'EX';

export const MANASTONE_GRADE_ORDER: ManaStoneGrade[] = [
  'F',
  'E',
  'D',
  'C',
  'B',
  'A',
  'S',
  'SS',
  'SSS',
  'EX',
];

export interface ManaStonePreset {
  grade: ManaStoneGrade;
  title: string;
  alias: string;
  colorHex: string;
  manaRange: string;
  manaShort: string;
  content: string;
}

export const MANASTONE_PRESETS: ManaStonePreset[] = [
  {
    grade: 'F',
    title: 'F급 마나석',
    alias: '잔광석 (최하급)',
    colorHex: '#94a3b8',
    manaRange: '최소 10 ~ 최대 50 MP',
    manaShort: '10~50 MP',
    content: [
      '• 등급: F급 (최하급 · 잔광석)',
      '• 마나량: 최소 10 ~ 최대 50 MP',
      '• 외형·색감: 탁한 회백색의 작은 파편 형태. 표면이 거칠고 빛이 거의 비치지 않으며, 가까이 대야 희미한 온기만 느껴진다.',
      '• 마력 순도·특성: 순도 10% 미만 / 극소량의 잔여 마력 (불순물 다수 포함)',
      '• 희귀도·산출지: 매우 흔함. 최하위 던전, 마수 잡졸, 일반 광산 표층에서 대량 채굴된다.',
      '• 주요 용도: 일반 가정용 조명·난방 연료, 초급 연금술 실습 재료, 소형 생활 마도구 배터리',
      '• 특징·주의: 단독으로는 전투·강화용으로 쓰기 어렵지만, 대량 정제하면 E급 마나석 1개 분량의 마력을 추출할 수 있다.',
    ].join('\n'),
  },
  {
    grade: 'E',
    title: 'E급 마나석',
    alias: '미광석 (하급)',
    colorHex: '#64b5f6',
    manaRange: '최소 50 ~ 최대 200 MP',
    manaShort: '50~200 MP',
    content: [
      '• 등급: E급 (하급 · 미광석)',
      '• 마나량: 최소 50 ~ 최대 200 MP',
      '• 외형·색감: 옅은 하늘빛이 감도는 반투명 원석. 손톱에서 엄지손가락 크기이며 어두운 곳에서 은은하게 빛난다.',
      '• 마력 순도·특성: 순도 15~25% / 하급 마법 1~2회 발동 분량',
      '• 희귀도·산출지: 흔함. 하급 던전 일반 몬스터 및 저급 마나 광맥에서 안정적으로 수급된다.',
      '• 주요 용도: 하급 마도구 동력원, 초급 포션·스크롤 제작 촉매, 수련생용 마력 회복 보조석',
      '• 특징·주의: 유통량이 가장 많아 화폐 대용이나 길드 기초 의뢰 보수로 널리 쓰인다.',
    ].join('\n'),
  },
  {
    grade: 'D',
    title: 'D급 마나석',
    alias: '담청석 (일반급)',
    colorHex: '#38bdf8',
    manaRange: '최소 200 ~ 최대 1,000 MP',
    manaShort: '200~1,000 MP',
    content: [
      '• 등급: D급 (일반급 · 담청석)',
      '• 마나량: 최소 200 ~ 최대 1,000 MP',
      '• 외형·색감: 맑은 담청색 결정체. 각이 뚜렷하고 내부에 미세한 빛의 입자가 떠다니는 것처럼 보인다.',
      '• 마력 순도·특성: 순도 30~40% / 일반 전투원·중하급 마법사의 실전 보조 마력',
      '• 희귀도·산출지: 보통. 일반 던전 중층 및 정예 하급 마수의 마핵에서 획득된다.',
      '• 주요 용도: 일반 전투용 무기 인챈트, 중형 마도 차량·선박 연료, 방어 결계 유지 장치',
      '• 특징·주의: 상업·산업 전반의 표준 규격 마나석으로, 마도 공학 부품의 기본 에너지원으로 가장 많이 소비된다.',
    ].join('\n'),
  },
  {
    grade: 'C',
    title: 'C급 마나석',
    alias: '청정석 (중급)',
    colorHex: '#2563eb',
    manaRange: '최소 1,000 ~ 최대 5,000 MP',
    manaShort: '1,000~5,000 MP',
    content: [
      '• 등급: C급 (중급 · 청정석)',
      '• 마나량: 최소 1,000 ~ 최대 5,000 MP',
      '• 외형·색감: 선명하고 투명한 깊은 파란색 보석 형태. 내부 탁도가 거의 없고 맑은 공명음을 낸다.',
      '• 마력 순도·특성: 순도 45~55% / 중급 마법 수 회 연속 발동 및 장비 장기 유지 가능',
      '• 희귀도·산출지: 다소 희귀. 중급 던전 보스급 개체나 고농도 마나 지맥에서 산출된다.',
      '• 주요 용도: 중급 아티팩트 핵심 코어, 중급 회복·버프 포션 주재료, 도시 외곽 방어막 동력',
      '• 특징·주의: 이 등급부터 속성 마력(화·수·풍·토 등)이 자연적으로 깃든 속성 마나석이 종종 발견된다.',
    ].join('\n'),
  },
  {
    grade: 'B',
    title: 'B급 마나석',
    alias: '벽람석 (상급)',
    colorHex: '#10b981',
    manaRange: '최소 5,000 ~ 최대 25,000 MP',
    manaShort: '5,000~2.5만 MP',
    content: [
      '• 등급: B급 (상급 · 벽람석)',
      '• 마나량: 최소 5,000 ~ 최대 25,000 MP',
      '• 외형·색감: 깊은 에메랄드빛과 벽람색이 교차하는 다면체 결정. 주변 공기에 미세한 마력 파동을 일으킨다.',
      '• 마력 순도·특성: 순도 60~72% / 상급 마법·광역 스킬을 단발로 구동할 수 있는 고밀도 마력',
      '• 희귀도·산출지: 희귀. 상급 던전 심층부 및 상위 마수·정예 보스에게서 드물게 드롭된다.',
      '• 주요 용도: 상급 무기·방어구 제작, 대규모 텔레포트 게이트 가동, 고위 마법진 증폭 코어',
      '• 특징·주의: 비숙련자가 맨손으로 마력을 무리하게 흡수하면 마력 역류나 경미한 마력 중독을 겪을 수 있어 전용 보관함에 보관한다.',
    ].join('\n'),
  },
  {
    grade: 'A',
    title: 'A급 마나석',
    alias: '자휘석 (최상급)',
    colorHex: '#8b5cf6',
    manaRange: '최소 25,000 ~ 최대 100,000 MP',
    manaShort: '2.5만~10만 MP',
    content: [
      '• 등급: A급 (최상급 · 자휘석)',
      '• 마나량: 최소 25,000 ~ 최대 100,000 MP',
      '• 외형·색감: 강렬한 자수정빛 결정 내부로 금빛 마력 맥이 흐르는 보석. 빛이 없는 곳에서도 대낮처럼 은은한 광채를 뿜는다.',
      '• 마력 순도·특성: 순도 75~86% / 도시 한 구역의 전력·결계를 수일간 유지할 수준의 막대한 마력',
      '• 희귀도·산출지: 매우 희귀. 최상급 던전 보스 및 고대 유적 핵심부에서 극소량 확보된다.',
      '• 주요 용도: 최상급 아티팩트·마도병기 핵심 동력, 국가급 방어 결계석, 고위 각성자 돌파 보조 재료',
      '• 특징·주의: 거래 시 국가·대형 길드의 신고가 필요한 전략 물자로 취급되며, 경매장에서 천문학적 가격에 거래된다.',
    ].join('\n'),
  },
  {
    grade: 'S',
    title: 'S급 마나석',
    alias: '성휘석 (영웅급)',
    colorHex: '#f59e0b',
    manaRange: '최소 100,000 ~ 최대 500,000 MP',
    manaShort: '10만~50만 MP',
    content: [
      '• 등급: S급 (영웅급 · 성휘석)',
      '• 마나량: 최소 100,000 ~ 최대 500,000 MP',
      '• 외형·색감: 태양빛을 응축한 듯 눈부신 황금·홍옥빛 완전 결정. 손에 쥐면 심장 박동처럼 규칙적인 마력 맥동이 전해진다.',
      '• 마력 순도·특성: 순도 88~94% / 대마법·금주(禁呪)급 술식을 단독 발동할 수 있는 압도적 마력',
      '• 희귀도·산출지: 극희귀. S급 게이트·재앙급 마수 토벌 시에만 극히 드물게 출현한다.',
      '• 주요 용도: 영웅급 신물·성유물 제작, 대도시 전체 결계 및 차원문 유지, S급 이상 각성자 전용 장비 핵',
      '• 특징·주의: 주변에 두는 것만으로 하급 마나석들의 순도를 서서히 끌어올리는 공명 현상을 일으킨다.',
    ].join('\n'),
  },
  {
    grade: 'SS',
    title: 'SS급 마나석',
    alias: '천광석 (초월급)',
    colorHex: '#ec4899',
    manaRange: '최소 500,000 ~ 최대 2,500,000 MP',
    manaShort: '50만~250만 MP',
    content: [
      '• 등급: SS급 (초월급 · 천광석)',
      '• 마나량: 최소 500,000 ~ 최대 2,500,000 MP',
      '• 외형·색감: 백금빛 결정 표면 위로 오로라 같은 다색 광휘가 일렁이며, 중력을 거스르듯 공중에 미세하게 부유한다.',
      '• 마력 순도·특성: 순도 95~98% / 소국 하나를 지탱하거나 지형을 뒤바꿀 수준의 초월적 마력',
      '• 희귀도·산출지: 전설급 희귀도. 고룡(古龍), 군주급 개체, 신화 시대 봉인지의 심장부에서만 발견된다.',
      '• 주요 용도: 초월급 아티팩트·부유성(浮遊城) 동력핵, 치명적 저주 해독 및 영혼 안정화, 차원 도약 장치',
      '• 특징·주의: 스스로 대기 중의 마나를 흡수해 소모된 마력을 천천히 재생하는 반영구적 특성을 지닌다.',
    ].join('\n'),
  },
  {
    grade: 'SSS',
    title: 'SSS급 마나석',
    alias: '성신석 (신화급)',
    colorHex: '#ef4444',
    manaRange: '최소 2,500,000 ~ 최대 10,000,000 MP',
    manaShort: '250만~1,000만 MP',
    content: [
      '• 등급: SSS급 (신화급 · 성신석)',
      '• 마나량: 최소 2,500,000 ~ 최대 10,000,000 MP',
      '• 외형·색감: 내부에 작은 은하와 성운이 소용돌이치는 듯한 칠색 광채 결정. 시선을 오래 두면 정신이 빨려 들어갈 듯한 위압감을 풍긴다.',
      '• 마력 순도·특성: 순도 99% 이상 / 단일 개체로 대륙급 결계·기후 변조·차원 안정화까지 가능한 신화적 에너지',
      '• 희귀도·산출지: 세계에 손꼽힐 정도. 신수·초고대 신화종·세계수 심층 뿌리 등 극소수 성역에서만 형성된다.',
      '• 주요 용도: 신물(神物) 창조의 핵심 매체, 대륙 규모 결계 및 성역 유지, 초월적 능력 각성·진화 촉매',
      '• 특징·주의: 일정 수준 이하의 용기나 장비에 넣으면 그릇이 마력을 견디지 못하고 즉시 붕괴하므로 전용 봉인구가 필수다.',
    ].join('\n'),
  },
  {
    grade: 'EX',
    title: 'EX급 마나석',
    alias: '태초석 (규격 외)',
    colorHex: '#0ea5e9',
    manaRange: '최소 10,000,000 MP ~ 최대 측정 불가 (∞)',
    manaShort: '1,000만~∞ MP',
    content: [
      '• 등급: EX급 (규격 외 · 태초석)',
      '• 마나량: 최소 10,000,000 MP ~ 최대 측정 불가 (∞)',
      '• 외형·색감: 보는 이의 영혼과 속성에 따라 순백의 광휘 혹은 별빛 품은 심연으로 달리 보이는 결정. 주변의 빛과 시간 흐름이 미세하게 일그러진다.',
      '• 마력 순도·특성: 순도 100% (계측 불가) / 기존 마력 측정기가 과부하로 파손되는 규격 외 근원 마력',
      '• 희귀도·산출지: 유일무이 또는 신화 속 존재. 세계의 탄생·차원 융합·영수와 세계수의 근원이 응축될 때만 극히 예외적으로 탄생한다.',
      '• 주요 용도: 세계 법칙 간섭, 소멸된 차원·생명 복원, 신격(神格)급 아티팩트 및 창조 권능의 핵',
      '• 특징·주의: 그 자체로 의지나 인과율을 품은 듯한 이상 현상을 일으키며, 자격 없는 자는 가까이 다가가는 것조차 거부당한다.',
    ].join('\n'),
  },
];

const GRADE_REGEX = /^(EX|SSS|SS|S|A|B|C|D|E|F)\s*급/i;

export function extractManaStoneGrade(title: string): ManaStoneGrade | null {
  const match = title.trim().match(GRADE_REGEX);
  if (!match) return null;
  return match[1].toUpperCase() as ManaStoneGrade;
}

export function getManaStoneGradeRank(title: string): number {
  const grade = extractManaStoneGrade(title);
  if (!grade) return 999;
  const idx = MANASTONE_GRADE_ORDER.indexOf(grade);
  return idx === -1 ? 999 : idx;
}

export function getManaStonePresetByGrade(grade: ManaStoneGrade): ManaStonePreset | undefined {
  return MANASTONE_PRESETS.find((p) => p.grade === grade);
}

export function getManaStoneGradeColor(grade: ManaStoneGrade): string {
  return getManaStonePresetByGrade(grade)?.colorHex ?? '#38bdf8';
}

/**
 * 기존 마나석 항목 본문에 '마나량' 줄이 없을 때 등급 줄 바로 아래에 최소~최대 마나량을 깔끔하게 삽입합니다.
 */
export function insertManaAmountIfMissing(content: string, preset: ManaStonePreset): string {
  if (content.includes('마나량')) return content;
  const manaLine = `• 마나량: ${preset.manaRange}`;
  const lines = content.split('\n');
  if (lines.length > 0 && lines[0].includes('등급:')) {
    return [lines[0], manaLine, ...lines.slice(1)].join('\n');
  }
  return content.trim() ? `${manaLine}\n${content}` : preset.content;
}
