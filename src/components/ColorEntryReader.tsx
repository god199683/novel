import { useState } from 'react';
import { Check, Copy, Pencil, Pin, Trash2 } from 'lucide-react';
import { getContrastTextColor, type ColorMeta } from '../lib/colorUtils';
import type { NovelEntry } from '../types/novel';

interface ColorEntryReaderProps {
  entry: NovelEntry;
  meta: ColorMeta;
  memo: string;
  formattedDate: string;
  onTogglePin: (entry: NovelEntry) => void;
  onEdit: (entry: NovelEntry) => void;
  onDelete: (entry: NovelEntry) => void;
}

export function ColorEntryReader({
  entry,
  meta,
  memo,
  formattedDate,
  onTogglePin,
  onEdit,
  onDelete,
}: ColorEntryReaderProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const contrastText = getContrastTextColor(meta.hex);

  const handleCopy = async (key: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    } catch {
      // 클립보드 권한 미지원 환경 무시
    }
  };

  const infoCards = [
    { key: 'ko', label: '한글 이름', value: meta.ko || entry.title },
    { key: 'en', label: '영어 이름', value: meta.en || '-' },
    { key: 'hex', label: 'HEX', value: meta.hex },
    { key: 'rgb', label: 'RGB', value: meta.rgb },
  ];

  return (
    <article className="entry-reader">
      <div className="entry-reader-head">
        <div>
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

      {/* 색상 견본 배너 */}
      <div
        className="color-reader-swatch"
        style={{ backgroundColor: meta.hex, color: contrastText }}
      >
        <div className="color-swatch-title">{meta.ko || entry.title}</div>
        <div className="color-swatch-sub">
          {meta.en} · {meta.hex}
        </div>
      </div>

      {/* 클릭해서 복사할 수 있는 4개 색상 정보 카드 */}
      <div className="color-info-grid">
        {infoCards.map(({ key, label, value }) => {
          const isCopied = copiedKey === key;
          return (
            <button
              key={key}
              type="button"
              className="color-info-card"
              onClick={() => handleCopy(key, value)}
              title="클릭하여 복사"
            >
              <div className="color-info-top">
                <span className="color-info-label">{label}</span>
                {isCopied ? (
                  <span className="copied-tag">
                    <Check size={12} /> 복사됨
                  </span>
                ) : (
                  <Copy size={13} className="copy-icon" />
                )}
              </div>
              <div className="color-info-value">{value}</div>
            </button>
          );
        })}
      </div>

      <div className="entry-reader-body">
        {memo.trim() ? (
          memo
        ) : (
          <span className="entry-empty-text">
            작성된 메모가 없습니다. 우측 상단 [편집]을 눌러 색의 의미나 설정을 적어 보세요.
          </span>
        )}
      </div>
    </article>
  );
}
