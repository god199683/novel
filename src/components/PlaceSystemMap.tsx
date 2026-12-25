import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  GitBranch,
  Maximize2,
  MousePointer2,
  PawPrint,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Square,
  Trash2,
  Trees,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  buildFarmTerrainGrid,
  FARM_CENTER_LANDMARKS,
  FARM_COLS,
  FARM_MAP_HEIGHT,
  FARM_MAP_WIDTH,
  FARM_ROWS,
  FARM_TERRAIN_LABELS,
  FARM_TILE_SIZE,
  findNearestFreeTile,
  inferTerrainForNode,
  isCenterLandmarkTile,
  pixelToTile,
  tileKey,
  tileToPixel,
  type FarmCenterLandmark,
  type FarmTerrain,
  type PlacedTileAssignment,
} from '../lib/farmMapUtils';
import {
  SYSTEM_MAP_KIND_LABELS,
  type PlaceConnectionKind,
  type SystemMapKind,
  type SystemMapNode,
} from '../lib/placeUtils';

type MapToolMode = 'select' | 'place' | 'road' | 'portal';

interface PlaceSystemMapProps {
  allNodes: SystemMapNode[];
  selectedId: string | null;
  onSelectNode: (node: SystemMapNode) => void;
  onCreateAtPoint: (coords: { x: number; y: number }) => void;
  onMoveNode: (node: SystemMapNode, x: number, y: number) => Promise<void>;
  onAutoLayout: (selectedIds: string[]) => Promise<void>;
  onUpsertConnection: (
    fromId: string,
    toId: string,
    kind: PlaceConnectionKind,
    label: string
  ) => Promise<void>;
  onRemoveConnection: (fromId: string, toId: string) => Promise<void>;
}

/**
 * 스타듀 밸리 마을·농장 감성의 탑다운 2D 오브젝트 SVG 스프라이트
 */
