import type { NovelEntry } from '../types/novel';

export interface ItemMeta {
  major: string; // 분류 1
  minor: string; // 분류 2
  sub: string; // 분류 3
  detail: string; // 분류 4
  isElectronic?: boolean;
}

export const DEFAULT_ITEM_META: ItemMeta = {
  major: '',
  minor: '',
  sub: '',
  detail: '',
};

const ITEM_HEADER_REGEX = /^<!--item:(\{[^\n]+\})-->\n?/;

export function serializeItemContent(meta: ItemMeta, description: string): string {
  const cleanMeta: ItemMeta = {
    major: meta.major.trim(),
    minor: meta.minor.trim(),
    sub: meta.sub.trim(),
    detail: meta.detail.trim(),
    ...(meta.isElectronic ? { isElectronic: true } : {}),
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
        major: typeof parsed.major === 'string' ? parsed.major.trim() : '',
        minor: typeof parsed.minor === 'string' ? parsed.minor.trim() : '',
        sub: typeof parsed.sub === 'string' ? parsed.sub.trim() : '',
        detail: typeof parsed.detail === 'string' ? parsed.detail.trim() : '',
        ...(parsed.isElectronic ? { isElectronic: true } : {}),
      },
      description: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, description: content };
  }
}

export function isMedicalOrChemicalCategory(
  major: string,
  minor = '',
  sub = '',
  detail = ''
): boolean {
  const combined = `${major} ${minor} ${sub} ${detail}`;
  return /화학|의약|의학|약품|독극|위험물|응급/.test(combined);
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
    effect:
      '강한 산성과 부식성을 지닌 염화수소 수용액. 금속·석회질·유기물을 빠르게 녹이며 자극적인 산성 증기를 발생시킨다.',
    usage:
      '실험실 시약, 금속 표면 세척(산세), pH 조절 및 산업용 가공에 소량 희석해 사용한다.',
    caution:
      '피부·점막·눈 접촉 시 심각한 화학 화상을 일으키며, 증기 흡입 시 호흡기 손상 위험이 크다. 표백제(락스)와 혼합 시 유독한 염소 가스가 발생하므로 절대 혼합 금지.',
    antidote:
      '피부·눈에 닿으면 즉시 흐르는 깨끗한 물로 15분 이상 충분히 세척하고 오염된 의복을 제거한다. 삼켰을 때 억지로 구토를 유발하지 말고 즉시 전문 의료 조치를 받는다.',
  },
  {
    keywords: ['황산'],
    effect:
      '강력한 부식성과 탈수 작용을 가진 강산. 유기물의 수분을 빼앗아 탄화시키며 물과 만날 때 강한 발열 반응을 일으킨다.',
    usage:
      '화학 공업 원료, 축전지 전해액, 실험실 탈수제·촉매 등으로 보호 장비를 착용한 상태에서 사용한다.',
    caution:
      '진한 황산에 물을 직접 부으면 급격히 끓어 튀므로 반드시 다량의 물에 황산을 천천히 소량씩 희석해야 한다. 피부 접촉 시 깊은 화학 화상 유발.',
    antidote:
      '즉시 다량의 흐르는 물로 15~20분 이상 세척하고 환기된 곳으로 이동한다. 흡입·섭취 시 억지 구토를 피하고 신속히 의료기관으로 이송한다.',
  },
  {
    keywords: ['질산'],
    effect:
      '강한 산성과 산화력을 동시에 지닌 무기산. 구리 등 금속과 반응해 유독한 적갈색 이산화질소 가스를 발생시킨다.',
    usage:
      '금속 정련·부식 가공, 화학 분석 시약 및 산업용 원료로 환기 시설(후드) 내에서 취급한다.',
    caution:
      '피부에 닿으면 노랗게 변색되며 심한 화상을 입힌다. 유기물·가연성 물질과 접촉 시 발화 위험이 있고 빛에 의해 분해되므로 갈색 차광병에 보관한다.',
    antidote:
      '접촉 부위를 즉시 다량의 흐르는 물로 15분 이상 씻어 내고, 가스 흡입 시 즉시 신선한 공기가 있는 곳으로 대피해 산소 공급 및 의료 진료를 받는다.',
  },
  {
    keywords: ['불산'],
    effect:
      '유리까지 녹일 정도로 침투력이 매우 강한 위험 산성 물질. 피부 깊숙이 스며들어 체내 칼슘과 결합한다.',
    usage:
      '특수 반도체 세정·유리 식각 등 전문 산업 설비 내에서 완전 밀폐 보호구를 착용하고 사용한다.',
    caution:
      '접촉 직후 통증이 약해 보여도 시간이 지나며 심부 조직 괴사와 전신 중독(저칼슘혈증)을 일으킬 수 있어 극도로 위험하다.',
    antidote:
      '즉시 다량의 물로 세척한 뒤 전용 글루콘산칼슘 겔을 도포하고 지체 없이 응급 의료기관으로 이송한다.',
  },
  {
    keywords: ['수산화나트륨', '가성소다'],
    effect:
      '강한 알칼리성(강염기) 물질로 지방·단백질을 녹이는 부식성이 매우 강하다.',
    usage:
      '비누 제조, 배수구 세정, 화학 실험 중화제 등에 보호 장갑·보안경을 착용하고 사용한다.',
    caution:
      '눈에 들어가면 실명 위험이 높으며 물에 녹을 때 강한 열을 발생시킨다. 알루미늄 등 금속과 반응해 수소 가스를 낼 수 있다.',
    antidote:
      '즉시 흐르는 물로 20분 이상 충분히 세척하고 산성 용액으로 직접 중화하지 말며(발열 위험) 즉시 의료 진료를 받는다.',
  },
  {
    keywords: ['암모니아', '암모니아수'],
    effect:
      '코를 찌르는 강한 자극취를 지닌 알칼리성 기체·수용액. 고농도에서는 점막과 호흡기를 강하게 자극한다.',
    usage:
      '화학 공업 원료, 냉매, 극소량 희석 세정제나 실신 시 자극용(기절 회복) 등으로 쓰인다.',
    caution:
      '밀폐 공간에서 흡입하면 기도 부종·호흡 곤란을 일으킬 수 있으며 표백제와 절대 혼합해서는 안 된다.',
    antidote:
      '즉시 환기가 잘되는 신선한 장소로 이동하고, 피부·눈 접촉 시 다량의 물로 15분 이상 세척한 뒤 의료 진료를 받는다.',
  },
  {
    keywords: ['포르말린'],
    effect:
      '강한 방부·살균 효과를 지닌 포름알데히드 수용액. 생체 조직의 부패를 막고 고정한다.',
    usage:
      '표본 보존, 특수 소독·방부 처리 등에 밀폐 환기 상태에서 제한적으로 사용한다.',
    caution:
      '휘발성 자극 증기가 눈·호흡기를 강하게 손상시키며 독성 및 발암 위험이 있어 맨손·무환기 취급을 금한다.',
    antidote:
      '신선한 공기로 즉시 대피하고 접촉 부위는 비누와 물로 충분히 세척한다. 섭취 시 구토를 유도하지 말고 즉시 응급 처치를 받는다.',
  },
  {
    keywords: ['청산가리', '독극물', '극약', '독약', '맹독', '유독물질'],
    effect:
      '소량만으로도 생체의 호흡·신경·대사 기능을 급격히 저해하는 치명적 독성 물질.',
    usage:
      '특수 산업·금속 정련 등 법적 통제 하의 제한적 용도 외에는 취급이 엄격히 금지된다. (소설 설정용 위험 약물)',
    caution:
      '피부 흡수·흡입·섭취 모두 치명적이며, 산성 물질과 접촉 시 유독 가스가 발생할 수 있어 이중 밀봉·격리 보관해야 한다.',
    antidote:
      '즉시 오염원에서 격리하고 기도 확보·산소 공급을 시행하며, 해당 독소에 맞는 전문 해독제(시안화물 해독 키트, 활성탄 등)를 의료진이 즉시 투여해야 한다.',
  },
  {
    keywords: ['과산화수소'],
    effect:
      '거품을 일으키며 산소를 방출해 상처 부위의 이물질과 세균을 씻어 내는 산화성 소독제.',
    usage:
      '찰과상·가벼운 상처 표면에 소량 도포해 이물질을 제거한 뒤 깨끗한 거즈로 닦아낸다.',
    caution:
      '깊은 상처나 점막·눈에 반복 사용하면 정상 세포까지 손상시켜 회복을 늦출 수 있다. 고농도(공업용)는 강한 화상 위험.',
    antidote:
      '눈이나 입에 들어갔을 때 즉시 다량의 맑은 물로 헹구고, 고농도 노출·섭취 시 즉시 의료 진료를 받는다.',
  },
  {
    keywords: ['소독약', '포비돈', '빨간약', '소독용알코올'],
    effect:
      '세균·바이러스·진균을 폭넓게 제거해 상처 감염을 예방하는 외용 살균 소독제.',
    usage:
      '상처 주변을 물로 먼저 세척한 뒤 면봉이나 거즈에 묻혀 상처 가장자리에서 바깥쪽으로 얇게 바른다.',
    caution:
      '눈·점막·넓은 화상 부위에는 직접 사용하지 않으며, 요오드 알레르기나 갑상선 질환자는 포비돈 계열 사용에 주의한다.',
    antidote:
      '눈에 들어가면 즉시 생리식염수나 맑은 물로 충분히 세척하고, 과민 반응(발진·부기)이 생기면 사용을 중단하고 진료를 받는다.',
  },
  {
    keywords: ['연고'],
    effect:
      '상처 부위의 세균 증식을 억제하고 습윤 환경을 유지해 피부 재생과 감염 예방을 돕는 외용 약제.',
    usage:
      '손과 상처 부위를 깨끗이 씻은 뒤 하루 1~3회 환부에 얇게 펴 바르고 필요 시 거즈나 밴드로 보호한다.',
    caution:
      '눈 주위·깊은 자상·심한 화상에는 임의 사용을 피하고, 항생제·스테로이드 성분 연고는 장기 남용 시 내성·피부 위축 우려가 있다.',
    antidote:
      '발진·가려움 등 알레르기 반응 시 즉시 닦아내고 사용을 중단하며, 오인 섭취 시 입을 헹구고 의료 상담을 받는다.',
  },
  {
    keywords: ['진통제', '두통약', '해열제', '소염제'],
    effect:
      '통증 신호 전달과 염증·발열 반응을 억제해 두통, 근육통, 치통, 발열 증상을 완화한다.',
    usage:
      '정해진 1회 용량을 물과 함께 식후(위장 보호 권장)에 복용하며 복용 간격과 일일 최대량을 지킨다.',
    caution:
      '과다 복용 시 간 손상(아세트아미노펜 계열)이나 위장 출혈·신장 부담(NSAIDs 계열) 위험이 있으며 음주와 병용을 금한다.',
    antidote:
      '과량 복용이 의심되면 즉시 응급실로 이동하며, 아세트아미노펜 과다 복용에는 N-아세틸시스테인(NAC) 해독제가 쓰인다.',
  },
  {
    keywords: ['항생제'],
    effect:
      '세균의 세포벽 합성이나 단백질 생성을 차단해 세균성 감염 질환을 치료하는 전문 약물.',
    usage:
      '의사 처방에 따라 정해진 시간 간격과 전체 복용 기간을 끝까지 지켜 복용한다.',
    caution:
      '임의 중단 시 항생제 내성균이 생길 수 있으며 바이러스성 일반 감기에는 효과가 없다. 페니실린 등 알레르기 병력 확인 필수.',
    antidote:
      '두드러기·호흡곤란(아나필락시스) 발생 시 즉시 복용을 중단하고 에피네프린 투여 등 응급 의료 조치를 받는다.',
  },
  {
    keywords: ['감기약'],
    effect:
      '콧물, 기침, 가래, 인후통, 발열 등 복합 감기 증상을 완화하는 대증 치료제.',
    usage:
      '증상에 맞는 제품을 선택해 식후 정해진 용량대로 복용하며, 동일 성분 중복 복용을 피한다.',
    caution:
      '항히스타민 성분으로 인해 심한 졸음이 올 수 있어 운전·위험 기계 조작 전 복용에 주의하며 음주를 삼간다.',
    antidote:
      '과다 복용으로 심한 어지럼·심계항진·호흡 저하가 나타나면 즉시 복용을 중단하고 의료기관에서 대증·해독 처치를 받는다.',
  },
  {
    keywords: ['소화제', '지사제'],
    effect:
      '위장 운동을 돕고 소화 효소를 보충해 소화불량·복부 팽만·속쓰림(또는 급성 설사)을 완화한다.',
    usage: '식후 또는 증상 발생 시 정해진 용량을 충분한 물과 함께 복용한다.',
    caution:
      '고열·혈변을 동반한 감염성 장염에 지사제를 임의로 쓰면 병원균 배출이 지연될 수 있어 주의가 필요하다.',
    antidote:
      '복통 악화나 알레르기 반응 시 복용을 멈추고 수분을 보충하며 전문 진료를 받는다.',
  },
  {
    keywords: ['안약', '점안액'],
    effect:
      '안구 건조, 충혈, 피로, 알레르기성 가려움이나 결막염 증상을 완화하는 점안용 액제.',
    usage:
      '손을 깨끗이 씻은 뒤 아래 눈꺼풀을 살짝 당겨 1~2방울 점안하고 1분간 눈을 감고 있는다.',
    caution:
      '용기 끝이 눈·속눈썹에 닿지 않게 주의하고, 개봉 후 권장 기한(보통 1개월)이 지난 제품이나 타인과 공유 사용을 금한다.',
    antidote:
      '심한 따가움·시야 흐림이 지속되면 즉시 생리식염수로 눈을 씻어 내고 안과 진료를 받는다.',
  },
  {
    keywords: ['파스'],
    effect:
      '소염·진통 성분과 냉·온감 자극으로 타박상, 염좌, 근육통, 관절통을 국소적으로 완화한다.',
    usage:
      '통증 부위의 땀과 물기를 닦은 뒤 1일 1~2회 부착하며, 급성 부기에는 냉파스·만성 결림에는 온파스를 사용한다.',
    caution:
      '상처·습진·점막 부위에 붙이지 말고, 같은 자리에 장시간 연속 부착하면 접촉성 피부염이나 저온 화상을 유발할 수 있다.',
    antidote:
      '발적·가려움·물집이 생기면 즉시 떼어내고 찬물로 진정한 뒤 필요 시 피부과 진료를 받는다.',
  },
  {
    keywords: ['비타민', '영양제'],
    effect:
      '신체 대사·면역 기능 유지와 피로 회복에 필요한 필수 미량 영양소를 보충한다.',
    usage:
      '성분 특성(지용성은 식후, 수용성은 식전·식후)에 맞춰 권장 일일 섭취량을 물과 함께 복용한다.',
    caution:
      '지용성 비타민(A·D·E·K)이나 철분 등은 과잉 섭취 시 체내 축적 부작용이 생길 수 있으므로 권장량을 지킨다.',
    antidote:
      '과다 복용으로 구역·복통이 나타나면 섭취를 중단하고 수분을 충분히 섭취하며 필요 시 의료 상담을 받는다.',
  },
  {
    keywords: ['수면제'],
    effect:
      '중추신경계 흥분을 가라앉혀 입면을 돕거나 수면 유지를 보조하는 진정·수면 약물.',
    usage: '취침 직전 정해진 최소 유효량만 복용하고 복용 후 즉시 잠자리에 든다.',
    caution:
      '의존성·내성·기억 공백 및 다음 날 잔여 졸음 위험이 있어 음주·다른 진정제와 병용을 절대 금한다.',
    antidote:
      '과다 복용 시 호흡 억제 위험이 크므로 즉시 응급실로 이송하며(벤조디아제핀 계열은 플루마제닐 등 전문 길항제 사용).',
  },
  {
    keywords: ['마취제'],
    effect:
      '신경 신호 전달을 일시적으로 차단해 국소 또는 전신의 통증 감각과 의식을 억제한다.',
    usage:
      '수술·시술 시 전문 의료인이 체중과 활력 징후를 감시하며 정밀한 용량으로 투여한다.',
    caution:
      '과량 투여 시 호흡 정지, 혈압 급강하, 부정맥 등 치명적 합병증 위험이 있어 비전문가 사용을 엄격히 금한다.',
    antidote:
      '즉시 투여를 중단하고 기도 확보·산소 환기 및 지질 유제(국소마취제 독성) 등 응급 길항 처치를 시행한다.',
  },
  {
    keywords: ['해독제'],
    effect:
      '체내에 흡수된 독소·독극물과 결합하거나 작용을 길항해 독성을 중화·배출시키는 치료 약물.',
    usage:
      '중독 원인 물질을 확인한 뒤 정해진 경로(경구 또는 주사)로 가능한 한 신속히 투여한다.',
    caution:
      '독소 종류마다 맞는 해독제가 다르므로 오남용 시 효과가 없거나 부작용을 일으킬 수 있다.',
    antidote:
      '과민 반응 발생 시 투여를 중단하고 수액·산소 공급 등 대증 치료로 전환한다.',
  },
  {
    keywords: ['포션', '회복약', '영약', '물약', '치료약'],
    effect:
      '응축된 약효·마력 성분으로 체력·상처·마력 또는 상태 이상을 단시간에 회복시키는 액체형 비약.',
    usage:
      '부상이나 소모 직후 병째 음용하거나 외상용의 경우 상처 부위에 직접 도포해 사용한다.',
    caution:
      '단시간에 과다 음용하면 마력 역류·약물 내성·체내 과부하(포션 중독)가 발생할 수 있으며, 등급이 높을수록 신체에 가해지는 반동이 크다.',
    antidote:
      '과다 복용 시 추가 음용을 멈추고 맑은 물이나 정화수(영수)를 마셔 체내 잔류 마력을 배출하며 안정을 취한다.',
  },
  {
    keywords: ['지혈제'],
    effect:
      '혈액 응고를 촉진해 외상 부위의 출혈을 신속하게 멎게 하는 응급 지혈 약품.',
    usage: '출혈 부위에 직접 뿌리거나 거즈에 적셔 단단히 압박한다.',
    caution:
      '눈·체강 내부 사용을 피하고, 동맥성 대량 출혈에는 지혈대·압박 붕대와 병행해 즉시 전문 치료를 받아야 한다.',
    antidote:
      '과도한 혈전이나 자극 증상 시 생리식염수로 세척하고 의료진의 처치를 받는다.',
  },
  {
    keywords: ['붕대', '거즈'],
    effect:
      '상처 부위를 외부 오염으로부터 보호하고 출혈 압박 및 관절 고정에 쓰이는 기본 응급 드레싱.',
    usage:
      '상처 소독 후 멸균 거즈를 대고 말단에서 심장 방향으로 균일한 압력으로 감아 고정한다.',
    caution:
      '너무 꽉 감으면 혈액 순환 장애(저림·청색증)가 생기며, 젖거나 오염된 붕대는 감염 방지를 위해 즉시 교체한다.',
    antidote:
      '손끝·발끝이 차갑거나 보랏빛으로 변하면 즉시 붕대를 느슨하게 풀어 혈류를 회복시킨다.',
  },
  {
    keywords: ['반창고'],
    effect:
      '작은 베임·찰과상을 외부 세균과 마찰로부터 보호하는 점착형 간이 드레싱.',
    usage:
      '상처를 깨끗이 씻고 물기를 제거한 뒤 중앙 패드가 상처에 닿도록 붙인다.',
    caution:
      '습기가 차거나 오염되면 하루 1~2회 교체하며, 점착제 알레르기가 있으면 저자극 테이프를 사용한다.',
    antidote:
      '부착 부위가 붉게 붓거나 진물이 심해지면 즉시 제거하고 소독 후 진료를 받는다.',
  },
  {
    keywords: ['주사기'],
    effect: '약액을 혈관·근육·피하에 정확히 주입하거나 체액을 채취하는 의료용 기구.',
    usage:
      '멸균 포장된 새 주사기를 사용해 공기를 빼낸 뒤 소독된 부위에 정해진 각도로 투여한다.',
    caution:
      '재사용은 혈액 매개 감염 위험이 매우 크므로 1회 사용 후 반드시 전용 폐기물 통에 밀봉 폐기한다.',
    antidote:
      '바늘 찔림 사고 시 즉시 흐르는 물과 비누로 씻어 내고 감염 예방 진료를 받는다.',
  },
  {
    keywords: ['구급상자', '구급함', '응급키트'],
    effect:
      '소독약, 연고, 붕대, 반창고, 진통제 등 기초 응급처치 물품을 한데 모아 둔 휴대·비치용 키트.',
    usage:
      '외상·화상·급성 통증 발생 시 상황에 맞는 소독·지혈·보호 도구를 꺼내 신속히 1차 처치한다.',
    caution:
      '내부 약품의 유통기한과 멸균 포장 파손 여부를 정기적으로 점검하고 직사광선·습기를 피해 보관한다.',
    antidote:
      '응급 처치는 어디까지나 1차 대응이므로 중상·중독·의식 저하 시 즉시 전문 의료기관으로 이송한다.',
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

async function fetchWikiMedicalExtract(title: string): Promise<string | null> {
  try {
    const url =
      `https://ko.wikipedia.org/w/api.php?action=query&prop=extracts|categories` +
      `&exintro=1&explaintext=1&exchars=320&clshow=!hidden&cllimit=20&redirects=1` +
      `&titles=${encodeURIComponent(title)}&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          { missing?: string; extract?: string; categories?: { title: string }[] }
        >;
      };
    };
    const first = data.query?.pages ? Object.values(data.query.pages)[0] : null;
    if (!first || 'missing' in first || !first.extract) return null;
    const cats = (first.categories ?? []).map((c) => c.title).join(' ');
    if (/동음이의어|동명이인/.test(cats)) return null;
    return first.extract;
  } catch {
    return null;
  }
}

async function fetchWiktionaryExtract(title: string): Promise<string | null> {
  try {
    const url =
      `https://ko.wiktionary.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exchars=280` +
      `&titles=${encodeURIComponent(title)}&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: { pages?: Record<string, { missing?: string; extract?: string }> };
    };
    const first = data.query?.pages ? Object.values(data.query.pages)[0] : null;
    if (!first || 'missing' in first || !first.extract) return null;
    return first.extract;
  } catch {
    return null;
  }
}

export async function lookupMedicalItemDescription(
  rawTitle: string,
  categoryHint = ''
): Promise<string | null> {
  const clean = rawTitle.trim();
  if (!clean) return null;

  const local = findLocalMedicalItemDescription(clean);
  if (local) return local;

  const isSearchable =
    (clean.length >= 2 || /^[가-힣]$/.test(clean)) && !/[ㄱ-ㅎㅏ-ㅣ]/.test(clean);
  if (!isSearchable) return null;

  const rawExtract =
    (await fetchWikiMedicalExtract(clean)) || (await fetchWiktionaryExtract(clean)) || '';
  if (!rawExtract) return null;

  const conciseEffect = trimOneOrTwoSentences(rawExtract);
  if (!conciseEffect) return null;

  const isHazardous =
    /위험물|무기산|강산|염화물|독극/.test(categoryHint) ||
    /강산|강염기|부식|유독|독성|독극물|맹독|치사|발암/.test(rawExtract);
  const isTool =
    /응급도구|의료 기기/.test(categoryHint) ||
    /의료 기기|의료기기|기구|도구|붕대|거즈/.test(rawExtract);

  if (isHazardous) {
    return formatMedicalDescription({
      effect: conciseEffect,
      usage:
        '전문 시설이나 환기 장비·보호구(장갑·보안경)를 갖춘 상태에서 정해진 용도로만 제한적으로 취급한다.',
      caution:
        '피부·눈 접촉 및 증기 흡입 시 화상·중독 위험이 높으며, 다른 화학약품과 임의 혼합을 절대 금한다.',
      antidote:
        '접촉 시 즉시 다량의 흐르는 물로 15분 이상 세척하고 환기된 곳으로 대피한다. 섭취 시 억지 구토를 피하고 즉시 전문 의료 조치를 받는다.',
    });
  }

  if (isTool) {
    return formatMedicalDescription({
      effect: conciseEffect,
      usage:
        '사용 전 청결·멸균 상태를 확인하고 목적에 맞는 부위에 올바른 절차로 적용한다.',
      caution:
        '오염되거나 손상된 도구는 감염·2차 손상 위험이 있으므로 재사용을 피하고 청결하게 보관한다.',
      antidote:
        '사용 중 통증·출혈 악화나 이상 반응이 생기면 즉시 사용을 중단하고 전문 의료 처치를 받는다.',
    });
  }

  return formatMedicalDescription({
    effect: conciseEffect,
    usage: '정해진 용법·용량과 투여 경로(경구·외용 등)를 지켜 증상에 맞게 사용한다.',
    caution:
      '과다 사용·임의 병용·음주와의 동시 복용을 피하고, 알레르기 병력이 있으면 사용 전 성분을 반드시 확인한다.',
    antidote:
      '과량 복용이나 발진·호흡곤란 등 이상 반응 발생 시 즉시 사용을 중단하고 전문 의료기관에서 해독·대증 치료를 받는다.',
  });
}

// ============================================================================
// 물품 목록 트리 그룹핑 (분류 1 -> 분류 2 -> 분류 3, ㄱㄴㄷ순)
// ============================================================================

export interface ItemEntryNode {
  entry: NovelEntry;
  meta: ItemMeta | null;
  description: string;
}

export interface ItemSubGroup {
  subKey: string;
  label: string;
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
    const major = parsed.meta?.major || '미분류';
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
      if ((a === '미분류' || a === '기타') && b !== '미분류' && b !== '기타') return 1;
      if ((b === '미분류' || b === '기타') && a !== '미분류' && a !== '기타') return -1;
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
