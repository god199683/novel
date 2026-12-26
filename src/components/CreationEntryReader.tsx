import { Pencil, Pin, Trash2 } from 'lucide-react';
import {
  CREATION_KIND_LABELS,
  CREATION_ORIGIN_LABELS,
  CREATION_USAGE_LABELS,
  type CreationMeta,
} from '../lib/creationUtils';
import type { NovelEntry } from '../types/novel';

interface CreationEntryReaderProps {
  entry: NovelEntry;
  meta: CreationMeta | null;
  description: string;
  formattedDate: string;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function CreationEntryReader({
  entry,
  meta,
  description,
  formattedDate,
  onTogglePin,
  onEdit,
  onDelete,
}: CreationEntryReaderProps) {
  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="pattern-badges-row">
            {meta && (
              <>
                <span className={`ability-origin-badge is-${meta.origin}`}>
                  {CREATION_ORIGIN_LABELS[meta.origin]}
                </span>
                <span className="relation-bond-badge">{CREATION_KIND_LABELS[meta.kind]}</span>
                {meta.usages.map((u) => (
                  <span key={u} className="pattern-class-badge">
                    {CREATION_USAGE_LABELS[u]}
                  </span>
                ))}
              </>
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

      {meta && (
        <div className="relation-profile-grid">
          <div className="pattern-summary-card">
            <span className="color-info-label">구분</span>
            <div className="relation-profile-value">{CREATION_ORIGIN_LABELS[meta.origin]}</div>
          </div>
          <div className="pattern-summary-card">
            <span className="color-info-label">종류</span>
            <div className="relation-profile-value">{CREATION_KIND_LABELS[meta.kind]}</div>
          </div>
          <div className="pattern-summary-card">
            <span className="color-info-label">용도</span>
            <div className="relation-profile-value">
              {meta.usages.map((u) => CREATION_USAGE_LABELS[u]).join(' · ')}
            </div>
          </div>
          <div className="pattern-summary-card">
            <span className="color-info-label">소유권</span>
            <div className={`relation-profile-value ${meta.ownership ? '' : 'is-empty'}`}>
              {meta.ownership || '-'}
            </div>
          </div>
        </div>
      )}

      <div className="entry-reader-body">
        {description.trim() ? (
          description
        ) : (
          <span className="entry-empty-text">
            아직 작성된 설명이 없습니다. 우측 상단 [편집]을 눌러 설명을 적어 보세요.
          </span>
        )}
      </div>
    </article>
  );
}
