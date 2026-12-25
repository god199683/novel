import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronRight, Cpu, Loader2, Package, Sparkles } from 'lucide-react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  DEFAULT_ITEM_META,
  findLocalMedicalItemDescription,
  inferItemClassification,
  ITEM_MAJOR_LIST,
  ITEM_MINOR_PRESETS,
  ITEM_SUB_PRESETS,
  lookupItemClassification,
  lookupMedicalItemDescription,
  type ItemClassificationResult,
  type ItemMeta,
} from '../lib/itemUtils';

interface ItemEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: ItemMeta | null;
  initialTitle: string;
  initialDescription: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: {
    title: string;
    meta: ItemMeta;
    description: string;
  }) => Promise<void>;
}

export function ItemEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialDescription,
  saving,
  onCancel,
  onSave,
}: ItemEntryEditorProps) {
  const base = initialMeta ?? DEFAULT_ITEM_META;

  const [major, setMajor] = useState(base.major);
  const [minor, setMinor] = useState(base.minor);
  const [sub, setSub] = useState(base.sub);
  const [detail, setDetail] = useState(base.detail);
  const [isElectronic, setIsElectronic] = useState(base.isElectronic);
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');
  const [manualCategory, setManualCategory] = useState(mode === 'edit');
  const [manualDescription, setManualDescription] = useState(
    mode === 'edit' && initialDescription.trim().length > 0
  );
  const [autoMatchedLabel, setAutoMatchedLabel] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [fillingDesc, setFillingDesc] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const lookupSeqRef = useRef(0);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    const next = initialMeta ?? DEFAULT_ITEM_META;
    setMajor(next.major);
    setMinor(next.minor);
    setSub(next.sub);
    setDetail(next.detail);
    setIsElectronic(next.isElectronic);
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setManualCategory(mode === 'edit');
    setManualDescription(mode === 'edit' && initialDescription.trim().length > 0);
    setAutoMatchedLabel(null);
    setLookingUp(false);
    setFillingDesc(false);
    setLocalError(null);
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    lookupSeqRef.current += 1;
  }, [mode, initialMeta, initialTitle, initialDescription]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, []);

  const applyClassificationResult = (matched: ItemClassificationResult, viaWiki: boolean) => {
    setMajor(matched.major);
    setMinor(matched.minor);
    setSub(matched.sub);
    setIsElectronic(matched.isElectronic);
    const parts = [matched.major, matched.minor, matched.sub].filter(Boolean).join(' > ');
    const baseText = matched.isElectronic ? `${parts} · 전자기기` : parts;
    setAutoMatchedLabel(viaWiki ? `${baseText} · 백과` : baseText);
  };

  const runAsyncAutoClassify = async (rawTitle: string, force = false) => {
    const seq = ++lookupSeqRef.current;
    setLookingUp(true);
    try {
      const result = await lookupItemClassification(rawTitle);
      if (seq !== lookupSeqRef.current) return;
      if (result) {
        applyClassificationResult(result, result.source === 'wiki');
        if (force) setManualCategory(false);
        // 의학용품(약품·위험물·응급도구)이면 설명도 자동 채우기
        if (result.minor === '의학용품' && (force || !manualDescription)) {
          const medDesc = await lookupMedicalItemDescription(rawTitle, result.sub);
          if (seq === lookupSeqRef.current && medDesc) {
            setDescription(medDesc);
          }
        }
      } else if (!force) {
        setAutoMatchedLabel(null);
      }
    } finally {
      if (seq === lookupSeqRef.current) {
        setLookingUp(false);
      }
    }
  };

  const handleAutoFillMedicalDesc = async () => {
    const clean = title.trim();
    if (!clean) return;
    setFillingDesc(true);
    try {
      const medDesc = await lookupMedicalItemDescription(clean, sub);
      if (medDesc) {
        setDescription(medDesc);
        setManualDescription(false);
      }
    } finally {
      setFillingDesc(false);
    }
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    setLocalError(null);

    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    lookupSeqRef.current += 1;
    setLookingUp(false);

    const clean = nextTitle.trim();
    if (!clean) {
      setAutoMatchedLabel(null);
      if (!manualDescription) setDescription('');
      return;
    }

    // 1) 로컬 사전 즉시 분류 (0ms)
    const localHit = inferItemClassification(clean);
    if (localHit) {
      if (!manualCategory) {
        applyClassificationResult(localHit, false);
      }
      // 약품·위험물·응급도구는 설명(효과·사용법·주의사항·해독법)도 즉시 자동 채우기
      if (localHit.minor === '의학용품' && !manualDescription) {
        const localMedDesc = findLocalMedicalItemDescription(clean);
        if (localMedDesc) {
          setDescription(localMedDesc);
        } else if (clean.length >= 2) {
          debounceRef.current = window.setTimeout(() => {
            void runAsyncAutoClassify(clean, false);
          }, 420);
        }
      }
      return;
    }

    // 2) 사전에 없는 단어는 480ms 후 위키백과·위키낱말사전 자동 분류 (+ 의학용품일 때 설명 자동 채우기)
    if (!manualCategory) {
      setAutoMatchedLabel(null);
      if (clean.length >= 2) {
        debounceRef.current = window.setTimeout(() => {
          void runAsyncAutoClassify(clean, false);
        }, 480);
      }
    }
  };

  const isMedicalLike =
    minor.trim() === '의학용품' || Boolean(findLocalMedicalItemDescription(title));

  const minorPresets = ITEM_MINOR_PRESETS[major] ?? [];
  const subPresets = ITEM_SUB_PRESETS[minor] ?? [];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setLocalError('제목을 입력해 주세요.');
      return;
    }

    await onSave({
      title: title.trim(),
      meta: {
        major: major.trim() || '물품',
        minor: minor.trim(),
        sub: sub.trim(),
        detail: detail.trim(),
        isElectronic,
      },
      description,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 물품 추가' : '물품 편집'}</h2>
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

      {/* 실시간 분류 경로 미리보기 */}
      <div className="knowledge-path-bar">
        <Package size={15} className="knowledge-path-icon" />
        <span className="knowledge-path-major">{major.trim() || '대분류'}</span>
        {minor.trim() && (
          <>
            <ChevronRight size={14} className="breadcrumb-sep" />
            <span className="knowledge-path-minor">{minor.trim()}</span>
          </>
        )}
        {sub.trim() && (
          <>
            <ChevronRight size={14} className="breadcrumb-sep" />
            <span className="knowledge-path-minor">{sub.trim()}</span>
          </>
        )}
        <ChevronRight size={14} className="breadcrumb-sep" />
        <span className="knowledge-path-title">
          {title.trim() || '물품명'}
          {detail.trim() ? ` (${detail.trim()})` : ''}
        </span>
      </div>

      {/* 1. 대분류 (6종 슬림 인라인) + 전자기기 체크 */}
      <div className="relation-selector-panel">
        <div className="relation-selector-inline-row is-single">
          <span className="relation-selector-label">대분류</span>
          <div className="relation-seg-row is-six" role="radiogroup" aria-label="대분류 선택">
            {ITEM_MAJOR_LIST.map((item) => {
              const active = major === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setManualCategory(true);
                    setAutoMatchedLabel(null);
                    setMajor(item);
                    if (major !== item) {
                      setMinor('');
                      setSub('');
                    }
                  }}
                  disabled={saving}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-pressed={isElectronic}
            className={`item-electronic-pill ${isElectronic ? 'is-active' : ''}`}
            onClick={() => {
              setManualCategory(true);
              setIsElectronic((prev) => !prev);
            }}
            disabled={saving}
            title="전자기기 여부 선택"
          >
            {isElectronic ? <Check size={11} strokeWidth={2.8} /> : <Cpu size={11} />}
            <span>전자기기</span>
          </button>
        </div>
      </div>

      {/* 2. 중분류 + 추천 칩 */}
      <div className="field">
        <label htmlFor="item-minor">중분류</label>
        <input
          id="item-minor"
          type="text"
          placeholder="예: 주방용품, 드링크, 상하의, 가구, 자연물, 육"
          value={minor}
          onChange={(e) => {
            setManualCategory(true);
            setAutoMatchedLabel(null);
            setMinor(e.target.value);
          }}
          disabled={saving}
        />
        {minorPresets.length > 0 && (
          <div className="chip-picker" aria-label="중분류 추천 선택">
            {minorPresets.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`mini-chip ${minor === preset ? 'is-selected' : ''}`}
                onClick={() => {
                  setManualCategory(true);
                  setAutoMatchedLabel(null);
                  setMinor(preset);
                  if (minor !== preset) setSub('');
                }}
                disabled={saving}
              >
                {preset}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. 소분류 (선택) + 세부 사양 */}
      <div className="color-fields-grid">
        <div className="field">
          <label htmlFor="item-sub">
            소분류 <span className="field-inline-hint">(선택)</span>
          </label>
          <input
            id="item-sub"
            type="text"
            placeholder="예: 식기, 주류, 차류, 소스류, 욕실, 차량"
            value={sub}
            onChange={(e) => {
              setManualCategory(true);
              setAutoMatchedLabel(null);
              setSub(e.target.value);
            }}
            disabled={saving}
          />
          {subPresets.length > 0 && (
            <div className="chip-picker" aria-label="소분류 추천 선택">
              {subPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`mini-chip ${sub === preset ? 'is-selected' : ''}`}
                  onClick={() => {
                    setManualCategory(true);
                    setAutoMatchedLabel(null);
                    setSub(sub === preset ? '' : preset);
                  }}
                  disabled={saving}
                >
                  {preset}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="field">
          <label htmlFor="item-detail">
            세부 사양 <span className="field-inline-hint">(선택)</span>
          </label>
          <input
            id="item-detail"
            type="text"
            placeholder="예: 검은색, 목욕, 무궁화꽃, 헌터, 고급, 아이"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            disabled={saving}
          />
        </div>
      </div>

      {/* 4. 제목 (입력 시 대·중·소분류 및 전자기기 여부 자동 채우기) */}
      <div className="field">
        <div className="field-label-row">
          <label htmlFor="item-title">
            제목 <span className="req">*</span>
            {lookingUp ? (
              <span className="field-inline-hint">
                {' '}
                · <Loader2 size={11} className="spin-icon" /> 백과로 자동 분류 중...
              </span>
            ) : autoMatchedLabel ? (
              <span className="field-inline-hint"> · 자동 분류됨 ({autoMatchedLabel})</span>
            ) : null}
          </label>
          {title.trim().length >= 1 && (manualCategory || !autoMatchedLabel) && (
            <button
              type="button"
              className="text-link-btn inline-icon-link"
              onClick={() => runAsyncAutoClassify(title, true)}
              disabled={saving || lookingUp}
            >
              <Sparkles size={12} />
              분류 자동 맞추기
            </button>
          )}
        </div>
        <input
          id="item-title"
          type="text"
          placeholder="예: 식초, 수건, 양복, 소파, 세단, 명함 (입력 시 분류 자동 선택)"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          autoFocus
          disabled={saving}
        />
      </div>

      {/* 5. 설명 (약품·위험물·응급도구는 효과·사용법·주의사항·해독법 자동 채우기 지원) */}
      <div className="field entry-content-field">
        <div className="field-label-row">
          <label htmlFor="item-description">
            설명
            {isMedicalLike && (
              <span className="field-inline-hint"> (약품·위험물은 효과·사용법·주의사항·해독법 자동 입력)</span>
            )}
          </label>
          {isMedicalLike && title.trim().length >= 1 && (
            <button
              type="button"
              className="text-link-btn inline-icon-link"
              onClick={() => void handleAutoFillMedicalDesc()}
              disabled={saving || fillingDesc}
            >
              {fillingDesc ? <Loader2 size={12} className="spin-icon" /> : <Sparkles size={12} />}
              {fillingDesc ? '채우는 중...' : '약품 설명 자동 채우기'}
            </button>
          )}
        </div>
        <textarea
          id="item-description"
          rows={9}
          placeholder="물품의 특징, 용도, 설정, 메모 등을 자유롭게 적어 주세요. (Enter 저장 · Shift+Enter 줄바꿈)"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setManualDescription(e.target.value.trim().length > 0);
          }}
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
          {saving ? '저장 중...' : mode === 'create' ? '물품 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