function FarmObjectSprite({ kind, terrain }: { kind: SystemMapKind; terrain: FarmTerrain }) {
  // 1) 나라 — 탑다운 성채 / 왕국 성
  if (kind === 'country') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="44" rx="19" ry="6" fill="rgba(22,42,20,0.22)" />
        {/* 좌우 성탑 */}
        <rect x="7" y="18" width="10" height="24" rx="2" fill="#e9eef5" stroke="#5b6f87" strokeWidth="1.5" />
        <rect x="35" y="18" width="10" height="24" rx="2" fill="#e9eef5" stroke="#5b6f87" strokeWidth="1.5" />
        <polygon points="5,19 12,8 19,19" fill="#2d72d2" stroke="#1b4d94" strokeWidth="1.4" />
        <polygon points="33,19 40,8 47,19" fill="#2d72d2" stroke="#1b4d94" strokeWidth="1.4" />
        {/* 본성 */}
        <rect x="15" y="16" width="22" height="26" rx="2" fill="#f7fafe" stroke="#5b6f87" strokeWidth="1.5" />
        <polygon points="13,17 26,4 39,17" fill="#3a86e8" stroke="#1b4d94" strokeWidth="1.5" />
        {/* 성문 & 깃발 */}
        <path d="M21 42 V32 A5 5 0 0 1 31 32 V42 Z" fill="#6f4e37" stroke="#4a3222" strokeWidth="1.3" />
        <rect x="20" y="21" width="4" height="5" rx="1" fill="#ffd97d" stroke="#8a6822" strokeWidth="0.9" />
        <rect x="28" y="21" width="4" height="5" rx="1" fill="#ffd97d" stroke="#8a6822" strokeWidth="0.9" />
        <line x1="26" y1="4" x2="26" y2="0.5" stroke="#1b4d94" strokeWidth="1.4" />
        <polygon points="26,1 33,3 26,5" fill="#f59e0b" />
      </svg>
    );
  }

  // 2) 도시·마을 — 탑다운 마을 회관 & 아기자기한 지붕
  if (kind === 'city') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="44" rx="20" ry="6" fill="rgba(22,42,20,0.22)" />
        {/* 왼쪽 작은 집 */}
        <rect x="6" y="25" width="16" height="16" rx="1.5" fill="#fff5e4" stroke="#7d5c3e" strokeWidth="1.4" />
        <polygon points="4,26 14,16 24,26" fill="#d96b43" stroke="#8f3d21" strokeWidth="1.4" />
        <rect x="11" y="33" width="5" height="8" rx="1" fill="#7c5234" />
        {/* 오른쪽 본관 집 */}
        <rect x="20" y="20" width="24" height="22" rx="2" fill="#fffaf0" stroke="#73553a" strokeWidth="1.5" />
        <polygon points="17,21 32,9 47,21" fill="#4796e8" stroke="#245c9e" strokeWidth="1.5" />
        <rect x="37" y="10" width="4" height="7" fill="#c77d58" stroke="#7a462c" strokeWidth="1.1" />
        <rect x="29" y="32" width="6" height="10" rx="1.5" fill="#8b5a36" stroke="#54351d" strokeWidth="1.2" />
        <rect x="23" y="25" width="5" height="5" rx="1" fill="#ffe28a" stroke="#7d5c3e" strokeWidth="1" />
        <rect x="36" y="25" width="5" height="5" rx="1" fill="#ffe28a" stroke="#7d5c3e" strokeWidth="1" />
      </svg>
    );
  }

  // 3) 건물·실내 — 스타듀 밸리풍 아늑한 목조 농가 코티지
  if (kind === 'building') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="44" rx="17" ry="5.5" fill="rgba(22,42,20,0.22)" />
        <rect x="11" y="22" width="30" height="20" rx="2" fill="#f9ead2" stroke="#7d5634" strokeWidth="1.5" />
        <polygon points="8,23 26,9 44,23" fill="#c95b3c" stroke="#7f311c" strokeWidth="1.5" />
        <rect x="34" y="10" width="4.5" height="8" fill="#a86448" stroke="#663724" strokeWidth="1.1" />
        {/* 문과 창문 꽃상자 */}
        <rect x="22" y="31" width="8" height="11" rx="1.5" fill="#8b542f" stroke="#523018" strokeWidth="1.2" />
        <circle cx="28" cy="37" r="1" fill="#ffd97d" />
        <rect x="14" y="26" width="5.5" height="5.5" rx="1" fill="#bfe6ff" stroke="#6e4b2e" strokeWidth="1" />
        <rect x="32.5" y="26" width="5.5" height="5.5" rx="1" fill="#bfe6ff" stroke="#6e4b2e" strokeWidth="1" />
        <circle cx="15.5" cy="32.5" r="1.6" fill="#f472b6" />
        <circle cx="18" cy="32.5" r="1.6" fill="#facc15" />
      </svg>
    );
  }

  // 4) 자연·지형 — 추론된 지형에 따라 외형 자동 변화!
  if (kind === 'nature') {
    if (terrain === 'water') {
      return (
        <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
          <ellipse cx="26" cy="36" rx="19" ry="10" fill="#5ec3f7" stroke="#2580c2" strokeWidth="1.5" />
          <ellipse cx="26" cy="35" rx="13" ry="6" fill="#8ce0ff" />
          <path d="M16 34 Q21 31 26 34 T36 34" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="26" cy="24" rx="9" ry="5" fill="#76c459" stroke="#3c7d2c" strokeWidth="1.3" />
          <circle cx="26" cy="17" r="6" fill="#46a34c" stroke="#2b6b2f" strokeWidth="1.2" />
        </svg>
      );
    }
    if (terrain === 'snow') {
      return (
        <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
          <ellipse cx="26" cy="43" rx="18" ry="5" fill="rgba(40,85,130,0.16)" />
          <polygon points="8,41 22,12 36,41" fill="#9bc2e6" stroke="#537ca6" strokeWidth="1.4" />
          <polygon points="22,12 16,24 22,22 28,24" fill="#ffffff" />
          <polygon points="22,41 34,18 46,41" fill="#b4d5f2" stroke="#5c85ad" strokeWidth="1.4" />
          <polygon points="34,18 29,28 34,26 39,28" fill="#ffffff" />
        </svg>
      );
    }
    if (terrain === 'sand') {
      return (
        <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
          <ellipse cx="26" cy="42" rx="19" ry="6" fill="#d9b25f" />
          <ellipse cx="32" cy="38" rx="9" ry="4" fill="#53b8ed" stroke="#2880b5" strokeWidth="1.2" />
          <path d="M18 40 Q20 26 16 17" fill="none" stroke="#8f6037" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M16 17 Q8 14 6 20" fill="none" stroke="#47a447" strokeWidth="3" strokeLinecap="round" />
          <path d="M16 17 Q24 12 28 18" fill="none" stroke="#47a447" strokeWidth="3" strokeLinecap="round" />
          <path d="M16 17 Q16 9 22 10" fill="none" stroke="#62bf54" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    }
    if (terrain === 'mountain') {
      return (
        <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
          <ellipse cx="26" cy="43" rx="19" ry="5.5" fill="rgba(30,38,48,0.2)" />
          <polygon points="7,42 22,11 37,42" fill="#7d8d9e" stroke="#465362" strokeWidth="1.5" />
          <polygon points="21,42 34,18 46,42" fill="#97a7b8" stroke="#526070" strokeWidth="1.4" />
          <path d="M18 42 V33 A4 4 0 0 1 26 33 V42 Z" fill="#323d4a" />
        </svg>
      );
    }
    // 기본 숲·나무 클러스터
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="43" rx="18" ry="5.5" fill="rgba(22,48,20,0.24)" />
        <rect x="14" y="30" width="4.5" height="11" rx="1" fill="#7a4f2d" />
        <rect x="31" y="31" width="4.5" height="10" rx="1" fill="#7a4f2d" />
        <circle cx="16" cy="24" r="10" fill="#3f9a44" stroke="#246328" strokeWidth="1.4" />
        <circle cx="33" cy="26" r="9" fill="#51ad4e" stroke="#2a6e2d" strokeWidth="1.4" />
        <rect x="23.5" y="28" width="5" height="14" rx="1" fill="#6d4323" />
        <circle cx="26" cy="19" r="11" fill="#5ec254" stroke="#2c752d" strokeWidth="1.5" />
        <circle cx="22" cy="15" r="3.5" fill="#92e37d" opacity="0.65" />
      </svg>
    );
  }

  // 5) 동물 — 수생/목장/숲 자동 구분 스프라이트
  if (kind === 'animal') {
    if (terrain === 'water') {
      // 귀여운 수생 생물 (물고기·해양)
      return (
        <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
          <ellipse cx="26" cy="41" rx="16" ry="5" fill="rgba(16,95,158,0.22)" />
          <path d="M14 29 Q24 17 36 27 Q25 38 14 29 Z" fill="#38bdf8" stroke="#0c6396" strokeWidth="1.5" />
          <polygon points="35,27 44,20 43,34" fill="#0ea5e9" stroke="#0c6396" strokeWidth="1.4" />
          <circle cx="20" cy="27" r="2.2" fill="#0f2942" />
          <circle cx="19.4" cy="26.4" r="0.8" fill="#ffffff" />
          <circle cx="11" cy="20" r="2" fill="#e0f7ff" stroke="#38bdf8" strokeWidth="1" />
          <circle cx="15" cy="15" r="1.4" fill="#e0f7ff" stroke="#38bdf8" strokeWidth="1" />
        </svg>
      );
    }
    // 귀여운 스타듀 농장 동물 (복슬복슬 크림/브라운 동물)
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="42" rx="15" ry="5" fill="rgba(22,45,20,0.22)" />
        {/* 다리 */}
        <rect x="16" y="34" width="4" height="8" rx="1.5" fill="#7d583c" />
        <rect x="31" y="34" width="4" height="8" rx="1.5" fill="#7d583c" />
        {/* 몸통 */}
        <ellipse cx="26" cy="29" rx="13" ry="10" fill="#fffaf0" stroke="#7d583c" strokeWidth="1.5" />
        <ellipse cx="31" cy="27" rx="4.5" ry="3.5" fill="#b07c52" opacity="0.65" />
        {/* 얼굴 & 귀 */}
        <circle cx="17" cy="24" r="7.5" fill="#fffaf0" stroke="#7d583c" strokeWidth="1.5" />
        <ellipse cx="12" cy="18.5" rx="3" ry="4.5" transform="rotate(-20 12 18.5)" fill="#e8c39e" stroke="#7d583c" strokeWidth="1.3" />
        <ellipse cx="22" cy="18.5" rx="3" ry="4.5" transform="rotate(20 22 18.5)" fill="#e8c39e" stroke="#7d583c" strokeWidth="1.3" />
        <circle cx="14.5" cy="23.5" r="1.4" fill="#2d1e12" />
        <circle cx="19.5" cy="23.5" r="1.4" fill="#2d1e12" />
        <ellipse cx="17" cy="27" rx="3.2" ry="2.2" fill="#f7b2ad" />
      </svg>
    );
  }

  // 6) 식물 — 꽃밭/밭작물/수련/숲나무 자동 구분 스프라이트
  if (terrain === 'flower_garden') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="43" rx="15" ry="4.5" fill="rgba(24,62,24,0.2)" />
        <path d="M26 42 V24" stroke="#398c3f" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M26 35 Q18 32 16 26" stroke="#398c3f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M26 34 Q34 31 36 25" stroke="#398c3f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <ellipse cx="20" cy="36" rx="5" ry="2.6" transform="rotate(-22 20 36)" fill="#58b853" />
        <ellipse cx="32" cy="36" rx="5" ry="2.6" transform="rotate(22 32 36)" fill="#58b853" />
        {/* 중앙 큰 꽃 */}
        <circle cx="26" cy="14" r="5" fill="#ff85b3" />
        <circle cx="32" cy="19" r="5" fill="#ff85b3" />
        <circle cx="29" cy="25" r="5" fill="#ff85b3" />
        <circle cx="23" cy="25" r="5" fill="#ff85b3" />
        <circle cx="20" cy="19" r="5" fill="#ff85b3" />
        <circle cx="26" cy="20" r="4.2" fill="#fde047" stroke="#d97706" strokeWidth="1" />
        {/* 작은 곁꽃 */}
        <circle cx="15" cy="25" r="3.5" fill="#fda4af" />
        <circle cx="15" cy="25" r="1.6" fill="#fef08a" />
        <circle cx="37" cy="24" r="3.5" fill="#c4b5fd" />
        <circle cx="37" cy="24" r="1.6" fill="#fef08a" />
      </svg>
    );
  }

  if (terrain === 'water') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="34" rx="16" ry="8" fill="#46a852" stroke="#266e31" strokeWidth="1.4" />
        <polygon points="26,34 40,30 40,37" fill="#48a9e6" />
        <ellipse cx="26" cy="26" rx="7" ry="4" fill="#fbcfe8" stroke="#db2777" strokeWidth="1.1" />
        <ellipse cx="26" cy="23" rx="4.5" ry="5" fill="#f472b6" />
        <circle cx="26" cy="25" r="2.2" fill="#fde047" />
      </svg>
    );
  }

  // 기본 밭 작물·새싹 (스타듀 밸리 수확 작물)
  return (
    <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
      <ellipse cx="26" cy="43" rx="16" ry="4.5" fill="rgba(54,32,14,0.25)" />
      {/* 잎사귀 덤불 */}
      <ellipse cx="18" cy="31" rx="8" ry="6" fill="#49a846" stroke="#286927" strokeWidth="1.3" />
      <ellipse cx="34" cy="31" rx="8" ry="6" fill="#49a846" stroke="#286927" strokeWidth="1.3" />
      <ellipse cx="26" cy="26" rx="10" ry="8" fill="#66c957" stroke="#2d752c" strokeWidth="1.4" />
      {/* 황금빛 열매·작물 */}
      <circle cx="20" cy="32" r="4" fill="#f97316" stroke="#9a3412" strokeWidth="1.1" />
      <circle cx="31" cy="31" r="4" fill="#ef4444" stroke="#991b1b" strokeWidth="1.1" />
      <circle cx="26" cy="22" r="3.6" fill="#facc15" stroke="#a16207" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * 중앙 고정 랜드마크 SVG: 영수(신성한 샘) & 세계수
 */
function CenterLandmarkSprite({ kind }: { kind: 'yeongsu' | 'world_tree' }) {
  if (kind === 'yeongsu') {
    return (
      <svg className="farm-landmark-svg" viewBox="0 0 64 64" aria-hidden="true">
        {/* 신성한 돌 테두리 */}
        <ellipse cx="32" cy="36" rx="26" ry="18" fill="#dbeafe" stroke="#60a5fa" strokeWidth="2.2" />
        <ellipse cx="32" cy="36" rx="21" ry="14" fill="#38bdf8" />
        <ellipse cx="32" cy="35" rx="15" ry="9.5" fill="#7dd3fc" />
        {/* 솟아오르는 영수 물기둥 */}
        <path
          d="M32 34 C29 24 23 19 20 24 M32 34 C35 24 41 19 44 24 M32 34 V14"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="32" cy="12" r="3.2" fill="#e0f2fe" />
        <circle cx="19" cy="22" r="2" fill="#ffffff" />
        <circle cx="45" cy="22" r="2" fill="#ffffff" />
        {/* 빛나는 물결 */}
        <ellipse
          cx="32"
          cy="36"
          rx="11"
          ry="5.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />
        <circle cx="14" cy="28" r="2" fill="#fef08a" />
        <circle cx="50" cy="28" r="2" fill="#fef08a" />
      </svg>
    );
  }

  return (
    <svg className="farm-landmark-svg is-world-tree" viewBox="0 0 72 78" aria-hidden="true">
      <ellipse cx="36" cy="67" rx="24" ry="8" fill="rgba(22,56,28,0.28)" />
      {/* 웅장한 세계수 뿌리와 기둥 */}
      <path
        d="M27 65 Q30 52 29 38 H43 Q42 52 45 65 Q36 69 27 65 Z"
        fill="#8c5a35"
        stroke="#523218"
        strokeWidth="1.8"
      />
      <path d="M32 63 Q35 54 34 43" stroke="#b0794d" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* 다층 수관 */}
      <circle cx="21" cy="36" r="14" fill="#2d9448" stroke="#1b5e2d" strokeWidth="1.6" />
      <circle cx="51" cy="36" r="14" fill="#2d9448" stroke="#1b5e2d" strokeWidth="1.6" />
      <circle cx="36" cy="33" r="18" fill="#3eb857" stroke="#1f6e33" strokeWidth="1.6" />
      <circle cx="26" cy="22" r="13" fill="#53cc63" stroke="#267d39" strokeWidth="1.5" />
      <circle cx="46" cy="22" r="13" fill="#53cc63" stroke="#267d39" strokeWidth="1.5" />
      <circle cx="36" cy="17" r="14" fill="#7be078" stroke="#2e8b40" strokeWidth="1.5" />
      {/* 신성한 빛 방울 */}
      <circle cx="23" cy="20" r="2.6" fill="#fef08a" />
      <circle cx="48" cy="21" r="2.4" fill="#bae6fd" />
      <circle cx="36" cy="13" r="2.8" fill="#fef08a" />
      <circle cx="31" cy="31" r="2.2" fill="#e0f2fe" />
      <circle cx="43" cy="33" r="2.2" fill="#fef08a" />
    </svg>
  );
}

