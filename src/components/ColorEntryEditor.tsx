import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Pipette, Sparkles } from 'lucide-react';
import {
  formatRgb,
  getContrastTextColor,
  parseHex,
  parseRgb,
  resolveColorByName,
  resolveColorFromRgb,
  rgbToHex,
  searchColors,
  type ColorDictItem,
  type ColorMeta,
} from '../lib/colorUtils';

interface ColorEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: ColorMeta | null;
  initialTitle: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: { title: string; meta: ColorMeta }) => Promise<void>;
}

const DEFAULT_META: ColorMeta = {
  ko: '하늘색',
  en: 'Sky Blue',
  hex: '#87CEEB',
  rgb: 'rgb(135, 206, 235)',
};

export function ColorEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  saving,
  onCancel,
  onSave,
}: ColorEntryEditorProps) {
  const base = initialMeta ?? DEFAULT_META;

  const [quickInput, setQuickInput] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<'quick' | 'ko' | 'en' | null>(null);

  const [koName, setKoName] = useState(
    mode === 'edit' ? initialMeta?.ko || initialTitle : base.ko
  );
  const [enName, setEnName] = useState(base.en);
  const [hexInput, setHexInput] = useState(base.hex);
  const [rgbInput, setRgbInput] = useState(base.rgb);
  const [pickerHex, setPickerHex] = useState(base.hex);
  const [matchHint, setMatchHint] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const next = initialMeta ?? DEFAULT_META;
    setKoName(mode === 'edit' ? initialMeta?.ko || initialTitle : next.ko);
    setEnName(next.en);
    setHexInput(next.hex);
    setRgbInput(next.rgb);
    setPickerHex(next.hex);
    setQuickInput('');
    setActiveDropdown(null);
    setMatchHint(null);
    setLocalError(null);
  }, [mode, initialMeta, initialTitle]);

  const applyDictItem = (item: ColorDictItem, hintText?: string) => {
    const rgb = parseHex(item.hex);
    const rgbStr = rgb ? formatRgb(rgb) : '';
    setKoName(item.ko);
    setEnName(item.en);
    setHexInput(item.hex);
    setRgbInput(rgbStr);
    setPickerHex(item.hex);
    setMatchHint(hintText ?? `선택됨: ${item.ko} (${item.en})`);
    setActiveDropdown(null);
    setLocalError(null);
  };

  const applyFromRgb = (
    r: number,
    g: number,
    b: number,
    source: 'picker' | 'hex' | 'rgb' | 'quick'
  ) => {
    const { meta, isExactName } = resolveColorFromRgb({ r, g, b });
    setKoName(meta.ko);
    setEnName(meta.en);
    if (source !== 'hex') setHexInput(meta.hex);
    if (source !== 'rgb') setRgbInput(meta.rgb);
    setPickerHex(meta.hex);
    setMatchHint(
      isExactName
        ? `정확한 색상 일치: ${meta.ko} (${meta.en})`
        : `가장 가까운 색상으로 자동 입력됨: ${meta.ko} (${meta.en})`
    );
    setLocalError(null);
  };

  // 통합 빠른 입력: 한글 / 영어 / 수식어 조합 / HEX / RGB 아무거나 인식
  const handleQuickInputChange = (value: string) => {
    setQuickInput(value);
    setActiveDropdown('quick');

    const parsedHex = parseHex(value);
    if (parsedHex) {
      applyFromRgb(parsedHex.r, parsedHex.g, parsedHex.b, 'quick');
      setActiveDropdown(null);
      return;
    }

    const parsedRgb = parseRgb(value);
    if (parsedRgb) {
      applyFromRgb(parsedRgb.r, parsedRgb.g, parsedRgb.b, 'quick');
      setActiveDropdown(null);
      return;
    }

    const resolved = resolveColorByName(value);
    if (resolved) {
      setKoName(resolved.meta.ko);
      setEnName(resolved.meta.en);
      setHexInput(resolved.meta.hex);
      setRgbInput(resolved.meta.rgb);
      setPickerHex(resolved.meta.hex);
      setMatchHint(resolved.hint);
      setLocalError(null);
    }
  };

  const handlePickerChange = (hex: string) => {
    const rgb = parseHex(hex);
    if (!rgb) return;
    applyFromRgb(rgb.r, rgb.g, rgb.b, 'picker');
  };

  const handleKoChange = (value: string) => {
    setKoName(value);
    setActiveDropdown('ko');
    const resolved = resolveColorByName(value);
    if (resolved) {
      setEnName(resolved.meta.en);
      setHexInput(resolved.meta.hex);
      setRgbInput(resolved.meta.rgb);
      setPickerHex(resolved.meta.hex);
      setMatchHint(resolved.hint);
      setLocalError(null);
    }
  };

  const handleEnChange = (value: string) => {
    setEnName(value);
    setActiveDropdown('en');
    const resolved = resolveColorByName(value);
    if (resolved) {
      setKoName(resolved.meta.ko);
      setHexInput(resolved.meta.hex);
      setRgbInput(resolved.meta.rgb);
      setPickerHex(resolved.meta.hex);
      setMatchHint(resolved.hint);
      setLocalError(null);
    }
  };

  const handleHexChange = (value: string) => {
    setHexInput(value);
    const rgb = parseHex(value);
    if (rgb) {
      applyFromRgb(rgb.r, rgb.g, rgb.b, 'hex');
    }
  };

  const handleRgbChange = (value: string) => {
    setRgbInput(value);
    const rgb = parseRgb(value);
    if (rgb) {
      applyFromRgb(rgb.r, rgb.g, rgb.b, 'rgb');
    }
  };

  const quickSuggestions = useMemo(() => searchColors(quickInput, 8), [quickInput]);
  const koSuggestions = useMemo(
    () => (koName.trim() ? searchColors(koName, 6) : []),
    [koName]
  );
  const enSuggestions = useMemo(
    () => (enName.trim() ? searchColors(enName, 6) : []),
    [enName]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedKo = koName.trim();
    const trimmedEn = enName.trim();

    if (!trimmedKo && !trimmedEn) {
      setLocalError('한글 이름 또는 영어 이름을 입력해 주세요.');
      return;
    }

    const validRgb = parseHex(hexInput) ?? parseRgb(rgbInput) ?? parseHex(pickerHex);
    if (!validRgb) {
      setLocalError('올바른 HEX 또는 RGB 값을 입력해 주세요.');
      return;
    }

    const normalizedHex = rgbToHex(validRgb);
    const normalizedRgb = formatRgb(validRgb);

    await onSave({
      title: trimmedKo || trimmedEn,
      meta: {
        ko: trimmedKo || trimmedEn,
        en: trimmedEn,
        hex: normalizedHex,
        rgb: normalizedRgb,
      },
    });
  };

  const contrastText = getContrastTextColor(pickerHex);

  const renderSuggestions = (items: ColorDictItem[], source: 'quick' | 'ko' | 'en') => {
    if (activeDropdown !== source || items.length === 0) return null;
    return (
      <div className="color-suggestions" role="listbox">
        {items.map((item) => (
          <button
            key={`${source}-${item.ko}-${item.hex}`}
            type="button"
            className="color-suggestion-item"
            onMouseDown={(e) => {
              e.preventDefault();
              if (source === 'quick') setQuickInput(item.ko);
              applyDictItem(item);
            }}
          >
            <span
              className="color-dot-sm"
              style={{ backgroundColor: item.hex }}
              aria-hidden="true"
            />
            <span className="suggestion-ko">{item.ko}</span>
            <span className="suggestion-en">{item.en}</span>
            <span className="suggestion-hex">{item.hex}</span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 색 자료 추가' : '색 자료 편집'}</h2>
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

      {/* 라이브 색상 미리보기 & 컬러 피커 */}
      <div
        className="color-live-banner"
        style={{ backgroundColor: pickerHex, color: contrastText }}
      >
        <div className="color-live-info">
          <div className="color-live-ko">{koName.trim() || '색상 이름'}</div>
          <div className="color-live-sub">
            {enName.trim() || 'Color'} · {pickerHex} · {rgbInput}
          </div>
        </div>

        <label className="color-picker-btn" title="색상 직접 선택">
          <Pipette size={15} />
          <span>색상 선택</span>
          <input
            type="color"
            value={pickerHex}
            onChange={(e) => handlePickerChange(e.target.value)}
            disabled={saving}
          />
        </label>
      </div>

      {/* 통합 자동완성 입력창 */}
      <div className="field color-quick-field">
        <label htmlFor="color-quick-input">
          <Sparkles size={13} className="inline-sparkle" /> 빠른 색 입력 (한글 · 영어 · 수식어 ·
          HEX · RGB 아무거나 입력)
        </label>
        <div className="color-quick-wrap">
          <input
            id="color-quick-input"
            type="text"
            placeholder="예: 하늘색, 연한 보라, 로즈골드, Crimson, #87CEEB, 135, 206, 235"
            value={quickInput}
            onChange={(e) => handleQuickInputChange(e.target.value)}
            onFocus={() => setActiveDropdown('quick')}
            onBlur={() => window.setTimeout(() => setActiveDropdown(null), 160)}
            disabled={saving}
            autoComplete="off"
          />
          {renderSuggestions(quickSuggestions, 'quick')}
        </div>
        {matchHint && <span className="color-match-hint">{matchHint}</span>}
      </div>

      {/* 4개 연동 필드: 한글 이름 / 영어 이름 / HEX / RGB */}
      <div className="color-fields-grid">
        <div className="field">
          <label htmlFor="color-ko">
            한글 이름 <span className="req">*</span>
          </label>
          <div className="color-quick-wrap">
            <input
              id="color-ko"
              type="text"
              placeholder="예: 하늘색, 연한 보라, 로즈골드"
              value={koName}
              onChange={(e) => handleKoChange(e.target.value)}
              onFocus={() => setActiveDropdown('ko')}
              onBlur={() => window.setTimeout(() => setActiveDropdown(null), 160)}
              disabled={saving}
              autoComplete="off"
            />
            {renderSuggestions(koSuggestions, 'ko')}
          </div>
        </div>

        <div className="field">
          <label htmlFor="color-en">영어 이름</label>
          <div className="color-quick-wrap">
            <input
              id="color-en"
              type="text"
              placeholder="예: Sky Blue, Deep Red"
              value={enName}
              onChange={(e) => handleEnChange(e.target.value)}
              onFocus={() => setActiveDropdown('en')}
              onBlur={() => window.setTimeout(() => setActiveDropdown(null), 160)}
              disabled={saving}
              autoComplete="off"
            />
            {renderSuggestions(enSuggestions, 'en')}
          </div>
        </div>

        <div className="field">
          <label htmlFor="color-hex">HEX</label>
          <input
            id="color-hex"
            type="text"
            placeholder="#87CEEB"
            value={hexInput}
            onChange={(e) => handleHexChange(e.target.value)}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="color-rgb">RGB</label>
          <input
            id="color-rgb"
            type="text"
            placeholder="rgb(135, 206, 235)"
            value={rgbInput}
            onChange={(e) => handleRgbChange(e.target.value)}
            disabled={saving}
          />
        </div>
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
          {saving ? '저장 중...' : mode === 'create' ? '색 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
