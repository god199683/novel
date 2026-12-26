import { Pencil, Pin, Trash2 } from 'lucide-react';
import { PATTERN_KIND_LABELS, type PatternMeta } from '../lib/patternUtils';
import type { NovelEntry } from '../types/novel';

interface PatternEntryReaderProps {
  entry: NovelEntry;
  meta: PatternMeta;
  formattedDate: string;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function PatternEntryReader({
  entry,
  meta,
  formattedDate,
  onTogglePin,
  onEdit,
  onDelete,
}: PatternEntryReaderProps) {
  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="pattern-badges-row">
            <span className={`pattern-kind-badge is-${meta.kind}`}>
              {PATTERN_KIND_LABELS[meta.kind]}
            </span>
            <span className="pattern-class-badge">{meta.classification}</span>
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

      <div className="pattern-summary-grid">
        <div className="pattern-summary-card">
          <span className="color-info-label">구분</span>
          <div className="color-info-value">{PATTERN_KIND_LABELS[meta.kind]}</div>
        </div>
        <div className="pattern-summary-card">
          <span className="color-info-label">분류</span>
          <div className="color-info-value">{meta.classification}</div>
        </div>
      </div>
    </article>
  );
}