/**
 * 타일 위의 작은 장식 요소 (잔디, 꽃, 울타리, 밭고랑, 물결, 나무 등)
 */
function FarmTileDecor({
  terrain,
  col,
  row,
  hasObject,
}: {
  terrain: FarmTerrain;
  col: number;
  row: number;
  hasObject: boolean;
}) {
  const hash = (col * 37 + row * 53) % 11;

  if (terrain === 'farmland') {
    return (
      <div className="farm-tile-furrows" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    );
  }

  if (terrain === 'water' || terrain === 'sacred_water') {
    return (
      <div className="farm-tile-waves" aria-hidden="true">
        {hash % 2 === 0 && <span className="farm-wave is-a" />}
        {hash % 3 === 0 && <span className="farm-wave is-b" />}
      </div>
    );
  }

  if (terrain === 'flower_garden' && !hasObject) {
    return (
      <div className="farm-tile-flowers" aria-hidden="true">
        <span className="farm-dot is-pink" style={{ left: '18%', top: '24%' }} />
        <span className="farm-dot is-yellow" style={{ left: '66%', top: '28%' }} />
        <span className="farm-dot is-sky" style={{ left: '34%', top: '68%' }} />
        <span className="farm-dot is-white" style={{ left: '72%', top: '66%' }} />
      </div>
    );
  }

  if (terrain === 'pasture' && !hasObject) {
    return (
      <div className="farm-tile-pasture-decor" aria-hidden="true">
        <span className="farm-fence-top" />
        {hash < 4 && <span className="farm-tuft" style={{ left: '26%', top: '52%' }} />}
        {hash >= 5 && <span className="farm-tuft" style={{ left: '62%', top: '44%' }} />}
      </div>
    );
  }

  if (terrain === 'forest' && !hasObject) {
    return (
      <div className="farm-tile-forest-decor" aria-hidden="true">
        <span className="farm-mini-tree is-a" />
        {hash % 2 === 0 && <span className="farm-mini-tree is-b" />}
      </div>
    );
  }

  if (terrain === 'meadow' && !hasObject && hash < 4) {
    return (
      <div className="farm-tile-meadow-decor" aria-hidden="true">
        <span className="farm-tuft" style={{ left: `${22 + hash * 12}%`, top: `${26 + hash * 10}%` }} />
        {hash === 1 && <span className="farm-dot is-yellow" style={{ left: '70%', top: '64%' }} />}
        {hash === 3 && <span className="farm-dot is-white" style={{ left: '28%', top: '70%' }} />}
      </div>
    );
  }

  if (terrain === 'path' && hash % 3 === 0) {
    return <span className="farm-pebble" aria-hidden="true" />;
  }

  return null;
}

