import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowUpLeft,
  Building2,
  ChevronRight,
  Crosshair,
  GitBranch,
  Home,
  Layers,
  Maximize2,
  MousePointer2,
  Plus,
  Radio,
  ShieldCheck,
  Skull,
  Sparkles,
  Trash2,
  Trees,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getPlaceAncestors,
  PLACE_TYPE_COLORS,
  PLACE_TYPE_LABELS,
  SYSTEM_MAP_HEIGHT,
  SYSTEM_MAP_WIDTH,
  type PlaceConnectionKind,
  type PlaceEntryNode,
  type PlaceType,
} from '../lib/placeUtils';

type MapToolMode = 'select' | 'place' | 'road' | 'portal';

interface PlaceSystemMapProps {
  allNodes: PlaceEntryNode[];
  availableWorlds: string[];
  worldFilter: string;
  onWorldFilterChange: (world: string) => void;
  currentParentId: string | null;
  onChangeParentId: (parentId: string | null) => void;
  selectedId: string | null;
  onSelectPlace: (entryId: string) => void;
  onCreateAtPoint: (coords: { x: number; y: number; world: string; parentId: string | null }) => void;
  onMovePlace: (entryId: string, x: number, y: number) => Promise<void>;
  onPlaceUnplaced: (entryId: string, x: number, y: number) => Promise<void>;
  onUpsertConnection: (
    fromId: string,
    toId: string,
    kind: PlaceConnectionKind,
    label: string
  ) => Promise<void>;
  onRemoveConnection: (fromId: string, toId: string) => Promise<void>;
}

function getPlaceIcon(type: PlaceType) {
  switch (type) {
    case 'safe':
      return ShieldCheck;
    case 'city':
      return Building2;
    case 'building':
      return Home;
    case 'dungeon':
      return Skull;
    case 'dimension':
      return Sparkles;
    case 'nature':
      return Trees;
  }
}

