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
  // ================= 무채색 / 흰색 / 회색 / 검정 =================
  { ko: '하얀색', en: 'White', hex: '#FFFFFF', aliases: ['흰색', '백색', '화이트', '순백', '하양', '흰', '하얀', '새하얀', '새하양', '티타늄화이트', 'Titanium White'] },
  { ko: '오프 화이트', en: 'Off White', hex: '#FAF9F6', aliases: ['오프화이트', '미백'] },
  { ko: '설백색', en: 'Snow', hex: '#FFFAFA', aliases: ['스노우', '눈색', '눈빛'] },
  { ko: '상아색', en: 'Ivory', hex: '#FFFFF0', aliases: ['아이보리', '미색'] },
  { ko: '플로럴 화이트', en: 'Floral White', hex: '#FFFAF0', aliases: ['꽃흰색'] },
  { ko: '시셸', en: 'Seashell', hex: '#FFF5EE', aliases: ['조개껍질색'] },
  { ko: '올드 레이스', en: 'Old Lace', hex: '#FDF5E6', aliases: ['올드레이스'] },
  { ko: '앤틱 화이트', en: 'Antique White', hex: '#FAEBD7', aliases: ['앤틱화이트'] },
  { ko: '진주색', en: 'Pearl', hex: '#EAE0C8', aliases: ['펄', '진주'] },
  { ko: '백옥색', en: 'Jade White', hex: '#F2F4F0', aliases: ['백옥'] },
  { ko: '오팔색', en: 'Opal', hex: '#A8C3BC', aliases: ['오팔'] },
  { ko: '유령흰색', en: 'Ghost White', hex: '#F8F8FF', aliases: ['고스트화이트'] },
  { ko: '연하늘빛 흰색', en: 'Alice Blue', hex: '#F0F8FF', aliases: ['앨리스블루', '구름색', '청백색'] },
  { ko: '아주르 미스트', en: 'Azure Mist', hex: '#F0FFFF', aliases: ['에저미스트'] },
  { ko: '허니듀', en: 'Honeydew', hex: '#F0FFF0', aliases: ['연연두흰색'] },
  { ko: '크림색', en: 'Cream', hex: '#FFFDD0', aliases: ['크림', '우유색', '밀크'] },
  { ko: '리넨색', en: 'Linen', hex: '#FAF0E6', aliases: ['리넨', '린넨'] },
  { ko: '베이지', en: 'Beige', hex: '#F5F5DC', aliases: ['베이지색'] },
  { ko: '에크루', en: 'Ecru', hex: '#C2B280', aliases: ['에크루색'] },
  { ko: '은백색', en: 'White Smoke', hex: '#F5F5F5', aliases: ['화이트스모크', '회백색', '안개색'] },
  { ko: '백금색', en: 'Platinum', hex: '#E5E4E2', aliases: ['플래티넘', '백은색'] },
  { ko: '게인즈버러', en: 'Gainsboro', hex: '#DCDCDC', aliases: ['연은회색'] },
  { ko: '연회색', en: 'Pale Gray', hex: '#E0E0E0', aliases: ['연회', '연한회색'] },
  { ko: '밝은 회색', en: 'Light Gray', hex: '#D3D3D3', aliases: ['라이트그레이', 'Light Grey'] },
  { ko: '은색', en: 'Silver', hex: '#C0C0C0', aliases: ['실버', '은빛', '수은색', '달빛색'] },
  { ko: '웜그레이', en: 'Warm Gray', hex: '#9E978E', aliases: ['따뜻한회색', '웜그레이색', 'Warm Grey'] },
  { ko: '쿨그레이', en: 'Cool Gray', hex: '#8C96A0', aliases: ['차가운회색', '쿨그레이색', 'Cool Grey'] },
  { ko: '중간 회색', en: 'Dark Gray', hex: '#A9A9A9', aliases: ['다크그레이', 'Dark Grey'] },
  { ko: '티타늄', en: 'Titanium', hex: '#878681', aliases: ['티타늄그레이', '티타늄색'] },
  { ko: '회색', en: 'Gray', hex: '#808080', aliases: ['그레이', '잿빛', '쥐색', 'Grey', '납색', '철색'] },
  { ko: '강철색', en: 'Steel Gray', hex: '#71797E', aliases: ['스틸그레이', '강철'] },
  { ko: '어두운 회색', en: 'Dim Gray', hex: '#696969', aliases: ['진회색', '딥그레이', 'Dim Grey'] },
  { ko: '라이트 슬레이트 그레이', en: 'Light Slate Gray', hex: '#778899', aliases: ['연청회색'] },
  { ko: '슬레이트 그레이', en: 'Slate Gray', hex: '#708090', aliases: ['청회색', '슬레이트', 'Slate Grey'] },
  { ko: '다크 슬레이트 그레이', en: 'Dark Slate Gray', hex: '#2F4F4F', aliases: ['진청회색', '다크슬레이트'] },
  { ko: '애쉬 그레이', en: 'Ash Gray', hex: '#B2BEB5', aliases: ['애쉬그레이', '애쉬', 'Ash Grey'] },
  { ko: '스모크 그레이', en: 'Smoke Gray', hex: '#738276', aliases: ['스모크그레이'] },
  { ko: '퓨터', en: 'Pewter', hex: '#8F9779', aliases: ['주석색'] },
  { ko: '건메탈', en: 'Gunmetal', hex: '#2A3439', aliases: ['건메탈그레이', '총철색'] },
  { ko: '페인즈 그레이', en: "Payne's Gray", hex: '#536878', aliases: ['페인즈그레이', 'Paynes Gray'] },
  { ko: '차콜', en: 'Charcoal', hex: '#36454F', aliases: ['차콜그레이', '숯색', '먹색', '연탄색'] },
  { ko: '제트 블랙', en: 'Jet Black', hex: '#0A0A0A', aliases: ['제트블랙', '칠흑색', '아이보리블랙'] },
  { ko: '오닉스', en: 'Onyx', hex: '#353839', aliases: ['오닉스색'] },
  { ko: '에보니', en: 'Ebony', hex: '#282C34', aliases: ['흑단색', '흑진주'] },
  { ko: '흑요석색', en: 'Obsidian', hex: '#1B1D24', aliases: ['옵시디언', '칠흑', '흑옥색'] },
  { ko: '검은색', en: 'Black', hex: '#000000', aliases: ['검정', '검정색', '블랙', '흑색', '까망', '까만색', '검은', '까만', '새까만', '시커먼'] },

  // ================= 하늘색 / 파란색 계열 =================
  { ko: '아이스 블루', en: 'Ice Blue', hex: '#D6F1FF', aliases: ['아이스블루', '빙청색', '빙하색', '얼음색'] },
  { ko: '파우더 블루', en: 'Powder Blue', hex: '#B0E0E6', aliases: ['파우더블루', '연청색'] },
  { ko: '연파란색', en: 'Pale Blue', hex: '#BFE0F0', aliases: ['연파랑', '페일블루', '연한파란색'] },
  { ko: '밝은 파란색', en: 'Light Blue', hex: '#7EC8E3', aliases: ['라이트블루', '물색'] },
  { ko: '베이비 블루', en: 'Baby Blue', hex: '#89CFF0', aliases: ['베이비블루', '유아블루'] },
  { ko: '하늘색', en: 'Sky Blue', hex: '#87CEEB', aliases: ['하늘', '스카이블루', '청천색', '맑은하늘색', '소라색'] },
  { ko: '연하늘색', en: 'Pale Sky Blue', hex: '#C2E5F7', aliases: ['연하늘', '연한하늘색'] },
  { ko: '밝은 하늘색', en: 'Light Sky Blue', hex: '#87CEFA', aliases: ['라이트스카이블루'] },
  { ko: '진하늘색', en: 'Deep Sky Blue', hex: '#00BFFF', aliases: ['딥스카이블루', '선명한하늘색', '형광하늘색'] },
  { ko: '네온 블루', en: 'Neon Blue', hex: '#1F51FF', aliases: ['네온블루', '형광파랑', '형광파란색'] },
  { ko: '도저 블루', en: 'Dodger Blue', hex: '#1E90FF', aliases: ['도저블루', '바다파랑'] },
  { ko: '콘플라워 블루', en: 'Cornflower Blue', hex: '#6495ED', aliases: ['수레국화색', '콘플라워'] },
  { ko: '데님 블루', en: 'Denim Blue', hex: '#1560BD', aliases: ['데님', '청바지색', 'Denim'] },
  { ko: '일렉트릭 블루', en: 'Electric Blue', hex: '#7DF9FF', aliases: ['일렉트릭블루'] },
  { ko: '오션 블루', en: 'Ocean Blue', hex: '#005B96', aliases: ['오션블루', '바다파란색'] },
  { ko: '마린 블루', en: 'Marine Blue', hex: '#01386A', aliases: ['마린블루', '해군청색'] },
  { ko: '더스티 블루', en: 'Dusty Blue', hex: '#6699CC', aliases: ['더스티블루'] },
  { ko: '세룰리안', en: 'Cerulean', hex: '#007BA7', aliases: ['세룰리안블루', '청벽색', '벽색'] },
  { ko: '아주르', en: 'Azure', hex: '#007FFF', aliases: ['아주르블루', '창공색', '에저'] },
  { ko: '스틸 블루', en: 'Steel Blue', hex: '#4682B4', aliases: ['스틸블루', '강청색'] },
  { ko: '라이트 스틸 블루', en: 'Light Steel Blue', hex: '#B0C4DE', aliases: ['연강청색', '새벽색'] },
  { ko: '카뎃 블루', en: 'Cadet Blue', hex: '#5F9EA0', aliases: ['카뎃블루', '회청록'] },
  { ko: '코발트 블루', en: 'Cobalt Blue', hex: '#0047AB', aliases: ['코발트', '코발트색', 'Cobalt'] },
  { ko: '사파이어색', en: 'Sapphire', hex: '#0F52BA', aliases: ['사파이어', '청옥색', '청보석색'] },
  { ko: '로열 블루', en: 'Royal Blue', hex: '#4169E1', aliases: ['로열블루', '로얄블루', '감청'] },
  { ko: '파란색', en: 'Blue', hex: '#0000FF', aliases: ['파랑', '청색', '블루', '파란', '푸른색', '푸른', '새파란', '시퍼런'] },
  { ko: '울트라마린', en: 'Ultramarine', hex: '#3F00FF', aliases: ['군청색', '군청'] },
  { ko: '라피스 라줄리', en: 'Lapis Lazuli', hex: '#26619C', aliases: ['라피스라줄리', '청금석색', 'Lapis'] },
  { ko: '감청색', en: 'Medium Blue', hex: '#0000CD', aliases: ['미디엄블루', '청남색'] },
  { ko: '쪽빛', en: 'Indigo Dye', hex: '#1E3F66', aliases: ['쪽색'] },
  { ko: '검푸른색', en: 'Midnight Navy Blue', hex: '#102347', aliases: ['검푸른', '검파랑', '검파란색', '흑청색', '검청색', '먹파랑'] },
  { ko: '딥 블루', en: 'Deep Blue', hex: '#002366', aliases: ['딥블루', '깊은파랑', '깊은파란색'] },
  { ko: '진파란색', en: 'Dark Blue', hex: '#00008B', aliases: ['다크블루', '진파랑', '진청색', '진청'] },
  { ko: '프러시안 블루', en: 'Prussian Blue', hex: '#003153', aliases: ['프러시안블루', '심해색', '남청색'] },
  { ko: '남색', en: 'Navy', hex: '#000080', aliases: ['네이비', '네이비블루', 'Navy Blue', '곤색'] },
  { ko: '미드나잇 블루', en: 'Midnight Blue', hex: '#191970', aliases: ['미드나잇블루', '밤하늘색', '심야색'] },
  { ko: '회청색', en: 'Gray Blue', hex: '#5D768E', aliases: ['회파랑', '회푸른색', '잿빛파랑'] },
  { ko: '푸르스름한 색', en: 'Bluish Gray', hex: '#7D95AB', aliases: ['푸르스름', '푸르딩딩', '연청회'] },
  { ko: '페리윙클', en: 'Periwinkle', hex: '#CCCCFF', aliases: ['연청보라', '수국파랑'] },

  // ================= 청록 / 민트 / 아쿠아 계열 =================
  { ko: '아쿠아', en: 'Aqua', hex: '#00FFFF', aliases: ['아쿠아색'] },
  { ko: '시안', en: 'Cyan', hex: '#00B7EB', aliases: ['사이안', '시안블루', '청록빛'] },
  { ko: '연시안', en: 'Light Cyan', hex: '#E0FFFF', aliases: ['라이트시안', '연아쿠아'] },
  { ko: '아쿠아 블루', en: 'Aqua Blue', hex: '#38D6E8', aliases: ['아쿠아블루', '물빛', '에메랄드바다'] },
  { ko: '티파니 블루', en: 'Tiffany Blue', hex: '#0ABAB5', aliases: ['티파니블루', '티파니'] },
  { ko: '로빈 에그 블루', en: 'Robin Egg Blue', hex: '#00CCCC', aliases: ['로빈에그블루'] },
  { ko: '아쿠아마린', en: 'Aquamarine', hex: '#7FFFD4', aliases: ['아쿠아마린색', '남옥색'] },
  { ko: '미디엄 아쿠아마린', en: 'Medium Aquamarine', hex: '#66CDAA', aliases: ['중간아쿠아마린'] },
  { ko: '터키옥색', en: 'Turquoise', hex: '#40E0D0', aliases: ['터콰이즈', '터키석색', '터코이즈'] },
  { ko: '페일 터키옥색', en: 'Pale Turquoise', hex: '#AFEEEE', aliases: ['연터키옥색', '연터콰이즈'] },
  { ko: '미디엄 터키옥색', en: 'Medium Turquoise', hex: '#48D1CC', aliases: ['중간터키옥색'] },
  { ko: '진터키옥색', en: 'Dark Turquoise', hex: '#00CED1', aliases: ['다크터콰이즈'] },
  { ko: '라이트 시그린', en: 'Light Sea Green', hex: '#20B2AA', aliases: ['연바다초록'] },
  { ko: '민트', en: 'Mint', hex: '#3EB489', aliases: ['민트색', '박하색'] },
  { ko: '민트 그린', en: 'Mint Green', hex: '#98FF98', aliases: ['민트그린'] },
  { ko: '민트 크림', en: 'Mint Cream', hex: '#F5FFFA', aliases: ['민트크림', '연민트'] },
  { ko: '청록색', en: 'Teal', hex: '#008080', aliases: ['틸', '비색', '청록', '오리색', '틸블루'] },
  { ko: '딥 틸', en: 'Deep Teal', hex: '#004D4D', aliases: ['딥틸', '깊은청록', '깊은청록색'] },
  { ko: '진청록색', en: 'Dark Cyan', hex: '#008B8B', aliases: ['다크시안', '진청록'] },
  { ko: '청자색', en: 'Celadon', hex: '#ACE1AF', aliases: ['셀라돈', '비취빛', '고려청자색'] },

  // ================= 초록색 계열 =================
  { ko: '청록동색', en: 'Verdigris', hex: '#43B3AE', aliases: ['버디그리스', '동록색'] },
  { ko: '미드나잇 그린', en: 'Midnight Green', hex: '#004953', aliases: ['미드나잇그린'] },
  { ko: '비리디안', en: 'Viridian', hex: '#40826D', aliases: ['비리디언', '청녹색'] },
  { ko: '공작석색', en: 'Malachite', hex: '#0BDA51', aliases: ['말라카이트'] },
  { ko: '켈리 그린', en: 'Kelly Green', hex: '#4CBB17', aliases: ['켈리그린'] },
  { ko: '헌터 그린', en: 'Hunter Green', hex: '#355E3B', aliases: ['헌터그린'] },
  { ko: '보틀 그린', en: 'Bottle Green', hex: '#006A4E', aliases: ['보틀그린'] },
  { ko: '비취색', en: 'Jade', hex: '#00A86B', aliases: ['제이드', '옥색', '비취'] },
  { ko: '에메랄드', en: 'Emerald', hex: '#50C878', aliases: ['에메랄드색', '취옥색', '에메랄드그린', 'Emerald Green'] },
  { ko: '페리도트', en: 'Peridot', hex: '#B4C424', aliases: ['감람석색'] },
  { ko: '연두색', en: 'Yellow Green', hex: '#9ACD32', aliases: ['연두', '옐로우그린', '청포도색', '새싹연두'] },
  { ko: '샤르트뢰즈', en: 'Chartreuse', hex: '#7FFF00', aliases: ['형광연두'] },
  { ko: '형광 녹색', en: 'Neon Green', hex: '#39FF14', aliases: ['네온그린', '형광초록', '형광초록색', '네온초록'] },
  { ko: '선명한 초록색', en: 'Vivid Green', hex: '#00C853', aliases: ['비비드그린', '선명한녹색'] },
  { ko: '잔디초록', en: 'Lawn Green', hex: '#7CFC00', aliases: ['잔디색', '풀색'] },
  { ko: '그린 옐로우', en: 'Green Yellow', hex: '#ADFF2F', aliases: ['황록색', '연두노랑'] },
  { ko: '라임색', en: 'Lime', hex: '#00FF00', aliases: ['라임'] },
  { ko: '라임그린', en: 'Lime Green', hex: '#32CD32', aliases: ['라임초록'] },
  { ko: '밝은 초록색', en: 'Light Green', hex: '#77DD77', aliases: ['라이트그린', '밝은녹색'] },
  { ko: '연초록색', en: 'Pale Green', hex: '#B4E8B4', aliases: ['연초록', '연녹색', '연한초록', '연한녹색'] },
  { ko: '봄초록색', en: 'Spring Green', hex: '#00FF7F', aliases: ['스프링그린', '새싹색'] },
  { ko: '미디엄 스프링 그린', en: 'Medium Spring Green', hex: '#00FA9A', aliases: ['중간봄초록'] },
  { ko: '미디엄 시그린', en: 'Medium Sea Green', hex: '#3CB371', aliases: ['중간바다초록'] },
  { ko: '바다초록색', en: 'Sea Green', hex: '#2E8B57', aliases: ['시그린'] },
  { ko: '다크 시그린', en: 'Dark Sea Green', hex: '#8FBC8F', aliases: ['연쑥색'] },
  { ko: '쑥색', en: 'Mugwort Green', hex: '#6E7F5E', aliases: ['쑥빛'] },
  { ko: '피스타치오', en: 'Pistachio', hex: '#93C572', aliases: ['피스타치오색'] },
  { ko: '말차색', en: 'Matcha', hex: '#74A12E', aliases: ['말차'] },
  { ko: '녹차색', en: 'Green Tea', hex: '#87A96B', aliases: ['녹차'] },
  { ko: '세이지 그린', en: 'Sage Green', hex: '#9CAF88', aliases: ['세이지', 'Sage'] },
  { ko: '아보카도', en: 'Avocado', hex: '#568203', aliases: ['아보카도색', '녹두색'] },
  { ko: '초록색', en: 'Green', hex: '#008000', aliases: ['초록', '녹색', '그린', '푸른녹색'] },
  { ko: '숲녹색', en: 'Forest Green', hex: '#228B22', aliases: ['포레스트그린', '숲색', '포레스트', '솔잎색'] },
  { ko: '딥 그린', en: 'Deep Green', hex: '#05472A', aliases: ['딥그린', '깊은초록', '깊은초록색', '깊은녹색'] },
  { ko: '진초록색', en: 'Dark Green', hex: '#006400', aliases: ['다크그린', '진녹색', '송엽색', '진초록'] },
  { ko: '검초록색', en: 'Blackish Green', hex: '#0E2E1F', aliases: ['검초록', '검녹색', '흑녹색', '흑초록', '먹초록'] },
  { ko: '회녹색', en: 'Gray Green', hex: '#6C8073', aliases: ['회초록', '잿빛초록'] },
  { ko: '올리브색', en: 'Olive', hex: '#808000', aliases: ['올리브', '올리브그린'] },
  { ko: '올리브 드랩', en: 'Olive Drab', hex: '#6B8E23', aliases: ['올리브드랩', '카키그린'] },
  { ko: '다크 올리브 그린', en: 'Dark Olive Green', hex: '#556B2F', aliases: ['진올리브', '국방색'] },
  { ko: '이끼색', en: 'Moss Green', hex: '#8A9A5B', aliases: ['모스그린', '모스'] },
  { ko: '카키색', en: 'Khaki', hex: '#C3B091', aliases: ['카키'] },
  { ko: '진카키색', en: 'Dark Khaki', hex: '#BDB76B', aliases: ['다크카키'] },

  // ================= 노란색 / 금색 계열 =================
  { ko: '노란색', en: 'Yellow', hex: '#FFFF00', aliases: ['노랑', '황색', '옐로우', '노란', '누런', '누런색', '샛노란'] },
  { ko: '형광 노란색', en: 'Neon Yellow', hex: '#DFFF00', aliases: ['네온옐로우', '형광노랑'] },
  { ko: '누르스름한 색', en: 'Yellowish Beige', hex: '#D8CA8C', aliases: ['누르스름', '노르스름', '누런빛'] },
  { ko: '연노란색', en: 'Pale Yellow', hex: '#FFF9C4', aliases: ['연노랑', '달빛노랑', '연한노란색'] },
  { ko: '밝은 노란색', en: 'Light Yellow', hex: '#FFF176', aliases: ['라이트옐로우'] },
  { ko: '콘실크', en: 'Cornsilk', hex: '#FFF8DC', aliases: ['옥수수색', '연크림'] },
  { ko: '레몬 쉬폰', en: 'Lemon Chiffon', hex: '#FFFACD', aliases: ['레몬쉬폰'] },
  { ko: '바닐라', en: 'Vanilla', hex: '#F3E5AB', aliases: ['바닐라색'] },
  { ko: '라이트 골든로드 옐로우', en: 'Light Goldenrod Yellow', hex: '#FAFAD2', aliases: ['연금노랑', '별빛색'] },
  { ko: '레몬색', en: 'Lemon', hex: '#FFF44F', aliases: ['레몬', '레몬옐로우', '바나나색'] },
  { ko: '개나리색', en: 'Canary Yellow', hex: '#FFEF00', aliases: ['카나리아', '병아리색', '개나리'] },
  { ko: '송화색', en: 'Butter Yellow', hex: '#F8E473', aliases: ['버터옐로우', '버터', '버터색', '커스터드'] },
  { ko: '페일 골든로드', en: 'Pale Goldenrod', hex: '#EEE8AA', aliases: ['연황금색'] },
  { ko: '금색', en: 'Gold', hex: '#FFD700', aliases: ['골드', '황금색', '금빛', '황금'] },
  { ko: '샴페인', en: 'Champagne', hex: '#F7E7CE', aliases: ['샴페인골드'] },
  { ko: '머스타드', en: 'Mustard', hex: '#FFDB58', aliases: ['겨자색', '머스타드색'] },
  { ko: '치자색', en: 'Gardenia Yellow', hex: '#F2B705', aliases: ['치자'] },
  { ko: '네이플스 옐로우', en: 'Naples Yellow', hex: '#FADA5E', aliases: ['네이플스옐로우'] },
  { ko: '카드뮴 옐로우', en: 'Cadmium Yellow', hex: '#FFF600', aliases: ['카드뮴옐로우'] },
  { ko: '사프란', en: 'Saffron', hex: '#F4C430', aliases: ['사프란색', '샤프란'] },
  { ko: '호박색', en: 'Amber', hex: '#FFBF00', aliases: ['앰버', '호박빛', '꿀색'] },
  { ko: '망고색', en: 'Mango', hex: '#FF8243', aliases: ['망고'] },
  { ko: '황토색', en: 'Ochre', hex: '#CC7722', aliases: ['오커', '황토'] },
  { ko: '황동색', en: 'Brass', hex: '#B5A642', aliases: ['황동'] },
  { ko: '골든로드', en: 'Goldenrod', hex: '#DAA520', aliases: ['황금갈색'] },
  { ko: '다크 골든로드', en: 'Dark Goldenrod', hex: '#B8860B', aliases: ['진황금색'] },
  { ko: '토파즈색', en: 'Topaz', hex: '#FFC87C', aliases: ['토파즈'] },

  // ================= 주황색 / 살구 / 갈색 계열 =================
  { ko: '파파야 휩', en: 'Papaya Whip', hex: '#FFEFD5', aliases: ['연살구'] },
  { ko: '블랜치드 아몬드', en: 'Blanched Almond', hex: '#FFEBCD', aliases: ['아몬드색'] },
  { ko: '비스크', en: 'Bisque', hex: '#FFE4C4', aliases: ['살색', '피부색'] },
  { ko: '모카신', en: 'Moccasin', hex: '#FFE4B5', aliases: ['모카신'] },
  { ko: '나바호 화이트', en: 'Navajo White', hex: '#FFDEAD', aliases: ['연모래색'] },
  { ko: '밀색', en: 'Wheat', hex: '#F5DEB3', aliases: ['밀빛', '휘트'] },
  { ko: '벌리우드', en: 'Burly Wood', hex: '#DEB887', aliases: ['연나무색'] },
  { ko: '라떼', en: 'Latte', hex: '#C5A582', aliases: ['라떼색'] },
  { ko: '주황색', en: 'Orange', hex: '#FFA500', aliases: ['주황', '오렌지', '귤색', '오렌지색'] },
  { ko: '딥 오렌지', en: 'Deep Orange', hex: '#CC5500', aliases: ['딥오렌지', '깊은주황', '깊은주황색', '번트오렌지', 'Burnt Orange'] },
  { ko: '진주황색', en: 'Dark Orange', hex: '#FF8C00', aliases: ['다크오렌지', '진주황'] },
  { ko: '감귤색', en: 'Tangerine', hex: '#F28500', aliases: ['탠저린', '당근색', '노을색'] },
  { ko: '살구색', en: 'Apricot', hex: '#FBCEB1', aliases: ['애프리콧', '살구빛', '살구'] },
  { ko: '복숭아색', en: 'Peach', hex: '#FFDAB9', aliases: ['피치', '피치퍼프', 'Peach Puff', '복숭아'] },
  { ko: '산호색', en: 'Coral', hex: '#FF7F50', aliases: ['코랄', '코럴'] },
  { ko: '라이트 코랄', en: 'Light Coral', hex: '#F08080', aliases: ['연산호색', '연코랄'] },
  { ko: '토마토색', en: 'Tomato', hex: '#FF6347', aliases: ['토마토'] },
  { ko: '오렌지 레드', en: 'Orange Red', hex: '#FF4500', aliases: ['오렌지레드', '주황빨강'] },
  { ko: '주홍색', en: 'Vermilion', hex: '#E34234', aliases: ['버밀리온', '다홍색', '다홍'] },
  { ko: '테라코타', en: 'Terracotta', hex: '#E2725B', aliases: ['적토색', '벽돌주황'] },
  { ko: '연어색', en: 'Salmon', hex: '#FA8072', aliases: ['살몬', '연어빛', '연어'] },
  { ko: '라이트 살몬', en: 'Light Salmon', hex: '#FFA07A', aliases: ['연연어색'] },
  { ko: '다크 살몬', en: 'Dark Salmon', hex: '#E9967A', aliases: ['진연어색'] },
  { ko: '샌디 브라운', en: 'Sandy Brown', hex: '#F4A460', aliases: ['모래갈색'] },
  { ko: '캐러멜', en: 'Caramel', hex: '#AF6E4D', aliases: ['카라멜', '카라멜색'] },
  { ko: '카멜', en: 'Camel', hex: '#C19A6B', aliases: ['카멜색', '낙타색'] },
  { ko: '구리색', en: 'Copper', hex: '#B87333', aliases: ['코퍼', '동색', '적동색', '구리'] },
  { ko: '청동색', en: 'Bronze', hex: '#CD7F32', aliases: ['브론즈'] },
  { ko: '페루', en: 'Peru', hex: '#CD853F', aliases: ['페루갈색'] },
  { ko: '황갈색', en: 'Tan', hex: '#D2B48C', aliases: ['탄', '모래색'] },
  { ko: '로지 브라운', en: 'Rosy Brown', hex: '#BC8F8F', aliases: ['장미갈색', '인디브라운'] },
  { ko: '시나몬', en: 'Cinnamon', hex: '#D2691E', aliases: ['계피색'] },
  { ko: '초콜릿', en: 'Chocolate', hex: '#7B3F00', aliases: ['초콜릿색'] },
  { ko: '카드뮴 오렌지', en: 'Cadmium Orange', hex: '#ED872D', aliases: ['카드뮴오렌지'] },
  { ko: '번트 시에나', en: 'Burnt Sienna', hex: '#E97451', aliases: ['번트시에나'] },
  { ko: '세피아', en: 'Sepia', hex: '#704214', aliases: ['세피아색'] },
  { ko: '엄버', en: 'Umber', hex: '#635147', aliases: ['엄버색', '로우엄버', 'Raw Umber'] },
  { ko: '번트 엄버', en: 'Burnt Umber', hex: '#8A3324', aliases: ['번트엄버'] },
  { ko: '시에나', en: 'Sienna', hex: '#A0522D', aliases: ['적갈색', '적갈'] },
  { ko: '마호가니', en: 'Mahogany', hex: '#C04000', aliases: ['마호가니색'] },
  { ko: '체스트넛', en: 'Chestnut', hex: '#954535', aliases: ['밤색'] },
  { ko: '갈색', en: 'Brown', hex: '#8B4513', aliases: ['브라운', '고동색', 'Saddle Brown'] },
  { ko: '모카', en: 'Mocha', hex: '#967969', aliases: ['모카색'] },
  { ko: '코코아', en: 'Cocoa', hex: '#6F4E37', aliases: ['코코아색', '커피색'] },
  { ko: '연갈색', en: 'Pale Brown', hex: '#C4A484', aliases: ['연한갈색', '밀크티색', '소프트브라운'] },
  { ko: '밝은 갈색', en: 'Light Brown', hex: '#B5651D', aliases: ['라이트브라운'] },
  { ko: '회갈색', en: 'Gray Brown', hex: '#7A6C63', aliases: ['잿빛갈색'] },
  { ko: '토프', en: 'Taupe', hex: '#483C32', aliases: ['토프색'] },
  { ko: '검갈색', en: 'Blackish Brown', hex: '#301C12', aliases: ['흑갈색', '검은갈색', '먹갈색'] },
  { ko: '딥 브라운', en: 'Deep Brown', hex: '#4B2E1E', aliases: ['딥브라운', '깊은갈색'] },
  { ko: '다크 브라운', en: 'Dark Brown', hex: '#5C4033', aliases: ['진갈색'] },
  { ko: '에스프레소', en: 'Espresso', hex: '#3C280D', aliases: ['에스프레소색'] },

  // ================= 빨간색 / 분홍색 계열 =================
  { ko: '빨간색', en: 'Red', hex: '#FF0000', aliases: ['빨강', '적색', '레드', '빨간', '홍색', '붉은색', '붉은', '새빨간', '시뻘건'] },
  { ko: '검붉은색', en: 'Blackish Red', hex: '#4F0D16', aliases: ['검붉은', '검빨강', '검빨간색', '흑적색', '흑홍색', '먹붉은'] },
  { ko: '불그스름한 색', en: 'Reddish Pink', hex: '#D47B7B', aliases: ['불그스름', '발그레', '붉으스름'] },
  { ko: '진홍색', en: 'Crimson', hex: '#DC143C', aliases: ['크림슨', '심홍색', '선홍색', '진홍'] },
  { ko: '스칼렛', en: 'Scarlet', hex: '#FF2400', aliases: ['주홍', '단청빨강'] },
  { ko: '체리 레드', en: 'Cherry Red', hex: '#D2042D', aliases: ['체리', '체리색', '딸기색', 'Cherry'] },
  { ko: '인디언 레드', en: 'Indian Red', hex: '#CD5C5C', aliases: ['인디언레드', '인디레드'] },
  { ko: '루비색', en: 'Ruby', hex: '#E0115F', aliases: ['루비', '홍옥색'] },
  { ko: '라즈베리', en: 'Raspberry', hex: '#E30B5C', aliases: ['라즈베리색'] },
  { ko: '벽돌빨강', en: 'Firebrick', hex: '#B22222', aliases: ['파이어브릭', '벽돌색', '브릭', 'Brick'] },
  { ko: '딥 레드', en: 'Deep Red', hex: '#9B111E', aliases: ['딥레드', '깊은빨강', '깊은빨간색', '짙은빨강'] },
  { ko: '진빨간색', en: 'Dark Red', hex: '#8B0000', aliases: ['다크레드', '암적색'] },
  { ko: '블러드 레드', en: 'Blood Red', hex: '#660000', aliases: ['블러드레드', '선혈색', '핏빛'] },
  { ko: '적갈빛 밤색', en: 'Maroon', hex: '#800000', aliases: ['마룬', '자갈색'] },
  { ko: '버건디', en: 'Burgundy', hex: '#800020', aliases: ['버건디색'] },
  { ko: '와인색', en: 'Wine', hex: '#722F37', aliases: ['와인', '와인레드', '적포도주색'] },
  { ko: '가넷색', en: 'Garnet', hex: '#733635', aliases: ['가넷', '석류석색'] },
  { ko: '로즈우드', en: 'Rosewood', hex: '#65000B', aliases: ['로즈우드색'] },
  { ko: '라벤더 블러시', en: 'Lavender Blush', hex: '#FFF0F5', aliases: ['연분홍흰색'] },
  { ko: '파스텔 핑크', en: 'Misty Rose', hex: '#FFE4E1', aliases: ['미스티로즈', '연장미색', '파스텔분홍'] },
  { ko: '베이비 핑크', en: 'Baby Pink', hex: '#F4C2C2', aliases: ['베이비핑크'] },
  { ko: '벚꽃색', en: 'Sakura Pink', hex: '#FFB7C5', aliases: ['사쿠라핑크', '벚꽃분홍'] },
  { ko: '로즈골드', en: 'Rose Gold', hex: '#B76E79', aliases: ['로즈골드색', '로즈 골드'] },
  { ko: '인디 핑크', en: 'Dusty Rose', hex: '#DCAE96', aliases: ['인디핑크', '더스티로즈', '말린장미', '말린장미색'] },
  { ko: '코랄 핑크', en: 'Coral Pink', hex: '#F88379', aliases: ['코랄핑크'] },
  { ko: '피치 핑크', en: 'Peach Pink', hex: '#FBB9A8', aliases: ['피치핑크', '복숭아분홍'] },
  { ko: '분홍색', en: 'Pink', hex: '#FFC0CB', aliases: ['핑크', '분홍', '핑크색'] },
  { ko: '연분홍색', en: 'Pale Pink', hex: '#FADADD', aliases: ['연분홍', '연핑크', '연한분홍'] },
  { ko: '밝은 분홍색', en: 'Light Pink', hex: '#FFB6C1', aliases: ['라이트핑크'] },
  { ko: '페일 바이올렛 레드', en: 'Pale Violet Red', hex: '#DB7093', aliases: ['연자홍'] },
  { ko: '로즈 핑크', en: 'Rose Pink', hex: '#FF66CC', aliases: ['로즈핑크'] },
  { ko: '미디엄 바이올렛 레드', en: 'Medium Violet Red', hex: '#C71585', aliases: ['진자홍'] },
  { ko: '연지색', en: 'Rouge', hex: '#A94064', aliases: ['루즈'] },
  { ko: '카드뮴 레드', en: 'Cadmium Red', hex: '#E30022', aliases: ['카드뮴레드'] },
  { ko: '카민', en: 'Carmine', hex: '#960018', aliases: ['카민레드', '양홍색'] },
  { ko: '알리자린 크림슨', en: 'Alizarin Crimson', hex: '#E32636', aliases: ['알리자린크림슨', '알리자린'] },
  { ko: '보르도', en: 'Bordeaux', hex: '#5C0120', aliases: ['보르도색', '보르도레드', '클라렛', 'Claret'] },
  { ko: '올드 로즈', en: 'Old Rose', hex: '#C08081', aliases: ['올드로즈'] },
  { ko: '장미색', en: 'Rose', hex: '#FF007F', aliases: ['로즈', '홍매색', '장미'] },
  { ko: '핫핑크', en: 'Hot Pink', hex: '#FF69B4', aliases: ['진분홍', '핫 핑크'] },
  { ko: '딥핑크', en: 'Deep Pink', hex: '#FF1493', aliases: ['진분홍색'] },
  { ko: '형광 분홍색', en: 'Neon Pink', hex: '#FF10F0', aliases: ['네온핑크', '형광분홍', '형광핑크'] },
  { ko: '마젠타', en: 'Magenta', hex: '#FF00FF', aliases: ['자홍색', '자홍'] },
  { ko: '푸시아', en: 'Fuchsia', hex: '#CA2C92', aliases: ['푸시아색', '퓨샤'] },

  // ================= 보라색 계열 =================
  { ko: '라벤더', en: 'Lavender', hex: '#E6E6FA', aliases: ['라벤더색', '연보라빛'] },
  { ko: '연보라색', en: 'Pale Purple', hex: '#C3B1E1', aliases: ['연보라', '연한보라'] },
  { ko: '엉겅퀴색', en: 'Thistle', hex: '#D8BFD8', aliases: ['시슬'] },
  { ko: '라일락', en: 'Lilac', hex: '#C8A2C8', aliases: ['라일락색'] },
  { ko: '모브', en: 'Mauve', hex: '#E0B0FF', aliases: ['모브색', '연자주'] },
  { ko: '오키드', en: 'Orchid', hex: '#DA70D6', aliases: ['난초색'] },
  { ko: '미디엄 오키드', en: 'Medium Orchid', hex: '#BA55D3', aliases: ['중간난초색'] },
  { ko: '다크 오키드', en: 'Dark Orchid', hex: '#9932CC', aliases: ['진난초색'] },
  { ko: '제비꽃색', en: 'Violet', hex: '#EE82EE', aliases: ['바이올렛', '제비꽃'] },
  { ko: '자수정색', en: 'Amethyst', hex: '#9966CC', aliases: ['아메시스트', '자수정', '자옥색'] },
  { ko: '미디엄 퍼플', en: 'Medium Purple', hex: '#9370DB', aliases: ['중간보라'] },
  { ko: '슬레이트 블루', en: 'Slate Blue', hex: '#6A5ACD', aliases: ['청보라', '슬레이트블루'] },
  { ko: '미디엄 슬레이트 블루', en: 'Medium Slate Blue', hex: '#7B68EE', aliases: ['연청보라색'] },
  { ko: '다크 슬레이트 블루', en: 'Dark Slate Blue', hex: '#483D8B', aliases: ['진청보라'] },
  { ko: '청보라색', en: 'Blue Violet', hex: '#8A2BE2', aliases: ['블루바이올렛'] },
  { ko: '형광 보라색', en: 'Neon Purple', hex: '#BC13FE', aliases: ['네온퍼플', '형광보라', '네온보라'] },
  { ko: '레베카 퍼플', en: 'Rebecca Purple', hex: '#663399', aliases: ['레베카퍼플'] },
  { ko: '포도색', en: 'Grape', hex: '#6F2DA8', aliases: ['그레이프'] },
  { ko: '헬리오트로프', en: 'Heliotrope', hex: '#DF73FF', aliases: ['헬리오트로프색'] },
  { ko: '로열 퍼플', en: 'Royal Purple', hex: '#7851A9', aliases: ['로열퍼플', '로얄퍼플'] },
  { ko: '가지색', en: 'Eggplant', hex: '#614051', aliases: ['에그플랜트', '오베르진', 'Aubergine'] },
  { ko: '라벤더 그레이', en: 'Lavender Gray', hex: '#C4C3D0', aliases: ['라벤더그레이'] },
  { ko: '보라색', en: 'Purple', hex: '#800080', aliases: ['보라', '자색', '퍼플'] },
  { ko: '자두색', en: 'Plum', hex: '#8E4585', aliases: ['플럼', '자주색', '자주', '포도주색'] },
  { ko: '다크 마젠타', en: 'Dark Magenta', hex: '#8B008B', aliases: ['진자홍색', '진마젠타'] },
  { ko: '딥 퍼플', en: 'Deep Purple', hex: '#4B006E', aliases: ['딥퍼플', '깊은보라', '깊은보라색', '찐보라', '찐보라색'] },
  { ko: '진보라색', en: 'Dark Violet', hex: '#9400D3', aliases: ['다크바이올렛', '진보라'] },
  { ko: '검보라색', en: 'Blackish Purple', hex: '#2B0F3F', aliases: ['검보라', '흑자색', '흑보라', '먹보라'] },
  { ko: '회보라색', en: 'Gray Purple', hex: '#75667E', aliases: ['회보라', '잿빛보라'] },
  { ko: '적보라색', en: 'Red Purple', hex: '#953553', aliases: ['적보라', '붉은보라'] },
  { ko: '인디고', en: 'Indigo', hex: '#4B0082', aliases: ['남보라색', '인디고블루', '블루베리'] },
];

