import {
  Compass,
  Crosshair,
  FolderTree,
  GitBranch,
  Layers,
  Pencil,
  Pin,
  Trash2,
} from 'lucide-react';
import {
  PLACE_TYPE_LABELS,
  type PlaceEntryNode,
  type PlaceMeta,
} from '../lib/placeUtils';
import type { NovelEntry } from '../types/novel';

interface PlaceEntryReaderProps {
  entry: NovelEntry;
  meta: PlaceMeta;
  description: string;
  formattedDate: string;
  parentNode: PlaceEntryNode | null;
  childNodes: PlaceEntryNode[];
  connectedNodes: { node: PlaceEntryNode; kind: 'road' | 'portal'; label: string }[];
  onOpenSubMap: (entryId: string) => void;
  onSelectPlace: (entry: NovelEntry) => void;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function PlaceEntryReader({
  entry,
  meta,
  description,
  formattedDate,
  parentNode,
  childNodes,
  connectedNodes,
  onOpenSubMap,
  onSelectPlace,
  onTogglePin,
  onEdit,
  onDelete,
}: PlaceEntryReaderProps) {
  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="pattern-badges-row">
            <span className={`place-type-badge is-${meta.placeType}`}>
              {PLACE_TYPE_LABELS[meta.placeType]}
            </span>
            {meta.world && (
              <span className="relation-world-tag">
                <Compass size={11} /> {meta.world}
              </span>
            )}
            {meta.hasPlaced && (
              <span className="pattern-class-badge">
                <Crosshair size={11} /> X {Math.round(meta.x)} · Y {Math.round(meta.y)}
              </span>
            )}
          </div>
          <h2 className="entry-reader-title">{entry.title}</h2>
          <span className="entry-reader-meta">마지막 수정: {formattedDate}</span>
        </div>
        <div className="entry-reader-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onOpenSubMap(entry.id)}
          >
            <Layers size={14} />
            하위 맵 ({childNodes.length})
          </button>
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${entry.is_pinned ? 'is-pinned-btn' : ''}`}
            onClick={() => onTogglePin(entry)}
          >
            <Pin size={14} />
            {entry.is_pinned ? '고정됨' : '상단 고정'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(entry)}>
            <Pencil size={14} />
            편집
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm is-danger-text"
            onClick={() => onDelete(entry)}
          >
            <Trash2 size={14} />
            삭제
          </button>
        </div>
      </div>

      {/* 상위 공간 / 영역 요약 */}
      {(parentNode || meta.zoneRadius > 0) && (
        <div className="relation-profile-grid">
          {parentNode && (
            <div className="pattern-summary-card">
              <span className="color-info-label">상위 공간</span>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onSelectPlace(parentNode.entry)}
              >
                <FolderTree size={13} /> {parentNode.entry.title}
              </button>
            </div>
          )}
          {meta.zoneRadius > 0 && (
            <div className="pattern-summary-card">
              <span className="color-info-label">영역(결계·범위)</span>
              <div className="relation-profile-value">
                {meta.zoneLabel || '표시 영역'} (반경 {meta.zoneRadius})
              </div>
            </div>
          )}
        </div>
      )}

      {/* 연결된 경로 / 포털 */}
      {connectedNodes.length > 0 && (
        <div className="relation-worlds-row">
          <span className="relation-worlds-label">
            <GitBranch size={13} /> 연결 경로
          </span>
          <div className="relation-worlds-chips">
            {connectedNodes.map(({ node, kind, label }) => (
              <button
                key={`${node.entry.id}-${kind}`}
                type="button"
                className={`mini-chip place-link-chip is-${kind}`}
                onClick={() => onSelectPlace(node.entry)}
              >
                {kind === 'portal' ? '포털' : '경로'} · {node.entry.title}
                {label ? ` (${label})` : ''}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 내부 하위 공간 */}
      {childNodes.length > 0 && (
        <div className="relation-worlds-row">
          <span className="relation-worlds-label">
            <Layers size={13} /> 내부 공간
          </span>
          <div className="relation-worlds-chips">
            {childNodes.map((child) => (
              <button
                key={child.entry.id}
                type="button"
                className="mini-chip"
                onClick={() => onSelectPlace(child.entry)}
              >
                {child.entry.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="entry-reader-body">
        {description.trim() ? (
          description
        ) : (
          <span className="entry-empty-text">
            아직 작성된 공간 설명이 없습니다. 우측 상단 [편집]을 눌러 설명을 적어 보세요.
          </span>
        )}
      </div>
    </article>
  );
}
