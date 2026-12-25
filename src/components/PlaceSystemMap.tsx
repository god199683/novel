import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Compass,
  DoorOpen,
  Expand,
  Footprints,
  GitBranch,
  LogOut,
  Maximize2,
  Minimize2,
  MousePointer2,
  PawPrint,
  Pencil,
  Plus,
  Signpost,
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
  FARM_CENTER_COL,
  FARM_CENTER_LAKE_TILES,
  FARM_CENTER_LANDMARKS,
  FARM_CENTER_ROW,
  FARM_COLS,
  FARM_MAP_HEIGHT,
  FARM_MAP_WIDTH,
  FARM_ROWS,
  FARM_TERRAIN_LABELS,
  FARM_TILE_SIZE,
  FARM_ZONE_SIGNPOSTS,
  findNearestFreeTile,
  findWalkPath,
  getInteriorSceneConfig,
  inferTerrainForNode,
  isCenterLandmarkTile,
  pixelToTile,
  tileKey,
  tileToPixel,
  type FarmCenterLandmark,
  type FarmTerrain,
  type InteriorTheme,
  type PlacedTileAssignment,
} from '../lib/farmMapUtils';
import {
  SYSTEM_MAP_KIND_LABELS,
  type PlaceConnectionKind,
  type SystemMapKind,
  type SystemMapNode,
} from '../lib/placeUtils';

type MapToolMode = 'select' | 'place' | 'road' | 'portal';
type FarmViewProjection = 'topdown' | 'quarter';

