import { Pencil, Pin, Trash2 } from 'lucide-react';
import {
  CREATURE_KIND_LABELS,
  CREATURE_REALM_LABELS,
  formatCreatureHabitatLabel,
  getCreatureHabitatComboKey,
  getMetaHabitats,
  type CreatureMeta,
} from '../lib/creatureUtils';
import type { NovelEntry } from '../types/novel';

interface CreatureEntryReaderProps {
  entry: NovelEntry;
  meta: CreatureMeta | null;
  description: string;
  formattedDate: string;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function CreatureEntryReader({
  entry,
  meta,
  description,
  formattedDate,
  onTogglePin,
  onEdit,
  onDelete,
}: CreatureEntryReaderProps) {
  const realm = meta?.realm ?? 'real';
  const habitats = getMetaHabitats(meta);
  const habitatKey = getCreatureHabitatComboKey(habitats);
  const habitatLabel = formatCreatureHabitatLabel(habitats);

  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="pattern-badges-row">
            <span className={`pattern-kind-badge is-${meta?.kind === 'plant' ? 'pattern' : 'shape'}`}>
              {meta ? CREATURE_KIND_LABELS[meta.kind] : '미분류'}
            </span>
            {meta && (
              <>
                <span className={`creature-realm-badge is-${realm}`}>
                  {CREATURE_REALM_LABELS[realm]}
                </span>
                <span className={`creature-habitat-badge is-${habitatKey}`}>
                  {habitatLabel}
                </span>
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

      <div className="entry-reader-body">
        {description.trim() ? (
          description
        ) : (
          <span className="entry-empty-text">
            아직 작성된 설명이 없습니다. 우측 상단 [편집]을 눌러 자동 채우기나 직접 설명을 적어
            보세요.
          </span>
        )}
      </div>
    </article>
  );
}