export function PlaceSystemMap({
  allNodes,
  selectedId,
  onSelectNode,
  onCreateAtPoint,
  onMoveNode,
  onAutoLayout,
  onUpsertConnection,
  onRemoveConnection,
}: PlaceSystemMapProps) {
  const [toolMode, setToolMode] = useState<MapToolMode>('select');
  const [autoLayouting, setAutoLayouting] = useState(false);
  const [zoom, setZoom] = useState(0.75);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoverTile, setHoverTile] = useState<{ col: number; row: number }>({ col: 7, row: 5 });
  const hasAutoFitRef = useRef(false);

  // 선택적 자동 배치 대상 선택 상태 (기본: 현재 맵에 배치되어 있는 항목들이 체크됨)
  const [pickerOpen, setPickerOpen] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    allNodes.filter((n) => n.hasPlaced).map((n) => n.id)
  );
  const knownIdsRef = useRef<Set<string>>(new Set(allNodes.map((n) => n.id)));

  // 새 항목이 생기거나 외부에서 배치 상태가 바뀔 때 체크 상태 자연스럽게 동기화
  useEffect(() => {
    const validIds = new Set(allNodes.map((n) => n.id));
    setCheckedIds((prev) => {
      const kept = prev.filter((id) => validIds.has(id));
      const keptSet = new Set(kept);
      let changed = kept.length !== prev.length;
      for (const n of allNodes) {
        if (!knownIdsRef.current.has(n.id) && n.hasPlaced && !keptSet.has(n.id)) {
          kept.push(n.id);
          keptSet.add(n.id);
          changed = true;
        }
      }
      knownIdsRef.current = validIds;
      return changed ? kept : prev;
    });
  }, [allNodes]);

  const [activeLandmark, setActiveLandmark] = useState<FarmCenterLandmark | null>(null);

  const [draggingNode, setDraggingNode] = useState<{
    id: string;
    col: number;
    row: number;
    moved: boolean;
  } | null>(null);

  const [connectStartId, setConnectStartId] = useState<string | null>(null);
  const [linkModal, setLinkModal] = useState<{
    fromId: string;
    toId: string;
    kind: PlaceConnectionKind;
    label: string;
    isExisting: boolean;
  } | null>(null);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const panDragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    origPanX: number;
    origPanY: number;
    moved: boolean;
  } | null>(null);
  const markerDragRef = useRef<{
    node: SystemMapNode;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    origCol: number;
    origRow: number;
  } | null>(null);

  const nodeMap = useMemo(() => {
    const map = new Map<string, SystemMapNode>();
    for (const n of allNodes) map.set(n.id, n);
    return map;
  }, [allNodes]);

  const placeNodes = useMemo(
    () =>
      allNodes
        .filter((n) => n.source === 'place')
        .sort((a, b) => a.title.localeCompare(b.title, 'ko', { numeric: true })),
    [allNodes]
  );

  const animalNodes = useMemo(
    () =>
      allNodes
        .filter((n) => n.kind === 'animal')
        .sort((a, b) => a.title.localeCompare(b.title, 'ko', { numeric: true })),
    [allNodes]
  );

  const plantNodes = useMemo(
    () =>
      allNodes
        .filter((n) => n.kind === 'plant')
        .sort((a, b) => a.title.localeCompare(b.title, 'ko', { numeric: true })),
    [allNodes]
  );

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  // 현재 맵에 배치된 항목들을 16x11 타일에 겹침 없이 스냅 (영수·세계수 중앙 타일 보호)
  const placedAssignments = useMemo<PlacedTileAssignment[]>(() => {
    const occupied = new Set<string>(
      FARM_CENTER_LANDMARKS.map((lm) => tileKey(lm.col, lm.row))
    );
    const results: PlacedTileAssignment[] = [];

    for (const node of allNodes) {
      if (!node.hasPlaced) continue;
      const rawTile =
        draggingNode && draggingNode.id === node.id
          ? { col: draggingNode.col, row: draggingNode.row }
          : pixelToTile(node.x, node.y);

      const safeTile =
        draggingNode && draggingNode.id === node.id
          ? isCenterLandmarkTile(rawTile.col, rawTile.row)
            ? findNearestFreeTile(rawTile.col, rawTile.row, occupied)
            : rawTile
          : findNearestFreeTile(rawTile.col, rawTile.row, occupied);

      occupied.add(tileKey(safeTile.col, safeTile.row));
      results.push({
        node,
        col: safeTile.col,
        row: safeTile.row,
        terrain: inferTerrainForNode(node),
      });
    }
    return results;
  }, [allNodes, draggingNode]);

  const assignmentById = useMemo(() => {
    const map = new Map<string, PlacedTileAssignment>();
    for (const a of placedAssignments) map.set(a.node.id, a);
    return map;
  }, [placedAssignments]);

  const occupiedObjectTiles = useMemo(() => {
    const set = new Set<string>(FARM_CENTER_LANDMARKS.map((lm) => tileKey(lm.col, lm.row)));
    for (const a of placedAssignments) set.add(tileKey(a.col, a.row));
    return set;
  }, [placedAssignments]);

  // 배치된 공간·동물·식물에 어울리는 16 x 11 지형 자동 생성!
  const terrainGrid = useMemo(
    () => buildFarmTerrainGrid(placedAssignments),
    [placedAssignments]
  );

  const visibleEdges = useMemo(() => {
    const seen = new Set<string>();
    const edges: {
      key: string;
      from: PlacedTileAssignment;
      to: PlacedTileAssignment;
      kind: PlaceConnectionKind;
      label: string;
    }[] = [];

    for (const a of placedAssignments) {
      for (const conn of a.node.connections) {
        const target = assignmentById.get(conn.targetId);
        if (!target || target.node.id === a.node.id) continue;
        const pairKey = [a.node.id, target.node.id].sort().join('::');
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);
        edges.push({
          key: pairKey,
          from: a,
          to: target,
          kind: conn.kind,
          label: conn.label,
        });
      }
    }
    return edges;
  }, [placedAssignments, assignmentById]);

  const clientToTileCoords = (clientX: number, clientY: number) => {
    const el = viewportRef.current;
    if (!el) return { col: 7, row: 5 };
    const rect = el.getBoundingClientRect();
    const relX = (clientX - rect.left - pan.x) / zoom;
    const relY = (clientY - rect.top - pan.y) / zoom;
    return pixelToTile(relX, relY);
  };

  const handleViewportPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (
      (e.target as HTMLElement).closest(
        '.farm-object-piece, .farm-landmark-piece, .sysmap-edge-hit, .sysmap-link-modal, .farm-landmark-card'
      )
    ) {
      return;
    }

    setActiveLandmark(null);

    if (toolMode === 'place') {
      const tile = clientToTileCoords(e.clientX, e.clientY);
      if (!isCenterLandmarkTile(tile.col, tile.row)) {
        onCreateAtPoint(tileToPixel(tile.col, tile.row));
        setToolMode('select');
      }
      return;
    }

    if (toolMode === 'road' || toolMode === 'portal') {
      setConnectStartId(null);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    panDragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: false,
    };
  };

  const handleViewportPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const tile = clientToTileCoords(e.clientX, e.clientY);
    setHoverTile(tile);

    if (markerDragRef.current && markerDragRef.current.pointerId === e.pointerId) {
      const drag = markerDragRef.current;
      const dist = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
      const moved = dist > 4;
      if (!isCenterLandmarkTile(tile.col, tile.row)) {
        setDraggingNode({ id: drag.node.id, col: tile.col, row: tile.row, moved });
      }
      return;
    }

    if (panDragRef.current && panDragRef.current.pointerId === e.pointerId) {
      const p = panDragRef.current;
      const dx = e.clientX - p.startClientX;
      const dy = e.clientY - p.startClientY;
      if (Math.hypot(dx, dy) > 3) p.moved = true;
      setPan({ x: p.origPanX + dx, y: p.origPanY + dy });
    }
  };

  const handleViewportPointerUp = async (e: ReactPointerEvent<HTMLDivElement>) => {
    if (markerDragRef.current && markerDragRef.current.pointerId === e.pointerId) {
      const drag = markerDragRef.current;
      markerDragRef.current = null;
      const latest = draggingNode;
      setDraggingNode(null);
      if (
        latest &&
        latest.id === drag.node.id &&
        latest.moved &&
        !isCenterLandmarkTile(latest.col, latest.row)
      ) {
        const px = tileToPixel(latest.col, latest.row);
        await onMoveNode(drag.node, px.x, px.y);
      }
      return;
    }

    if (panDragRef.current && panDragRef.current.pointerId === e.pointerId) {
      panDragRef.current = null;
    }
  };

  const handleViewportDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      (e.target as HTMLElement).closest(
        '.farm-object-piece, .farm-landmark-piece, .sysmap-edge-hit, .sysmap-link-modal, .farm-landmark-card'
      )
    ) {
      return;
    }
    const tile = clientToTileCoords(e.clientX, e.clientY);
    if (isCenterLandmarkTile(tile.col, tile.row)) return;
    onCreateAtPoint(tileToPixel(tile.col, tile.row));
  };

  const handleObjectPointerDown = (
    e: ReactPointerEvent<HTMLButtonElement>,
    assignment: PlacedTileAssignment
  ) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    setActiveLandmark(null);

    const { node } = assignment;

    if (toolMode === 'road' || toolMode === 'portal') {
      if (node.source !== 'place') return;
      if (!connectStartId) {
        setConnectStartId(node.id);
      } else if (connectStartId === node.id) {
        setConnectStartId(null);
      } else {
        setLinkModal({
          fromId: connectStartId,
          toId: node.id,
          kind: toolMode,
          label: '',
          isExisting: false,
        });
        setConnectStartId(null);
      }
      return;
    }

    onSelectNode(node);
    if (viewportRef.current) {
      viewportRef.current.setPointerCapture(e.pointerId);
    }
    markerDragRef.current = {
      node,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origCol: assignment.col,
      origRow: assignment.row,
    };
    setDraggingNode({
      id: node.id,
      col: assignment.col,
      row: assignment.row,
      moved: false,
    });
  };

  const toggleCheckedId = (entryId: string) => {
    setCheckedIds((prev) =>
      prev.includes(entryId) ? prev.filter((x) => x !== entryId) : [...prev, entryId]
    );
  };

  const toggleGroupSelection = (targetNodes: SystemMapNode[]) => {
    const ids = targetNodes.map((n) => n.id);
    if (ids.length === 0) return;
    const allChecked = ids.every((id) => checkedSet.has(id));
    if (allChecked) {
      const removeSet = new Set(ids);
      setCheckedIds((prev) => prev.filter((id) => !removeSet.has(id)));
    } else {
      setCheckedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const handleRunSelectiveAutoLayout = async () => {
    setAutoLayouting(true);
    try {
      await onAutoLayout(checkedIds);
      fitToViewport();
    } finally {
      setAutoLayouting(false);
    }
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.max(0.45, Math.min(2.0, Math.round((prev + delta) * 100) / 100)));
  };

  const fitToViewport = () => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const pad = 16;
    const scaleX = (rect.width - pad * 2) / FARM_MAP_WIDTH;
    const scaleY = (rect.height - pad * 2) / FARM_MAP_HEIGHT;
    const nextZoom = Math.max(0.45, Math.min(1.15, Math.min(scaleX, scaleY)));
    const nextPanX = Math.round((rect.width - FARM_MAP_WIDTH * nextZoom) / 2);
    const nextPanY = Math.round((rect.height - FARM_MAP_HEIGHT * nextZoom) / 2);
    setZoom(Math.round(nextZoom * 100) / 100);
    setPan({ x: nextPanX, y: nextPanY });
  };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    if (!hasAutoFitRef.current) {
      hasAutoFitRef.current = true;
      fitToViewport();
    }
    const observer = new ResizeObserver(() => {
      fitToViewport();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleResetView = () => {
    fitToViewport();
  };

  const connectStartAssignment = connectStartId
    ? assignmentById.get(connectStartId) ?? null
    : null;
  const hoveredTerrain = terrainGrid[hoverTile.row]?.[hoverTile.col] ?? 'meadow';

  // 영수 / 세계수 이름과 같은 실제 등록 항목이 있으면 연동 버튼 제공
  const linkedLandmarkNode = useMemo(() => {
    if (!activeLandmark) return null;
    return allNodes.find((n) => n.title.trim() === activeLandmark.title) ?? null;
  }, [activeLandmark, allNodes]);

  return (
    <div className="sysmap-shell farm-map-shell">
      {/* 상단 농장 마을 HUD 바 */}
      <div className="sysmap-hud-bar farm-hud-bar">
        <div className="sysmap-hud-left">
          <span className="farm-status-pill">
            <Trees size={12} />
            농장 마을 맵
          </span>
          <span className="sysmap-count-summary">
            중앙 고정: <strong>영수 · 세계수</strong> · 배치됨 {placedAssignments.length}개
          </span>
        </div>

        <div className="sysmap-zoom-group">
          <span className="sysmap-coord-readout">
            ({hoverTile.col + 1}, {hoverTile.row + 1}) · {FARM_TERRAIN_LABELS[hoveredTerrain]}
          </span>
          <button
            type="button"
            className="sysmap-icon-btn"
            onClick={() => handleZoom(-0.2)}
            aria-label="축소"
          >
            <ZoomOut size={14} />
          </button>
          <span className="sysmap-zoom-label">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="sysmap-icon-btn"
            onClick={() => handleZoom(0.2)}
            aria-label="확대"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            className="sysmap-icon-btn"
            onClick={handleResetView}
            aria-label="화면 초기화"
            title="화면 초기화"
          >
            <Maximize2 size={13} />
          </button>
        </div>
      </div>

      {/* 도구 + 선택적 자동 배치 툴바 */}
      <div className="sysmap-toolbar">
        <div className="sysmap-tool-group" role="group" aria-label="농장 맵 편집 도구">
          <button
            type="button"
            className={`sysmap-tool-btn ${toolMode === 'select' ? 'is-active' : ''}`}
            onClick={() => {
              setToolMode('select');
              setConnectStartId(null);
            }}
          >
            <MousePointer2 size={13} />
            선택·이동
          </button>
          <button
            type="button"
            className={`sysmap-tool-btn ${toolMode === 'place' ? 'is-active' : ''}`}
            onClick={() => {
              setToolMode('place');
              setConnectStartId(null);
            }}
          >
            <Plus size={13} />
            빈 땅에 공간 추가
          </button>
          <button
            type="button"
            className={`sysmap-tool-btn ${toolMode === 'road' ? 'is-active' : ''}`}
            onClick={() => {
              setToolMode('road');
              setConnectStartId(null);
            }}
          >
            <GitBranch size={13} />
            길 연결
          </button>
          <button
            type="button"
            className={`sysmap-tool-btn is-portal ${toolMode === 'portal' ? 'is-active' : ''}`}
            onClick={() => {
              setToolMode('portal');
              setConnectStartId(null);
            }}
          >
            <Sparkles size={13} />
            포털 연결
          </button>
        </div>

        <div className="sysmap-tool-group">
          <button
            type="button"
            className={`sysmap-tool-btn ${pickerOpen ? 'is-active' : ''}`}
            onClick={() => setPickerOpen((prev) => !prev)}
            title="맵에 자동 배치할 공간·동물·식물을 직접 선택합니다"
          >
            <SlidersHorizontal size={12} />
            배치 선택 ({checkedIds.length})
            {pickerOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          <button
            type="button"
            className="sysmap-tool-btn is-auto-layout"
            disabled={allNodes.length === 0 || autoLayouting}
            onClick={handleRunSelectiveAutoLayout}
            title="선택한 항목만 영수·세계수 주위로 어울리는 지형과 함께 자동 배치합니다"
          >
            <Wand2 size={13} />
            {autoLayouting ? '배치 중...' : `선택 항목 자동 배치 (${checkedIds.length})`}
          </button>
        </div>
      </div>

      {/* 선택적 자동 배치 패널 (내가 선택한 공간·동물·식물만 배치) */}
      {pickerOpen && (
        <div className="farm-picker-panel">
          <div className="farm-picker-head">
            <span className="farm-picker-title">
              맵에 배치할 항목 선택{' '}
              <small>체크한 항목만 영수·세계수 주위로 자동 배치 &amp; 맞춤 지형 생성</small>
            </span>
            <div className="farm-picker-quick">
              <button
                type="button"
                className="farm-quick-btn"
                onClick={() => toggleGroupSelection(placeNodes)}
                disabled={placeNodes.length === 0}
              >
                공간 전체
              </button>
              <button
                type="button"
                className="farm-quick-btn is-animal"
                onClick={() => toggleGroupSelection(animalNodes)}
                disabled={animalNodes.length === 0}
              >
                <PawPrint size={11} />
                동물 전체
              </button>
              <button
                type="button"
                className="farm-quick-btn is-plant"
                onClick={() => toggleGroupSelection(plantNodes)}
                disabled={plantNodes.length === 0}
              >
                <Sprout size={11} />
                식물 전체
              </button>
              <button
                type="button"
                className="farm-quick-btn"
                onClick={() => setCheckedIds([])}
                disabled={checkedIds.length === 0}
              >
                모두 해제
              </button>
            </div>
          </div>

          {allNodes.length === 0 ? (
            <p className="farm-picker-empty">
              아직 등록된 공간이나 생명체(동물·식물)가 없습니다. 상단 [새 항목 추가]나 빈 타일을
              더블클릭해 추가해 보세요.
            </p>
          ) : (
            <div className="farm-picker-groups">
              {placeNodes.length > 0 && (
                <div className="farm-picker-row">
                  <span className="farm-picker-row-label">공간 ({placeNodes.length})</span>
                  <div className="farm-picker-chips">
                    {placeNodes.map((node) => {
                      const active = checkedSet.has(node.id);
                      const terrain = inferTerrainForNode(node);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          className={`farm-pick-chip ${active ? 'is-checked' : ''}`}
                          onClick={() => toggleCheckedId(node.id)}
                          title={`${node.title} (${SYSTEM_MAP_KIND_LABELS[node.kind]} → 자동 지형: ${FARM_TERRAIN_LABELS[terrain]})`}
                        >
                          {active ? <CheckSquare size={12} /> : <Square size={12} />}
                          <span className="farm-pick-name">{node.title}</span>
                          <span className="farm-pick-terrain">{FARM_TERRAIN_LABELS[terrain]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {animalNodes.length > 0 && (
                <div className="farm-picker-row">
                  <span className="farm-picker-row-label is-animal">
                    동물 ({animalNodes.length})
                  </span>
                  <div className="farm-picker-chips">
                    {animalNodes.map((node) => {
                      const active = checkedSet.has(node.id);
                      const terrain = inferTerrainForNode(node);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          className={`farm-pick-chip is-animal ${active ? 'is-checked' : ''}`}
                          onClick={() => toggleCheckedId(node.id)}
                          title={`${node.title} (동물 → 자동 지형: ${FARM_TERRAIN_LABELS[terrain]})`}
                        >
                          {active ? <CheckSquare size={12} /> : <Square size={12} />}
                          <span className="farm-pick-name">{node.title}</span>
                          <span className="farm-pick-terrain">{FARM_TERRAIN_LABELS[terrain]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {plantNodes.length > 0 && (
                <div className="farm-picker-row">
                  <span className="farm-picker-row-label is-plant">
                    식물 ({plantNodes.length})
                  </span>
                  <div className="farm-picker-chips">
                    {plantNodes.map((node) => {
                      const active = checkedSet.has(node.id);
                      const terrain = inferTerrainForNode(node);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          className={`farm-pick-chip is-plant ${active ? 'is-checked' : ''}`}
                          onClick={() => toggleCheckedId(node.id)}
                          title={`${node.title} (식물 → 자동 지형: ${FARM_TERRAIN_LABELS[terrain]})`}
                        >
                          {active ? <CheckSquare size={12} /> : <Square size={12} />}
                          <span className="farm-pick-name">{node.title}</span>
                          <span className="farm-pick-terrain">{FARM_TERRAIN_LABELS[terrain]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="farm-picker-footer">
            <span className="farm-picker-hint">
              체크 해제된 항목은 맵에서만 내려가며 자료 목록은 그대로 유지됩니다.
            </span>
            <button
              type="button"
              className="btn btn-primary btn-xs"
              disabled={autoLayouting || allNodes.length === 0}
              onClick={handleRunSelectiveAutoLayout}
            >
              <Check size={12} />
              {autoLayouting ? '적용 중...' : `선택한 ${checkedIds.length}개 배치 적용`}
            </button>
          </div>
        </div>
      )}

      {/* 모드 안내 배너 */}
      {toolMode !== 'select' && (
        <div className="sysmap-mode-banner">
          {toolMode === 'place' ? (
            <span>원하는 빈 농장 타일을 클릭하면 그 자리에 새 공간을 바로 지을 수 있습니다.</span>
          ) : connectStartAssignment ? (
            <span>
              <strong>「{connectStartAssignment.node.title}」</strong>에서 연결할 대상 공간을
              클릭해 주세요.
            </span>
          ) : (
            <span>
              {toolMode === 'portal' ? '포털(점선)' : '마을 길(실선)'}로 연결할{' '}
              <strong>첫 번째 공간</strong>을 클릭해 주세요.
            </span>
          )}
          <button
            type="button"
            className="text-link-btn"
            onClick={() => {
              setToolMode('select');
              setConnectStartId(null);
            }}
          >
            종료
          </button>
        </div>
      )}

      {/* 2D 스타듀 밸리풍 탑다운 농장 마을 뷰포트 */}
      <div
        ref={viewportRef}
        className={`sysmap-viewport farm-viewport is-mode-${toolMode}`}
        onPointerDown={handleViewportPointerDown}
        onPointerMove={handleViewportPointerMove}
        onPointerUp={handleViewportPointerUp}
        onDoubleClick={handleViewportDoubleClick}
      >
        <div
          className="sysmap-world-stage farm-world-stage"
          style={{
            width: FARM_MAP_WIDTH,
            height: FARM_MAP_HEIGHT,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* 1) 16 x 11 자동 생성 지형 타일 레이어 */}
          <div
            className="farm-tile-grid"
            style={{
              gridTemplateColumns: `repeat(${FARM_COLS}, ${FARM_TILE_SIZE}px)`,
              gridTemplateRows: `repeat(${FARM_ROWS}, ${FARM_TILE_SIZE}px)`,
            }}
          >
            {terrainGrid.map((rowArr, r) =>
              rowArr.map((terrain, c) => {
                const key = tileKey(c, r);
                const isHover = hoverTile.col === c && hoverTile.row === r;
                const isDragTarget =
                  Boolean(draggingNode?.moved) &&
                  draggingNode?.col === c &&
                  draggingNode?.row === r;
                const checker = (c + r) % 2 === 1;

                return (
                  <div
                    key={key}
                    className={`farm-tile is-terrain-${terrain} ${checker ? 'is-alt' : ''} ${
                      isHover && toolMode === 'place' && !isCenterLandmarkTile(c, r)
                        ? 'is-place-hover'
                        : ''
                    } ${isDragTarget ? 'is-drag-target' : ''}`}
                  >
                    <FarmTileDecor
                      terrain={terrain}
                      col={c}
                      row={r}
                      hasObject={occupiedObjectTiles.has(key)}
                    />
                  </div>
                );
              })
            )}
          </div>

          {/* 2) 공간 간 연결 길/포털 SVG 레이어 */}
          <svg
            className="sysmap-svg-layer farm-svg-layer"
            width={FARM_MAP_WIDTH}
            height={FARM_MAP_HEIGHT}
            viewBox={`0 0 ${FARM_MAP_WIDTH} ${FARM_MAP_HEIGHT}`}
          >
            {visibleEdges.map((edge) => {
              const p1 = tileToPixel(edge.from.col, edge.from.row);
              const p2 = tileToPixel(edge.to.col, edge.to.row);
              const mx = (p1.x + p2.x) / 2;
              const my = (p1.y + p2.y) / 2;
              const isPortal = edge.kind === 'portal';
              return (
                <g
                  key={edge.key}
                  className="sysmap-edge-hit"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setLinkModal({
                      fromId: edge.from.node.id,
                      toId: edge.to.node.id,
                      kind: edge.kind,
                      label: edge.label,
                      isExisting: true,
                    });
                  }}
                >
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="transparent"
                    strokeWidth={14}
                  />
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    className={isPortal ? 'sysmap-edge-portal' : 'farm-edge-road'}
                  />
                  {edge.label && (
                    <g transform={`translate(${mx}, ${my})`}>
                      <rect
                        x={-Math.max(26, edge.label.length * 5.6 + 12)}
                        y={-11}
                        width={Math.max(52, edge.label.length * 11.2 + 24)}
                        height={22}
                        rx={11}
                        fill="#fffdf7"
                        stroke={isPortal ? '#8c66ff' : '#b78950'}
                        strokeWidth={1.3}
                      />
                      <text
                        x={0}
                        y={4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill={isPortal ? '#673ab7' : '#6e4921'}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {connectStartAssignment && (toolMode === 'road' || toolMode === 'portal') && (
              <line
                x1={tileToPixel(connectStartAssignment.col, connectStartAssignment.row).x}
                y1={tileToPixel(connectStartAssignment.col, connectStartAssignment.row).y}
                x2={tileToPixel(hoverTile.col, hoverTile.row).x}
                y2={tileToPixel(hoverTile.col, hoverTile.row).y}
                stroke={toolMode === 'portal' ? '#7c4dff' : '#b87d3e'}
                strokeWidth={2.5}
                strokeDasharray="6 5"
                pointerEvents="none"
              />
            )}
          </svg>

          {/* 3) 정중앙 고정 랜드마크: 영수(7,5) & 세계수(8,5) */}
          {FARM_CENTER_LANDMARKS.map((lm) => {
            const pos = tileToPixel(lm.col, lm.row);
            const isSelected = activeLandmark?.id === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                className={`farm-landmark-piece is-${lm.key} ${isSelected ? 'is-selected' : ''}`}
                style={{ left: pos.x, top: pos.y }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveLandmark(lm);
                }}
                title={`${lm.title} — ${lm.subtitle} (중앙 기본 배치)`}
              >
                <CenterLandmarkSprite kind={lm.key} />
                <span className="farm-landmark-plate">{lm.title}</span>
              </button>
            );
          })}

          {/* 4) 배치된 공간·동물·식물 오브젝트 레이어 */}
          {placedAssignments.map((assignment) => {
            const { node, col, row, terrain } = assignment;
            const pos = tileToPixel(col, row);
            const isSelected = node.id === selectedId && !activeLandmark;
            const isConnectOrigin = node.id === connectStartId;
            const isDraggingThis = draggingNode?.id === node.id && draggingNode.moved;

            return (
              <button
                key={node.id}
                type="button"
                className={`farm-object-piece is-kind-${node.kind} ${
                  isSelected ? 'is-selected' : ''
                } ${isConnectOrigin ? 'is-connect-origin' : ''} ${
                  isDraggingThis ? 'is-dragging' : ''
                }`}
                style={{ left: pos.x, top: pos.y }}
                onPointerDown={(e) => handleObjectPointerDown(e, assignment)}
                title={`${node.title} (${SYSTEM_MAP_KIND_LABELS[node.kind]} · ${FARM_TERRAIN_LABELS[terrain]}) — 드래그해 이동`}
              >
                <FarmObjectSprite kind={node.kind} terrain={terrain} />
                <span className="farm-object-plate">{node.title}</span>
              </button>
            );
          })}
        </div>

        {/* 중앙 영수/세계수 클릭 안내 카드 */}
        {activeLandmark && (
          <div
            className="farm-landmark-card"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="sysmap-link-modal-head">
              <strong>
                {activeLandmark.title} · <small>{activeLandmark.subtitle}</small>
              </strong>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setActiveLandmark(null)}
                aria-label="닫기"
              >
                <X size={14} />
              </button>
            </div>
            <p className="farm-landmark-desc">{activeLandmark.description}</p>
            <div className="farm-landmark-meta">
              <span>기본 중앙 타일 ({activeLandmark.col + 1}, {activeLandmark.row + 1})</span>
              {linkedLandmarkNode && (
                <button
                  type="button"
                  className="btn btn-primary btn-xs"
                  onClick={() => {
                    onSelectNode(linkedLandmarkNode);
                    setActiveLandmark(null);
                  }}
                >
                  등록된 자료 보기
                </button>
              )}
            </div>
          </div>
        )}

        {/* 아직 아무 항목도 배치되지 않았을 때 친절한 안내 */}
        {placedAssignments.length === 0 && (
          <div className="farm-hint-banner">
            <span>
              상단 <strong>[배치 선택]</strong>에서 원하는 공간·동물·식물만 고른 뒤{' '}
              <strong>[선택 항목 자동 배치]</strong>를 눌러 보세요!
            </span>
          </div>
        )}

        {/* 경로/포털 연결 편집 모달 */}
        {linkModal && (
          <div
            className="sysmap-link-modal"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="sysmap-link-modal-head">
              <strong>
                {linkModal.kind === 'portal' ? '포털 연결 설정' : '마을 길 연결 설정'}
              </strong>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setLinkModal(null)}
                aria-label="닫기"
              >
                <X size={14} />
              </button>
            </div>
            <p className="sysmap-link-modal-pair">
              {nodeMap.get(linkModal.fromId)?.title ?? '공간'} ↔{' '}
              {nodeMap.get(linkModal.toId)?.title ?? '공간'}
            </p>
            <div className="relation-seg-row is-two">
              <button
                type="button"
                className={`relation-seg-btn ${linkModal.kind === 'road' ? 'is-active' : ''}`}
                onClick={() => setLinkModal({ ...linkModal, kind: 'road' })}
              >
                마을 길 (실선)
              </button>
              <button
                type="button"
                className={`relation-seg-btn ${linkModal.kind === 'portal' ? 'is-active' : ''}`}
                onClick={() => setLinkModal({ ...linkModal, kind: 'portal' })}
              >
                포털·게이트 (점선)
              </button>
            </div>
            <input
              type="text"
              placeholder="이동 시간·메모 (예: 마차 2시간, 비밀통로)"
              value={linkModal.label}
              onChange={(e) => setLinkModal({ ...linkModal, label: e.target.value })}
              autoFocus
            />
            <div className="sysmap-link-modal-actions">
              {linkModal.isExisting && (
                <button
                  type="button"
                  className="btn btn-danger btn-xs"
                  onClick={async () => {
                    await onRemoveConnection(linkModal.fromId, linkModal.toId);
                    setLinkModal(null);
                  }}
                >
                  <Trash2 size={12} />
                  연결 삭제
                </button>
              )}
              <button
                type="button"
                className="btn btn-primary btn-xs"
                onClick={async () => {
                  await onUpsertConnection(
                    linkModal.fromId,
                    linkModal.toId,
                    linkModal.kind,
                    linkModal.label
                  );
                  setLinkModal(null);
                }}
              >
                저장
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 하단 지형 범례 바 */}
      <div className="farm-legend-bar">
        <span className="farm-legend-item">
          <i className="farm-swatch is-sacred_water" /> 영수
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-sanctuary" /> 세계수
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-stone_plaza" /> 나라·마을
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-farmland" /> 밭·작물
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-flower_garden" /> 꽃밭
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-pasture" /> 목장·동물
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-water" /> 물·수생
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-forest" /> 숲
        </span>
      </div>
    </div>
  );
}
