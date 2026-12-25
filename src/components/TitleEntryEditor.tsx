import { useEffect, useState, type FormEvent } from 'react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  TITLE_ORIGIN_LABELS,
  TITLE_ORIGIN_LIST,
  type TitleMeta,
  type TitleOrigin,
} from '../lib/titleUtils';

interface TitleEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: TitleMeta | null;
  initialTitle: string;
  initialDescription: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: {
    title: string;
    meta: TitleMeta;
    description: string;
  }) => Promise<void>;
}

export function TitleEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialDescription,
  saving,
  onCancel,
  onSave,
}: TitleEntryEditorProps) {
  const [origin, setOrigin] = useState<TitleOrigin>(initialMeta?.origin ?? 'unique');
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(initialMeta?.origin ?? 'unique');
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialDescription]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setLocalError('칭호 이름을 입력해 주세요.');
      return;
    }

    await onSave({
      title: title.trim(),
      meta: { origin },
      description,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 칭호 추가' : '칭호 편집'}</h2>
        <div className="entry-editor-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={saving}
          >
            취소
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            {saving ? '저장 중...' : mode === 'create' ? '추가하기' : '저장하기'}
          </button>
        </div>
      </div>

      {/* 초컴팩트 인라인 구분 선택: 고유 / 습득 / 창조 */}
      <div className="relation-selector-panel">
        <div className="relation-selector-inline-row is-single">
          <span className="relation-selector-label">구분</span>
          <div
            className="relation-seg-row is-three is-narrow"
            role="radiogroup"
            aria-label="칭호 구분 선택"
          >
            {TITLE_ORIGIN_LIST.map((item) => {
              const active = origin === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                  onClick={() => setOrigin(item)}
                  disabled={saving}
                >
                  {TITLE_ORIGIN_LABELS[item]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 칭호 이름 */}
      <div className="field">
        <label htmlFor="title-entry-name">
          칭호 이름 <span className="req">*</span>
        </label>
        <input
          id="title-entry-name"
          type="text"
          placeholder="예: 용을 벤 자, 별의 계승자, 대마도사"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setLocalError(null);
          }}
          autoFocus
          disabled={saving}
        />
      </div>

      {/* 설명 */}
      <div className="field entry-content-field">
        <label htmlFor="title-entry-desc">설명</label>
        <textarea
          id="title-entry-desc"
          rows={10}
          placeholder="칭호의 효과, 획득 조건, 의미 등을 자유롭게 적어 주세요. (Enter 저장 · Shift+Enter 줄바꿈)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={handleTextareaEnterToSubmit}
          disabled={saving}
        />
      </div>

      {localError && (
        <div className="alert alert-error" role="alert">
          <span>{localError}</span>
        </div>
      )}

      <div className="entry-editor-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
          취소
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? '저장 중...' : mode === 'create' ? '칭호 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
