import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  DEFAULT_ITEM_META,
  findLocalMedicalItemDescription,
  isMedicalOrChemicalCategory,
  lookupMedicalItemDescription,
  type ItemMeta,
} from '../lib/itemUtils';

export interface ItemCategorySuggestions {
  cat1: string[];
  cat2: string[];
  cat3: string[];
  cat4: string[];
}

interface ItemEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: ItemMeta | null;
  initialTitle: string;
  initialDescription: string;
  suggestions?: ItemCategorySuggestions;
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
  suggestions,
  saving,
  onCancel,
  onSave,
}: ItemEntryEditorProps) {
  const base = initialMeta ?? DEFAULT_ITEM_META;

  const [major, setMajor] = useState(base.major);
  const [minor, setMinor] = useState(base.minor);
  const [sub, setSub] = useState(base.sub);
  const [detail, setDetail] = useState(base.detail);
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');
  const [manualDescription, setManualDescription] = useState(
    mode === 'edit' && initialDescription.trim().length > 0
  );
  const [fillingDesc, setFillingDesc] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const medLookupSeqRef = useRef(0);
  const debounceRef = useRef<number | null>(null);
  const cat1InputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const next = initialMeta ?? DEFAULT_ITEM_META;
    setMajor(next.major);
    setMinor(next.minor);
    setSub(next.sub);
    setDetail(next.detail);
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setManualDescription(mode === 'edit' && initialDescription.trim().length > 0);
    setFillingDesc(false);
    setLocalError(null);
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    medLookupSeqRef.current += 1;
    window.requestAnimationFrame(() => {
      cat1InputRef.current?.focus();
    });
  }, [mode, initialMeta, initialTitle, initialDescription]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, []);

  const isMedicalLike =
    isMedicalOrChemicalCategory(major, minor, sub, detail) ||
    Boolean(findLocalMedicalItemDescription(title));

  const runMedicalDescLookup = async (rawTitle: string, hint: string) => {
    const clean = rawTitle.trim();
    if (!clean) return;
    const seq = ++medLookupSeqRef.current;
    setFillingDesc(true);
    try {
      const medDesc = await lookupMedicalItemDescription(clean, hint);
      if (seq === medLookupSeqRef.current && medDesc) {
        setDescription(medDesc);
      }
    } finally {
      if (seq === medLookupSeqRef.current) {
        setFillingDesc(false);
      }
    }
  };

  const handleAutoFillMedicalDesc = async () => {
    const clean = title.trim();
    if (!clean) return;
    setManualDescription(false);
    await runMedicalDescLookup(clean, `${major} ${minor} ${sub} ${detail}`);
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    setLocalError(null);

    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    medLookupSeqRef.current += 1;
    setFillingDesc(false);

    const clean = nextTitle.trim();
    if (!clean) {
      if (!manualDescription) setDescription('');
      return;
    }

    if (manualDescription) return;

    // 1) 로컬 약품·위험물·응급도구 사전 즉시 자동 채우기 (0ms)
    const localMedDesc = findLocalMedicalItemDescription(clean);
    if (localMedDesc) {
      setDescription(localMedDesc);
      return;
    }

    // 2) 분류 1~4에 약품/의학/위험물/화학이 적혀 있으면 백과로 약품 설명 자동 채우기
    const hint = `${major} ${minor} ${sub} ${detail}`;
    const isSearchable =
      (clean.length >= 2 || /^[가-힣]$/.test(clean)) && !/[ㄱ-ㅎㅏ-ㅣ]/.test(clean);
    if (isMedicalOrChemicalCategory(major, minor, sub, detail) && isSearchable) {
      debounceRef.current = window.setTimeout(() => {
        void runMedicalDescLookup(clean, hint);
      }, 450);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setLocalError('제목을 입력해 주세요.');
      return;
    }

    await onSave({
      title: cleanTitle,
      meta: {
        major: major.trim(),
        minor: minor.trim(),
        sub: sub.trim(),
        detail: detail.trim(),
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

      {/* 분류 1 ~ 분류 4 직접 입력 */}
      <div className="item-class-grid">
        <div className="field">
          <label htmlFor="item-cat-1">분류 1</label>
          <input
            ref={cat1InputRef}
            id="item-cat-1"
            type="text"
            list="item-cat1-suggestions"
            placeholder="예: 물품, 음식, 의류"
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            autoFocus
            disabled={saving}
          />
          {suggestions && suggestions.cat1.length > 0 && (
            <datalist id="item-cat1-suggestions">
              {suggestions.cat1.map((val) => (
                <option key={val} value={val} />
              ))}
            </datalist>
          )}
        </div>

        <div className="field">
          <label htmlFor="item-cat-2">분류 2</label>
          <input
            id="item-cat-2"
            type="text"
            list="item-cat2-suggestions"
            placeholder="예: 주방용품, 의학용품"
            value={minor}
            onChange={(e) => setMinor(e.target.value)}
            disabled={saving}
          />
          {suggestions && suggestions.cat2.length > 0 && (
            <datalist id="item-cat2-suggestions">
              {suggestions.cat2.map((val) => (
                <option key={val} value={val} />
              ))}
            </datalist>
          )}
        </div>

        <div className="field">
          <label htmlFor="item-cat-3">분류 3</label>
          <input
            id="item-cat-3"
            type="text"
            list="item-cat3-suggestions"
            placeholder="예: 식기, 위험물"
            value={sub}
            onChange={(e) => setSub(e.target.value)}
            disabled={saving}
          />
          {suggestions && suggestions.cat3.length > 0 && (
            <datalist id="item-cat3-suggestions">
              {suggestions.cat3.map((val) => (
                <option key={val} value={val} />
              ))}
            </datalist>
          )}
        </div>

        <div className="field">
          <label htmlFor="item-cat-4">분류 4</label>
          <input
            id="item-cat-4"
            type="text"
            list="item-cat4-suggestions"
            placeholder="예: 전자기기, 그릇"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            disabled={saving}
          />
          {suggestions && suggestions.cat4.length > 0 && (
            <datalist id="item-cat4-suggestions">
              {suggestions.cat4.map((val) => (
                <option key={val} value={val} />
              ))}
            </datalist>
          )}
        </div>
      </div>

      {/* 제목 */}
      <div className="field">
        <label htmlFor="item-title">
          제목 <span className="req">*</span>
        </label>
        <input
          id="item-title"
          type="text"
          placeholder="물품 이름을 입력하세요 (염산·연고·진통제 등 약품은 설명 자동 채우기)"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          disabled={saving}
        />
      </div>

      {/* 설명 (약품·위험물·응급도구는 효과·사용법·주의사항·해독법 자동 채우기 유지) */}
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
              disabled={saving || fillingDesc}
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
