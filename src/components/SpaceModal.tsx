import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { NovelSpace, NovelSpaceInput } from '../types/novel';

interface SpaceModalProps {
  open: boolean;
  editingSpace: NovelSpace | null;
  onClose: () => void;
  onSubmit: (input: NovelSpaceInput) => Promise<void>;
}

export function SpaceModal({ open, editingSpace, onClose, onSubmit }: SpaceModalProps) {
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(editingSpace ? editingSpace.title : '');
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('소설 제목을 입력해 주세요.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({ title: title.trim() });
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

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
      <div className="modal-panel modal-panel-sm">
        <div className="modal-header">
          <h2 id="space-modal-title">
            {editingSpace ? '소설 공간 이름 편집' : '새 소설 공간 만들기'}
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
