import type { NovelEntry } from '../types/novel';

export interface KnowledgeMeta {
  major: string; // 대분류 (예: 미술)
  minor: string; // 중분류 (예: 그림)
}

export const KNOWLEDGE_MAJOR_PRESETS = [
  '미술',
  '음악',
  '무용·공연',
  '문학',
  '과학',
  '역사',
  '철학·심리',
  '건축',
  '스포츠',
  '요리·음식',
  '언론·미디어',
  'IT·기술',
  '직업',
  '마법·오컬트',
  '무술·전술',
  '사회·경제',
  '의학·건강',
  '생활·복식',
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
  // ================= 헤어스타일 사전 =================
  {
    keywords: ['똥머리', '당고머리', '만두머리', '번헤어', '번스타일', '올림머리'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '머리카락을 하나로 모아 정수리나 뒤통수 부근에서 둥글게 말아 올려 고정하는 업스타일 헤어스타일이다. 목선과 얼굴 윤곽이 시원하게 드러나며 발랄하거나 단정한 인상을 준다.',
  },
  {
    keywords: ['포니테일', '말총머리', '하이포니테일', '로우포니테일'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '머리카락을 뒤통수 한곳으로 모아 묶어 말꼬리처럼 길게 늘어뜨리는 대표적인 묶음 헤어스타일이다. 묶는 높이에 따라 하이 포니테일은 활동적이고, 로우 포니테일은 차분하고 우아한 분위기를 낸다.',
  },
  {
    keywords: ['트윈테일', '양갈래', '양갈래머리'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '머리카락을 좌우 두 갈래로 나누어 대칭으로 묶어 늘어뜨리는 헤어스타일이다. 묶는 위치와 길이에 따라 발랄하고 귀여운 인상부터 개성 있는 분위기까지 다양하게 연출한다.',
  },
  {
    keywords: ['반묶음', '하프업'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '관자놀이나 귀 위쪽의 윗머리만 뒤로 모아 묶고 아랫머리는 자연스럽게 풀어 내리는 헤어스타일이다. 단정함과 여성스럽고 부드러운 인상을 동시에 살릴 수 있다.',
  },
  {
    keywords: ['단발', '단발머리', '보브컷'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '턱선에서 어깨 위 길이로 깔끔하게 잘라낸 짧은 헤어스타일이다. 끝선 처리와 층(레이어)에 따라 세련되거나 발랄한 다양한 분위기를 표현할 수 있다.',
  },
  {
    keywords: ['태슬컷'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '칼단발처럼 모발 끝선을 일자로 가볍고 직선적으로 떨어지게 연출해 시크하고 도시적인 느낌을 강조한 단발 헤어스타일이다.',
  },
  {
    keywords: ['허쉬컷'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '모발의 숱을 가볍게 치고 높은 층을 넣어 끝이 날렵하고 자유롭게 뻗치도록 연출하는 중성적이고 트렌디한 헤어스타일이다.',
  },
  {
    keywords: ['히메컷'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '긴 생머리를 기본으로 얼굴 양옆의 옆머리만 턱선이나 볼 길이로 일자로 짧게 자른 헤어스타일이다. 고전적이면서도 신비롭고 개성 있는 인상을 준다.',
  },
  {
    keywords: ['울프컷', '샤기컷'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '윗머리에는 풍성한 볼륨과 층을 주고 뒷머리는 목선을 덮도록 길고 가볍게 뻗치게 자른 헤어스타일이다. 야성적이고 자유분방한 매력을 강조한다.',
  },
  {
    keywords: ['레이어드컷'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '머리카락의 길이에 단계적으로 층을 내어 가벼운 움직임과 자연스러운 볼륨감을 살린 헤어스타일이다.',
  },
  {
    keywords: ['투블럭', '투블럭컷'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '옆머리와 뒷머리 아랫부분은 짧게 밀거나 자르고 윗머리는 길게 남겨 두 구역으로 나눈 현대적인 남성·중성 헤어스타일이다.',
  },
  {
    keywords: ['포마드', '리젠트컷', '슬릭백'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '앞머리와 윗머리를 뒤나 옆으로 깔끔하게 넘겨 정발제로 고정하는 클래식한 헤어스타일이다. 단정하고 신사적이며 카리스마 있는 인상을 준다.',
  },
  {
    keywords: ['가르마펌', '애즈펌'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '이마가 자연스럽게 드러나도록 앞머리에 가르마를 타고 부드러운 웨이브 볼륨을 넣은 헤어스타일이다. 부드럽고 세련된 분위기를 연출한다.',
  },
  {
    keywords: ['시스루뱅', '풀뱅', '처피뱅'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '이마를 덮는 앞머리의 숱과 길이에 따라 인상을 바꾸는 앞머리 스타일이다. 시스루뱅은 가볍고 청순하게, 풀뱅은 또렷하게, 처피뱅은 눈썹 위로 짧게 잘라 개성 있게 연출한다.',
  },
  {
    keywords: ['땋은머리', '벼머리', '프렌치브레이드', '피쉬테일', '브레이드'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '머리카락을 여러 가닥으로 나누어 교차시키며 촘촘히 엮어 내리는 헤어스타일이다. 활동성과 장식성이 뛰어나 고전·판타지·일상 복식 모두에 폭넓게 어울린다.',
  },
  {
    keywords: ['드레드락', '콘로우'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '머리카락을 두피에 밀착해 가늘게 땋거나 여러 가닥으로 단단히 뭉쳐 엮는 독창적인 헤어스타일이다. 강렬한 개성과 자유로운 문화적 색채를 드러낸다.',
  },
  {
    keywords: ['히피펌', '물결펌', 'c컬펌', 's컬펌', '곱슬머리'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '모발에 컬과 웨이브를 넣어 풍성한 질감과 생동감을 살린 헤어스타일이다. 컬의 굵기와 강도에 따라 자유분방하거나 로맨틱하고 부드러운 분위기를 연출한다.',
  },
  {
    keywords: ['생머리', '스트레이트헤어'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '컬이나 웨이브 없이 곧고 매끄럽게 떨어지는 직모 헤어스타일이다. 깔끔하고 청초하거나 차가운 인상을 강조한다.',
  },
  {
    keywords: ['삭발', '스킨헤드', '크롭컷', '모히칸', '아이비리그컷'],
    major: '생활·복식',
    minor: '헤어·미용',
    summary:
      '머리카락을 아주 짧게 자르거나 밀어 두상과 이목구비를 강렬하게 드러내는 초단발 헤어스타일이다.',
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
      '스포츠', '올림픽', '경기 종목', '체육', '육상', '수영', '체조', '양궁', '사격',
      '승마', '사이클', '스케이팅', '피겨', '스키', '마라톤', '역도',
      '조정', '카누', '클라이밍', '운동 경기', '선수권',
    ],
  },
  {
    major: '요리·음식',
    minor: '전통·세계 요리',
    keywords: [
      '한식', '한국 요리', '한국 음식', '조선 요리', '중식', '중국 요리', '일식', '일본 요리',
      '서양 요리', '프랑스 요리', '이탈리아 요리', '한정식', '전통 요리', '향토 음식',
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
    major: '직업',
    minor: '방송·예술·창작',
    keywords: [
      '프로그램 감독', '프로듀서', '연출가', '방송인', '아나운서', '기자', '언론인',
      '영화감독', '배우', '성우', '가수', '작곡가', '화가', '조각가', '소설가', '시인',
      '만화가', '디자이너', '사진작가', '안무가', '지휘자', '연주가', '편집자', '예술가',
    ],
  },
  {
    major: '직업',
    minor: '의료·법률·교육',
    keywords: [
      '의사', '간호사', '약사', '한의사', '치과의사', '수의사', '의료인',
      '변호사', '판사', '검찰관', '법조인', '교사', '교수', '교육인',
      '연구원', '학자', '사서', '외교관', '공무원', '회계사', '통역사', '번역가',
    ],
  },
  {
    major: '직업',
    minor: '기술·서비스·전문직',
    keywords: [
      '직업', '전문직', '직종', '직책', '직업으로 하는 사람', '종사하는 사람', '배달하는 사람',
      '개발자', '프로그래머', '엔지니어', '건축가',
      '요리사', '셰프', '파티시에', '바리스타', '소믈리에', '제빵사', '조향사',
      '대장장이', '공예가', '도공', '목수', '재봉사', '조종사', '파일럿', '승무원', '선장', '항해사',
      '배달부', '배달원', '우체부', '집배원', '택배기사', '운전사', '운전기사', '경비원', '청소부', '상인', '농부', '어부', '광부',
      '소방관', '경찰관', '형사', '탐정', '경호원', '군인', '운동선수', '심판', '코치',
    ],
  },
  {
    major: '언론·미디어',
    minor: '보도·뉴스',
    keywords: [
      '뉴스', '언론', '신문', '보도', '저널리즘', '통신사', '매스미디어',
      '대중매체', '시사', '취재', '보도자료', '잡지',
    ],
  },
  {
    major: '언론·미디어',
    minor: '방송·영상',
    keywords: [
      '방송 프로그램', '방송국', '방송', '라디오', '텔레비전',
      '영화', '드라마', '애니메이션', '다큐멘터리', '웹툰', '만화', '비디오 게임',
      '콘텐츠', '촬영', '미디어', '예능',
    ],
  },
  {
    major: '무용·공연',
    minor: '무용·춤',
    keywords: [
      '무용', '춤 양식', '춤곡', '무도', '군무', '삼바', '발레', '탱고', '살사', '왈츠',
      '플라멩코', '탭댄스', '현대무용', '한국무용', '안무', '비보잉', '댄스', '민속춤', '사교춤',
    ],
  },
  {
    major: '무용·공연',
    minor: '연극·공연',
    keywords: ['연극', '뮤지컬', '공연 예술', '마임', '인형극', '가부키', '판소리', '창극', '오페레타'],
  },
  {
    major: '미술',
    minor: '그림',
    keywords: [
      '회화', '그림', '물감', '캔버스', '붓터치', '유화', '수채화', '벽화', '프레스코',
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
    keywords: ['문학', '소설', '시집', '서정시', '서사시', '운문', '희곡', '비극', '수사학', '은유', '알레고리', '문학 사조'],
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
    minor: '세시·전통',
    keywords: ['명절', '절기', '세시풍속', '민속', '전통 의례', '제사', '풍습'],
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
    keywords: ['경제학', '정치학', '법률', '화폐', '무역', '금융', '민주주의', '군주제', '외교', '헌법', '길드', '인플레이션', '저작권', '퍼블릭 도메인'],
  },
  {
    major: '의학·건강',
    minor: '질병·증상',
    keywords: [
      '질병', '질환', '증상', '증후군', '병명', '감염병', '전염병', '감기', '독감', '알레르기',
      '염증', '악성 종양', '종양', '백혈병', '당뇨', '고혈압', '불면증', '우울증', '두통',
      '냉방병', '열사병', '식중독',
    ],
  },
  {
    major: '의학·건강',
    minor: '의학·치료',
    keywords: [
      '의학', '해부학', '약리학', '생리학', '병리학', '치료법', '수술', '백신', '항생제',
      '약물', '진단', '예방접종', '의료', '임상', '한의학', '면역학',
    ],
  },
  {
    major: '생활·복식',
    minor: '헤어·미용',
    keywords: [
      '머리 모양', '헤어스타일', '머리카락', '미용', '이발', '파마', '염색', '탈색',
      '화장', '메이크업', '향수', '네일', '스킨케어', '포니테일', '말총머리', '트윈테일',
      '양갈래', '올림머리', '똥머리', '단발머리', '장발', '앞머리', '가르마', '땋은 머리',
      '브레이드', '커트', '상투', '가체',
    ],
  },
  {
    major: '생활·복식',
    minor: '복식·생활',
    keywords: ['복식', '전통 의상', '직물', '패션', '의복', '한복', '기모노', '가구', '인테리어', '원예', '공구'],
  },
];

export function classifyKnowledgeTaxonomy(
  title: string,
  summary: string,
  wikiDesc = '',
  wikiCategories: string[] = []
): KnowledgeMeta {
  const titleLower = title.toLowerCase();
  const catLower = wikiCategories.join(' ').toLowerCase();
  const descLower = wikiDesc.toLowerCase();
  const summaryLower = summary.toLowerCase();

  let best: { major: string; minor: string; score: number } | null = null;
  for (const rule of TAXONOMY_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      const k = kw.toLowerCase();
      if (titleLower.includes(k)) score += k.length >= 3 || titleLower === k ? 8 : 5;
      else if (catLower.includes(k)) score += 4;
      else if (descLower.includes(k)) score += 3;
      else if (summaryLower.includes(k)) score += 1;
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
  source: 'preset' | 'wikipedia' | 'wiktionary' | 'local';
  matchedTitle?: string;
  candidates?: KnowledgeCandidate[];
}

interface WikiSummaryResponse {
  type?: string;
  title?: string;
  extract?: string;
  description?: string;
}

interface WikiPageBatchItem {
  title: string;
  extract: string;
  description: string;
  categories: string[];
  isDisambiguation: boolean;
}

const WIKI_HEADERS: HeadersInit = {
  Accept: 'application/json',
  'Api-User-Agent': 'NovelArchiveWeb/1.0 (https://god199683.github.io/novel/)',
};

async function fetchWikiBatchPages(pageTitles: string[]): Promise<Map<string, WikiPageBatchItem>> {
  const result = new Map<string, WikiPageBatchItem>();
  const unique = Array.from(new Set(pageTitles.map((t) => t.trim()).filter(Boolean)));
  if (unique.length === 0) return result;

  try {
    const res = await fetch(
      `https://ko.wikipedia.org/w/api.php?action=query&prop=extracts|categories|description|pageprops&exintro=1&explaintext=1&exsentences=3&exlimit=10&clshow=!hidden&cllimit=20&ppprop=disambiguation&redirects=1&titles=${encodeURIComponent(
        unique.join('|')
      )}&format=json&origin=*`,
      { headers: WIKI_HEADERS }
    );
    if (!res.ok) return result;
    const data = (await res.json()) as {
      query?: {
        redirects?: { from: string; to: string }[];
        pages?: Record<
          string,
          {
            title?: string;
            missing?: string;
            extract?: string;
            description?: string;
            categories?: { title: string }[];
            pageprops?: { disambiguation?: string };
          }
        >;
      };
    };

    const pages = data.query?.pages;
    if (!pages) return result;

    const byNormalizedTitle = new Map<string, WikiPageBatchItem>();
    for (const page of Object.values(pages)) {
      if (!page.title || page.missing !== undefined) continue;
      const item: WikiPageBatchItem = {
        title: page.title,
        extract: page.extract ?? '',
        description: page.description ?? '',
        categories: (page.categories ?? [])
          .map((c) => c.title.replace(/^분류:/, '').trim())
          .filter(Boolean),
        isDisambiguation:
          page.pageprops !== undefined && 'disambiguation' in page.pageprops,
      };
      byNormalizedTitle.set(normalizeTitle(page.title), item);
      result.set(normalizeTitle(page.title), item);
    }

    // 리다이렉트 원본 표제어로도 바로 조회할 수 있게 매핑
    for (const redir of data.query?.redirects ?? []) {
      const target = byNormalizedTitle.get(normalizeTitle(redir.to));
      if (target) {
        result.set(normalizeTitle(redir.from), target);
      }
    }
  } catch {
    // 네트워크 실패 시 빈 맵 반환
  }
  return result;
}

async function fetchWikiSummary(pageTitle: string): Promise<WikiSummaryResponse | null> {
  try {
    const res = await fetch(
      `https://ko.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`,
      { headers: WIKI_HEADERS }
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
      { headers: WIKI_HEADERS }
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

const DISAMBIG_BOILERPLATE_TITLES = new Set([
  '위키낱말사전',
  '위키백과',
  '대한민국',
  '한국',
  '미국',
  '일본',
  '중국',
  '영국',
  '프랑스',
  '독일',
  '러시아',
  '조선',
  '영어',
  '한국어',
]);

async function fetchDisambiguationLinks(pageTitle: string, extract = ''): Promise<string[]> {
  try {
    const res = await fetch(
      `https://ko.wikipedia.org/w/api.php?action=query&prop=links&plnamespace=0&pllimit=30&titles=${encodeURIComponent(
        pageTitle
      )}&format=json&origin=*`,
      { headers: WIKI_HEADERS }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            links?: { title: string }[];
          }
        >;
      };
    };
    const pages = data.query?.pages;
    if (!pages) return [];
    const rawLinks: string[] = [];
    for (const page of Object.values(pages)) {
      for (const link of page.links ?? []) {
        const t = link.title.trim();
        if (!t || DISAMBIG_BOILERPLATE_TITLES.has(t)) continue;
        if (normalizeTitle(t) === normalizeTitle(pageTitle)) continue;
        rawLinks.push(t);
      }
    }

    // 동음이의어 본문에 등장하는 순서대로 정렬 (위키백과 편집자가 가장 대표적인 뜻을 위에 배치함)
    const normalizedExtract = extract.toLowerCase();
    const withPos = rawLinks.map((linkTitle, originalIdx) => {
      const base = linkTitle.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase();
      const pos = base.length >= 2 ? normalizedExtract.indexOf(base) : -1;
      return { linkTitle, pos, originalIdx };
    });

    withPos.sort((a, b) => {
      const aFound = a.pos >= 0;
      const bFound = b.pos >= 0;
      if (aFound && bFound) return a.pos - b.pos;
      if (aFound) return -1;
      if (bFound) return 1;
      return a.originalIdx - b.originalIdx;
    });

    return withPos.map((item) => item.linkTitle);
  } catch {
    return [];
  }
}

function parseDisambiguationExtractFallback(extract: string): KnowledgeCandidate[] {
  const cleaned = extract
    .replace(/^[^\n.]*?(?:뜻을 가지고 있다|여러 뜻이 있다|다음을 가리킨다|다음을 의미한다)\.\s*/, '')
    .trim();
  if (!cleaned) return [];
  const lines = cleaned
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length >= 6);

  const rawItems = lines.slice(0, 5).map((line) => {
    const m = line.match(
      /^([^:(은는이가의]+?)(?:\s*\(([^)]{1,24})\))?(?:\s*[:：]|은\s|는\s|이\s|가\s|의\s)/
    );
    const base = m ? m[1].trim() : line.split(/[:(]/)[0].trim().slice(0, 18);
    const paren = m?.[2]?.trim() ?? '';
    return { base: base || line.slice(0, 16).trim(), paren, line };
  });

  // 같은 표제어가 반복될 때(예: 한식(韓食) / 한식(寒食)) 괄호 표기를 유지해 구분
  const baseCounts = new Map<string, number>();
  for (const item of rawItems) {
    baseCounts.set(item.base, (baseCounts.get(item.base) ?? 0) + 1);
  }

  const seenLabels = new Set<string>();
  const candidates: KnowledgeCandidate[] = [];
  for (const { base, paren, line } of rawItems) {
    const needParen = (baseCounts.get(base) ?? 0) > 1 && Boolean(paren);
    let label = needParen ? `${base}(${paren})` : base;
    if (seenLabels.has(label)) {
      label = `${label} ${candidates.length + 1}`;
    }
    seenLabels.add(label);

    const taxonomy = classifyKnowledgeTaxonomy(label, line, '');
    candidates.push({
      pageTitle: label,
      major: taxonomy.major,
      minor: taxonomy.minor,
      summary: line.endsWith('.') ? line : `${line}.`,
    });
  }
  return candidates;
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

function parseWiktionaryExtract(title: string, rawExtract: string): string {
  if (!rawExtract.trim()) return '';

  // 1) '== 한국어 ==' 섹션만 우선 추출 (없으면 전체 사용)
  const koHeaderMatch = rawExtract.match(/==\s*한국어\s*==/);
  let section = rawExtract;
  if (koHeaderMatch && koHeaderMatch.index !== undefined) {
    const afterKo = rawExtract.slice(koHeaderMatch.index + koHeaderMatch[0].length);
    const nextLangMatch = afterKo.match(/\n==[^=]+==\s*\n/);
    section = nextLangMatch && nextLangMatch.index !== undefined
      ? afterKo.slice(0, nextLangMatch.index)
      : afterKo;
  }

  // 2) 품사 섹션(명사/동사/형용사 등) 본문 추출
  const posRegex = /===\s*(?:고유\s*명사|의존\s*명사|명사|동사|형용사|부사|관형사|대명사|수사|감탄사)\s*===/;
  const posMatch = section.match(posRegex);
  if (posMatch && posMatch.index !== undefined) {
    const afterPos = section.slice(posMatch.index + posMatch[0].length);
    const nextSubMatch = afterPos.match(/\n===+[^=]+===+/);
    section = nextSubMatch && nextSubMatch.index !== undefined
      ? afterPos.slice(0, nextSubMatch.index)
      : afterPos;
  }

  // 3) 어원·발음·로마자·표제어 반복 줄을 제외하고 실제 뜻풀이 추출
  const normalizedTitle = normalizeTitle(title);
  const lines = section
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => {
      if (l.length < 4) return false;
      if (/^=/.test(l)) return false;
      if (/^(어원|발음|IPA|로마자|활용|동의어|유의어|반의어|참고|번역|파생어|관련\s*어휘|예문)\s*[:：]?/i.test(l)) {
        return false;
      }
      if (/^\(표준어|IPA\(표기\)|발음:\s*\[/.test(l)) return false;
      // 표제어 + 로마자/한자 안내 줄 제외 (예: "배달부 (baedalbu) (한자 配達夫)")
      const withoutParens = l.replace(/\([^)]*\)/g, '').trim();
      if (normalizeTitle(withoutParens) === normalizedTitle) return false;
      return true;
    });

  if (lines.length === 0) return '';
  return trimToConciseSummary(lines.slice(0, 2).join(' '));
}

async function fetchWiktionaryDefinition(title: string): Promise<{
  title: string;
  summary: string;
  categories: string[];
} | null> {
  try {
    const res = await fetch(
      `https://ko.wiktionary.org/w/api.php?action=query&prop=extracts|categories&explaintext=1&clshow=!hidden&cllimit=15&redirects=1&titles=${encodeURIComponent(
        title
      )}&format=json&origin=*`,
      { headers: WIKI_HEADERS }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            missing?: string;
            extract?: string;
            categories?: { title: string }[];
          }
        >;
      };
    };
    const pages = data.query?.pages;
    if (!pages) return null;

    for (const page of Object.values(pages)) {
      if (!page.title || page.missing !== undefined || !page.extract) continue;
      const summary = parseWiktionaryExtract(page.title, page.extract);
      if (!summary) continue;
      const categories = (page.categories ?? [])
        .map((c) => c.title.replace(/^분류:/, '').trim())
        .filter(Boolean);
      return { title: page.title, summary, categories };
    }
    return null;
  } catch {
    return null;
  }
}

export async function lookupKnowledgeInfo(rawTitle: string): Promise<KnowledgeLookupResult | null> {
  const title = rawTitle.trim();
  if (title.length < 1) return null;

  // 1) 내장 지식 사전 (0ms 즉시 반환)
  const localPreset = findLocalKnowledgePreset(title);
  if (localPreset) return localPreset;

  // 2) 단일 MediaWiki 배치 호출로 요약 + 공식 분류 + 동음이의어 여부 한 번에 조회 (1 요청!)
  const directBatch = await fetchWikiBatchPages([title]);
  const directPage = directBatch.get(normalizeTitle(title));

  if (directPage && directPage.extract && !directPage.isDisambiguation) {
    const concise = trimToConciseSummary(directPage.extract);
    const taxonomy = classifyKnowledgeTaxonomy(
      directPage.title,
      directPage.extract,
      directPage.description,
      directPage.categories
    );
    return {
      major: taxonomy.major,
      minor: taxonomy.minor,
      summary: concise,
      source: 'wikipedia',
      matchedTitle: directPage.title,
    };
  }

  // 배치 조회가 실패했을 때 REST 요약 단일 폴백
  let disambigTitle = directPage?.isDisambiguation ? directPage.title : '';
  let disambigExtract = directPage?.isDisambiguation ? directPage.extract : '';
  if (!directPage) {
    const restDirect = await fetchWikiSummary(title);
    if (restDirect && restDirect.extract && restDirect.type !== 'disambiguation') {
      const matchedTitle = restDirect.title ?? title;
      const concise = trimToConciseSummary(restDirect.extract);
      const taxonomy = classifyKnowledgeTaxonomy(
        matchedTitle,
        restDirect.extract,
        restDirect.description ?? ''
      );
      return {
        major: taxonomy.major,
        minor: taxonomy.minor,
        summary: concise,
        source: 'wikipedia',
        matchedTitle,
      };
    }
    if (restDirect?.type === 'disambiguation') {
      disambigTitle = restDirect.title ?? title;
      disambigExtract = restDirect.extract ?? '';
    }
  }

  // 3) 동음이의어 문서일 경우: 실제 뜻 링크를 1번의 배치 요청으로 한꺼번에 요약+분류 조회
  if (disambigTitle) {
    // exintro는 동음이의어 목록(<ul>)을 잘라낼 수 있으므로, 목록 텍스트가 부족하면 REST 요약에서 전체 목록을 가져옴
    let fullDisambigExtract = disambigExtract;
    if (!fullDisambigExtract.includes('\n')) {
      const restDisambig = await fetchWikiSummary(disambigTitle);
      if (restDisambig?.extract) {
        fullDisambigExtract = restDisambig.extract;
      }
    }

    const disambigLinks = await fetchDisambiguationLinks(disambigTitle, fullDisambigExtract);
    const targetLinks = disambigLinks.slice(0, 8);

    if (targetLinks.length > 0) {
      const pagesMap = await fetchWikiBatchPages(targetLinks);
      const ranked: { candidate: KnowledgeCandidate; score: number }[] = [];

      for (let i = 0; i < targetLinks.length; i++) {
        const linkTitle = targetLinks[i];
        const page = pagesMap.get(normalizeTitle(linkTitle));
        if (!page || !page.extract || page.isDisambiguation) continue;

        const concise = trimToConciseSummary(page.extract);
        const taxonomy = classifyKnowledgeTaxonomy(
          page.title,
          page.extract,
          page.description,
          page.categories
        );

        let score = (targetLinks.length - i) * 3;
        if (!page.title.includes('(')) score += 4;
        if (page.extract.toLowerCase().includes(title.toLowerCase())) score += 3;

        ranked.push({
          score,
          candidate: {
            pageTitle: page.title,
            major: taxonomy.major,
            minor: taxonomy.minor,
            summary: concise,
          },
        });
      }

      if (ranked.length > 0) {
        ranked.sort((a, b) => b.score - a.score);
        const candidates = ranked.slice(0, 5).map((r) => r.candidate);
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

    // 링크 조회가 실패/제한되더라도 이미 받아온 동음이의어 본문 목록에서 즉시 추출 (무요청 폴백)
    const fallbackCands = parseDisambiguationExtractFallback(fullDisambigExtract);
    if (fallbackCands.length > 0) {
      const primary = fallbackCands[0];
      return {
        major: primary.major,
        minor: primary.minor,
        summary: primary.summary,
        source: 'wikipedia',
        matchedTitle: primary.pageTitle,
        candidates: fallbackCands.length > 1 ? fallbackCands : undefined,
      };
    }
  }

  // 4) 위키백과에 정확한 표제어가 없을 때: 한국어 위키낱말사전에서 단어 뜻 먼저 조회 (예: 배달부, 도공)
  if (!disambigTitle) {
    const dict = await fetchWiktionaryDefinition(title);
    if (dict) {
      const taxonomy = classifyKnowledgeTaxonomy(dict.title, dict.summary, '', dict.categories);
      return {
        major: taxonomy.major,
        minor: taxonomy.minor,
        summary: dict.summary,
        source: 'wiktionary',
        matchedTitle: dict.title,
      };
    }
  }

  // 5) 위키낱말사전에도 없을 때: 위키백과 검색 후 1번의 배치 요청
  const searchHits = await searchWikiTitles(title);
  const disambigNorm = disambigTitle ? normalizeTitle(disambigTitle) : '';
  const filteredHits = searchHits
    .filter((hit) => normalizeTitle(hit.title) !== disambigNorm)
    .slice(0, 4);

  if (filteredHits.length > 0) {
    const pagesMap = await fetchWikiBatchPages(filteredHits.map((h) => h.title));
    const ranked: { candidate: KnowledgeCandidate; score: number }[] = [];

    const normalizedQuery = normalizeTitle(title);
    for (let i = 0; i < filteredHits.length; i++) {
      const hit = filteredHits[i];
      const page = pagesMap.get(normalizeTitle(hit.title));
      if (!page || !page.extract || page.isDisambiguation) continue;

      // 검색어와 무관한 엉뚱한 문서(예: 낱글자만 우연히 일치)가 자동 입력되지 않도록 연관성 검증
      const normPageTitle = normalizeTitle(page.title);
      const normExtract = normalizeTitle(page.extract);
      if (
        normalizedQuery.length >= 2 &&
        !normPageTitle.includes(normalizedQuery) &&
        !normExtract.includes(normalizedQuery)
      ) {
        continue;
      }

      const concise = trimToConciseSummary(page.extract);
      const taxonomy = classifyKnowledgeTaxonomy(
        page.title,
        page.extract,
        page.description,
        page.categories
      );

      let score = (filteredHits.length - i) * 2;
      if (!page.title.includes('(')) score += 2;
      if ((hit.size ?? 0) >= 10000) score += 4;
      if (page.extract.includes(title) || (hit.snippet ?? '').includes(title)) score += 3;

      ranked.push({
        score,
        candidate: {
          pageTitle: page.title,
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

  // 5) 로컬 분류 폴백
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

  return Array.from(majorMap.entries())
    .sort(([a], [b]) => {
      if (a === '기타' && b !== '기타') return 1;
      if (b === '기타' && a !== '기타') return -1;
      return a.localeCompare(b, 'ko', { numeric: true });
    })
    .map(([major, minorMap]) => {
      const minors: KnowledgeMinorGroup[] = Array.from(minorMap.entries())
        .sort(([a], [b]) => a.localeCompare(b, 'ko', { numeric: true }))
        .map(([minor, items]) => ({ minor, items }));
      const count = minors.reduce((sum, g) => sum + g.items.length, 0);
      return { major, count, minors };
    });
}