interface PlaceSystemMapProps {
  allNodes: SystemMapNode[];
  selectedId: string | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSelectNode: (node: SystemMapNode) => void;
  onEditNode: (node: SystemMapNode) => void;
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
  if (kind === 'country') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="44" rx="19" ry="6" fill="rgba(22,42,20,0.24)" />
        <rect x="7" y="18" width="10" height="24" rx="2" fill="#e9eef5" stroke="#5b6f87" strokeWidth="1.5" />
        <rect x="35" y="18" width="10" height="24" rx="2" fill="#e9eef5" stroke="#5b6f87" strokeWidth="1.5" />
        <polygon points="5,19 12,8 19,19" fill="#2d72d2" stroke="#1b4d94" strokeWidth="1.4" />
        <polygon points="33,19 40,8 47,19" fill="#2d72d2" stroke="#1b4d94" strokeWidth="1.4" />
        <rect x="15" y="16" width="22" height="26" rx="2" fill="#f7fafe" stroke="#5b6f87" strokeWidth="1.5" />
        <polygon points="13,17 26,4 39,17" fill="#3a86e8" stroke="#1b4d94" strokeWidth="1.5" />
        <path d="M21 42 V32 A5 5 0 0 1 31 32 V42 Z" fill="#6f4e37" stroke="#4a3222" strokeWidth="1.3" />
        <rect x="20" y="21" width="4" height="5" rx="1" fill="#ffd97d" stroke="#8a6822" strokeWidth="0.9" />
        <rect x="28" y="21" width="4" height="5" rx="1" fill="#ffd97d" stroke="#8a6822" strokeWidth="0.9" />
        <line x1="26" y1="4" x2="26" y2="0.5" stroke="#1b4d94" strokeWidth="1.4" />
        <polygon points="26,1 33,3 26,5" fill="#f59e0b" />
      </svg>
    );
  }

  if (kind === 'city') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="44" rx="20" ry="6" fill="rgba(22,42,20,0.24)" />
        <rect x="6" y="25" width="16" height="16" rx="1.5" fill="#fff5e4" stroke="#7d5c3e" strokeWidth="1.4" />
        <polygon points="4,26 14,16 24,26" fill="#d96b43" stroke="#8f3d21" strokeWidth="1.4" />
        <rect x="11" y="33" width="5" height="8" rx="1" fill="#7c5234" />
        <rect x="20" y="20" width="24" height="22" rx="2" fill="#fffaf0" stroke="#73553a" strokeWidth="1.5" />
        <polygon points="17,21 32,9 47,21" fill="#4796e8" stroke="#245c9e" strokeWidth="1.5" />
        <rect x="37" y="10" width="4" height="7" fill="#c77d58" stroke="#7a462c" strokeWidth="1.1" />
        <rect x="29" y="32" width="6" height="10" rx="1.5" fill="#8b5a36" stroke="#54351d" strokeWidth="1.2" />
        <rect x="23" y="25" width="5" height="5" rx="1" fill="#ffe28a" stroke="#7d5c3e" strokeWidth="1" />
        <rect x="36" y="25" width="5" height="5" rx="1" fill="#ffe28a" stroke="#7d5c3e" strokeWidth="1" />
      </svg>
    );
  }

  if (kind === 'building') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="44" rx="17" ry="5.5" fill="rgba(22,42,20,0.24)" />
        <rect x="11" y="22" width="30" height="20" rx="2" fill="#f9ead2" stroke="#7d5634" strokeWidth="1.5" />
        <polygon points="8,23 26,9 44,23" fill="#c95b3c" stroke="#7f311c" strokeWidth="1.5" />
        <rect x="34" y="10" width="4.5" height="8" fill="#a86448" stroke="#663724" strokeWidth="1.1" />
        <rect x="22" y="31" width="8" height="11" rx="1.5" fill="#8b542f" stroke="#523018" strokeWidth="1.2" />
        <circle cx="28" cy="37" r="1" fill="#ffd97d" />
        <rect x="14" y="26" width="5.5" height="5.5" rx="1" fill="#bfe6ff" stroke="#6e4b2e" strokeWidth="1" />
        <rect x="32.5" y="26" width="5.5" height="5.5" rx="1" fill="#bfe6ff" stroke="#6e4b2e" strokeWidth="1" />
        <circle cx="15.5" cy="32.5" r="1.6" fill="#f472b6" />
        <circle cx="18" cy="32.5" r="1.6" fill="#facc15" />
      </svg>
    );
  }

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

  if (kind === 'animal') {
    if (terrain === 'water') {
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
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="42" rx="15" ry="5" fill="rgba(22,45,20,0.22)" />
        <rect x="16" y="34" width="4" height="8" rx="1.5" fill="#7d583c" />
        <rect x="31" y="34" width="4" height="8" rx="1.5" fill="#7d583c" />
        <ellipse cx="26" cy="29" rx="13" ry="10" fill="#fffaf0" stroke="#7d583c" strokeWidth="1.5" />
        <ellipse cx="31" cy="27" rx="4.5" ry="3.5" fill="#b07c52" opacity="0.65" />
        <circle cx="17" cy="24" r="7.5" fill="#fffaf0" stroke="#7d583c" strokeWidth="1.5" />
        <ellipse cx="12" cy="18.5" rx="3" ry="4.5" transform="rotate(-20 12 18.5)" fill="#e8c39e" stroke="#7d583c" strokeWidth="1.3" />
        <ellipse cx="22" cy="18.5" rx="3" ry="4.5" transform="rotate(20 22 18.5)" fill="#e8c39e" stroke="#7d583c" strokeWidth="1.3" />
        <circle cx="14.5" cy="23.5" r="1.4" fill="#2d1e12" />
        <circle cx="19.5" cy="23.5" r="1.4" fill="#2d1e12" />
        <ellipse cx="17" cy="27" rx="3.2" ry="2.2" fill="#f7b2ad" />
      </svg>
    );
  }

  if (terrain === 'flower_garden') {
    return (
      <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
        <ellipse cx="26" cy="43" rx="15" ry="4.5" fill="rgba(24,62,24,0.2)" />
        <path d="M26 42 V24" stroke="#398c3f" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M26 35 Q18 32 16 26" stroke="#398c3f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M26 34 Q34 31 36 25" stroke="#398c3f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <ellipse cx="20" cy="36" rx="5" ry="2.6" transform="rotate(-22 20 36)" fill="#58b853" />
        <ellipse cx="32" cy="36" rx="5" ry="2.6" transform="rotate(22 32 36)" fill="#58b853" />
        <circle cx="26" cy="14" r="5" fill="#ff85b3" />
        <circle cx="32" cy="19" r="5" fill="#ff85b3" />
        <circle cx="29" cy="25" r="5" fill="#ff85b3" />
        <circle cx="23" cy="25" r="5" fill="#ff85b3" />
        <circle cx="20" cy="19" r="5" fill="#ff85b3" />
        <circle cx="26" cy="20" r="4.2" fill="#fde047" stroke="#d97706" strokeWidth="1" />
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

  return (
    <svg className="farm-sprite-svg" viewBox="0 0 52 52" aria-hidden="true">
      <ellipse cx="26" cy="43" rx="16" ry="4.5" fill="rgba(54,32,14,0.25)" />
      <ellipse cx="18" cy="31" rx="8" ry="6" fill="#49a846" stroke="#286927" strokeWidth="1.3" />
      <ellipse cx="34" cy="31" rx="8" ry="6" fill="#49a846" stroke="#286927" strokeWidth="1.3" />
      <ellipse cx="26" cy="26" rx="10" ry="8" fill="#66c957" stroke="#2d752c" strokeWidth="1.4" />
      <circle cx="20" cy="32" r="4" fill="#f97316" stroke="#9a3412" strokeWidth="1.1" />
      <circle cx="31" cy="31" r="4" fill="#ef4444" stroke="#991b1b" strokeWidth="1.1" />
      <circle cx="26" cy="22" r="3.6" fill="#facc15" stroke="#a16207" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * 중앙 고정 랜드마크 SVG: 영수 호수 한가운데에 뿌리내린 세계수 & 영수 수면 파문
 */
function CenterWorldTreeInYeongsuSprite() {
  return (
    <svg className="farm-worldtree-in-lake-svg" viewBox="0 0 120 120" aria-hidden="true">
      {/* 세계수 뿌리를 감싸는 영수의 빛나는 물결 고리 */}
      <ellipse
        cx="60"
        cy="88"
        rx="48"
        ry="19"
        fill="rgba(125,211,252,0.38)"
        stroke="#e0f2fe"
        strokeWidth="1.8"
        strokeDasharray="6 5"
      />
      <ellipse cx="60" cy="88" rx="34" ry="13" fill="rgba(186,230,253,0.52)" />
      {/* 영수 한가운데 세계수가 뿌리내린 작은 이끼 섬 */}
      <ellipse cx="60" cy="86" rx="26" ry="10.5" fill="#78c860" stroke="#367a34" strokeWidth="1.8" />
      <ellipse cx="60" cy="84" rx="19" ry="7" fill="#9de07c" />
      {/* 웅장한 세계수 뿌리와 기둥 */}
      <path
        d="M48 84 Q53 68 51 50 H69 Q67 68 72 84 Q60 89 48 84 Z"
        fill="#8c5a35"
        stroke="#4f2e14"
        strokeWidth="2"
      />
      <path d="M55 82 Q58 70 57 56" stroke="#b57d50" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M64 81 Q63 70 64 58" stroke="#b57d50" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {/* 다층 에메랄드 수관 */}
      <circle cx="38" cy="48" r="18" fill="#2d9448" stroke="#1a5c2c" strokeWidth="1.8" />
      <circle cx="82" cy="48" r="18" fill="#2d9448" stroke="#1a5c2c" strokeWidth="1.8" />
      <circle cx="60" cy="44" r="24" fill="#3eb857" stroke="#1f6e33" strokeWidth="1.8" />
      <circle cx="46" cy="30" r="17" fill="#53cc63" stroke="#267d39" strokeWidth="1.6" />
      <circle cx="74" cy="30" r="17" fill="#53cc63" stroke="#267d39" strokeWidth="1.6" />
      <circle cx="60" cy="23" r="18" fill="#7be078" stroke="#2e8b40" strokeWidth="1.6" />
      {/* 신성한 빛 방울 & 영수 반짝임 */}
      <circle cx="42" cy="28" r="3" fill="#fef08a" />
      <circle cx="78" cy="29" r="2.8" fill="#bae6fd" />
      <circle cx="60" cy="18" r="3.4" fill="#fef08a" />
      <circle cx="52" cy="42" r="2.6" fill="#e0f2fe" />
      <circle cx="69" cy="45" r="2.6" fill="#fef08a" />
      <circle cx="24" cy="86" r="2.6" fill="#e0f2fe" />
      <circle cx="96" cy="86" r="2.6" fill="#e0f2fe" />
    </svg>
  );
}

/**
 * 마을 안을 걸어 다니는 귀여운 스타듀 밸리풍 여자 탐험 캐릭터 SVG
 */
function ExplorerCharacterSprite({
  facing,
  walking,
}: {
  facing: 'left' | 'right';
  walking: boolean;
}) {
  return (
    <svg
      className={`farm-explorer-svg ${walking ? 'is-walking' : ''} ${
        facing === 'left' ? 'is-facing-left' : ''
      }`}
      viewBox="0 0 48 58"
      aria-hidden="true"
    >
      <ellipse cx="24" cy="52" rx="12" ry="4.5" fill="rgba(18,38,16,0.28)" />
      {/* 긴 웨이브 뒷머리 */}
      <path
        d="M12 20 C9 30 10 40 14 43 H34 C38 40 39 30 36 20 C35 12 13 12 12 20 Z"
        fill="#6b3e26"
        stroke="#3f2112"
        strokeWidth="1.4"
      />
      {/* 다리 & 귀여운 구두 */}
      <rect x="18" y="42" width="4" height="8" rx="2" fill="#fde2c4" />
      <rect x="26" y="42" width="4" height="8" rx="2" fill="#fde2c4" />
      <ellipse cx="20" cy="50" rx="3.4" ry="2.2" fill="#7c4a2d" />
      <ellipse cx="28" cy="50" rx="3.4" ry="2.2" fill="#7c4a2d" />
      {/* 하늘색 원피스 & 하얀 앞치마 */}
      <path
        d="M15 28 H33 L36 44 H12 Z"
        fill="#38bdf8"
        stroke="#0369a1"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* 퍼프 소매 */}
      <circle cx="14" cy="31" r="4" fill="#7dd3fc" stroke="#0369a1" strokeWidth="1.3" />
      <circle cx="34" cy="31" r="4" fill="#7dd3fc" stroke="#0369a1" strokeWidth="1.3" />
      {/* 하얀 앞치마 & 허리 리본 */}
      <path d="M18.5 34 H29.5 L31 44 H17 Z" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.1" />
      <rect x="16" y="33" width="16" height="3" rx="1.5" fill="#f472b6" />
      <circle cx="24" cy="34.5" r="2.2" fill="#ec4899" />
      {/* 얼굴 */}
      <circle cx="24" cy="21" r="9.2" fill="#ffebd2" stroke="#8a5a36" strokeWidth="1.4" />
      {/* 앞머리 & 옆머리 */}
      <path
        d="M14.5 19 C16 12.5 32 12.5 33.5 19 C30 16.5 27 16 24 18.2 C21 16 18 16.5 14.5 19 Z"
        fill="#7c4a2d"
        stroke="#3f2112"
        strokeWidth="1.2"
      />
      <path d="M14.5 19 Q13.5 26 15.5 31" stroke="#6b3e26" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <path d="M33.5 19 Q34.5 26 32.5 31" stroke="#6b3e26" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      {/* 또렷한 눈 & 속눈썹 & 볼터치 & 미소 */}
      <circle cx="20.6" cy="21.6" r="1.7" fill="#1e293b" />
      <circle cx="27.4" cy="21.6" r="1.7" fill="#1e293b" />
      <circle cx="20.1" cy="21.0" r="0.6" fill="#ffffff" />
      <circle cx="26.9" cy="21.0" r="0.6" fill="#ffffff" />
      <ellipse cx="18.2" cy="24.2" rx="2.1" ry="1.1" fill="#fb7185" opacity="0.65" />
      <ellipse cx="29.8" cy="24.2" rx="2.1" ry="1.1" fill="#fb7185" opacity="0.65" />
      <path d="M22.4 25 Q24 26.6 25.6 25" stroke="#b45309" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      {/* 꽃장식 리본 밀짚모자 */}
      <ellipse cx="24" cy="13.8" rx="14" ry="4.2" fill="#fde047" stroke="#a16207" strokeWidth="1.4" />
      <path d="M16 13.4 C17 6.2 31 6.2 32 13.4 Z" fill="#fef08a" stroke="#a16207" strokeWidth="1.4" />
      <path d="M16.2 12.6 H31.8" stroke="#f472b6" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="30" cy="11.5" r="2.6" fill="#ff85b3" />
      <circle cx="30" cy="11.5" r="1.1" fill="#fef08a" />
    </svg>
  );
}

/**
 * 건물·공간 내부 들어가기 배경 일러스트 (100% API 없이 로컬 SVG로 테마별 자동 렌더링)
 */
function InteriorRoomBackdrop({ theme }: { theme: InteriorTheme }) {
  if (theme === 'castle') {
    return (
      <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* 대리석 벽 & 바닥 */}
        <rect width="600" height="145" fill="#dbeafe" />
        <rect y="145" width="600" height="115" fill="#eef4fa" />
        {/* 중앙 왕실 카펫 */}
        <polygon points="245,145 355,145 395,260 205,260" fill="#2563eb" />
        <polygon points="258,145 342,145 376,260 224,260" fill="#3b82f6" />
        {/* 기둥 & 깃발 */}
        {[90, 200, 400, 510].map((x) => (
          <g key={x}>
            <rect x={x - 16} y="16" width="32" height="140" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
            <rect x={x - 22} y="12" width="44" height="12" rx="2" fill="#cbd5e1" />
            <rect x={x - 22} y="148" width="44" height="12" rx="2" fill="#cbd5e1" />
          </g>
        ))}
        {/* 스테인드글라스 아치 창 */}
        <path d="M265 128 V52 A35 35 0 0 1 335 52 V128 Z" fill="#7dd3fc" stroke="#1d4ed8" strokeWidth="3" />
        <line x1="300" y1="18" x2="300" y2="128" stroke="#eff6ff" strokeWidth="2.5" />
        <line x1="265" y1="74" x2="335" y2="74" stroke="#eff6ff" strokeWidth="2.5" />
        {/* 좌우 푸른 깃발 */}
        <polygon points="135,34 171,34 171,94 153,108 135,94" fill="#1d4ed8" />
        <polygon points="429,34 465,34 465,94 447,108 429,94" fill="#1d4ed8" />
        <circle cx="153" cy="64" r="8" fill="#fde047" />
        <circle cx="447" cy="64" r="8" fill="#fde047" />
      </svg>
    );
  }

  if (theme === 'town_hall') {
    return (
      <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* 맑은 하늘과 마을 돌광장 */}
        <rect width="600" height="135" fill="#bae6fd" />
        <rect y="135" width="600" height="125" fill="#dde5ee" />
        {/* 배경 마을 지붕 */}
        <rect x="38" y="64" width="120" height="80" fill="#fff7e8" stroke="#9c7a54" strokeWidth="2" />
        <polygon points="26,66 98,22 170,66" fill="#d96b43" stroke="#8f3d21" strokeWidth="2" />
        <rect x="442" y="64" width="120" height="80" fill="#fffaf0" stroke="#9c7a54" strokeWidth="2" />
        <polygon points="430,66 502,22 574,66" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2" />
        {/* 중앙 분수 */}
        <ellipse cx="300" cy="176" rx="76" ry="26" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
        <ellipse cx="300" cy="174" rx="64" ry="20" fill="#38bdf8" />
        <path d="M300 170 V126 M300 132 Q278 144 274 166 M300 132 Q322 144 326 166" stroke="#e0f2fe" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        {/* 마을 게시판 */}
        <rect x="192" y="88" width="52" height="42" rx="4" fill="#a16207" stroke="#713f12" strokeWidth="2" />
        <rect x="198" y="94" width="40" height="30" rx="2" fill="#fef3c7" />
        <rect x="215" y="130" width="6" height="20" fill="#713f12" />
      </svg>
    );
  }

  if (theme === 'cottage') {
    return (
      <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* 아늑한 목조 벽 & 마루 */}
        <rect width="600" height="140" fill="#faebd0" />
        <rect y="140" width="600" height="120" fill="#cfa06e" />
        <line x1="0" y1="140" x2="600" y2="140" stroke="#8a5a32" strokeWidth="4" />
        {[170, 200, 230].map((y) => (
          <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="rgba(122,74,34,0.22)" strokeWidth="1.5" />
        ))}
        {/* 햇살 들어오는 창문 */}
        <rect x="245" y="34" width="110" height="72" rx="6" fill="#93c5fd" stroke="#8a5a32" strokeWidth="4" />
        <line x1="300" y1="34" x2="300" y2="106" stroke="#8a5a32" strokeWidth="3" />
        <line x1="245" y1="70" x2="355" y2="70" stroke="#8a5a32" strokeWidth="3" />
        {/* 책장 */}
        <rect x="64" y="36" width="84" height="106" rx="4" fill="#9c6639" stroke="#633c1c" strokeWidth="2.5" />
        <rect x="74" y="48" width="64" height="18" fill="#633c1c" />
        <rect x="74" y="76" width="64" height="18" fill="#633c1c" />
        <rect x="74" y="104" width="64" height="18" fill="#633c1c" />
        <rect x="78" y="50" width="10" height="16" fill="#ef4444" />
        <rect x="90" y="50" width="12" height="16" fill="#3b82f6" />
        <rect x="104" y="50" width="9" height="16" fill="#22c55e" />
        <rect x="82" y="78" width="14" height="16" fill="#f59e0b" />
        <rect x="98" y="78" width="10" height="16" fill="#a855f7" />
        {/* 벽난로 */}
        <rect x="444" y="42" width="94" height="100" rx="5" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
        <path d="M466 142 V98 A25 25 0 0 1 516 98 V142 Z" fill="#334155" />
        <path d="M482 140 Q491 108 500 140 Z" fill="#f97316" />
        <path d="M486 140 Q491 120 496 140 Z" fill="#fde047" />
        {/* 포근한 러그 & 원목 테이블 */}
        <ellipse cx="300" cy="202" rx="108" ry="34" fill="#e0f2fe" stroke="#60a5fa" strokeWidth="3" />
        <rect x="256" y="168" width="88" height="32" rx="6" fill="#a86d3b" stroke="#6b411f" strokeWidth="2" />
      </svg>
    );
  }

  if (theme === 'water_cove') {
    return (
      <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="600" height="125" fill="#bae6fd" />
        <rect y="125" width="600" height="135" fill="#38bdf8" />
        <circle cx="490" cy="55" r="28" fill="#fef08a" />
        <path d="M0 210 Q140 175 290 205 T600 198 V260 H0 Z" fill="#0ea5e9" />
        <path d="M60 155 Q110 147 160 155 M360 168 Q410 160 460 168" stroke="#e0f2fe" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* 나무 부두 */}
        <rect x="220" y="172" width="160" height="88" fill="#c49562" stroke="#7c522b" strokeWidth="2.5" />
      </svg>
    );
  }

  if (theme === 'snow_glade') {
    return (
      <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="600" height="135" fill="#dbeafe" />
        <rect y="135" width="600" height="125" fill="#f0f9ff" />
        <polygon points="40,145 160,36 280,145" fill="#93c5fd" />
        <polygon points="160,36 122,74 160,66 198,74" fill="#ffffff" />
        <polygon points="310,145 450,24 580,145" fill="#bfdbfe" />
        <polygon points="450,24 405,66 450,58 495,66" fill="#ffffff" />
      </svg>
    );
  }

  if (theme === 'desert_oasis') {
    return (
      <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="600" height="130" fill="#fef3c7" />
        <circle cx="485" cy="54" r="26" fill="#fbbf24" />
        <path d="M0 150 Q150 96 310 140 T600 128 V260 H0 Z" fill="#edd185" />
        <ellipse cx="320" cy="204" rx="115" ry="30" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
      </svg>
    );
  }

  if (theme === 'mountain_camp') {
    return (
      <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="600" height="140" fill="#cbd5e1" />
        <polygon points="20,160 180,24 340,160" fill="#64748b" />
        <polygon points="240,160 420,38 590,160" fill="#7c8ea3" />
        <rect y="150" width="600" height="110" fill="#94a3b8" />
      </svg>
    );
  }

  if (theme === 'flower_pavilion') {
    return (
      <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="600" height="125" fill="#e0f2fe" />
        <rect y="125" width="600" height="135" fill="#90d46a" />
        {[80, 145, 220, 385, 460, 525].map((x, idx) => (
          <g key={x}>
            <circle cx={x} cy={170 + (idx % 2) * 26} r="10" fill={idx % 2 === 0 ? '#f472b6' : '#c084fc'} />
            <circle cx={x} cy={170 + (idx % 2) * 26} r="4" fill="#fde047" />
          </g>
        ))}
        <rect x="240" y="72" width="120" height="85" fill="rgba(255,255,255,0.4)" stroke="#ffffff" strokeWidth="3" />
        <polygon points="222,74 300,32 378,74" fill="#ffffff" stroke="#93c5fd" strokeWidth="2.5" />
      </svg>
    );
  }

  // 기본 숲속 빈터
  return (
    <svg className="interior-scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="130" fill="#d9f99d" />
      <rect y="130" width="600" height="130" fill="#7dc256" />
      {[75, 165, 440, 525].map((x) => (
        <g key={x}>
          <rect x={x - 10} y="88" width="20" height="65" fill="#7c4f2b" />
          <circle cx={x} cy="68" r="42" fill="#3f9a44" />
          <circle cx={x - 14} cy="56" r="24" fill="#5ec254" />
        </g>
      ))}
      <ellipse cx="300" cy="198" rx="115" ry="34" fill="#a3db74" />
    </svg>
  );
}