// ============================================================================
// HEX / RGB / HSL 수학 변환 및 파싱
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
    /^(?:rgba?\s*\(?\s*)?(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*(?:,\s*[\d.]+\s*)?\)?)?$/i
  );
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  if (r > 255 || g > 255 || b > 255) return null;
  return { r, g, b };
}

interface HslTuple {
  h: number; // 0..360
  s: number; // 0..1
  l: number; // 0..1
}

function rgbToHsl({ r, g, b }: RgbTuple): HslTuple {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  if (d === 0) return { h: 0, s: 0, l };

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;

  return { h, s, l };
}

function hslToRgb({ h, s, l }: HslTuple): RgbTuple {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  return {
    r: clampByte((r1 + m) * 255),
    g: clampByte((g1 + m) * 255),
    b: clampByte((b1 + m) * 255),
  };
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

// ============================================================================
// 스마트 이름 매칭 (접미사 정규화 + 수식어 HSL 자동 계산)
// ============================================================================

function normalizeQuery(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, '');
}

function stripColorSuffix(normalized: string): string {
  if (normalized.length <= 1) return normalized;
  return normalized.replace(/(색상|컬러|색|빛|color)$/i, '');
}

function findExactDictItem(normalized: string): ColorDictItem | null {
  if (!normalized) return null;
  const stripped = stripColorSuffix(normalized);

  for (const item of COLOR_DICTIONARY) {
    const ko = normalizeQuery(item.ko);
    const en = normalizeQuery(item.en);
    if (ko === normalized || en === normalized) return item;
    if (stripped && (stripColorSuffix(ko) === stripped || stripColorSuffix(en) === stripped)) {
      return item;
    }
    if (
      item.aliases?.some((a) => {
        const na = normalizeQuery(a);
        return na === normalized || (stripped && stripColorSuffix(na) === stripped);
      })
    ) {
      return item;
    }
  }
  return null;
}

