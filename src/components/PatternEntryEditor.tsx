import { useEffect, useState, type FormEvent } from 'react';
import { Shapes, Sparkles } from 'lucide-react';
import {
  classifyPattern,
  PATTERN_CLASSIFICATION_LIST,
  PATTERN_KIND_LABELS,
  type PatternKind,
  type PatternMeta,
} from '../lib/patternUtils';

interface PatternEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: PatternMeta | null;
  initialTitle: string;
  initialMemo: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: { title: string; meta: PatternMeta; memo: string }) => Promise<void>;
}

export function PatternEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialMemo,
  saving,
  onCancel,
  onSave,
}: PatternEntryEditorProps) {
  const [kind, setKind] = useState<PatternKind>(initialMeta?.kind ?? 'shape');
  const [name, setName] = useState(
    mode === 'edit' ? initialMeta?.name || initialTitle : ''
  );
  const [classification, setClassification] = useState(
    initialMeta?.classification ?? '기타'
  );
  const [manualClassification, setManualClassification] = useState(mode === 'edit');
  const [matchHint, setMatchHint] = useState<string | null>(null);
  const [memo, setMemo] = useState(initialMemo);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setKind(initialMeta?.kind ?? 'shape');
    setName(mode === 'edit' ? initialMeta?.name || initialTitle : '');
    setClassification(initialMeta?.classification ?? '기타');
    setManualClassification(mode === 'edit');
    setMatchHint(null);
    setMemo(initialMemo);
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialMemo]);

  const runAutoClassify = (nextName: string, nextKind: PatternKind, force = false) => {
    if (manualClassification && !force) return;
    if (!nextName.trim()) {
      setClassification('기타');
      setMatchHint(null);
      return;
    }
    const result = classifyPattern(nextName, nextKind);
    setClassification(result.classification);
    if (result.matchedKeyword) {
      setMatchHint(`'${result.matchedKeyword}' 인식 → '${result.classification}' 자동 분류됨`);
    } else {
      setMatchHint(`사전에 없는 이름이라 '기타'로 설정됨 (아래에서 직접 변경 가능)`);
    }
  };

  const handleKindChange = (nextKind: PatternKind) => {
    setKind(nextKind);
    runAutoClassify(name, nextKind);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    setLocalError(null);
    runAutoClassify(value, kind);
  };

  const handleManualClassification = (value: string) => {
    setClassification(value);
    setManualClassification(true);
    setMatchHint(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setLocalError(`${PATTERN_KIND_LABELS[kind]} 이름을 입력해 주세요.`);
      return;
    }

    const finalClassification = classification.trim() || '기타';
    await onSave({
      title: trimmedName,
      meta: {
        kind,
        name: trimmedName,
        classification: finalClassification,
      },
      memo,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 모양·무늬 추가' : '모양·무늬 편집'}</h2>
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
            {saving ? '저장 중...' : '저장하기'}
          </button>
        </div>
      </div>

      {/* 모양 / 무늬 2선택 토글 */}
      <div className="field">
        <label>
          구분 선택 <span className="req">*</span>
        </label>
        <div className="kind-toggle" role="radiogroup" aria-label="모양 또는 무늬 선택">
          {(['shape', 'pattern'] as PatternKind[]).map((item) => {
            const active = kind === item;
            return (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={active}
                className={`kind-option ${active ? 'is-active' : ''}`}
                onClick={() => handleKindChange(item)}
                disabled={saving}
              >
                <Shapes size={15} />
                <span>{PATTERN_KIND_LABELS[item]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 모양/무늬 이름 입력 */}
      <div className="field">
        <label htmlFor="pattern-name">
          {PATTERN_KIND_LABELS[kind]} 이름 <span className="req">*</span>
        </label>
        <input
          id="pattern-name"
          type="text"
          placeholder={
            kind === 'shape'
              ? '예: 늑대, 초승달, 장미, 육각형, 왕관'
              : '예: 호피무늬, 체크무늬, 줄무늬, 덩굴무늬, 물결무늬'
          }
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          autoFocus
          disabled={saving}
        />
        {matchHint && (
          <span className="color-match-hint">
            <Sparkles size={12} className="inline-sparkle" /> {matchHint}
          </span>
        )}
      </div>

      {/* 자동 입력된 분류 + 수동 수정/칩 선택 */}
      <div className="field">
        <div className="field-label-row">
          <label htmlFor="pattern-classification">분류 (자동 입력)</label>
          {manualClassification && name.trim() && (
            <button
              type="button"
              className="text-link-btn"
              onClick={() => {
                setManualClassification(false);
                runAutoClassify(name, kind, true);
              }}
            >
              다시 자동 분류
            </button>
          )}
        </div>
        <input
          id="pattern-classification"
          type="text"
          placeholder="예: 동물, 식물·꽃, 천체·자연"
          value={classification}
          onChange={(e) => handleManualClassification(e.target.value)}
          disabled={saving}
        />
        <div className="chip-picker">
          {PATTERN_CLASSIFICATION_LIST.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`mini-chip ${classification === cat ? 'is-selected' : ''}`}
              onClick={() => handleManualClassification(cat)}
              disabled={saving}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {localError && (
        <div className="alert alert-error" role="alert">
          <span>{localError}</span>
        </div>
      )}

      <div className="field">
        <label htmlFor="pattern-memo">메모 (선택)</label>
        <textarea
          id="pattern-memo"
          rows={5}
          placeholder="이 모양이나 무늬가 쓰이는 가문, 마법, 상징 등을 필요 시 자유롭게 적어 주세요."
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          disabled={saving}
        />
      </div>

      <div className="entry-editor-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
          취소
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? '저장 중...' : mode === 'create' ? '모양·무늬 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