/**
 * 타일 위의 작은 장식 요소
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
        <span
          className="farm-tuft"
          style={{ left: `${22 + hash * 12}%`, top: `${26 + hash * 10}%` }}
        />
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
  isExpanded,
  onToggleExpand,
  onSelectNode,
  onEditNode,
  onCreateAtPoint,
  onMoveNode,
  onAutoLayout,
  onUpsertConnection,
  onRemoveConnection,
}: PlaceSystemMapProps) {
  const [toolMode, setToolMode] = useState<MapToolMode>('select');
  const [projection, setProjection] = useState<FarmViewProjection>('topdown');
  const [showSignposts, setShowSignposts] = useState(true);
  const [exploreMode, setExploreMode] = useState(true);

  const [autoLayouting, setAutoLayouting] = useState(false);
  const [zoom, setZoom] = useState(0.75);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoverTile, setHoverTile] = useState<{ col: number; row: number }>({ col: 7, row: 5 });
  const hasAutoFitRef = useRef(false);

  // 탐험 캐릭터 상태 (기본 위치: 영수 호수 남쪽 기슭 7, 7)
  const [playerPos, setPlayerPos] = useState<{ col: number; row: number }>({ col: 7, row: 7 });
  const [playerFacing, setPlayerFacing] = useState<'left' | 'right'>('right');
  const [walkQueue, setWalkQueue] = useState<{ col: number; row: number }[]>([]);

  // 건물·공간 내부 들어가기 상태
  const [interiorNodeId, setInteriorNodeId] = useState<string | null>(null);

  // 선택적 자동 배치 대상 선택 상태
  const [pickerOpen, setPickerOpen] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    allNodes.filter((n) => n.hasPlaced).map((n) => n.id)
  );
  const knownIdsRef = useRef<Set<string>>(new Set(allNodes.map((n) => n.id)));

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

  const placedAssignments = useMemo<PlacedTileAssignment[]>(() => {
    const occupied = new Set<string>(
      FARM_CENTER_LAKE_TILES.map((t) => tileKey(t.col, t.row))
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
    const set = new Set<string>(FARM_CENTER_LAKE_TILES.map((t) => tileKey(t.col, t.row)));
    for (const a of placedAssignments) set.add(tileKey(a.col, a.row));
    return set;
  }, [placedAssignments]);

  const terrainGrid = useMemo(
    () => buildFarmTerrainGrid(placedAssignments),
    [placedAssignments]
  );

  // 캐릭터가 통과할 수 없는 타일 (3x3 영수 호수·세계수·건물·오브젝트)
  const blockedWalkTiles = useMemo(() => {
    const set = new Set<string>(FARM_CENTER_LAKE_TILES.map((t) => tileKey(t.col, t.row)));
    for (const a of placedAssignments) {
      set.add(tileKey(a.col, a.row));
    }
    return set;
  }, [placedAssignments]);

  // 캐릭터 바로 옆(상하좌우 1칸)에 있는 상호작용 대상 탐지
  const nearbyTarget = useMemo(() => {
    if (!exploreMode) return null;
    for (const a of placedAssignments) {
      const dist = Math.abs(a.col - playerPos.col) + Math.abs(a.row - playerPos.row);
      if (dist <= 1) {
        return { type: 'node' as const, assignment: a };
      }
    }
    // 3x3 영수 호수 가장자리에 서 있으면 영수·세계수 상호작용 가능
    const nearLake = FARM_CENTER_LAKE_TILES.some(
      (t) => Math.abs(t.col - playerPos.col) + Math.abs(t.row - playerPos.row) <= 1
    );
    if (nearLake) {
      return { type: 'landmark' as const, landmark: FARM_CENTER_LANDMARKS[0] };
    }
    return null;
  }, [exploreMode, placedAssignments, playerPos]);

  // 클릭 이동 큐를 140ms 간격으로 한 칸씩 부드럽게 걷기
  useEffect(() => {
    if (walkQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      const [next, ...rest] = walkQueue;
      setPlayerPos((prev) => {
        if (next.col < prev.col) setPlayerFacing('left');
        else if (next.col > prev.col) setPlayerFacing('right');
        return next;
      });
      setWalkQueue(rest);
    }, 135);
    return () => window.clearTimeout(timer);
  }, [walkQueue]);

  // 단일 방향 한 칸 이동 헬퍼 (키보드 WASD / 방향키 / D-Pad 공용)
  const stepPlayer = useCallback(
    (dc: number, dr: number) => {
      if (!exploreMode || interiorNodeId) return;
      setWalkQueue([]);
      if (dc < 0) setPlayerFacing('left');
      else if (dc > 0) setPlayerFacing('right');
      setPlayerPos((prev) => {
        const nc = Math.max(0, Math.min(FARM_COLS - 1, prev.col + dc));
        const nr = Math.max(0, Math.min(FARM_ROWS - 1, prev.row + dr));
        if (blockedWalkTiles.has(tileKey(nc, nr))) return prev;
        return { col: nc, row: nr };
      });
    },
    [exploreMode, interiorNodeId, blockedWalkTiles]
  );

  // 키보드 방향키 / WASD 이동 & Enter/Space 들어가기 & ESC 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      if (e.key === 'Escape') {
        if (interiorNodeId) {
          setInteriorNodeId(null);
          return;
        }
        if (activeLandmark) {
          setActiveLandmark(null);
          return;
        }
        if (isExpanded) {
          onToggleExpand();
        }
        return;
      }

      if (!exploreMode || interiorNodeId) return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        stepPlayer(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        stepPlayer(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        stepPlayer(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        stepPlayer(1, 0);
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (nearbyTarget) {
          e.preventDefault();
          if (nearbyTarget.type === 'node') {
            onSelectNode(nearbyTarget.assignment.node);
            setInteriorNodeId(nearbyTarget.assignment.node.id);
          } else {
            setActiveLandmark(nearbyTarget.landmark);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    exploreMode,
    interiorNodeId,
    activeLandmark,
    isExpanded,
    onToggleExpand,
    stepPlayer,
    nearbyTarget,
    onSelectNode,
  ]);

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

  /**
   * 탑다운과 2.5D 쿼터뷰 모두에서 100% 정확하게 타일 좌표를 집어내는 히트-테스트
   */
  const clientToTileCoords = (clientX: number, clientY: number) => {
    const elements = document.elementsFromPoint(clientX, clientY);
    for (const el of elements) {
      if (el instanceof HTMLElement && el.dataset.tileCol && el.dataset.tileRow) {
        return {
          col: Number(el.dataset.tileCol),
          row: Number(el.dataset.tileRow),
        };
      }
    }
    const vp = viewportRef.current;
    if (!vp) return { col: 7, row: 5 };
    const rect = vp.getBoundingClientRect();
    const relX = (clientX - rect.left - pan.x) / zoom;
    const relY = (clientY - rect.top - pan.y) / zoom;
    return pixelToTile(relX, relY);
  };

  const fitToViewport = useCallback(
    (proj: FarmViewProjection = projection) => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const pad = proj === 'quarter' ? 34 : 14;
      const effW = proj === 'quarter' ? FARM_MAP_WIDTH * 1.06 : FARM_MAP_WIDTH;
      const effH = proj === 'quarter' ? FARM_MAP_HEIGHT * 0.96 : FARM_MAP_HEIGHT;
      const scaleX = (rect.width - pad * 2) / effW;
      const scaleY = (rect.height - pad * 2) / effH;
      const nextZoom = Math.max(0.45, Math.min(1.25, Math.min(scaleX, scaleY)));
      const nextPanX = Math.round((rect.width - FARM_MAP_WIDTH * nextZoom) / 2);
      const nextPanY = Math.round((rect.height - FARM_MAP_HEIGHT * nextZoom) / 2);
      setZoom(Math.round(nextZoom * 100) / 100);
      setPan({ x: nextPanX, y: nextPanY });
    },
    [projection]
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    if (!hasAutoFitRef.current) {
      hasAutoFitRef.current = true;
      fitToViewport(projection);
    }
    const observer = new ResizeObserver(() => {
      fitToViewport(projection);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [fitToViewport, projection, isExpanded]);

  const handleViewportPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (
      (e.target as HTMLElement).closest(
        '.farm-object-piece, .farm-landmark-piece, .farm-explorer-piece, .sysmap-edge-hit, .sysmap-link-modal, .farm-landmark-card, .farm-interior-overlay, .farm-dpad, .farm-quick-action-bar'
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
      if (Math.hypot(dx, dy) > 4) p.moved = true;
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
      const wasClick = !panDragRef.current.moved;
      panDragRef.current = null;
      // 탐험 모드에서 빈 타일을 가볍게 클릭하면 캐릭터가 그 위치까지 걸어갑니다!
      if (wasClick && exploreMode && toolMode === 'select') {
        const tile = clientToTileCoords(e.clientX, e.clientY);
        const path = findWalkPath(playerPos, tile, blockedWalkTiles);
        if (path.length > 0) setWalkQueue(path);
      }
    }
  };

  const handleViewportDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      (e.target as HTMLElement).closest(
        '.farm-object-piece, .farm-landmark-piece, .farm-explorer-piece, .sysmap-edge-hit, .sysmap-link-modal, .farm-landmark-card, .farm-interior-overlay, .farm-dpad, .farm-quick-action-bar'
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

    // 탐험 모드에서 오브젝트를 클릭하면 캐릭터가 그 앞까지 걸어감
    if (exploreMode) {
      const path = findWalkPath(
        playerPos,
        { col: assignment.col, row: assignment.row },
        blockedWalkTiles
      );
      if (path.length > 0) setWalkQueue(path);
    }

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
      fitToViewport(projection);
    } finally {
      setAutoLayouting(false);
    }
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.max(0.45, Math.min(2.0, Math.round((prev + delta) * 100) / 100)));
  };

  const connectStartAssignment = connectStartId
    ? assignmentById.get(connectStartId) ?? null
    : null;
  const hoveredTerrain = terrainGrid[hoverTile.row]?.[hoverTile.col] ?? 'meadow';

  const selectedPlacedAssignment = selectedId ? assignmentById.get(selectedId) ?? null : null;

  // 건물·공간 내부 뷰 데이터
  const interiorAssignment = interiorNodeId ? assignmentById.get(interiorNodeId) ?? null : null;
  const interiorConfig = interiorAssignment
    ? getInteriorSceneConfig(interiorAssignment.node.kind, interiorAssignment.terrain)
    : null;
  const interiorConnections = useMemo(() => {
    if (!interiorAssignment) return [];
    const results: { target: PlacedTileAssignment; kind: PlaceConnectionKind; label: string }[] = [];
    for (const conn of interiorAssignment.node.connections) {
      const target = assignmentById.get(conn.targetId);
      if (target) results.push({ target, kind: conn.kind, label: conn.label });
    }
    return results;
  }, [interiorAssignment, assignmentById]);

  const linkedLandmarkNode = useMemo(() => {
    if (!activeLandmark) return null;
    return allNodes.find((n) => n.title.trim() === activeLandmark.title) ?? null;
  }, [activeLandmark, allNodes]);

  const playerPixel = tileToPixel(playerPos.col, playerPos.row);

  return (
    <div className={`sysmap-shell farm-map-shell ${isExpanded ? 'is-expanded' : ''}`}>
      {/* 상단 농장 마을 HUD 바 */}
      <div className="sysmap-hud-bar farm-hud-bar">
        <div className="sysmap-hud-left">
          <span className="farm-status-pill">
            <Trees size={12} />
            농장 마을 맵
          </span>
          <span className="sysmap-count-summary">
            중앙: <strong>영수 · 세계수</strong> · 배치 {placedAssignments.length}개
          </span>
        </div>

        <div className="sysmap-zoom-group">
          <span className="sysmap-coord-readout">
            ({hoverTile.col + 1}, {hoverTile.row + 1}) · {FARM_TERRAIN_LABELS[hoveredTerrain]}
          </span>
          <button
            type="button"
            className="sysmap-icon-btn"
            onClick={() => handleZoom(-0.15)}
            aria-label="축소"
          >
            <ZoomOut size={14} />
          </button>
          <span className="sysmap-zoom-label">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="sysmap-icon-btn"
            onClick={() => handleZoom(0.15)}
            aria-label="확대"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            className="sysmap-icon-btn"
            onClick={() => fitToViewport(projection)}
            aria-label="한눈에 맞춤"
            title="한눈에 맞춤"
          >
            <Maximize2 size={13} />
          </button>
          <button
            type="button"
            className={`sysmap-tool-btn farm-expand-btn ${isExpanded ? 'is-active' : ''}`}
            onClick={onToggleExpand}
            title={isExpanded ? '기본 분할 보기로 돌아가기 (ESC)' : '농장 마을을 화면 가득 넓게 보기'}
          >
            {isExpanded ? <Minimize2 size={12} /> : <Expand size={12} />}
            {isExpanded ? '기본 보기' : '넓게 보기'}
          </button>
        </div>
      </div>

      {/* 도구 + 보기 모드 + 선택적 자동 배치 툴바 */}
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
            빈 땅 추가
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
            포털
          </button>
        </div>

        <div className="sysmap-tool-group">
          {/* 2.5D 쿼터뷰 전환 */}
          <button
            type="button"
            className={`sysmap-tool-btn is-quarter ${projection === 'quarter' ? 'is-active' : ''}`}
            onClick={() => {
              const next: FarmViewProjection = projection === 'topdown' ? 'quarter' : 'topdown';
              setProjection(next);
              window.setTimeout(() => fitToViewport(next), 30);
            }}
            title="평면 탑다운과 입체 2.5D 쿼터뷰 디오라마를 전환합니다"
          >
            <Box size={12} />
            {projection === 'quarter' ? '2.5D 쿼터뷰' : '탑다운'}
          </button>

          {/* 구역 팻말 표시 */}
          <button
            type="button"
            className={`sysmap-tool-btn is-signpost ${showSignposts ? 'is-active' : ''}`}
            onClick={() => setShowSignposts((prev) => !prev)}
            title="마을·농장·목장·호수 구역 팻말을 표시합니다"
          >
            <Signpost size={12} />
            구역 팻말
          </button>

          {/* 캐릭터 산책 탐험 모드 */}
          <button
            type="button"
            className={`sysmap-tool-btn is-explore ${exploreMode ? 'is-active' : ''}`}
            onClick={() => {
              setExploreMode((prev) => !prev);
              setWalkQueue([]);
            }}
            title="마을 안을 캐릭터로 걸어 다니며 건물 안으로 들어갈 수 있습니다 (WASD/방향키/클릭)"
          >
            <Footprints size={12} />
            캐릭터 산책
          </button>

          {/* 선택적 자동 배치 */}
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
            {autoLayouting ? '배치 중...' : `자동 배치 (${checkedIds.length})`}
          </button>
        </div>
      </div>

      {/* 선택적 자동 배치 패널 */}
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

      {/* 2D 탑다운 / 2.5D 쿼터뷰 농장 마을 뷰포트 */}
      <div
        ref={viewportRef}
        className={`sysmap-viewport farm-viewport is-proj-${projection} is-mode-${toolMode} ${
          isExpanded ? 'is-expanded' : ''
        }`}
        onPointerDown={handleViewportPointerDown}
        onPointerMove={handleViewportPointerMove}
        onPointerUp={handleViewportPointerUp}
        onDoubleClick={handleViewportDoubleClick}
      >
        <div
          className={`sysmap-world-stage farm-world-stage is-proj-${projection}`}
          style={{
            width: FARM_MAP_WIDTH,
            height: FARM_MAP_HEIGHT,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* 2.5D 쿼터뷰일 때 입체감을 주는 보드 래퍼 */}
          <div className={`farm-board-plane is-proj-${projection}`}>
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
                  const isWalkStep =
                    exploreMode && walkQueue.some((w) => w.col === c && w.row === r);
                  const checker = (c + r) % 2 === 1;

                  return (
                    <div
                      key={key}
                      data-tile-col={c}
                      data-tile-row={r}
                      className={`farm-tile is-terrain-${terrain} ${checker ? 'is-alt' : ''} ${
                        isHover && toolMode === 'place' && !isCenterLandmarkTile(c, r)
                          ? 'is-place-hover'
                          : ''
                      } ${isDragTarget ? 'is-drag-target' : ''} ${
                        isWalkStep ? 'is-walk-target' : ''
                      }`}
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

            {/* 3) 구역 팻말 레이어 */}
            {showSignposts &&
              FARM_ZONE_SIGNPOSTS.map((sign) => (
                <div
                  key={sign.id}
                  className={`farm-zone-signpost is-${sign.tone}`}
                  style={{
                    left: sign.col * FARM_TILE_SIZE + FARM_TILE_SIZE / 2,
                    top: sign.row * FARM_TILE_SIZE + FARM_TILE_SIZE / 2,
                  }}
                  aria-hidden="true"
                >
                  <span className="farm-sign-board">
                    <strong>{sign.label}</strong>
                    <small>{sign.sublabel}</small>
                  </span>
                  <span className="farm-sign-post" />
                </div>
              ))}

            {/* 4) 정중앙 3x3 영수 호수 한가운데 뿌리내린 세계수 */}
            <div
              className="farm-yeongsu-lake-ring"
              style={{
                left: FARM_CENTER_COL * FARM_TILE_SIZE + FARM_TILE_SIZE / 2,
                top: FARM_CENTER_ROW * FARM_TILE_SIZE + FARM_TILE_SIZE / 2,
              }}
              aria-hidden="true"
            />
            {(() => {
              const worldTreeLm = FARM_CENTER_LANDMARKS[0];
              const yeongsuLm = FARM_CENTER_LANDMARKS[1];
              const centerPos = tileToPixel(FARM_CENTER_COL, FARM_CENTER_ROW);
              const lakePlatePos = tileToPixel(yeongsuLm.col, yeongsuLm.row);
              return (
                <>
                  <button
                    type="button"
                    className={`farm-landmark-piece is-world_tree is-in-yeongsu ${
                      activeLandmark?.id === worldTreeLm.id ? 'is-selected' : ''
                    }`}
                    style={{ left: centerPos.x, top: centerPos.y }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveLandmark(worldTreeLm);
                    }}
                    title="세계수 — 영수 한가운데의 수호 대수"
                  >
                    <CenterWorldTreeInYeongsuSprite />
                    <span className="farm-landmark-plate">{worldTreeLm.title}</span>
                  </button>

                  <button
                    type="button"
                    className={`farm-landmark-piece is-yeongsu is-lake-label ${
                      activeLandmark?.id === yeongsuLm.id ? 'is-selected' : ''
                    }`}
                    style={{ left: lakePlatePos.x, top: lakePlatePos.y + 12 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveLandmark(yeongsuLm);
                    }}
                    title="영수 — 세계수를 감싸는 신성한 성수"
                  >
                    <span className="farm-landmark-plate">💧 {yeongsuLm.title}</span>
                  </button>
                </>
              );
            })()}

            {/* 5) 배치된 공간·동물·식물 오브젝트 레이어 */}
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
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onSelectNode(node);
                    setInteriorNodeId(node.id);
                  }}
                  title={`${node.title} (${SYSTEM_MAP_KIND_LABELS[node.kind]} · ${FARM_TERRAIN_LABELS[terrain]}) — 더블클릭으로 내부 들어가기`}
                >
                  <FarmObjectSprite kind={node.kind} terrain={terrain} />
                  <span className="farm-object-plate">{node.title}</span>
                </button>
              );
            })}

            {/* 6) 마을 안을 걸어 다니는 탐험 캐릭터 */}
            {exploreMode && (
              <div
                className="farm-explorer-piece"
                style={{ left: playerPixel.x, top: playerPixel.y }}
              >
                {nearbyTarget && (
                  <button
                    type="button"
                    className="farm-explorer-bubble"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (nearbyTarget.type === 'node') {
                        onSelectNode(nearbyTarget.assignment.node);
                        setInteriorNodeId(nearbyTarget.assignment.node.id);
                      } else {
                        setActiveLandmark(nearbyTarget.landmark);
                      }
                    }}
                  >
                    <DoorOpen size={11} />
                    {nearbyTarget.type === 'node'
                      ? `${nearbyTarget.assignment.node.title} 들어가기`
                      : `${nearbyTarget.landmark.title} 살펴보기`}
                  </button>
                )}
                <ExplorerCharacterSprite
                  facing={playerFacing}
                  walking={walkQueue.length > 0}
                />
              </div>
            )}
          </div>
        </div>

        {/* 선택된 항목 빠른 액션 바 (내부 들어가기 / 편집) */}
        {selectedPlacedAssignment && !interiorAssignment && (
          <div
            className="farm-quick-action-bar"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="farm-quick-action-info">
              <strong>{selectedPlacedAssignment.node.title}</strong>
              <span>
                {SYSTEM_MAP_KIND_LABELS[selectedPlacedAssignment.node.kind]} ·{' '}
                {FARM_TERRAIN_LABELS[selectedPlacedAssignment.terrain]}
              </span>
            </div>
            <div className="farm-quick-action-btns">
              <button
                type="button"
                className="btn btn-primary btn-xs"
                onClick={() => setInteriorNodeId(selectedPlacedAssignment.node.id)}
              >
                <DoorOpen size={12} />
                내부 들어가기
              </button>
              {isExpanded && (
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => {
                    onToggleExpand();
                    onEditNode(selectedPlacedAssignment.node);
                  }}
                >
                  <Pencil size={12} />
                  편집
                </button>
              )}
            </div>
          </div>
        )}

        {/* 탐험 모드 미니 방향패드 (모바일/마우스 조작 겸용) */}
        {exploreMode && !interiorAssignment && (
          <div
            className="farm-dpad"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="캐릭터 이동 패드"
          >
            <button
              type="button"
              className="farm-dpad-btn is-up"
              onClick={() => stepPlayer(0, -1)}
              aria-label="위로 이동"
            >
              <ArrowUp size={13} />
            </button>
            <button
              type="button"
              className="farm-dpad-btn is-left"
              onClick={() => stepPlayer(-1, 0)}
              aria-label="왼쪽으로 이동"
            >
              <ArrowLeft size={13} />
            </button>
            <span className="farm-dpad-center" title="WASD·방향키 또는 빈 타일 클릭으로 산책">
              <Compass size={12} />
            </span>
            <button
              type="button"
              className="farm-dpad-btn is-right"
              onClick={() => stepPlayer(1, 0)}
              aria-label="오른쪽으로 이동"
            >
              <ArrowRight size={13} />
            </button>
            <button
              type="button"
              className="farm-dpad-btn is-down"
              onClick={() => stepPlayer(0, 1)}
              aria-label="아래로 이동"
            >
              <ArrowDown size={13} />
            </button>
          </div>
        )}

        {/* 중앙 영수/세계수 클릭 안내 카드 */}
        {activeLandmark && !interiorAssignment && (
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
              <span>
                중앙 고정 타일 ({activeLandmark.col + 1}, {activeLandmark.row + 1})
              </span>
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

        {/* 아직 아무 항목도 배치되지 않았을 때 안내 */}
        {placedAssignments.length === 0 && !interiorAssignment && (
          <div className="farm-hint-banner">
            <span>
              상단 <strong>[배치 선택]</strong>에서 원하는 공간·동물·식물만 고른 뒤{' '}
              <strong>[자동 배치]</strong>를 눌러 보세요!
            </span>
          </div>
        )}

        {/* 건물·공간 내부 들어가기 오버레이 (스타듀 밸리풍 실내·장면 뷰) */}
        {interiorAssignment && interiorConfig && (
          <div
            className="farm-interior-overlay"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="farm-interior-card">
              <div className="farm-interior-head">
                <div className="farm-interior-title-group">
                  <span className="farm-interior-badge">{interiorConfig.roomTypeLabel}</span>
                  <h3>{interiorAssignment.node.title}</h3>
                  <span className="farm-interior-sub">
                    {SYSTEM_MAP_KIND_LABELS[interiorAssignment.node.kind]} · 지형:{' '}
                    {FARM_TERRAIN_LABELS[interiorAssignment.terrain]}
                  </span>
                </div>
                <div className="farm-interior-head-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs"
                    onClick={() => {
                      const targetNode = interiorAssignment.node;
                      setInteriorNodeId(null);
                      if (isExpanded) onToggleExpand();
                      onEditNode(targetNode);
                    }}
                  >
                    <Pencil size={12} />
                    편집
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-xs"
                    onClick={() => setInteriorNodeId(null)}
                  >
                    <LogOut size={12} />
                    밖으로 나가기
                  </button>
                </div>
              </div>

              {/* 테마별 스타듀 밸리풍 실내/장소 비주얼 */}
              <div className="farm-interior-stage">
                <InteriorRoomBackdrop theme={interiorConfig.theme} />
                <div className="farm-interior-visitor">
                  <ExplorerCharacterSprite facing="right" walking={false} />
                  <span className="farm-interior-ambient">{interiorConfig.ambientLine}</span>
                </div>
              </div>

              {/* 공간 설정 설명판 */}
              <div className="farm-interior-body">
                <p className="farm-interior-desc">
                  {interiorAssignment.node.description.trim()
                    ? interiorAssignment.node.description
                    : '아직 이 공간에 대한 상세 설명이 적혀 있지 않습니다. 우측 상단 [편집]을 눌러 분위기·설정·메모를 채워 보세요.'}
                </p>

                {interiorConnections.length > 0 && (
                  <div className="farm-interior-doors">
                    <span className="farm-interior-doors-label">연결된 곳으로 바로 이동:</span>
                    <div className="farm-interior-door-chips">
                      {interiorConnections.map(({ target, kind, label }) => (
                        <button
                          key={`${target.node.id}-${kind}`}
                          type="button"
                          className={`farm-door-chip is-${kind}`}
                          onClick={() => {
                            onSelectNode(target.node);
                            setInteriorNodeId(target.node.id);
                          }}
                        >
                          <DoorOpen size={12} />
                          {target.node.title}
                          {label ? ` (${label})` : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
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

      {/* 하단 지형 범례 + 조작 가이드 바 */}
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
          <i className="farm-swatch is-pasture" /> 목장
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-water" /> 물·수생
        </span>
        <span className="farm-legend-item">
          <i className="farm-swatch is-forest" /> 숲
        </span>
        {exploreMode && (
          <span className="farm-legend-tip">
            WASD/방향키·타일 클릭으로 산책 · 건물 더블클릭으로 들어가기
          </span>
        )}
      </div>
    </div>
  );
}
