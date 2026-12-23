import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { CustomCategory } from '../types/novel';

interface CategoryModalProps {
  open: boolean;
  editingCategory: CustomCategory | null;
  onClose: () => void;
  onSubmit: (input: { title: string; desc: string }) => Promise<void>;
}

export function CategoryModal({
  open,
  editingCategory,
  onClose,
  onSubmit,
}: CategoryModalProps) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(editingCategory?.title ?? '');
    setDesc(editingCategory?.desc ?? '');
    setError(null);
  }, [open, editingCategory]);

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
      setError('자료 공간 이름을 입력해 주세요.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({ title: title.trim(), desc: desc.trim() });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="modal-panel modal-panel-sm">
        <div className="modal-header">
          <h2 id="category-modal-title">
            {editingCategory ? '자료 공간 편집' : '새 자료 공간 추가'}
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
            <label htmlFor="custom-cat-title">
              자료 공간 이름 <span className="req">*</span>
            </label>
            <input
              id="custom-cat-title"
              type="text"
              placeholder="예: 등장인물, 세력, 연표, 마법진"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={30}
              autoFocus
              disabled={saving}
            />
          </div>

          <div className="field">
            <label htmlFor="custom-cat-desc">간단 설명 (선택)</label>
            <input
              id="custom-cat-desc"
              type="text"
              placeholder="예: 주요 인물 프로필과 관계 정리"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              maxLength={80}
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
              {saving ? '저장 중...' : editingCategory ? '변경사항 저장' : '추가하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