interface ColorModifierRule {
  prefixes: string[];
  koPrefix: string;
  enPrefix: string;
  transform: (hsl: HslTuple) => HslTuple;
}

const MODIFIER_RULES: ColorModifierRule[] = [
  {
    prefixes: ['파스텔', '소프트', '부드러운', 'pastel', 'soft'],
    koPrefix: '파스텔',
    enPrefix: 'Pastel',
    transform: (hsl) => ({
      h: hsl.h,
      s: Math.min(0.68, Math.max(0.42, hsl.s * 0.78)),
      l: Math.min(0.87, Math.max(0.79, hsl.l + (1 - hsl.l) * 0.52)),
    }),
  },
  {
    prefixes: ['연한', '옅은', '여린', '은은한', '창백한', '페일', '연', 'pale'],
    koPrefix: '연한',
    enPrefix: 'Pale',
    transform: (hsl) => ({
      h: hsl.h,
      s: Math.min(0.55, Math.max(0.24, hsl.s * 0.56)),
      l: Math.min(0.84, Math.max(0.72, hsl.l + (1 - hsl.l) * 0.44)),
    }),
  },
  {
    prefixes: ['밝은', '화사한', '라이트', '브라이트', '환한', 'light', 'bright'],
    koPrefix: '밝은',
    enPrefix: 'Light',
    transform: (hsl) => ({
      h: hsl.h,
      s: Math.min(1, Math.max(hsl.s, hsl.s * 1.03)),
      l: Math.min(0.78, hsl.l + (1 - hsl.l) * 0.34),
    }),
  },
  {
    prefixes: ['거무스름한', '검은', '거무', '어둑한', '검', '흑', '먹', 'blackish'],
    koPrefix: '검은빛',
    enPrefix: 'Blackish',
    transform: (hsl) => ({
      h: hsl.h,
      s: Math.min(0.76, Math.max(0.22, hsl.s * 0.72)),
      l: Math.max(0.09, Math.min(0.18, hsl.l * 0.35)),
    }),
  },
  {
    prefixes: ['하얀빛', '뽀얀', '허연', '희', '백', 'whitish'],
    koPrefix: '연백',
    enPrefix: 'Whitish',
    transform: (hsl) => ({
      h: hsl.h,
      s: Math.max(0.12, hsl.s * 0.35),
      l: Math.min(0.94, Math.max(0.86, hsl.l + (1 - hsl.l) * 0.7)),
    }),
  },
  {
    prefixes: ['딥', '깊은', '짙은', '묵직한', '찐한', '찐', 'deep'],
    koPrefix: '딥',
    enPrefix: 'Deep',
    transform: (hsl) => ({
      h: hsl.h,
      s: Math.min(1, Math.max(0.6, hsl.s * 1.15)),
      l: Math.max(0.19, Math.min(0.36, hsl.l * 0.68)),
    }),
  },
  {
    prefixes: ['어두운', '다크', '진한', '진', '암', 'dark'],
    koPrefix: '진한',
    enPrefix: 'Dark',
    transform: (hsl) => ({
      h: hsl.h,
      s: Math.min(0.95, hsl.s * 0.92),
      l: Math.max(0.13, hsl.l * 0.54),
    }),
  },
  {
    prefixes: ['네온', '형광', 'neon', 'fluorescent'],
    koPrefix: '형광',
    enPrefix: 'Neon',
    transform: (hsl) => ({
      h: hsl.h,
      s: 1,
      l: Math.min(0.6, Math.max(0.54, hsl.l)),
    }),
  },
  {
    prefixes: ['선명한', '강렬한', '비비드', '쨍한', '쨍', 'vivid'],
    koPrefix: '선명한',
    enPrefix: 'Vivid',
    transform: (hsl) => ({
      h: hsl.h,
      s: 0.96,
      l: Math.min(0.48, Math.max(0.4, hsl.l)),
    }),
  },
  {
    prefixes: [
      '탁한', '차분한', '흐린', '물빠진', '톤다운', '더스티', '뮤트',
      'dusty', 'muted', 'dull',
    ],
    koPrefix: '차분한',
    enPrefix: 'Muted',
    transform: (hsl) => ({
      h: hsl.h,
      s: Math.max(0.12, hsl.s * 0.44),
      l: Math.min(0.68, Math.max(0.36, hsl.l)),
    }),
  },
];

