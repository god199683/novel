import { Compass, Pencil, Pin, Trash2 } from 'lucide-react';
import {
  AFFINITY_LABELS,
  BOND_LABELS,
  GENDER_LABELS,
  SPECIES_LABELS,
  type RelationMeta,
} from '../lib/relationUtils';
import type { NovelEntry } from '../types/novel';

interface RelationEntryReaderProps {
  entry: NovelEntry;
  meta: RelationMeta;
  formattedDate: string;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function RelationEntryReader({
  entry,
  meta,
  formattedDate,
  onTogglePin,
  onEdit,
  onDelete,
}: RelationEntryReaderProps) {
  const profileItems = [
    { label: '성', value: meta.surname },
    { label: '호칭', value: meta.honorific },
    { label: '생년월일', value: meta.birthdate },
    { label: '직업', value: meta.occupation },
    { label: '지팡이', value: meta.wand },
    { label: '꽃과 보석', value: meta.flowerAndGem },
    { label: '애니마구스', value: meta.animagus },
  ];

  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="pattern-badges-row">
            <span className={`affinity-badge is-${meta.affinity}`}>
              호감도 · {AFFINITY_LABELS[meta.affinity]}
            </span>
            <span className="relation-bond-badge">{BOND_LABELS[meta.bond]}</span>
            <span className="pattern-class-badge">{SPECIES_LABELS[meta.species]}</span>
            {meta.gender && (
              <span className="pattern-class-badge">{GENDER_LABELS[meta.gender]}</span>
            )}
            {meta.surname && (
              <span className="pattern-class-badge">성 · {meta.surname}</span>
            )}
          </div>
          <h2 className="entry-reader-title">
            {entry.title}
            {meta.honorific && <span className="relation-honorific-sub"> ({meta.honorific})</span>}
          </h2>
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

      {/* 소속 세계관 */}
      {meta.worlds.length > 0 && (
        <div className="relation-worlds-row">
          <span className="relation-worlds-label">
            <Compass size={13} /> 세계관
          </span>
          <div className="relation-worlds-chips">
            {meta.worlds.map((worldName) => (
              <span key={worldName} className="relation-world-tag">
                {worldName}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 프로필 정보 카드 그리드 */}
      <div className="relation-profile-grid">
        {profileItems.map(({ label, value }) => (
          <div key={label} className="pattern-summary-card">
            <span className="color-info-label">{label}</span>
            <div className={`relation-profile-value ${value ? '' : 'is-empty'}`}>
              {value || '-'}
            </div>
          </div>
        ))}
      </div>

      {/* 성격 */}
      <div className="relation-personality-box">
        <span className="color-info-label">성격</span>
        <div className="relation-personality-body">
          {meta.personality ? (
            meta.personality
          ) : (
            <span className="entry-empty-text">작성된 성격 설명이 없습니다.</span>
          )}
        </div>
      </div>
    </article>
  );
}
