import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Check, Sparkles, Wand2 } from 'lucide-react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  ABILITY_ORIGIN_LABELS,
  ABILITY_ORIGIN_LIST,
  ABILITY_TRIGGER_LABELS,
  ABILITY_TRIGGER_LIST,
  suggestAbilityEffect,
  suggestAbilityNamesFromDescription,
  type AbilityMeta,
  type AbilityOrigin,
  type AbilityTrigger,
} from '../lib/abilityUtils';

interface AbilityEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: AbilityMeta | null;
  initialTitle: string;
  initialDescription: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: {
    title: string;
    meta: AbilityMeta;
    description: string;
  }) => Promise<void>;
}

export function AbilityEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialDescription,
  saving,
  onCancel,
  onSave,
}: AbilityEntryEditorProps) {
  const [origin, setOrigin] = useState<AbilityOrigin>(initialMeta?.origin ?? 'unique');
  const [triggers, setTriggers] = useState<AbilityTrigger[]>(
    initialMeta?.triggers && initialMeta.triggers.length > 0 ? initialMeta.triggers : ['active']
  );
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');
  const [manualTitle, setManualTitle] = useState(mode === 'edit' && Boolean(initialTitle.trim()));
  const [manualDescription, setManualDescription] = useState(
    mode === 'edit' && Boolean(initialDescription.trim())
  );
  const [manualTriggers, setManualTriggers] = useState(mode === 'edit');
  const [autoHint, setAutoHint] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(initialMeta?.origin ?? 'unique');
    setTriggers(
      initialMeta?.triggers && initialMeta.triggers.length > 0 ? initialMeta.triggers : ['active']
    );
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setManualTitle(mode === 'edit' && Boolean(initialTitle.trim()));
    setManualDescription(mode === 'edit' && Boolean(initialDescription.trim()));
    setManualTriggers(mode === 'edit');
    setAutoHint(null);
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialDescription]);

  const descNameSuggestion = useMemo(
    () => suggestAbilityNamesFromDescription(description),
    [description]
  );

  const applyEffectSuggestion = (rawName: string, force = false) => {
    const suggestion = suggestAbilityEffect(rawName);
    if (!suggestion) {
      if (force) {
        setAutoHint('이름에서 자동 유추할 키워드를 찾지 못했습니다. 직접 입력해 주세요.');
      } else if (!manualDescription) {
        setAutoHint(null);
      }
      return;
    }

    if (!manualDescription || force) {
      setDescription(suggestion.description);
      setAutoHint(suggestion.sourceLabel);
    }
    if (!manualTriggers || force) {
      setTriggers(suggestion.triggers);
    }
  };

  const applyNameFromDesc = (rawDesc: string, force = false) => {
    const result = suggestAbilityNamesFromDescription(rawDesc);
    if (!result || result.names.length === 0) {
      if (force) {
        setAutoHint('설명에서 이름을 생성할 핵심 키워드를 찾지 못했습니다. 직접 입력해 주세요.');
      }
      return;
    }

    if (!manualTitle || force) {
      setTitle(result.names[0]);
      setAutoHint(`설명 분석으로 능력 이름 '${result.names[0]}' 자동 생성됨`);
    }
    if (!manualTriggers || force) {
      setTriggers(result.triggers);
    }
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    setManualTitle(value.trim().length > 0);
    setLocalError(null);
    applyEffectSuggestion(value, false);
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    setManualDescription(value.trim().length > 0);
    setLocalError(null);
    applyNameFromDesc(value, false);
  };

  const toggleTrigger = (target: AbilityTrigger) => {
    setLocalError(null);
    setManualTriggers(true);
    setTriggers((prev) => {
      if (prev.includes(target)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== target);
      }
      return [...prev, target];
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setLocalError('능력 이름을 입력해 주세요.');
      return;
    }
    if (triggers.length === 0) {
      setLocalError('액티브 또는 패시브 중 최소 하나를 선택해 주세요.');
      return;
    }

    await onSave({
      title: title.trim(),
      meta: {
        origin,
        triggers: ABILITY_TRIGGER_LIST.filter((t) => triggers.includes(t)),
      },
      description,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 능력 추가' : '능력 편집'}</h2>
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

      {/* 초컴팩트 인라인 선택 패널: 능력 구분 · 발동 형태 */}
      <div className="relation-selector-panel">
        <div className="relation-selector-grid">
          <div className="relation-selector-cell">
            <span className="relation-selector-label">구분</span>
            <div className="relation-seg-row is-three" role="radiogroup" aria-label="능력 구분">
              {ABILITY_ORIGIN_LIST.map((item) => {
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
                    {ABILITY_ORIGIN_LABELS[item]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relation-selector-cell">
            <span className="relation-selector-label" title="하나 또는 둘 다 선택 가능">
              형태
            </span>
            <div
              className="relation-seg-row is-two"
              role="group"
              aria-label="액티브 또는 패시브 선택"
            >
              {ABILITY_TRIGGER_LIST.map((item) => {
                const active = triggers.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    className={`relation-seg-btn is-check-seg ${active ? 'is-active' : ''}`}
                    onClick={() => toggleTrigger(item)}
                    disabled={saving}
                  >
                    {active && <Check size={10} strokeWidth={2.8} />}
                    <span>{ABILITY_TRIGGER_LABELS[item]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 능력 이름 + 설명 기반 이름 추천 */}
      <div className="field">
        <div className="field-label-row">
          <label htmlFor="ability-title">
            능력 이름 <span className="req">*</span>
          </label>
          {description.trim().length >= 4 && (
            <button
              type="button"
              className="text-link-btn inline-icon-link"
              onClick={() => {
                setManualTitle(false);
                applyNameFromDesc(description, true);
              }}
              disabled={saving}
            >
              <Wand2 size={12} />
              설명에서 이름 생성
            </button>
          )}
        </div>
        <input
          id="ability-title"
          type="text"
          placeholder="이름을 입력하거나, 아래 설명을 먼저 쓰면 이름이 자동 생성됩니다"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          autoFocus
          disabled={saving}
        />
        {descNameSuggestion && descNameSuggestion.names.length > 0 && (
          <div className="chip-picker" aria-label="추천 능력 이름">
            {descNameSuggestion.names.map((candidate) => (
              <button
                key={candidate}
                type="button"
                className={`mini-chip ${title.trim() === candidate ? 'is-selected' : ''}`}
                onClick={() => {
                  setTitle(candidate);
                  setManualTitle(true);
                  setAutoHint(`추천 이름 '${candidate}' 적용됨`);
                }}
                disabled={saving}
              >
                {candidate}
              </button>
            ))}
          </div>
        )}
        {autoHint && (
          <span className="color-match-hint">
            <Sparkles size={12} className="inline-sparkle" /> {autoHint}
          </span>
        )}
      </div>

      {/* 능력 설명 */}
      <div className="field">
        <div className="field-label-row">
          <label htmlFor="ability-desc">설명 (이름·설명 양방향 자동 연동)</label>
          {title.trim().length >= 2 && (
            <button
              type="button"
              className="text-link-btn inline-icon-link"
              onClick={() => {
                setManualDescription(false);
                setManualTriggers(false);
                applyEffectSuggestion(title, true);
              }}
              disabled={saving}
            >
              <Wand2 size={12} />
              효과 자동 채우기
            </button>
          )}
        </div>
        <textarea
          id="ability-desc"
          rows={10}
          placeholder="설명을 먼저 적으면 위쪽에 어울리는 능력 이름이 자동 추천됩니다. (Enter 저장 · Shift+Enter 줄바꿈)"
          value={description}
          onChange={(e) => handleDescriptionChange(e.target.value)}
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
          {saving ? '저장 중...' : mode === 'create' ? '능력 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
