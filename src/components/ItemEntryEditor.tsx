import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cpu,
  Loader2,
  Package,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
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

  const [showCategoryEditor, setShowCategoryEditor] = useState(false);
  const [manualCategory, setManualCategory] = useState(mode === 'edit');
  const [manualDescription, setManualDescription] = useState(
    mode === 'edit' && initialDescription.trim().length > 0
  );
  const [autoSource, setAutoSource] = useState<'local' | 'wiki' | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [resolvingOnSubmit, setResolvingOnSubmit] = useState(false);
  const [fillingDesc, setFillingDesc] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const lookupSeqRef = useRef(0);
  const debounceRef = useRef<number | null>(null);
  const lastClassifiedTitleRef = useRef<string>(mode === 'edit' ? initialTitle.trim() : '');

  useEffect(() => {
    const next = initialMeta ?? DEFAULT_ITEM_META;
    setMajor(next.major);
    setMinor(next.minor);
    setSub(next.sub);
    setDetail(next.detail);
    setIsElectronic(next.isElectronic);
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setShowCategoryEditor(false);
    setManualCategory(mode === 'edit');
    setManualDescription(mode === 'edit' && initialDescription.trim().length > 0);
    setAutoSource(null);
    setLookingUp(false);
    setResolvingOnSubmit(false);
    setFillingDesc(false);
    setLocalError(null);
    lastClassifiedTitleRef.current = mode === 'edit' ? initialTitle.trim() : '';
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

  const applyClassificationResult = (
    matched: ItemClassificationResult,
    source: 'local' | 'wiki',
    classifiedTitle: string
  ) => {
    setMajor(matched.major);
    setMinor(matched.minor);
    setSub(matched.sub);
    setIsElectronic(matched.isElectronic);
    setAutoSource(source);
    lastClassifiedTitleRef.current = classifiedTitle;
  };

  const resetClassificationToDefault = () => {
    setMajor(DEFAULT_ITEM_META.major);
    setMinor(DEFAULT_ITEM_META.minor);
    setSub(DEFAULT_ITEM_META.sub);
    setIsElectronic(DEFAULT_ITEM_META.isElectronic);
    setAutoSource(null);
    lastClassifiedTitleRef.current = '';
  };

  const runAsyncAutoClassify = async (rawTitle: string, force = false) => {
    const clean = rawTitle.trim();
    if (!clean) return;
    const seq = ++lookupSeqRef.current;
    setLookingUp(true);
    try {
      const result = await lookupItemClassification(clean);
      if (seq !== lookupSeqRef.current) return;
      if (result) {
        applyClassificationResult(result, result.source, clean);
        if (force) setManualCategory(false);
        // 의학용품(약품·위험물·응급도구)이면 설명도 자동 채우기
        if (result.minor === '의학용품' && (force || !manualDescription)) {
          const medDesc = await lookupMedicalItemDescription(clean, result.sub);
          if (seq === lookupSeqRef.current && medDesc) {
            setDescription(medDesc);
          }
        }
      } else {
        lastClassifiedTitleRef.current = clean;
        if (!force) {
          setAutoSource(null);
        } else {
          setManualCategory(false);
          setMajor(DEFAULT_ITEM_META.major);
          setMinor('');
          setSub('');
          setIsElectronic(false);
          setAutoSource(null);
        }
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
      if (!manualCategory) resetClassificationToDefault();
      if (!manualDescription) setDescription('');
      return;
    }

    // 1) 로컬 사전 즉시 분류 (0ms)
    const localHit = inferItemClassification(clean);
    if (localHit) {
      if (!manualCategory) {
        applyClassificationResult(localHit, 'local', clean);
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

    // 2) 사전에 없는 단어는 450ms 후 위키백과·위키낱말사전 자동 분류 (+ 의학용품일 때 설명 자동 채우기)
    const isSearchable =
      (clean.length >= 2 || /^[가-힣]$/.test(clean)) && !/[ㄱ-ㅎㅏ-ㅣ]/.test(clean);
    if (!manualCategory) {
      setAutoSource(null);
      if (isSearchable) {
        debounceRef.current = window.setTimeout(() => {
          void runAsyncAutoClassify(clean, false);
        }, 450);
      }
    }
  };

  const isMedicalLike =
    minor.trim() === '의학용품' || Boolean(findLocalMedicalItemDescription(title));

  const minorPresets = ITEM_MINOR_PRESETS[major] ?? [];
  const subPresets = ITEM_SUB_PRESETS[minor] ?? [];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setLocalError('제목을 입력해 주세요.');
      return;
    }

    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }

    let finalMajor = major.trim() || '물품';
    let finalMinor = minor.trim();
    let finalSub = sub.trim();
    let finalElectronic = isElectronic;
    let finalDescription = description;

    // 빠르게 제목만 치고 바로 Enter 저장해도 자동 분류(대·중·소·전자기기)가 누락되지 않도록 완료 대기
    if (!manualCategory && lastClassifiedTitleRef.current !== cleanTitle) {
      setResolvingOnSubmit(true);
      try {
        const result = await lookupItemClassification(cleanTitle);
        if (result) {
          finalMajor = result.major;
          finalMinor = result.minor;
          finalSub = result.sub;
          finalElectronic = result.isElectronic;
          applyClassificationResult(result, result.source, cleanTitle);

          if (
            result.minor === '의학용품' &&
            !manualDescription &&
            !finalDescription.trim()
          ) {
            const medDesc = await lookupMedicalItemDescription(cleanTitle, result.sub);
            if (medDesc) {
              finalDescription = medDesc;
              setDescription(medDesc);
            }
          }
        }
      } finally {
        setResolvingOnSubmit(false);
      }
    }

    await onSave({
      title: cleanTitle,
      meta: {
        major: finalMajor,
        minor: finalMinor,
        sub: finalSub,
        detail: detail.trim(),
        isElectronic: finalElectronic,
      },
      description: finalDescription,
    });
  };

  const busy = saving || resolvingOnSubmit;
  const hasAutoOrExistingPath = Boolean(title.trim() || minor.trim() || sub.trim() || manualCategory);

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 물품 추가' : '물품 편집'}</h2>
        <div className="entry-editor-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancel}
            disabled={busy}
          >
            취소
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            {resolvingOnSubmit
              ? '자동 분류 중...'
              : saving
                ? '저장 중...'
                : mode === 'create'
                  ? '추가하기'
                  : '저장하기'}
          </button>
        </div>
      </div>

      {/* 1. 제목 입력 (제목만 입력하면 대·중·소분류 및 전자기기 자동 판별) */}
      <div className="field">
        <label htmlFor="item-title">
          제목 <span className="req">*</span>
          <span className="field-inline-hint">
            {' '}
            · 이름에 따라 대·중·소분류와 전자기기 여부가 자동 분류됩니다
          </span>
        </label>
        <input
          id="item-title"
          type="text"
          placeholder="예: 식초, 수건, 양복, 소파, 세단, 스마트폰, 염산"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          autoFocus
          disabled={busy}
        />
      </div>

      {/* 2. 자동 분류 결과 한 줄 미리보기 + 필요할 때만 펼치는 '분류 변경' 토글 */}
      <div className="item-auto-class-bar">
        <div className="item-auto-class-summary">
          <Package size={14} className="knowledge-path-icon" />
          {lookingUp || resolvingOnSubmit ? (
            <span className="item-auto-class-loading">
              <Loader2 size={13} className="spin-icon" />
              제목 분석하여 자동 분류 중...
            </span>
          ) : hasAutoOrExistingPath ? (
            <>
              <span className="knowledge-path-major">{major.trim() || '물품'}</span>
              {minor.trim() ? (
                <>
                  <ChevronRight size={13} className="breadcrumb-sep" />
                  <span className="knowledge-path-minor">{minor.trim()}</span>
                </>
              ) : (
                <>
                  <ChevronRight size={13} className="breadcrumb-sep" />
                  <span className="item-auto-class-muted">미분류</span>
                </>
              )}
              {sub.trim() && (
                <>
                  <ChevronRight size={13} className="breadcrumb-sep" />
                  <span className="knowledge-path-minor">{sub.trim()}</span>
                </>
              )}
              {detail.trim() && (
                <span className="item-auto-class-detail">({detail.trim()})</span>
              )}
              {isElectronic && (
                <span className="ability-trigger-badge is-active item-electronic-badge">
                  <Cpu size={10} />
                  전자기기
                </span>
              )}
              <span className="item-auto-class-tag">
                {manualCategory
                  ? '수동'
                  : autoSource === 'wiki'
                    ? '자동 · 백과'
                    : autoSource === 'local'
                      ? '자동'
                      : '기본'}
              </span>
            </>
          ) : (
            <span className="item-auto-class-muted">
              제목을 입력하면 대분류 · 중분류 · 소분류 · 전자기기가 자동으로 표시됩니다
            </span>
          )}
        </div>

        <button
          type="button"
          className={`item-category-toggle-btn ${showCategoryEditor ? 'is-open' : ''}`}
          onClick={() => setShowCategoryEditor((prev) => !prev)}
          disabled={busy}
          aria-expanded={showCategoryEditor}
        >
          <SlidersHorizontal size={12} />
          <span>{showCategoryEditor ? '접기' : '분류 변경'}</span>
          {showCategoryEditor ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {/* 3. 필요할 때만 펼쳐지는 분류 수동 수정 패널 */}
      {showCategoryEditor && (
        <div className="item-category-collapse-panel">
          <div className="item-category-collapse-head">
            <span className="item-category-collapse-title">분류 직접 수정</span>
            {title.trim().length >= 1 && (
              <button
                type="button"
                className="text-link-btn inline-icon-link"
                onClick={() => void runAsyncAutoClassify(title, true)}
                disabled={busy || lookingUp}
              >
                <Sparkles size={12} />
                제목 기준 자동 재분류
              </button>
            )}
          </div>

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
                        setAutoSource(null);
                        setMajor(item);
                        if (major !== item) {
                          setMinor('');
                          setSub('');
                        }
                      }}
                      disabled={busy}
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
                disabled={busy}
                title="전자기기 여부 선택"
              >
                {isElectronic ? <Check size={11} strokeWidth={2.8} /> : <Cpu size={11} />}
                <span>전자기기</span>
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="item-minor">중분류</label>
            <input
              id="item-minor"
              type="text"
              placeholder="예: 주방용품, 드링크, 상하의, 가구, 자연물, 육"
              value={minor}
              onChange={(e) => {
                setManualCategory(true);
                setAutoSource(null);
                setMinor(e.target.value);
              }}
              disabled={busy}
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
                      setAutoSource(null);
                      setMinor(preset);
                      if (minor !== preset) setSub('');
                    }}
                    disabled={busy}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            )}
          </div>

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
                  setAutoSource(null);
                  setSub(e.target.value);
                }}
                disabled={busy}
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
                        setAutoSource(null);
                        setSub(sub === preset ? '' : preset);
                      }}
                      disabled={busy}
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
                disabled={busy}
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. 설명 (약품·위험물·응급도구는 효과·사용법·주의사항·해독법 자동 채우기 지원) */}
      <div className="field entry-content-field">
        <div className="field-label-row">
          <label htmlFor="item-description">
            설명
            {isMedicalLike && (
              <span className="field-inline-hint">
                {' '}
                (약품·위험물은 효과·사용법·주의사항·해독법 자동 입력)
              </span>
            )}
          </label>
          {isMedicalLike && title.trim().length >= 1 && (
            <button
              type="button"
              className="text-link-btn inline-icon-link"
              onClick={() => void handleAutoFillMedicalDesc()}
              disabled={busy || fillingDesc}
            >
              {fillingDesc ? <Loader2 size={12} className="spin-icon" /> : <Sparkles size={12} />}
              {fillingDesc ? '채우는 중...' : '약품 설명 자동 채우기'}
            </button>
          )}
        </div>
        <textarea
          id="item-description"
          rows={10}
          placeholder="물품의 특징, 용도, 설정, 메모 등을 자유롭게 적어 주세요. (Enter 저장 · Shift+Enter 줄바꿈)"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setManualDescription(e.target.value.trim().length > 0);
          }}
          onKeyDown={handleTextareaEnterToSubmit}
          disabled={busy}
        />
      </div>

      {localError && (
        <div className="alert alert-error" role="alert">
          <span>{localError}</span>
        </div>
      )}

      <div className="entry-editor-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
          취소
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {resolvingOnSubmit
            ? '자동 분류·저장 중...'
            : saving
              ? '저장 중...'
              : mode === 'create'
                ? '물품 추가하기'
                : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
