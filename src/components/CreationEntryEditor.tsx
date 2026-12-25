import { useEffect, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  CREATION_KIND_LABELS,
  CREATION_KIND_LIST,
  CREATION_ORIGIN_LABELS,
  CREATION_ORIGIN_LIST,
  CREATION_USAGE_LABELS,
  CREATION_USAGE_LIST,
  DEFAULT_CREATION_META,
  type CreationKind,
  type CreationMeta,
  type CreationOrigin,
  type CreationUsage,
} from '../lib/creationUtils';

interface CreationEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: CreationMeta | null;
  initialTitle: string;
  initialDescription: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: {
    title: string;
    meta: CreationMeta;
    description: string;
  }) => Promise<void>;
}

export function CreationEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialDescription,
  saving,
  onCancel,
  onSave,
}: CreationEntryEditorProps) {
  const base = initialMeta ?? DEFAULT_CREATION_META;

  const [origin, setOrigin] = useState<CreationOrigin>(base.origin);
  const [kind, setKind] = useState<CreationKind>(base.kind);
  const [usages, setUsages] = useState<CreationUsage[]>(
    base.usages.length > 0 ? base.usages : ['personal']
  );
  const [ownership, setOwnership] = useState(base.ownership);
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const next = initialMeta ?? DEFAULT_CREATION_META;
    setOrigin(next.origin);
    setKind(next.kind);
    setUsages(next.usages.length > 0 ? next.usages : ['personal']);
    setOwnership(next.ownership);
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialDescription]);

  const toggleUsage = (u: CreationUsage) => {
    setUsages((prev) => {
      if (prev.includes(u)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== u);
      }
      return [...prev, u];
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setLocalError('이름을 입력해 주세요.');
      return;
    }
    if (usages.length === 0) {
      setLocalError('개인/판매/선물 중 하나 이상을 선택해 주세요.');
      return;
    }

    await onSave({
      title: title.trim(),
      meta: {
        origin,
        kind,
        usages,
        ownership: ownership.trim(),
      },
      description,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 제작창조 추가' : '제작창조 편집'}</h2>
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

      {/* 초컴팩트 인라인 분류 선택 패널: 구분·용도 / 종류 */}
      <div className="relation-selector-panel">
        <div className="relation-selector-grid">
          {/* 1. 구분: 고유 / 습득 / 창조 */}
          <div className="relation-selector-cell">
            <span className="relation-selector-label">구분</span>
            <div className="relation-seg-row is-three" role="radiogroup" aria-label="구분 선택">
              {CREATION_ORIGIN_LIST.map((item) => {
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
                    {CREATION_ORIGIN_LABELS[item]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. 용도: 개인 / 판매 / 선물 (중복 선택 가능) */}
          <div className="relation-selector-cell">
            <span className="relation-selector-label" title="중복 선택 가능">
              용도
            </span>
            <div className="relation-seg-row is-three" role="group" aria-label="용도 선택">
              {CREATION_USAGE_LIST.map((item) => {
                const active = usages.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    className={`relation-seg-btn is-check-seg ${active ? 'is-active' : ''}`}
                    onClick={() => toggleUsage(item)}
                    disabled={saving}
                  >
                    {active && <Check size={10} strokeWidth={2.8} />}
                    <span>{CREATION_USAGE_LABELS[item]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. 종류: 신물 / 물품 / 아티팩트 / 재료 / 포션 / 음식 / 건물 / 공간 */}
        <div className="relation-selector-inline-row is-creation-kinds">
          <span className="relation-selector-label">종류</span>
          <div className="relation-seg-row is-eight" role="radiogroup" aria-label="종류 선택">
            {CREATION_KIND_LIST.map((item) => {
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
                  {CREATION_KIND_LABELS[item]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. 이름 & 소유권 */}
      <div className="color-fields-grid">
        <div className="field">
          <label htmlFor="creation-title">
            이름 <span className="req">*</span>
          </label>
          <input
            id="creation-title"
            type="text"
            placeholder="예: 현자의 돌, 만능 치유 포션, 별빛 공방"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setLocalError(null);
            }}
            autoFocus
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="creation-ownership">소유권</label>
          <input
            id="creation-ownership"
            type="text"
            placeholder="예: 주인공 귀속, 가문 공용, 상단 전속"
            value={ownership}
            onChange={(e) => setOwnership(e.target.value)}
            disabled={saving}
          />
        </div>
      </div>

      {/* 설명 */}
      <div className="field entry-content-field">
        <label htmlFor="creation-desc">설명</label>
        <textarea
          id="creation-desc"
          rows={9}
          placeholder="제작 방법, 재료, 효과, 특징 등을 자유롭게 적어 주세요. (Enter 저장 · Shift+Enter 줄바꿈)"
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
          {saving ? '저장 중...' : mode === 'create' ? '제작창조 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