export interface ResolvedNameColor {
  meta: ColorMeta;
  isDerived: boolean;
  hint: string;
}

export function findColorByName(query: string): ColorDictItem | null {
  const normalized = normalizeQuery(query);
  return findExactDictItem(normalized);
}

/**
 * 사전 완전 일치 + 접미사 제거(색/빛/컬러) + 수식어(연한/진한/밝은/어두운/파스텔/네온/탁한 등)
 * HSL 자동 계산까지 모두 지원하는 통합 이름 해석기
 */
export function resolveColorByName(query: string): ResolvedNameColor | null {
  const normalized = normalizeQuery(query);
  if (!normalized) return null;

  // 1) 사전 일치 (접미사 색/빛/컬러 유연 처리 포함)
  const exact = findExactDictItem(normalized);
  if (exact) {
    const rgb = parseHex(exact.hex)!;
    return {
      meta: {
        ko: exact.ko,
        en: exact.en,
        hex: exact.hex,
        rgb: formatRgb(rgb),
      },
      isDerived: false,
      hint: `사전 일치: ${exact.ko} (${exact.en})`,
    };
  }

  // 2) 수식어 + 기본 색명 자동 계산 (예: "연한 보라", "진한 하늘색", "파스텔 민트", "Deep Blue")
  for (const rule of MODIFIER_RULES) {
    for (const prefix of rule.prefixes) {
      if (normalized.startsWith(prefix) && normalized.length > prefix.length) {
        const rest = normalized.slice(prefix.length);
        const base = findExactDictItem(rest);
        if (base) {
          const baseRgb = parseHex(base.hex)!;
          const modifiedRgb = hslToRgb(rule.transform(rgbToHsl(baseRgb)));
          const hex = rgbToHex(modifiedRgb);
          const rgb = formatRgb(modifiedRgb);
          const ko = `${rule.koPrefix} ${base.ko}`;
          const en = `${rule.enPrefix} ${base.en}`;
          return {
            meta: { ko, en, hex, rgb },
            isDerived: true,
            hint: `수식어 자동 계산: ${ko} (${en})`,
          };
        }
      }
    }
  }

  // 3) 두 색 조합 자동 혼합 (예: 은푸른색, 보라분홍색, 황갈색, 금붉은색 등)
  const strippedAll = stripColorSuffix(normalized);
  const STEM_TOKENS: { stem: string; ko: string; en: string; hex: string }[] = [
    { stem: '은', ko: '은빛', en: 'Silver', hex: '#C0C0C0' },
    { stem: '금', ko: '금빛', en: 'Gold', hex: '#FFD700' },
    { stem: '회', ko: '회빛', en: 'Gray', hex: '#808080' },
    { stem: '재', ko: '잿빛', en: 'Ash', hex: '#8A8D8F' },
    { stem: '청', ko: '푸른', en: 'Blue', hex: '#2563EB' },
    { stem: '푸른', ko: '푸른', en: 'Blue', hex: '#2563EB' },
    { stem: '파란', ko: '파란', en: 'Blue', hex: '#2563EB' },
    { stem: '하늘', ko: '하늘', en: 'Sky', hex: '#87CEEB' },
    { stem: '적', ko: '붉은', en: 'Red', hex: '#DC2626' },
    { stem: '붉은', ko: '붉은', en: 'Red', hex: '#DC2626' },
    { stem: '홍', ko: '홍빛', en: 'Crimson', hex: '#DC143C' },
    { stem: '황', ko: '노란', en: 'Yellow', hex: '#EAB308' },
    { stem: '녹', ko: '초록', en: 'Green', hex: '#16A34A' },
    { stem: '자', ko: '보라', en: 'Purple', hex: '#7E22CE' },
    { stem: '보라', ko: '보라', en: 'Purple', hex: '#7E22CE' },
    { stem: '분홍', ko: '분홍', en: 'Pink', hex: '#F472B6' },
    { stem: '주황', ko: '주황', en: 'Orange', hex: '#F97316' },
    { stem: '민트', ko: '민트', en: 'Mint', hex: '#6EE7B7' },
    { stem: '갈', ko: '갈빛', en: 'Brown', hex: '#8B4513' },
  ];

  for (const token of STEM_TOKENS) {
    if (strippedAll.startsWith(token.stem) && strippedAll.length > token.stem.length) {
      const rest = strippedAll.slice(token.stem.length);
      const base = findExactDictItem(rest);
      if (base && normalizeQuery(base.en) !== normalizeQuery(token.en)) {
        const c1 = parseHex(token.hex)!;
        const c2 = parseHex(base.hex)!;
        const blended: RgbTuple = {
          r: clampByte(c1.r * 0.38 + c2.r * 0.62),
          g: clampByte(c1.g * 0.38 + c2.g * 0.62),
          b: clampByte(c1.b * 0.38 + c2.b * 0.62),
        };
        const hex = rgbToHex(blended);
        const rgb = formatRgb(blended);
        const ko = query.trim();
        const en = `${token.en} ${base.en}`;
        return {
          meta: { ko, en, hex, rgb },
          isDerived: true,
          hint: `복합 색 자동 혼합: ${ko} (${en})`,
        };
      }
    }
  }

  return null;
}

