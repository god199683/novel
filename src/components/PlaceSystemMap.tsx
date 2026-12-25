import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Building2,
  Crosshair,
  Flag,
  GitBranch,
  Home,
  Maximize2,
  MousePointer2,
  PawPrint,
  Plus,
  Radio,
  Sparkles,
  Sprout,
  Trash2,
  Trees,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  SYSTEM_MAP_HEIGHT,
  SYSTEM_MAP_KIND_COLORS,
  SYSTEM_MAP_KIND_LABELS,
  SYSTEM_MAP_WIDTH,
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
  onPlaceUnplacedNode: (node: SystemMapNode, x: number, y: number) => Promise<void>;
  onAutoLayout: () => Promise<void>;
  onUpsertConnection: (
    fromId: string,
    toId: string,
    kind: PlaceConnectionKind,
    label: string
  ) => Promise<void>;
  onRemoveConnection: (fromId: string, toId: string) => Promise<void>;
}

function getMapNodeIcon(kind: SystemMapKind) {
  switch (kind) {
    case 'country':
      return Flag;
    case 'city':
      return Building2;
    case 'building':
      return Home;
    case 'nature':
      return Trees;
    case 'animal':
      return PawPrint;
    case 'plant':
      return Sprout;
  }
}

export function PlaceSystemMap({
  allNodes,
  selectedId,
  onSelectNode,
  onCreateAtPoint,
  onMoveNode,
  onPlaceUnplacedNode,
  onAutoLayout,
  onUpsertConnection,
  onRemoveConnection,
}: PlaceSystemMapProps) {
  const [toolMode, setToolMode] = useState<MapToolMode>('select');
  const [autoLayouting, setAutoLayouting] = useState(false);
  const [showAnimals, setShowAnimals] = useState(true);
  const [showPlants, setShowPlants] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [cursorCoords, setCursorCoords] = useState({ x: 500, y: 320 });

  const [draggingNode, setDraggingNode] = useState<{
    id: string;
    x: number;
    y: number;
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
    origX: number;
    origY: number;
  } | null>(null);

  const nodeMap = useMemo(() => {
    const map = new Map<string, SystemMapNode>();
    for (const n of allNodes) map.set(n.id, n);
    return map;
  }, [allNodes]);

  const animalCount = useMemo(
    () => allNodes.filter((n) => n.kind === 'animal').length,
    [allNodes]
  );
  const plantCount = useMemo(
    () => allNodes.filter((n) => n.kind === 'plant').length,
    [allNodes]
  );

  const visibleNodes = useMemo(
    () =>
      allNodes.filter((n) => {
        if (n.kind === 'animal' && !showAnimals) return false;
        if (n.kind === 'plant' && !showPlants) return false;
        return true;
      }),
    [allNodes, showAnimals, showPlants]
  );

  const placedNodes = useMemo(
    () => visibleNodes.filter((n) => n.hasPlaced),
    [visibleNodes]
  );
  const unplacedNodes = useMemo(
    () => visibleNodes.filter((n) => !n.hasPlaced),
    [visibleNodes]
  );

  const getEffectivePos = (node: SystemMapNode) => {
    if (draggingNode && draggingNode.id === node.id) {
      return { x: draggingNode.x, y: draggingNode.y };
    }
    return { x: node.x, y: node.y };
  };

  const visibleEdges = useMemo(() => {
    const placedSet = new Map<string, SystemMapNode>();
    for (const n of placedNodes) placedSet.set(n.id, n);

    const seen = new Set<string>();
    const edges: {
      key: string;
      from: SystemMapNode;
      to: SystemMapNode;
      kind: PlaceConnectionKind;
      label: string;
    }[] = [];

    for (const node of placedNodes) {
      for (const conn of node.connections) {
        const target = placedSet.get(conn.targetId);
        if (!target || target.id === node.id) continue;
        const pairKey = [node.id, target.id].sort().join('::');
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
    if ((e.target as HTMLElement).closest('.sysmap-marker, .sysmap-edge-hit, .sysmap-link-modal')) {
      return;
    }

    if (toolMode === 'place') {
      const pt = clientToMapCoords(e.clientX, e.clientY);
      onCreateAtPoint(pt);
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
      setDraggingNode({ id: drag.node.id, x: nx, y: ny, moved });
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
      if (latest && latest.id === drag.node.id && latest.moved) {
        await onMoveNode(drag.node, latest.x, latest.y);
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
    onCreateAtPoint(pt);
  };

  const handleMarkerPointerDown = (
    e: ReactPointerEvent<HTMLButtonElement>,
    node: SystemMapNode
  ) => {
    e.stopPropagation();
    if (e.button !== 0) return;

    if (toolMode === 'road' || toolMode === 'portal') {
      // 경로·포털 연결은 공간(place) 마커끼리 지원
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
      origX: node.x,
      origY: node.y,
    };
    setDraggingNode({ id: node.id, x: node.x, y: node.y, moved: false });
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
          <span className="sysmap-count-summary">배치됨 {placedNodes.length}개</span>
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

        <div className="sysmap-tool-group">
          <button
            type="button"
            className={`sysmap-tool-btn is-animal ${showAnimals ? 'is-active' : ''}`}
            onClick={() => setShowAnimals((prev) => !prev)}
            title="생명체 공간의 동물 표시"
          >
            <PawPrint size={12} />
            동물 {animalCount > 0 ? `(${animalCount})` : ''}
          </button>
          <button
            type="button"
            className={`sysmap-tool-btn is-plant ${showPlants ? 'is-active' : ''}`}
            onClick={() => setShowPlants((prev) => !prev)}
            title="생명체 공간의 식물 표시"
          >
            <Sprout size={12} />
            식물 {plantCount > 0 ? `(${plantCount})` : ''}
          </button>
          <button
            type="button"
            className="sysmap-tool-btn is-auto-layout"
            disabled={allNodes.length === 0 || autoLayouting}
            onClick={async () => {
              setAutoLayouting(true);
              try {
                await onAutoLayout();
                handleResetView();
              } finally {
                setAutoLayouting(false);
              }
            }}
            title="공간과 동물·식물 마커를 겹치지 않게 자동으로 깔끔히 배치합니다"
          >
            <Wand2 size={13} />
            {autoLayouting ? '배치 중...' : '자동 배치'}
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
              <strong>「{connectStartNode.title}」</strong>에서 연결할 대상 공간 마커를 클릭해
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
          {/* SVG 레이어: 레이더 링 + 경로/포털 선 */}
          <svg
            className="sysmap-svg-layer"
            width={SYSTEM_MAP_WIDTH}
            height={SYSTEM_MAP_HEIGHT}
            viewBox={`0 0 ${SYSTEM_MAP_WIDTH} ${SYSTEM_MAP_HEIGHT}`}
          >
            <g className="sysmap-radar-bg" pointerEvents="none">
              <circle cx="500" cy="320" r="140" />
              <circle cx="500" cy="320" r="270" />
              <line x1="500" y1="20" x2="500" y2="620" />
              <line x1="20" y1="320" x2="980" y2="320" />
            </g>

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
                      fromId: edge.from.id,
                      toId: edge.to.id,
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
            const Icon = getMapNodeIcon(node.kind);
            const color = SYSTEM_MAP_KIND_COLORS[node.kind];
            const isSelected = node.id === selectedId;
            const isConnectOrigin = node.id === connectStartId;

            return (
              <button
                key={node.id}
                type="button"
                className={`sysmap-marker ${node.source === 'creature' ? 'is-creature-marker' : ''} ${
                  isSelected ? 'is-selected' : ''
                } ${isConnectOrigin ? 'is-connect-origin' : ''}`}
                style={{
                  left: pos.x,
                  top: pos.y,
                  ['--marker-color' as string]: color,
                }}
                onPointerDown={(e) => handleMarkerPointerDown(e, node)}
                title={`${node.title} (${SYSTEM_MAP_KIND_LABELS[node.kind]})`}
              >
                <span className="sysmap-marker-pin">
                  <Icon size={15} strokeWidth={2.2} />
                </span>
                <span className="sysmap-marker-label">{node.title}</span>
              </button>
            );
          })}
        </div>

        {placedNodes.length === 0 && (
          <div className="sysmap-empty-overlay">
            <p>
              맵 빈 곳을 <strong>더블클릭</strong>하거나 상단 <strong>[자동 배치]</strong>로
              공간·동식물을 한 번에 배치해 보세요.
            </p>
          </div>
        )}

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
              {nodeMap.get(linkModal.fromId)?.title ?? '공간'} ↔{' '}
              {nodeMap.get(linkModal.toId)?.title ?? '공간'}
            </p>
            <div className="relation-seg-row is-two">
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

      {unplacedNodes.length > 0 && (
        <div className="sysmap-unplaced-tray">
          <span className="sysmap-unplaced-label">미배치 ({unplacedNodes.length}):</span>
          <div className="sysmap-unplaced-chips">
            {unplacedNodes.map((node, idx) => (
              <button
                key={node.id}
                type="button"
                className="mini-chip"
                onClick={() => {
                  const col = idx % 5;
                  const row = Math.floor(idx / 5);
                  const tx = 220 + col * 140;
                  const ty = 180 + row * 110;
                  onPlaceUnplacedNode(node, tx, ty);
                }}
                title="클릭하면 시스템 맵에 배치됩니다 (상단 [자동 배치]로 한 번에 배치 가능)"
              >
                + {node.title} ({SYSTEM_MAP_KIND_LABELS[node.kind]})
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
