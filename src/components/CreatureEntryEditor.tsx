import { useEffect, useState, type FormEvent } from 'react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  CREATURE_KIND_LABELS,
  CREATURE_KIND_LIST,
  type CreatureKind,
  type CreatureMeta,
} from '../lib/creatureUtils';

interface CreatureEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: CreatureMeta | null;
  initialTitle: string;
  initialDescription: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: {
    title: string;
    meta: CreatureMeta;
    description: string;
  }) => Promise<void>;
}

export function CreatureEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialDescription,
  saving,
  onCancel,
  onSave,
}: CreatureEntryEditorProps) {
  const [kind, setKind] = useState<CreatureKind>(initialMeta?.kind ?? 'animal');
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setKind(initialMeta?.kind ?? 'animal');
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialDescription]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setLocalError('생명체 이름을 입력해 주세요.');
      return;
    }

    await onSave({
      title: title.trim(),
      meta: {
        ...(initialMeta ?? {}),
        kind,
      },
      description,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 생명체 추가' : '생명체 편집'}</h2>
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

      {/* 초컴팩트 인라인 구분 선택: 동물 / 식물 */}
      <div className="relation-selector-panel">
        <div className="relation-selector-inline-row is-single">
          <span className="relation-selector-label">구분</span>
          <div
            className="relation-seg-row is-two is-narrow"
            role="radiogroup"
            aria-label="생명체 구분 선택"
          >
            {CREATURE_KIND_LIST.map((item) => {
              const active = kind === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                  onClick={() => setKind(item)}
                  disabled={saving}
                >
                  {CREATURE_KIND_LABELS[item]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 이름 */}
      <div className="field">
        <label htmlFor="creature-name">
          이름 <span className="req">*</span>
        </label>
        <input
          id="creature-name"
          type="text"
          placeholder={
            kind === 'animal'
              ? '예: 그리핀, 불사조, 은빛 늑대'
              : '예: 세계수, 월광초, 만드라고라'
          }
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
        <label htmlFor="creature-desc">설명</label>
        <textarea
          id="creature-desc"
          rows={10}
          placeholder="서식지, 외형, 생태, 특성, 효능 등을 자유롭게 적어 주세요. (Enter 저장 · Shift+Enter 줄바꿈)"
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
          {saving ? '저장 중...' : mode === 'create' ? '생명체 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
