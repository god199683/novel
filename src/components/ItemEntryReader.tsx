import { Cpu, Pencil, Pin, Trash2 } from 'lucide-react';
import { isFoodOrDrinkCategory, isInteriorCategory, type ItemMeta } from '../lib/itemUtils';
import type { NovelEntry } from '../types/novel';

interface ItemEntryReaderProps {
  entry: NovelEntry;
  meta: ItemMeta | null;
  description: string;
  formattedDate: string;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function ItemEntryReader({
  entry,
  meta,
  description,
  formattedDate,
  onTogglePin,
  onEdit,
  onDelete,
}: ItemEntryReaderProps) {
  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
          <div className="pattern-badges-row">
            {meta && (
              <>
                <span className="ability-origin-badge is-unique">{meta.major}</span>
                {meta.minor && <span className="relation-bond-badge">{meta.minor}</span>}
                {meta.sub && <span className="pattern-class-badge">{meta.sub}</span>}
                {meta.isElectronic && (
                  <span className="ability-trigger-badge is-active item-electronic-badge">
                    <Cpu size={11} />
                    전자기기
                  </span>
                )}
                {meta.courses &&
                  meta.courses.map((course) => (
                    <span key={course} className="item-course-badge">
                      {course}
                    </span>
                  ))}
                {meta.rooms &&
                  meta.rooms.map((room) => (
                    <span key={room} className="item-room-badge">
                      {room}
                    </span>
                  ))}
              </>
            )}
          </div>
          <h2 className="entry-reader-title">
            {entry.title}
            {meta?.detail && <span className="relation-honorific-sub"> ({meta.detail})</span>}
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

      {meta && (
        <div className="relation-profile-grid">
          <div className="pattern-summary-card">
            <span className="color-info-label">대분류</span>
            <div className="relation-profile-value">{meta.major}</div>
          </div>
          <div className="pattern-summary-card">
            <span className="color-info-label">중분류</span>
            <div className={`relation-profile-value ${meta.minor ? '' : 'is-empty'}`}>
              {meta.minor || '-'}
            </div>
          </div>
          <div className="pattern-summary-card">
            <span className="color-info-label">소분류</span>
            <div className={`relation-profile-value ${meta.sub ? '' : 'is-empty'}`}>
              {meta.sub || '-'}
            </div>
          </div>
          <div className="pattern-summary-card">
            <span className="color-info-label">세부 사양</span>
            <div className={`relation-profile-value ${meta.detail ? '' : 'is-empty'}`}>
              {meta.detail || '-'}
            </div>
          </div>
          {((meta.courses && meta.courses.length > 0) ||
            isFoodOrDrinkCategory(meta.major, meta.minor)) && (
            <div className="pattern-summary-card">
              <span className="color-info-label">요리 분류</span>
              <div
                className={`relation-profile-value ${meta.courses && meta.courses.length > 0 ? '' : 'is-empty'}`}
              >
                {meta.courses && meta.courses.length > 0 ? meta.courses.join(' · ') : '-'}
              </div>
            </div>
          )}
          {((meta.rooms && meta.rooms.length > 0) ||
            isInteriorCategory(meta.major, meta.minor)) && (
            <div className="pattern-summary-card">
              <span className="color-info-label">공간 용도</span>
              <div
                className={`relation-profile-value ${meta.rooms && meta.rooms.length > 0 ? '' : 'is-empty'}`}
              >
                {meta.rooms && meta.rooms.length > 0 ? meta.rooms.join(' · ') : '-'}
              </div>
            </div>
          )}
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
