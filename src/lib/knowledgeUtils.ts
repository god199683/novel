import type { NovelEntry } from '../types/novel';

export interface KnowledgeMeta {
  major: string; // 대분류 (예: 미술)
  minor: string; // 중분류 (예: 그림)
}

export const KNOWLEDGE_MAJOR_PRESETS = [
  '미술',
  '음악',
  '문학',
  '과학',
  '역사',
  '철학·심리',
  '건축',
  '스포츠',
  '요리·음식',
  '언론·미디어',
  'IT·기술',
  '마법·오컬트',
  '무술·전술',
  '사회·경제',
  '의학·생활',
  '기타',
] as const;

interface KnowledgePreset {
  keywords: string[];
  major: string;
  minor: string;
  summary: string;
}

const KNOWLEDGE_PRESETS: KnowledgePreset[] = [
  {
    keywords: ['추상화', '추상미술'],
    major: '미술',
    minor: '그림',
    summary:
      '구체적인 사물이나 자연의 형태를 그대로 재현하지 않고, 점·선·면·색채 같은 순수 조형 요소만으로 작가의 감정과 사상을 표현하는 회화 양식이다.',
  },
  {
    keywords: ['인상주의', '인상파'],
    major: '미술',
    minor: '그림',
    summary:
      '시시각각 변하는 빛과 색채가 눈에 남기는 순간적인 인상을 밝은 색감과 빠른 붓터치로 포착한 19세기 후반 회화 사조이다.',
  },
  {
    keywords: ['입체주의', '큐비즘'],
    major: '미술',
    minor: '그림',
    summary:
      '대상을 여러 시점에서 관찰해 기하학적 면으로 분해하고 한 화면에 재구성한 20세기 초 혁신적 미술 사조이다.',
  },
  {
    keywords: ['초현실주의', '쉬르레알리즘'],
    major: '미술',
    minor: '그림',
    summary:
      '이성의 통제를 벗어나 무의식과 꿈, 환상의 세계를 기묘하고 자유로운 이미지로 표현한 20세기 예술 사조이다.',
  },
  {
    keywords: ['표현주의'],
    major: '미술',
    minor: '그림',
    summary:
      '객관적 묘사보다 작가 내면의 강렬한 감정과 불안을 왜곡된 형태와 원색적 색채로 드러내는 미술 사조이다.',
  },
  {
    keywords: ['정물화'],
    major: '미술',
    minor: '그림',
    summary:
      '꽃, 과일, 그릇, 악기 등 움직이지 않는 사물을 배치해 구도와 질감, 상징적 의미를 담아낸 회화 장르이다.',
  },
  {
    keywords: ['풍경화'],
    major: '미술',
    minor: '그림',
    summary:
      '산, 바다, 하늘, 도시 등 자연과 환경의 경관을 주된 소재로 삼아 공간감과 분위기를 표현하는 회화 장르이다.',
  },
  {
    keywords: ['초상화'],
    major: '미술',
    minor: '그림',
    summary:
      '특정 인물의 외모와 표정, 신분, 내면의 성격까지 담아내는 인물 회화 장르이다.',
  },
  {
    keywords: ['수채화'],
    major: '미술',
    minor: '그림',
    summary:
      '물에 녹는 안료를 사용해 맑고 투명한 번짐과 중첩 효과를 살려 그리는 회화 기법이다.',
  },
  {
    keywords: ['유화'],
    major: '미술',
    minor: '그림',
    summary:
      '기름에 갠 물감을 사용해 풍부한 색감, 깊은 명암, 두터운 질감과 세밀한 덧칠을 구현하는 회화 기법이다.',
  },
  {
    keywords: ['원근법', '투시도법'],
    major: '미술',
    minor: '기법',
    summary:
      '평면 위에 소실점과 비례 축소를 적용해 실제 공간처럼 깊이감과 거리감을 표현하는 회화 기법이다.',
  },
  {
    keywords: ['고딕건축', '고딕'],
    major: '건축',
    minor: '건축 양식',
    summary:
      '첨두 아치, 플라잉 버트레스, 높은 첨탑과 스테인드글라스로 수직적 상승감과 빛을 강조한 중세 유럽 건축 양식이다.',
  },
  {
    keywords: ['르네상스'],
    major: '역사',
    minor: '문화사',
    summary:
      '14~16세기 유럽에서 고대 그리스·로마의 인문주의를 부활시키며 예술·과학·철학 전반에 거대한 혁신을 일으킨 문화 운동이다.',
  },
  {
    keywords: ['바로크'],
    major: '미술',
    minor: '사조',
    summary:
      '17세기 유럽에서 발전한 웅장하고 극적인 명암 대비, 역동적인 곡선과 화려한 장식이 특징인 예술 양식이다.',
  },
  {
    keywords: ['대위법'],
    major: '음악',
    minor: '이론',
    summary:
      '서로 독립적인 두 개 이상의 선율이 조화롭게 어우러지도록 작곡하는 다성 음악의 핵심 기법이다.',
  },
  {
    keywords: ['소나타'],
    major: '음악',
    minor: '장르',
    summary:
      '제시부·전개부·재현부의 논리적 구조를 바탕으로 독주 악기나 실내악을 위해 작곡되는 기악 형식이다.',
  },
  {
    keywords: ['양자역학'],
    major: '과학',
    minor: '물리학',
    summary:
      '원자와 소립자 같은 미시 세계에서 에너지가 불연속적인 양자 단위로 존재하며 확률적 파동함수로 기술되는 현대 물리학 이론이다.',
  },
  {
    keywords: ['상대성이론', '특수상대성이론', '일반상대성이론'],
    major: '과학',
    minor: '물리학',
    summary:
      '시간과 공간이 절대적이지 않고 관찰자의 속도와 중력에 따라 휘어지고 달라진다는 아인슈타인의 물리학 이론이다.',
  },
  {
    keywords: ['연금술'],
    major: '마법·오컬트',
    minor: '연금술',
    summary:
      '비금속을 황금으로 변환하거나 불로장생의 영약·현자의 돌을 탐구하던 고대·중세의 자연철학이자 물질 변환 체계이다.',
  },
  {
    keywords: ['현자의돌'],
    major: '마법·오컬트',
    minor: '연금술',
    summary:
      '모든 금속을 황금으로 바꾸고 영생의 비약을 만들어낸다고 전해지는 연금술의 궁극적 비보이다.',
  },
  {
    keywords: ['룬문자', '룬'],
    major: '마법·오컬트',
    minor: '문자',
    summary:
      '고대 북유럽 게르만족이 사용하던 직선 위주의 표음 문자이자, 점술과 마법 각인에 쓰이는 상징 문자 체계이다.',
  },
  {
    keywords: ['타로', '타로카드'],
    major: '마법·오컬트',
    minor: '점술',
    summary:
      '메이저 아르카나와 마이너 아르카나로 구성되어 상징 해석과 운명 점술에 활용되는 78장의 카드 체계이다.',
  },
  {
    keywords: ['점성술'],
    major: '마법·오컬트',
    minor: '점술',
    summary:
      '행성과 별자리의 위치·움직임을 해석해 인물의 성향이나 미래의 흐름을 점치는 고대 천문 상징 체계이다.',
  },
  {
    keywords: ['약초학'],
    major: '마법·오컬트',
    minor: '약초학',
    summary:
      '약효나 마력을 지닌 식물의 생태, 채집법, 독성과 조합 효능을 연구해 치료약과 포션 제조에 활용하는 학문이다.',
  },
];

