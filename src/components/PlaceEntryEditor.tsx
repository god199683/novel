import { useEffect, useState, type FormEvent } from 'react';
import { Crosshair } from 'lucide-react';
import {
  DEFAULT_PLACE_META,
  PLACE_TYPE_LABELS,
  PLACE_TYPE_LIST,
  ZONE_RADIUS_PRESETS,
  type PlaceMeta,
  type PlaceType,
} from '../lib/placeUtils';
import type { NovelEntry } from '../types/novel';

interface PlaceEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: PlaceMeta | null;
  initialTitle: string;
  initialDescription: string;
  availableWorlds: string[];
  allPlaceEntries: NovelEntry[];
  editingEntryId?: string | null;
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
  availableWorlds,
  allPlaceEntries,
  editingEntryId,
  saving,
  onCancel,
  onSave,
}: PlaceEntryEditorProps) {
  const base = initialMeta ?? DEFAULT_PLACE_META;

  const [placeType, setPlaceType] = useState<PlaceType>(base.placeType);
  const [world, setWorld] = useState(base.world);
  const [parentId, setParentId] = useState<string | null>(base.parentId);
  const [zoneRadius, setZoneRadius] = useState(base.zoneRadius);
  const [zoneLabel, setZoneLabel] = useState(base.zoneLabel);
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const next = initialMeta ?? DEFAULT_PLACE_META;
    setPlaceType(next.placeType);
    setWorld(next.world);
    setParentId(next.parentId);
    setZoneRadius(next.zoneRadius);
    setZoneLabel(next.zoneLabel);
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialDescription]);

  const parentCandidates = allPlaceEntries.filter((e) => e.id !== editingEntryId);
  const worldOptions = Array.from(
    new Set([...availableWorlds, ...(world ? [world] : [])])
  );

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
        world,
        parentId: parentId || null,
        zoneRadius,
        zoneLabel: zoneLabel.trim(),
        // 새 공간 생성 시 기본적으로 맵에 바로 배치되도록 좌표 활성화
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

      {/* 공간 유형 선택 */}
      <div className="field">
        <label>공간 유형</label>
        <div className="relation-pill-row is-three" role="radiogroup" aria-label="공간 유형 선택">
          {PLACE_TYPE_LIST.map((item) => {
            const active = placeType === item;
            return (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={active}
                className={`relation-choice-btn place-type-choice is-${item} ${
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

      {/* 소속 세계관 / 상위 공간 */}
      <div className="color-fields-grid">
        <div className="field">
          <label htmlFor="place-world">소속 세계관</label>
          <select
            id="place-world"
            className="select-input"
            value={world}
            onChange={(e) => setWorld(e.target.value)}
            disabled={saving}
          >
            <option value="">전체 / 미지정</option>
            {worldOptions.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="place-parent">상위 공간 (하위 맵 계층)</label>
          <select
            id="place-parent"
            className="select-input"
            value={parentId ?? ''}
            onChange={(e) => setParentId(e.target.value || null)}
            disabled={saving}
          >
            <option value="">최상위 맵 (루트)</option>
            {parentCandidates.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} 내부
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 영역(결계/범위) 표시 */}
      <div className="color-fields-grid">
        <div className="field">
          <label>영역(결계·범위) 크기</label>
          <div className="relation-seg-row is-four" role="radiogroup" aria-label="영역 크기">
            {ZONE_RADIUS_PRESETS.map((preset) => {
              const active = zoneRadius === preset.value;
              return (
                <button
                  key={preset.label}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                  onClick={() => setZoneRadius(preset.value)}
                  disabled={saving}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field">
          <label htmlFor="place-zone-label">
            영역 라벨 <span className="field-inline-hint">(선택)</span>
          </label>
          <input
            id="place-zone-label"
            type="text"
            placeholder="예: 안전 결계, 마수 위험 구역, 공작령"
            value={zoneLabel}
            onChange={(e) => setZoneLabel(e.target.value)}
            disabled={saving || zoneRadius === 0}
          />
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
          placeholder="예: 아카데미 중앙탑, 어둠의 미궁, 별빛 여관"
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
          rows={8}
          placeholder="지형, 분위기, 주요 시설, 출현 존재, 설정 메모 등을 자유롭게 적어 주세요."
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