export function searchColors(query: string, limit = 10): ColorDictItem[] {
  const q = normalizeQuery(query);
  if (!q) return COLOR_DICTIONARY.slice(0, limit);
  const qStripped = stripColorSuffix(q);

  const scored: { item: ColorDictItem; score: number }[] = [];

  for (const item of COLOR_DICTIONARY) {
    const ko = normalizeQuery(item.ko);
    const en = normalizeQuery(item.en);
    const hex = item.hex.toLowerCase();
    const aliases = (item.aliases ?? []).map(normalizeQuery);

    let score = 0;
    if (
      ko === q ||
      en === q ||
      aliases.includes(q) ||
      (qStripped &&
        (stripColorSuffix(ko) === qStripped ||
          aliases.some((a) => stripColorSuffix(a) === qStripped)))
    ) {
      score = 100;
    } else if (
      ko.startsWith(q) ||
      en.startsWith(q) ||
      aliases.some((a) => a.startsWith(q)) ||
      (qStripped && (ko.startsWith(qStripped) || aliases.some((a) => a.startsWith(qStripped))))
    ) {
      score = 70;
    } else if (
      ko.includes(q) ||
      en.includes(q) ||
      hex.includes(q) ||
      aliases.some((a) => a.includes(q)) ||
      (qStripped && (ko.includes(qStripped) || aliases.some((a) => a.includes(qStripped))))
    ) {
      score = 40;
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  const results = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.item);

  // 수식어 조합으로 계산된 색도 추천 목록 맨 위에 함께 제시
  const derived = resolveColorByName(query);
  if (derived?.isDerived) {
    return [
      {
        ko: derived.meta.ko,
        en: derived.meta.en,
        hex: derived.meta.hex,
      },
      ...results.slice(0, Math.max(0, limit - 1)),
    ];
  }

  return results;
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