interface TaxonomyRule {
  major: string;
  minor: string;
  keywords: string[];
}

const TAXONOMY_RULES: TaxonomyRule[] = [
  {
    major: '스포츠',
    minor: '구기 종목',
    keywords: [
      '축구', '야구', '농구', '배구', '테니스', '배드민턴', '탁구', '골프',
      '럭비', '하키', '핸드볼', '크리켓', '구기', '볼링', '당구',
    ],
  },
  {
    major: '스포츠',
    minor: '투기·무도 종목',
    keywords: [
      '펜싱', '유도', '태권도', '복싱', '권투', '레슬링', '격투 스포츠',
      '검도', '씨름', '종합격투기', '카라테', '가라테', '플뢰레', '에페', '사브르',
    ],
  },
  {
    major: '스포츠',
    minor: '기록·개인 종목',
    keywords: [
      '스포츠', '올림픽', '체육', '육상', '수영', '체조', '양궁', '사격',
      '승마', '사이클', '스케이팅', '피겨', '스키', '마라톤', '역도',
      '조정', '카누', '클라이밍', '운동 경기', '선수권',
    ],
  },
  {
    major: '요리·음식',
    minor: '전통·세계 요리',
    keywords: [
      '한식', '한국 요리', '중식', '중국 요리', '일식', '일본 요리',
      '양식', '프랑스 요리', '이탈리아 요리', '한정식', '전통 요리', '향토 음식',
    ],
  },
  {
    major: '요리·음식',
    minor: '요리·식문화',
    keywords: [
      '요리', '음식', '식문화', '식재료', '조리법', '발효 식품', '향신료',
      '제과', '제빵', '디저트', '파스타', '스테이크', '김치', '와인', '커피', '홍차', '녹차', '양조',
    ],
  },
  {
    major: '언론·미디어',
    minor: '보도·뉴스',
    keywords: [
      '뉴스', '언론', '신문', '방송', '보도', '저널리즘', '기자', '통신사', '매스미디어',
      '대중매체', '라디오', '텔레비전', '시사', '취재', '보도자료', '미디어', '잡지',
    ],
  },
  {
    major: '언론·미디어',
    minor: '영상·콘텐츠',
    keywords: ['영화', '드라마', '애니메이션', '다큐멘터리', '웹툰', '만화', '비디오 게임', '콘텐츠', '연출', '촬영'],
  },
  {
    major: '미술',
    minor: '그림',
    keywords: [
      '회화', '그림', '화가', '물감', '캔버스', '붓터치', '유화', '수채화', '벽화', '프레스코',
      '판화', '드로잉', '데생', '초상화', '풍경화', '정물화', '추상화', '추상미술', '인상주의',
      '입체주의', '초현실주의', '표현주의', '점묘법', '화풍', '미술 사조', '작화',
    ],
  },
  {
    major: '미술',
    minor: '조각·공예',
    keywords: ['조각', '조소', '부조', '도자기', '청자', '백자', '공예', '세공', '유리공예', '미술'],
  },
  {
    major: '건축',
    minor: '건축 양식',
    keywords: ['건축', '건축물', '대성당', '궁전', '아치', '첨탑', '고딕 양식', '로마네스크', '건축학'],
  },
  {
    major: '음악',
    minor: '악기',
    keywords: ['악기', '바이올린', '피아노', '첼로', '하프', '플루트', '오르간', '현악기', '관악기', '타악기'],
  },
  {
    major: '음악',
    minor: '이론·장르',
    keywords: ['음악', '선율', '화성학', '리듬', '교향곡', '협주곡', '오페라', '소나타', '푸가', '대위법', '작곡', '악보', '클래식 음악'],
  },
  {
    major: '문학',
    minor: '신화·전설',
    keywords: ['신화', '전설', '민담', '설화', '영웅담', '올림포스', '북유럽 신화', '그리스 신화'],
  },
  {
    major: '문학',
    minor: '장르·이론',
    keywords: ['문학', '소설', '시집', '서정시', '서사시', '운문', '희곡', '비극', '수사학', '은유', '알레고리', '문학 사조', '소설가', '시인'],
  },
  {
    major: '과학',
    minor: '물리학',
    keywords: ['물리학', '역학', '양자', '상대성', '운동에너지', '중력', '전자기학', '광학', '열역학', '소립자', '파동함수', '원자핵'],
  },
  {
    major: '과학',
    minor: '화학',
    keywords: ['화학', '원소', '분자', '화학 반응', '촉매', '합금', '화합물', '산성', '염기성', '화학 결합', '주기율표'],
  },
  {
    major: '과학',
    minor: '생물학',
    keywords: ['생물학', '세포', '유전학', '진화론', '광합성', '생태계', '식물학', '동물학', '미생물', '단백질', 'DNA', '효소'],
  },
  {
    major: '과학',
    minor: '천문학',
    keywords: ['천문학', '행성', '항성', '은하', '블랙홀', '성운', '초신성', '별자리', '혜성', '우주론', '공전 궤도'],
  },
  {
    major: '과학',
    minor: '수학',
    keywords: ['수학', '기하학', '방정식', '미적분', '확률론', '통계학', '대수학', '수열', '함수', '공리', '피타고라스'],
  },
  {
    major: 'IT·기술',
    minor: '컴퓨터·공학',
    keywords: ['컴퓨터', '소프트웨어', '알고리즘', '인공지능', '프로그래밍', '인터넷', '네트워크', '반도체', '로봇', '공학', '운영체제', '데이터베이스'],
  },
  {
    major: '마법·오컬트',
    minor: '연금술·마법',
    keywords: ['마법', '연금술', '마술', '오컬트', '주술', '룬 문자', '타로', '점성술', '정령', '마력', '약초학', '비술'],
  },
  {
    major: '역사',
    minor: '역사·문화',
    keywords: ['역사학', '제국', '왕국', '왕조', '혁명', '전쟁사', '봉건제', '기사도', '문명', '고고학', '유적', '세계사', '한국사'],
  },
  {
    major: '철학·심리',
    minor: '사상·심리',
    keywords: ['철학', '사상', '윤리학', '논리학', '형이상학', '인식론', '심리학', '무의식', '인지편향', '정신분석', '실존주의'],
  },
  {
    major: '무술·전술',
    minor: '전투·병법',
    keywords: ['무술', '무예', '검술', '병법', '전술', '군사 전략', '진법', '공성전', '병기', '기사단', '궁술', '창술'],
  },
  {
    major: '사회·경제',
    minor: '정치·경제',
    keywords: ['경제학', '정치학', '법률', '화폐', '무역', '금융', '민주주의', '군주제', '외교', '헌법', '길드', '인플레이션'],
  },
  {
    major: '의학·생활',
    minor: '의학·생활',
    keywords: ['의학', '해부학', '질병', '약리학', '치료법', '백신', '복식', '전통 의상', '직물', '패션', '의복'],
  },
];

