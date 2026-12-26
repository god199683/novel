import { Crosshair, GitBranch, Pencil, Pin, Trash2 } from 'lucide-react';
import {
  PLACE_TYPE_LABELS,
  type PlaceEntryNode,
  type PlaceMeta,
} from '../lib/placeUtils';
import {
  FARM_TERRAIN_LABELS,
  inferTerrainForNode,
  pixelToTile,
} from '../lib/farmMapUtils';
import type { NovelEntry } from '../types/novel';

interface PlaceEntryReaderProps {
  entry: NovelEntry;
  meta: PlaceMeta;
  description: string;
  formattedDate: string;
  connectedNodes: { node: PlaceEntryNode; kind: 'road' | 'portal'; label: string }[];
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
  connectedNodes,
  onSelectPlace,
  onTogglePin,
  onEdit,
  onDelete,
}: PlaceEntryReaderProps) {
  const tile = pixelToTile(meta.x, meta.y);
  const terrain = inferTerrainForNode({
    title: entry.title,
    description,
    kind: meta.placeType,
  });

  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="pattern-badges-row">
            <span className={`place-type-badge is-${meta.placeType}`}>
              {PLACE_TYPE_LABELS[meta.placeType]}
            </span>
            <span className="pattern-class-badge">
              지형: {FARM_TERRAIN_LABELS[terrain]}
            </span>
            {meta.hasPlaced && (
              <span className="pattern-class-badge">
                <Crosshair size={11} /> 타일 ({tile.col + 1}, {tile.row + 1})
              </span>
            )}
          </div>
          <h2 className="entry-reader-title">{entry.title}</h2>
          <span className="entry-reader-meta">마지막 수정: {formattedDate}</span>
        </div>
        <div className="entry-reader-actions">
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${entry.is_pinned ? 'is-pinned-btn' : ''}`}
            onClick={() => onTogglePin(entry)}
          >
            <Pin size={14} />
            {entry.is_pinned ? '고정됨' : '상단 고정'}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(entry)}
            title="편집 (Alt+E)"
          >
            <Pencil size={14} />
            편집
            <kbd className="btn-kbd-hint">Alt+E</kbd>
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
