import { useEffect, useState, type FormEvent } from 'react';
import { X, Check } from 'lucide-react';
import {
  COVER_PALETTE,
  GENRE_PRESETS,
  STATUS_META,
  type NovelSpace,
  type NovelSpaceInput,
  type NovelStatus,
} from '../types/novel';

interface SpaceModalProps {
  open: boolean;
  editingSpace: NovelSpace | null;
  onClose: () => void;
  onSubmit: (input: NovelSpaceInput) => Promise<void>;
}

const STATUS_ORDER: NovelStatus[] = ['planning', 'writing', 'completed', 'archived'];

export function SpaceModal({ open, editingSpace, onClose, onSubmit }: SpaceModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState<NovelStatus>('planning');
  const [tagsRaw, setTagsRaw] = useState('');
  const [coverColor, setCoverColor] = useState(COVER_PALETTE[0].hex);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingSpace) {
      setTitle(editingSpace.title);
      setDescription(editingSpace.description);
      setGenre(editingSpace.genre);
      setStatus(editingSpace.status);
      setTagsRaw(editingSpace.tags.join(', '));
      setCoverColor(editingSpace.cover_color || COVER_PALETTE[0].hex);
    } else {
      setTitle('');
      setDescription('');
      setGenre('');
      setStatus('planning');
      setTagsRaw('');
      setCoverColor(COVER_PALETTE[0].hex);
    }
    setError(null);
  }, [open, editingSpace]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const parsedTags = Array.from(
    new Set(
      tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    )
  ).slice(0, 8);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('소설 제목을 입력해 주세요.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        genre: genre.trim(),
        status,
        tags: parsedTags,
        cover_color: coverColor,
      });
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const statusMeta = STATUS_META[status];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="space-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="space-modal-title">
            {editingSpace ? '소설 공간 편집' : '새 소설 공간 만들기'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="닫기"
          >
            <X size={18} />
          </button>
        </div>

        {/* 실시간 표지 미리보기 */}
        <div className="modal-preview">
          <div className="preview-book-card">
            <span className="preview-spine" style={{ backgroundColor: coverColor }} />
            <div className="preview-content">
              <div className="preview-top">
                <span
                  className="status-badge"
                  style={{ backgroundColor: statusMeta.bg, color: statusMeta.text }}
                >
                  <span className="status-dot" style={{ backgroundColor: statusMeta.dot }} />
                  {statusMeta.label}
                </span>
                {genre.trim() && <span className="genre-chip">{genre.trim()}</span>}
              </div>
              <div className="preview-title">{title.trim() || '새 소설 제목'}</div>
              <div className="preview-desc">
                {description.trim() || '이 작품의 핵심 로그라인이나 간단한 메모가 표시됩니다.'}
              </div>
            </div>
          </div>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="space-title">
              소설 제목 <span className="req">*</span>
            </label>
            <input
              id="space-title"
              type="text"
              placeholder="예: 은빛 도서관의 마지막 사서"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              autoFocus
              disabled={saving}
            />
          </div>

          <div className="field">
            <label htmlFor="space-desc">한 줄 소개 · 메모</label>
            <textarea
              id="space-desc"
              rows={2}
              placeholder="작품의 핵심 줄거리, 분위기, 기억해 둘 메모를 적어두세요."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={300}
              disabled={saving}
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="space-genre">장르</label>
              <input
                id="space-genre"
                type="text"
                placeholder="직접 입력하거나 아래에서 선택"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                maxLength={24}
                disabled={saving}
              />
              <div className="chip-picker">
                {GENRE_PRESETS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`mini-chip ${genre === g ? 'is-selected' : ''}`}
                    onClick={() => setGenre(genre === g ? '' : g)}
                    disabled={saving}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="field">
            <label>진행 상태</label>
            <div className="status-picker">
              {STATUS_ORDER.map((key) => {
                const meta = STATUS_META[key];
                const active = status === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`status-option ${active ? 'is-active' : ''}`}
                    onClick={() => setStatus(key)}
                    disabled={saving}
                  >
                    <span className="status-dot" style={{ backgroundColor: meta.dot }} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field">
            <label htmlFor="space-tags">태그 (쉼표로 구분)</label>
            <input
              id="space-tags"
              type="text"
              placeholder="예: 마법, 아카데미, 회귀"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              disabled={saving}
            />
            {parsedTags.length > 0 && (
              <div className="tag-preview-list">
                {parsedTags.map((tag) => (
                  <span key={tag} className="tag-pill">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="field">
            <label>책등(표지) 색상</label>
            <div className="swatch-row">
              {COVER_PALETTE.map((swatch) => {
                const selected = coverColor === swatch.hex;
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    className={`color-swatch ${selected ? 'is-selected' : ''}`}
                    style={{ backgroundColor: swatch.hex }}
                    title={swatch.name}
                    aria-label={swatch.name}
                    onClick={() => setCoverColor(swatch.hex)}
                    disabled={saving}
                  >
                    {selected && <Check size={14} color="#FFFFFF" strokeWidth={2.5} />}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              취소
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? '저장 중...' : editingSpace ? '변경사항 저장' : '공간 만들기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
