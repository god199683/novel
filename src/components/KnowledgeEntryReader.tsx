import { ChevronRight, Pencil, Pin, Trash2 } from 'lucide-react';
import type { KnowledgeMeta } from '../lib/knowledgeUtils';
import type { NovelEntry } from '../types/novel';

interface KnowledgeEntryReaderProps {
  entry: NovelEntry;
  meta: KnowledgeMeta;
  summary: string;
  formattedDate: string;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function KnowledgeEntryReader({
  entry,
  meta,
  summary,
  formattedDate,
  onTogglePin,
  onEdit,
  onDelete,
}: KnowledgeEntryReaderProps) {
  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="knowledge-reader-crumb">
            <span className="knowledge-crumb-major">{meta.major}</span>
            <ChevronRight size={13} className="breadcrumb-sep" />
            <span className="knowledge-crumb-minor">{meta.minor}</span>
            <ChevronRight size={13} className="breadcrumb-sep" />
            <span className="knowledge-crumb-leaf">{entry.title}</span>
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

      <div className="knowledge-summary-card">
        <div className="knowledge-summary-path">
          {meta.major} - {meta.minor} - {entry.title}
        </div>
        <div className="knowledge-summary-body">
          {summary.trim() ? (
            summary
          ) : (
            <span className="entry-empty-text">
              아직 작성된 설명이 없습니다. 우측 상단 [편집]에서 설명을 추가하거나 자동 채우기를
              이용해 보세요.
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
