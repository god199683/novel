import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { NovelSpace } from '../types/novel';

interface DeleteModalProps {
  space: NovelSpace | null;
  onClose: () => void;
  onConfirm: (space: NovelSpace) => Promise<void>;
}

export function DeleteModal({ space, onClose, onConfirm }: DeleteModalProps) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!space) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [space, deleting, onClose]);

  if (!space) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(space);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose();
      }}
    >
      <div className="modal-panel modal-panel-sm">
        <div className="modal-header">
          <h2 id="delete-modal-title" className="danger-title">
            <Trash2 size={18} />
            소설 공간 삭제
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={deleting}
            aria-label="닫기"
          >
            <X size={18} />
          </button>
        </div>

        <div className="delete-body">
          <p>
            <strong>「{space.title}」</strong> 공간을 정말 삭제할까요?
          </p>
          <p className="delete-sub">삭제한 공간은 되돌릴 수 없습니다.</p>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={deleting}>
            취소
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={deleting}
          >
            {deleting ? '삭제 중...' : '삭제하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
