import { useEffect, useState, type FormEvent } from 'react';
import { Crosshair } from 'lucide-react';
import {
  DEFAULT_PLACE_META,
  PLACE_TYPE_LABELS,
  PLACE_TYPE_LIST,
  type PlaceMeta,
  type PlaceType,
} from '../lib/placeUtils';

interface PlaceEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: PlaceMeta | null;
  initialTitle: string;
  initialDescription: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: {
    title: string;
    meta: PlaceMeta;
    description: string;
  }) => Promise<void>;
}

export function PlaceEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialDescription,
  saving,
  onCancel,
  onSave,
}: PlaceEntryEditorProps) {
  const base = initialMeta ?? DEFAULT_PLACE_META;

  const [placeType, setPlaceType] = useState<PlaceType>(base.placeType);
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const next = initialMeta ?? DEFAULT_PLACE_META;
    setPlaceType(next.placeType);
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialDescription]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setLocalError('공간 이름을 입력해 주세요.');
      return;
    }

    const baseMeta = initialMeta ?? DEFAULT_PLACE_META;
    await onSave({
      title: title.trim(),
      meta: {
        ...baseMeta,
        placeType,
        world: '',
        parentId: null,
        zoneRadius: 0,
        zoneLabel: '',
        hasPlaced: mode === 'create' ? true : baseMeta.hasPlaced,
      },
      description,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 공간 추가' : '공간 편집'}</h2>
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

      {/* 초컴팩트 인라인 유형 선택: 나라 / 도시·마을 / 건물·실내 / 자연·지형 */}
      <div className="relation-selector-panel">
        <div className="relation-selector-inline-row is-single">
          <span className="relation-selector-label">유형</span>
          <div className="relation-seg-row is-four" role="radiogroup" aria-label="공간 유형 선택">
            {PLACE_TYPE_LIST.map((item) => {
              const active = placeType === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`relation-seg-btn place-type-choice is-${item} ${
                    active ? 'is-active' : ''
                  }`}
                  onClick={() => setPlaceType(item)}
                  disabled={saving}
                >
                  {PLACE_TYPE_LABELS[item]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 시스템 맵 좌표 안내 */}
      <div className="place-coord-bar">
        <Crosshair size={13} />
        <span>
          시스템 맵 좌표: <strong>X {Math.round(base.x)}</strong> ·{' '}
          <strong>Y {Math.round(base.y)}</strong> (맵에서 마커를 드래그해 자유롭게 위치 이동 가능)
        </span>
      </div>

      {/* 공간 이름 */}
      <div className="field">
        <label htmlFor="place-title">
          공간 이름 <span className="req">*</span>
        </label>
        <input
          id="place-title"
          type="text"
          placeholder="예: 아르카디아 제국, 수도 아스텔, 중앙 아카데미, 안개의 숲"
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
        <label htmlFor="place-desc">설명</label>
        <textarea
          id="place-desc"
          rows={10}
          placeholder="지형, 분위기, 주요 시설, 설정 메모 등을 자유롭게 적어 주세요."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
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
          {saving ? '저장 중...' : mode === 'create' ? '공간 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
