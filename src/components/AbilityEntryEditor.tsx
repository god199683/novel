import { useEffect, useState, type FormEvent } from 'react';
import { Check, Sparkles, Wand2, Zap } from 'lucide-react';
import {
  ABILITY_ORIGIN_LABELS,
  ABILITY_ORIGIN_LIST,
  ABILITY_TRIGGER_LABELS,
  ABILITY_TRIGGER_LIST,
  suggestAbilityEffect,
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
    setManualDescription(mode === 'edit' && Boolean(initialDescription.trim()));
    setManualTriggers(mode === 'edit');
    setAutoHint(null);
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialDescription]);

  const applySuggestion = (rawName: string, force = false) => {
    const suggestion = suggestAbilityEffect(rawName);
    if (!suggestion) {
      if (!manualDescription || force) {
        if (force) setAutoHint('이름에서 자동 유추할 키워드를 찾지 못했습니다. 직접 입력해 주세요.');
        else setAutoHint(null);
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

  const handleTitleChange = (value: string) => {
    setTitle(value);
    setLocalError(null);
    applySuggestion(value, false);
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

      {/* 구분 선택: 고유 / 습득 / 창조 */}
      <div className="field">
        <label>
          능력 구분 <span className="req">*</span>
        </label>
        <div className="ability-origin-toggle" role="radiogroup" aria-label="능력 구분">
          {ABILITY_ORIGIN_LIST.map((item) => {
            const active = origin === item;
            return (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={active}
                className={`kind-option ${active ? 'is-active' : ''}`}
                onClick={() => setOrigin(item)}
                disabled={saving}
              >
                <Sparkles size={14} />
                <span>{ABILITY_ORIGIN_LABELS[item]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 발동 형태 선택: 액티브 / 패시브 (하나 또는 둘 다 선택 가능) */}
      <div className="field">
        <label>
          발동 형태 <span className="req">*</span>{' '}
          <span className="field-inline-hint">(하나 또는 둘 다 선택 가능)</span>
        </label>
        <div className="kind-toggle" role="group" aria-label="액티브 또는 패시브 선택">
          {ABILITY_TRIGGER_LIST.map((item) => {
            const active = triggers.includes(item);
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                className={`trigger-option ${active ? 'is-active' : ''}`}
                onClick={() => toggleTrigger(item)}
                disabled={saving}
              >
                <span className="trigger-check">
                  {active ? <Check size={13} strokeWidth={2.8} /> : <Zap size={13} />}
                </span>
                <span>{ABILITY_TRIGGER_LABELS[item]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 능력 이름 */}
      <div className="field">
        <label htmlFor="ability-title">
          능력 이름 <span className="req">*</span>
        </label>
        <input
          id="ability-title"
          type="text"
          placeholder="예: 시간 정지, 순간이동, 화염 결계, 독 내성, 레질리먼시"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          autoFocus
          disabled={saving}
        />
        {autoHint && (
          <span className="color-match-hint">
            <Sparkles size={12} className="inline-sparkle" /> {autoHint}
          </span>
        )}
      </div>

      {/* 능력 설명 */}
      <div className="field">
        <div className="field-label-row">
          <label htmlFor="ability-desc">설명 (자동 입력 · 자유 수정 가능)</label>
          {title.trim().length >= 2 && (
            <button
              type="button"
              className="text-link-btn inline-icon-link"
              onClick={() => {
                setManualDescription(false);
                setManualTriggers(false);
                applySuggestion(title, true);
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
          placeholder="능력 이름을 입력하면 효과 초안이 자동으로 채워집니다. 자유롭게 수정해 주세요."
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setManualDescription(e.target.value.trim().length > 0);
          }}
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