export function classifyKnowledgeTaxonomy(
  title: string,
  summary: string,
  wikiDesc = ''
): KnowledgeMeta {
  const combined = `${title} ${wikiDesc} ${summary}`.toLowerCase();

  let best: { major: string; minor: string; score: number } | null = null;
  for (const rule of TAXONOMY_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      const k = kw.toLowerCase();
      if (title.toLowerCase().includes(k)) score += 4;
      else if (wikiDesc.toLowerCase().includes(k)) score += 3;
      else if (combined.includes(k)) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { major: rule.major, minor: rule.minor, score };
    }
  }

  if (best) {
    return { major: best.major, minor: best.minor };
  }
  return { major: '기타', minor: '일반' };
}

function trimToConciseSummary(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  // 첫 2문장 정도만 깔끔하게 추출
  const sentences = cleaned.match(/[^.!?。]+[.!?。]?/g) ?? [cleaned];
  const concise = sentences.slice(0, 2).join(' ').trim();
  return concise.length > 260 ? `${concise.slice(0, 257).trim()}...` : concise;
}

export interface KnowledgeCandidate {
  pageTitle: string;
  major: string;
  minor: string;
  summary: string;
}

export interface KnowledgeLookupResult {
  major: string;
  minor: string;
  summary: string;
  source: 'preset' | 'wikipedia' | 'local';
  matchedTitle?: string;
  candidates?: KnowledgeCandidate[];
}

