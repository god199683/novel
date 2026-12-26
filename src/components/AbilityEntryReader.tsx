import { Pencil, Pin, Trash2 } from 'lucide-react';
import {
  ABILITY_ORIGIN_LABELS,
  ABILITY_TRIGGER_LABELS,
  type AbilityMeta,
} from '../lib/abilityUtils';
import type { NovelEntry } from '../types/novel';

interface AbilityEntryReaderProps {
  entry: NovelEntry;
  meta: AbilityMeta;
  description: string;
  formattedDate: string;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function AbilityEntryReader({
  entry,
  meta,
  description,
  formattedDate,
  onTogglePin,
  onEdit,
  onDelete,
}: AbilityEntryReaderProps) {
  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="pattern-badges-row">
            <span className={`ability-origin-badge is-${meta.origin}`}>
              {ABILITY_ORIGIN_LABELS[meta.origin]}
            </span>
            {meta.triggers.map((tr) => (
              <span key={tr} className={`ability-trigger-badge is-${tr}`}>
                {ABILITY_TRIGGER_LABELS[tr]}
              </span>
            ))}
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
          <div className="color-info-value">{ABILITY_ORIGIN_LABELS[meta.origin]}</div>
        </div>
        <div className="pattern-summary-card">
          <span className="color-info-label">발동 형태</span>
          <div className="color-info-value">
            {meta.triggers.map((t) => ABILITY_TRIGGER_LABELS[t]).join(' · ')}
          </div>
        </div>
      </div>

      <div className="entry-reader-body">
        {description.trim() ? (
          description
        ) : (
          <span className="entry-empty-text">
            아직 작성된 설명이 없습니다. 우측 상단 [편집]을 눌러 능력 설명을 적어 보세요.
          </span>
        )}
      </div>
    </article>
  );
}