export function PlaceSystemMap({
  allNodes,
  availableWorlds,
  worldFilter,
  onWorldFilterChange,
  currentParentId,
  onChangeParentId,
  selectedId,
  onSelectPlace,
  onCreateAtPoint,
  onMovePlace,
  onPlaceUnplaced,
  onUpsertConnection,
  onRemoveConnection,
}: PlaceSystemMapProps) {
  const [toolMode, setToolMode] = useState<MapToolMode>('select');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [cursorCoords, setCursorCoords] = useState({ x: 500, y: 320 });

  // 드래그 중인 마커 임시 위치 (60fps 부드러운 이동 후 드롭 시 저장)
  const [draggingNode, setDraggingNode] = useState<{
    id: string;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);

  // 연결 모드 시작 노드 및 라벨 편집 팝오버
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
    id: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const nodeMap = useMemo(() => {
    const map = new Map<string, PlaceEntryNode>();
    for (const n of allNodes) map.set(n.entry.id, n);
    return map;
  }, [allNodes]);

  // 각 공간의 하위 공간 개수 집계
  const childCountMap = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of allNodes) {
      if (n.meta.parentId) {
        counts.set(n.meta.parentId, (counts.get(n.meta.parentId) ?? 0) + 1);
      }
    }
    return counts;
  }, [allNodes]);

  const ancestors = useMemo(
    () => getPlaceAncestors(currentParentId, nodeMap),
    [currentParentId, nodeMap]
  );

  // 현재 계층(parentId) + 세계관 필터에 해당하는 노드
  const scopedNodes = useMemo(() => {
    return allNodes.filter((n) => {
      if (n.meta.parentId !== currentParentId) return false;
      if (currentParentId === null && worldFilter !== 'all') {
        return n.meta.world === worldFilter;
      }
      return true;
    });
  }, [allNodes, currentParentId, worldFilter]);

  const placedNodes = useMemo(
    () => scopedNodes.filter((n) => n.meta.hasPlaced),
    [scopedNodes]
  );
  const unplacedNodes = useMemo(
    () => scopedNodes.filter((n) => !n.meta.hasPlaced),
    [scopedNodes]
  );

  const getEffectivePos = (node: PlaceEntryNode) => {
    if (draggingNode && draggingNode.id === node.entry.id) {
      return { x: draggingNode.x, y: draggingNode.y };
    }
    return { x: node.meta.x, y: node.meta.y };
  };

  // 현재 화면에 보이는 배치된 노드들 간의 중복 제거된 연결선
  const visibleEdges = useMemo(() => {
    const placedSet = new Map<string, PlaceEntryNode>();
    for (const n of placedNodes) placedSet.set(n.entry.id, n);

    const seen = new Set<string>();
    const edges: {
      key: string;
      from: PlaceEntryNode;
      to: PlaceEntryNode;
      kind: PlaceConnectionKind;
      label: string;
    }[] = [];

    for (const node of placedNodes) {
      for (const conn of node.meta.connections) {
        const target = placedSet.get(conn.targetId);
        if (!target || target.entry.id === node.entry.id) continue;
        const pairKey = [node.entry.id, target.entry.id].sort().join('::');
        if (seen.has(pairKey)) continue;
        seen.add(pairKey);
        edges.push({
          key: pairKey,
          from: node,
          to: target,
          kind: conn.kind,
          label: conn.label,
        });
      }
    }
    return edges;
  }, [placedNodes]);

  const clientToMapCoords = (clientX: number, clientY: number) => {
    const el = viewportRef.current;
    if (!el) return { x: 500, y: 320 };
    const rect = el.getBoundingClientRect();
    const relX = (clientX - rect.left - pan.x) / zoom;
    const relY = (clientY - rect.top - pan.y) / zoom;
    const clampedX = Math.max(24, Math.min(SYSTEM_MAP_WIDTH - 24, relX));
    const clampedY = Math.max(24, Math.min(SYSTEM_MAP_HEIGHT - 24, relY));
    return { x: Math.round(clampedX), y: Math.round(clampedY) };
  };

  const handleViewportPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // 마커나 버튼 위 클릭은 무시
    if ((e.target as HTMLElement).closest('.sysmap-marker, .sysmap-edge-hit, .sysmap-link-modal')) {
      return;
    }

    if (toolMode === 'place') {
      const pt = clientToMapCoords(e.clientX, e.clientY);
      const currentParentWorld = currentParentId
        ? nodeMap.get(currentParentId)?.meta.world ?? ''
        : worldFilter === 'all'
          ? ''
          : worldFilter;
      onCreateAtPoint({
        x: pt.x,
        y: pt.y,
        world: currentParentWorld,
        parentId: currentParentId,
      });
      setToolMode('select');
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
    const pt = clientToMapCoords(e.clientX, e.clientY);
    setCursorCoords(pt);

    if (markerDragRef.current && markerDragRef.current.pointerId === e.pointerId) {
      const drag = markerDragRef.current;
      const dx = (e.clientX - drag.startClientX) / zoom;
      const dy = (e.clientY - drag.startClientY) / zoom;
      const moved = Math.hypot(dx, dy) > 3;
      const nx = Math.max(24, Math.min(SYSTEM_MAP_WIDTH - 24, Math.round(drag.origX + dx)));
      const ny = Math.max(24, Math.min(SYSTEM_MAP_HEIGHT - 24, Math.round(drag.origY + dy)));
      setDraggingNode({ id: drag.id, x: nx, y: ny, moved });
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
      if (latest && latest.id === drag.id && latest.moved) {
        await onMovePlace(drag.id, latest.x, latest.y);
      }
      return;
    }

    if (panDragRef.current && panDragRef.current.pointerId === e.pointerId) {
      panDragRef.current = null;
    }
  };

  const handleViewportDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.sysmap-marker, .sysmap-edge-hit, .sysmap-link-modal')) {
      return;
    }
    const pt = clientToMapCoords(e.clientX, e.clientY);
    const currentParentWorld = currentParentId
      ? nodeMap.get(currentParentId)?.meta.world ?? ''
      : worldFilter === 'all'
        ? ''
        : worldFilter;
    onCreateAtPoint({
      x: pt.x,
      y: pt.y,
      world: currentParentWorld,
      parentId: currentParentId,
    });
  };

  const handleMarkerPointerDown = (
    e: ReactPointerEvent<HTMLButtonElement>,
    node: PlaceEntryNode
  ) => {
    e.stopPropagation();
    if (e.button !== 0) return;

    if (toolMode === 'road' || toolMode === 'portal') {
      if (!connectStartId) {
        setConnectStartId(node.entry.id);
      } else if (connectStartId === node.entry.id) {
        setConnectStartId(null);
      } else {
        setLinkModal({
          fromId: connectStartId,
          toId: node.entry.id,
          kind: toolMode,
          label: '',
          isExisting: false,
        });
        setConnectStartId(null);
      }
      return;
    }

    onSelectPlace(node.entry.id);
    if (viewportRef.current) {
      viewportRef.current.setPointerCapture(e.pointerId);
    }
    markerDragRef.current = {
      id: node.entry.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: node.meta.x,
      origY: node.meta.y,
    };
    setDraggingNode({ id: node.entry.id, x: node.meta.x, y: node.meta.y, moved: false });
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.max(0.5, Math.min(2.2, Math.round((prev + delta) * 10) / 10)));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const connectStartNode = connectStartId ? nodeMap.get(connectStartId) ?? null : null;

  return (
    <div className="sysmap-shell">
      {/* 상단 시스템 HUD 헤더 바 */}
      <div className="sysmap-hud-bar">
        <div className="sysmap-hud-left">
          <span className="sysmap-status-pill">
            <Radio size={12} className="sysmap-pulse-icon" />
            SYSTEM MAP
          </span>

          {/* 상위/하위 계층 브레드크럼 */}
          <div className="sysmap-breadcrumb">
            <button
              type="button"
              className={`sysmap-crumb-btn ${currentParentId === null ? 'is-current' : ''}`}
              onClick={() => onChangeParentId(null)}
            >
              전체 맵
            </button>
            {ancestors.map((anc) => (
              <span key={anc.entry.id} className="sysmap-crumb-item">
                <ChevronRight size={12} />
                <button
                  type="button"
                  className={`sysmap-crumb-btn ${
                    anc.entry.id === currentParentId ? 'is-current' : ''
                  }`}
                  onClick={() => onChangeParentId(anc.entry.id)}
                >
                  {anc.entry.title}
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="sysmap-hud-right">
          {currentParentId !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => {
                const parentOfCurr = nodeMap.get(currentParentId)?.meta.parentId ?? null;
                onChangeParentId(parentOfCurr);
              }}
            >
              <ArrowUpLeft size={13} />
              상위 맵
            </button>
          )}

          {currentParentId === null && availableWorlds.length > 0 && (
            <select
              className="select-input sysmap-world-select"
              value={worldFilter}
              onChange={(e) => onWorldFilterChange(e.target.value)}
              aria-label="세계관별 맵 필터"
            >
              <option value="all">모든 세계관</option>
              {availableWorlds.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* HUD 도구 툴바 */}
      <div className="sysmap-toolbar">
        <div className="sysmap-tool-group" role="group" aria-label="맵 편집 도구">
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
            새 공간 찍기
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
            경로 연결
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

        <div className="sysmap-zoom-group">
          <span className="sysmap-coord-readout">
            <Crosshair size={11} /> X {cursorCoords.x} · Y {cursorCoords.y}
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

      {/* 모드 안내 배너 */}
      {toolMode !== 'select' && (
        <div className="sysmap-mode-banner">
          {toolMode === 'place' ? (
            <span>맵의 원하는 위치를 클릭하면 그 좌표에 새 공간을 바로 추가합니다.</span>
          ) : connectStartNode ? (
            <span>
              <strong>「{connectStartNode.entry.title}」</strong>에서 연결할 대상 공간 마커를 클릭해
              주세요.
            </span>
          ) : (
            <span>
              {toolMode === 'portal' ? '포털(점선)' : '이동 경로(실선)'}로 연결할{' '}
              <strong>첫 번째 공간 마커</strong>를 클릭해 주세요.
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

      {/* 인터랙티브 시스템 맵 뷰포트 */}
      <div
        ref={viewportRef}
        className={`sysmap-viewport is-mode-${toolMode}`}
        onPointerDown={handleViewportPointerDown}
        onPointerMove={handleViewportPointerMove}
        onPointerUp={handleViewportPointerUp}
        onDoubleClick={handleViewportDoubleClick}
      >
        {/* HUD 모서리 프레임 장식 */}
        <span className="sysmap-corner is-tl" aria-hidden="true" />
        <span className="sysmap-corner is-tr" aria-hidden="true" />
        <span className="sysmap-corner is-bl" aria-hidden="true" />
        <span className="sysmap-corner is-br" aria-hidden="true" />

        <div
          className="sysmap-world-stage"
          style={{
            width: SYSTEM_MAP_WIDTH,
            height: SYSTEM_MAP_HEIGHT,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* SVG 레이어: 레이더 링 + 영역(결계) + 경로/포털 선 */}
          <svg
            className="sysmap-svg-layer"
            width={SYSTEM_MAP_WIDTH}
            height={SYSTEM_MAP_HEIGHT}
            viewBox={`0 0 ${SYSTEM_MAP_WIDTH} ${SYSTEM_MAP_HEIGHT}`}
          >
            {/* 은은한 시스템 레이더 배경 원 */}
            <g className="sysmap-radar-bg" pointerEvents="none">
              <circle cx="500" cy="320" r="140" />
              <circle cx="500" cy="320" r="270" />
              <line x1="500" y1="20" x2="500" y2="620" />
              <line x1="20" y1="320" x2="980" y2="320" />
            </g>

            {/* 영역(결계/영지/위험구역) 반투명 원 */}
            {placedNodes
              .filter((n) => n.meta.zoneRadius > 0)
              .map((node) => {
                const pos = getEffectivePos(node);
                const color = PLACE_TYPE_COLORS[node.meta.placeType];
                return (
                  <g key={`zone-${node.entry.id}`} pointerEvents="none">
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={node.meta.zoneRadius}
                      fill={color}
                      fillOpacity={0.09}
                      stroke={color}
                      strokeOpacity={0.45}
                      strokeWidth={1.5}
                      strokeDasharray="6 5"
                    />
                    {node.meta.zoneLabel && (
                      <text
                        x={pos.x}
                        y={pos.y - node.meta.zoneRadius + 16}
                        textAnchor="middle"
                        fill={color}
                        fontSize="11"
                        fontWeight="700"
                        opacity="0.85"
                      >
                        {node.meta.zoneLabel}
                      </text>
                    )}
                  </g>
                );
              })}

            {/* 연결선: 경로(실선) / 포털(점선) */}
            {visibleEdges.map((edge) => {
              const p1 = getEffectivePos(edge.from);
              const p2 = getEffectivePos(edge.to);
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
                      fromId: edge.from.entry.id,
                      toId: edge.to.entry.id,
                      kind: edge.kind,
                      label: edge.label,
                      isExisting: true,
                    });
                  }}
                >
                  {/* 클릭 영역 확보용 투명 굵은 선 */}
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
                    className={isPortal ? 'sysmap-edge-portal' : 'sysmap-edge-road'}
                  />
                  {edge.label && (
                    <g transform={`translate(${mx}, ${my})`}>
                      <rect
                        x={-Math.max(26, edge.label.length * 5.6 + 12)}
                        y={-11}
                        width={Math.max(52, edge.label.length * 11.2 + 24)}
                        height={22}
                        rx={11}
                        fill="#ffffff"
                        stroke={isPortal ? '#8c66ff' : '#5aa9f0'}
                        strokeWidth={1.2}
                      />
                      <text
                        x={0}
                        y={4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill={isPortal ? '#673ab7' : '#1a6bb8'}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* 연결 모드 중 마우스 미리보기 선 */}
            {connectStartNode && (toolMode === 'road' || toolMode === 'portal') && (
              <line
                x1={getEffectivePos(connectStartNode).x}
                y1={getEffectivePos(connectStartNode).y}
                x2={cursorCoords.x}
                y2={cursorCoords.y}
                stroke={toolMode === 'portal' ? '#7c4dff' : '#2a8ee8'}
                strokeWidth={2}
                strokeDasharray="5 5"
                pointerEvents="none"
              />
            )}
          </svg>

          {/* 마커(핀) 레이어 */}
          {placedNodes.map((node) => {
            const pos = getEffectivePos(node);
            const Icon = getPlaceIcon(node.meta.placeType);
            const color = PLACE_TYPE_COLORS[node.meta.placeType];
            const isSelected = node.entry.id === selectedId;
            const isConnectOrigin = node.entry.id === connectStartId;
            const subCount = childCountMap.get(node.entry.id) ?? 0;

            return (
              <button
                key={node.entry.id}
                type="button"
                className={`sysmap-marker ${isSelected ? 'is-selected' : ''} ${
                  isConnectOrigin ? 'is-connect-origin' : ''
                }`}
                style={{
                  left: pos.x,
                  top: pos.y,
                  ['--marker-color' as string]: color,
                }}
                onPointerDown={(e) => handleMarkerPointerDown(e, node)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onChangeParentId(node.entry.id);
                }}
                title={`${node.entry.title} (${PLACE_TYPE_LABELS[node.meta.placeType]}) · 더블클릭 시 하위 맵 이동`}
              >
                <span className="sysmap-marker-pin">
                  <Icon size={15} strokeWidth={2.2} />
                  {subCount > 0 && (
                    <span className="sysmap-sub-badge" title={`하위 공간 ${subCount}개`}>
                      <Layers size={9} />
                      {subCount}
                    </span>
                  )}
                </span>
                <span className="sysmap-marker-label">{node.entry.title}</span>
              </button>
            );
          })}
        </div>

        {/* 배치된 공간이 없을 때 가이드 */}
        {placedNodes.length === 0 && (
          <div className="sysmap-empty-overlay">
            <p>
              맵 빈 곳을 <strong>더블클릭</strong>하거나 상단 <strong>[새 공간 찍기]</strong>로
              장소를 배치해 보세요.
            </p>
          </div>
        )}

        {/* 경로/포털 연결 라벨 모달 */}
        {linkModal && (
          <div
            className="sysmap-link-modal"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="sysmap-link-modal-head">
              <strong>
                {linkModal.kind === 'portal' ? '포털 연결 설정' : '이동 경로 설정'}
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
              {nodeMap.get(linkModal.fromId)?.entry.title ?? '공간'} ↔{' '}
              {nodeMap.get(linkModal.toId)?.entry.title ?? '공간'}
            </p>
            <div className="relation-seg-row is-four" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <button
                type="button"
                className={`relation-seg-btn ${linkModal.kind === 'road' ? 'is-active' : ''}`}
                onClick={() => setLinkModal({ ...linkModal, kind: 'road' })}
              >
                이동 경로 (실선)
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

      {/* 미배치 공간 트레이 (기존 텍스트 공간 항목을 클릭 한 번에 맵에 올리기) */}
      {unplacedNodes.length > 0 && (
        <div className="sysmap-unplaced-tray">
          <span className="sysmap-unplaced-label">미배치 공간 ({unplacedNodes.length}):</span>
          <div className="sysmap-unplaced-chips">
            {unplacedNodes.map((node, idx) => (
              <button
                key={node.entry.id}
                type="button"
                className="mini-chip"
                onClick={() => {
                  const col = idx % 5;
                  const row = Math.floor(idx / 5);
                  const tx = 220 + col * 140;
                  const ty = 180 + row * 110;
                  onPlaceUnplaced(node.entry.id, tx, ty);
                }}
                title="클릭하면 시스템 맵에 마커로 배치됩니다"
              >
                + {node.entry.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