interface WikiSummaryResponse {
  type?: string;
  title?: string;
  extract?: string;
  description?: string;
}

async function fetchWikiSummary(pageTitle: string): Promise<WikiSummaryResponse | null> {
  try {
    const res = await fetch(
      `https://ko.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) return null;
    return (await res.json()) as WikiSummaryResponse;
  } catch {
    return null;
  }
}

interface WikiSearchHit {
  title: string;
  size?: number;
  snippet?: string;
}

async function searchWikiTitles(query: string): Promise<WikiSearchHit[]> {
  try {
    const res = await fetch(
      `https://ko.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        query
      )}&srlimit=6&format=json&origin=*`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: { search?: WikiSearchHit[] };
    };
    return data.query?.search ?? [];
  } catch {
    return [];
  }
}

function normalizeTitle(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '');
}

export function findLocalKnowledgePreset(rawTitle: string): KnowledgeLookupResult | null {
  const normalized = normalizeTitle(rawTitle);
  if (!normalized) return null;

  for (const preset of KNOWLEDGE_PRESETS) {
    if (preset.keywords.some((kw) => normalizeTitle(kw) === normalized)) {
      return {
        major: preset.major,
        minor: preset.minor,
        summary: preset.summary,
        source: 'preset',
      };
    }
  }
  return null;
}

export async function lookupKnowledgeInfo(rawTitle: string): Promise<KnowledgeLookupResult | null> {
  const title = rawTitle.trim();
  if (title.length < 1) return null;

  // 1) 내장 지식 사전 (0ms 즉시 반환)
  const localPreset = findLocalKnowledgePreset(title);
  if (localPreset) return localPreset;

  // 2) 한국어 위키백과 공개 REST 요약 조회 (API 키 불필요, CORS 허용)
  const direct = await fetchWikiSummary(title);
  if (direct && direct.extract && direct.type !== 'disambiguation') {
    const concise = trimToConciseSummary(direct.extract);
    const taxonomy = classifyKnowledgeTaxonomy(
      direct.title ?? title,
      direct.extract,
      direct.description ?? ''
    );
    return {
      major: taxonomy.major,
      minor: taxonomy.minor,
      summary: concise,
      source: 'wikipedia',
      matchedTitle: direct.title ?? title,
    };
  }

  // 3) 동음이의어 문서이거나 정확한 표제어가 다를 때(예: 한식 -> 한국 요리 / 한식 (절기))
  //    위키백과 검색으로 관련 후보를 찾아 가장 적합한 문서를 적용하고 후보 목록도 함께 반환
  const searchHits = await searchWikiTitles(title);
  const disambigTitle = direct?.type === 'disambiguation' ? normalizeTitle(direct.title ?? title) : '';
  const filteredHits = searchHits
    .filter((hit) => normalizeTitle(hit.title) !== disambigTitle)
    .slice(0, 4);

  if (filteredHits.length > 0) {
    const summaries = await Promise.all(filteredHits.map((hit) => fetchWikiSummary(hit.title)));
    const ranked: { candidate: KnowledgeCandidate; score: number }[] = [];

    for (let i = 0; i < filteredHits.length; i++) {
      const hit = filteredHits[i];
      const sum = summaries[i];
      if (!sum || !sum.extract || sum.type === 'disambiguation') continue;

      const pageTitle = sum.title ?? hit.title;
      const concise = trimToConciseSummary(sum.extract);
      const taxonomy = classifyKnowledgeTaxonomy(pageTitle, sum.extract, sum.description ?? '');

      let score = (filteredHits.length - i) * 2;
      if (!pageTitle.includes('(')) score += 2;
      if ((hit.size ?? 0) >= 10000) score += 4;
      if (sum.extract.includes(title) || (hit.snippet ?? '').includes(title)) score += 3;

      ranked.push({
        score,
        candidate: {
          pageTitle,
          major: taxonomy.major,
          minor: taxonomy.minor,
          summary: concise,
        },
      });
    }

    if (ranked.length > 0) {
      ranked.sort((a, b) => b.score - a.score);
      const candidates = ranked.map((r) => r.candidate);
      const primary = candidates[0];
      return {
        major: primary.major,
        minor: primary.minor,
        summary: primary.summary,
        source: 'wikipedia',
        matchedTitle: primary.pageTitle,
        candidates: candidates.length > 1 ? candidates : undefined,
      };
    }
  }

  // 4) 로컬 분류 폴백
  const fallback = classifyKnowledgeTaxonomy(title, '');
  if (fallback.major !== '기타') {
    return {
      major: fallback.major,
      minor: fallback.minor,
      summary: '',
      source: 'local',
    };
  }
  return null;
}

// ============================================================================
// 직렬화 / 역직렬화 및 대분류 -> 중분류 -> 항목 트리 그룹핑
// ============================================================================

const KNOWLEDGE_HEADER_REGEX = /^<!--knowledge:(\{[^\n]+\})-->\n?/;

export function serializeKnowledgeContent(meta: KnowledgeMeta, summary: string): string {
  const header = `<!--knowledge:${JSON.stringify({
    major: meta.major.trim() || '기타',
    minor: meta.minor.trim() || '일반',
  })}-->`;
  return summary.trim() ? `${header}\n${summary}` : header;
}

export function parseKnowledgeContent(content: string): {
  meta: KnowledgeMeta | null;
  summary: string;
} {
  const match = content.match(KNOWLEDGE_HEADER_REGEX);
  if (!match) {
    return { meta: null, summary: content };
  }
  try {
    const parsed = JSON.parse(match[1]) as Partial<KnowledgeMeta>;
    return {
      meta: {
        major: typeof parsed.major === 'string' && parsed.major.trim() ? parsed.major.trim() : '기타',
        minor: typeof parsed.minor === 'string' && parsed.minor.trim() ? parsed.minor.trim() : '일반',
      },
      summary: content.slice(match[0].length),
    };
  } catch {
    return { meta: null, summary: content };
  }
}

export interface KnowledgeEntryNode {
  entry: NovelEntry;
  meta: KnowledgeMeta;
  summary: string;
}

export interface KnowledgeMinorGroup {
  minor: string;
  items: KnowledgeEntryNode[];
}

export interface KnowledgeMajorSection {
  major: string;
  count: number;
  minors: KnowledgeMinorGroup[];
}

export function groupKnowledgeEntries(entries: NovelEntry[]): KnowledgeMajorSection[] {
  const majorMap = new Map<string, Map<string, KnowledgeEntryNode[]>>();

  for (const entry of entries) {
    const parsed = parseKnowledgeContent(entry.content);
    const meta: KnowledgeMeta = parsed.meta ?? { major: '기타', minor: '일반' };
    let minorMap = majorMap.get(meta.major);
    if (!minorMap) {
      minorMap = new Map();
      majorMap.set(meta.major, minorMap);
    }
    const list = minorMap.get(meta.minor) ?? [];
    list.push({ entry, meta, summary: parsed.summary });
    minorMap.set(meta.minor, list);
  }

  const majorOrder = (m: string) => {
    const idx = (KNOWLEDGE_MAJOR_PRESETS as readonly string[]).indexOf(m);
    return idx >= 0 ? idx : 999;
  };

  return Array.from(majorMap.entries())
    .sort(([a], [b]) => {
      const ia = majorOrder(a);
      const ib = majorOrder(b);
      if (ia !== ib) return ia - ib;
      return a.localeCompare(b, 'ko');
    })
    .map(([major, minorMap]) => {
      const minors: KnowledgeMinorGroup[] = Array.from(minorMap.entries())
        .sort(([a], [b]) => a.localeCompare(b, 'ko'))
        .map(([minor, items]) => ({ minor, items }));
      const count = minors.reduce((sum, g) => sum + g.items.length, 0);
      return { major, count, minors };
    });
}
