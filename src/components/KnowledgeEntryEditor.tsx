import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BookOpen, ChevronRight, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  findLocalKnowledgePreset,
  KNOWLEDGE_MAJOR_PRESETS,
  lookupKnowledgeInfo,
  type KnowledgeCandidate,
  type KnowledgeMeta,
} from '../lib/knowledgeUtils';

interface KnowledgeEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: KnowledgeMeta | null;
  initialTitle: string;
  initialSummary: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: {
    title: string;
    meta: KnowledgeMeta;
    summary: string;
  }) => Promise<void>;
}

export function KnowledgeEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialSummary,
  saving,
  onCancel,
  onSave,
}: KnowledgeEntryEditorProps) {
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [major, setMajor] = useState(initialMeta?.major ?? '');
  const [minor, setMinor] = useState(initialMeta?.minor ?? '');
  const [summary, setSummary] = useState(mode === 'edit' ? initialSummary : '');

  const [manualCategory, setManualCategory] = useState(mode === 'edit');
  const [manualSummary, setManualSummary] = useState(
    mode === 'edit' && Boolean(initialSummary.trim())
  );
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupHint, setLookupHint] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<KnowledgeCandidate[]>([]);
  const [selectedCandidateTitle, setSelectedCandidateTitle] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const reqSeqRef = useRef(0);

  useEffect(() => {
    setTitle(mode === 'edit' ? initialTitle : '');
    setMajor(initialMeta?.major ?? '');
    setMinor(initialMeta?.minor ?? '');
    setSummary(mode === 'edit' ? initialSummary : '');
    setManualCategory(mode === 'edit');
    setManualSummary(mode === 'edit' && Boolean(initialSummary.trim()));
    setLookingUp(false);
    setLookupHint(null);
    setCandidates([]);
    setSelectedCandidateTitle(null);
    setLocalError(null);
  }, [mode, initialMeta, initialTitle, initialSummary]);

  const runLookup = async (rawTitle: string, force = false) => {
    const trimmed = rawTitle.trim();
    if (trimmed.length < 2) return;

    const seq = ++reqSeqRef.current;

    // 1) 로컬 프리셋은 0ms 즉시 적용
    const preset = findLocalKnowledgePreset(trimmed);
    if (preset) {
      if (!manualCategory || force) {
        setMajor(preset.major);
        setMinor(preset.minor);
      }
      if (!manualSummary || force) {
        setSummary(preset.summary);
      }
      setLookupHint(`${preset.major} - ${preset.minor} - ${trimmed} 자동 입력됨`);
      setCandidates([]);
      setSelectedCandidateTitle(null);
      setLookingUp(false);
      return;
    }

    // 2) 한국어 위키백과 공개 요약 조회 (동음이의어·유사 표제어 검색 포함)
    setLookingUp(true);
    try {
      const result = await lookupKnowledgeInfo(trimmed);
      if (seq !== reqSeqRef.current) return;

      if (!result) {
        setCandidates([]);
        setSelectedCandidateTitle(null);
        if (force) {
          setLookupHint('일치하는 백과 정보를 찾지 못했습니다. 분류와 설명을 직접 입력해 주세요.');
        }
        return;
      }

      if (!manualCategory || force) {
        setMajor(result.major);
        setMinor(result.minor);
      }
      if (result.summary && (!manualSummary || force)) {
        setSummary(result.summary);
      }
      setCandidates(result.candidates ?? []);
      setSelectedCandidateTitle(result.matchedTitle ?? null);

      const matchedLabel =
        result.matchedTitle && result.matchedTitle !== trimmed
          ? `${trimmed} → ${result.matchedTitle}`
          : trimmed;
      setLookupHint(
        result.source === 'wikipedia'
          ? `${result.major} - ${result.minor} - ${matchedLabel} (자동 요약 완료)`
          : result.source === 'wiktionary'
            ? `${result.major} - ${result.minor} - ${matchedLabel} (낱말사전 요약 완료)`
            : `${result.major} - ${result.minor} 분류 자동 지정됨`
      );
    } finally {
      if (seq === reqSeqRef.current) {
        setLookingUp(false);
      }
    }
  };

  const applyCandidate = (cand: KnowledgeCandidate) => {
    setMajor(cand.major);
    setMinor(cand.minor);
    setSummary(cand.summary);
    setSelectedCandidateTitle(cand.pageTitle);
    setManualCategory(false);
    setManualSummary(false);
    setLookupHint(`${cand.major} - ${cand.minor} - ${cand.pageTitle} 적용됨`);
  };

  // 제목 입력 후 잠시 멈추면 자동으로 대분류·중분류·설명 조회
  useEffect(() => {
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      setLookupHint(null);
      return;
    }
    if (manualCategory && manualSummary) return;

    const preset = findLocalKnowledgePreset(trimmed);
    if (preset) {
      runLookup(trimmed, false);
      return;
    }

    const timer = window.setTimeout(() => {
      runLookup(trimmed, false);
    }, 550);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setLocalError('지식 제목을 입력해 주세요.');
      return;
    }

    await onSave({
      title: title.trim(),
      meta: {
        major: major.trim() || '기타',
        minor: minor.trim() || '일반',
      },
      summary,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 지식 추가' : '지식 편집'}</h2>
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

      {/* 실시간 분류 경로 미리보기: 미술 - 그림 - 추상화 */}
      <div className="knowledge-path-bar">
        <BookOpen size={15} className="knowledge-path-icon" />
        <span className="knowledge-path-major">{major.trim() || '대분류'}</span>
        <ChevronRight size={14} className="breadcrumb-sep" />
        <span className="knowledge-path-minor">{minor.trim() || '중분류'}</span>
        <ChevronRight size={14} className="breadcrumb-sep" />
        <span className="knowledge-path-title">{title.trim() || '지식 제목'}</span>
      </div>

      {/* 지식 제목 + 자동 채우기 */}
      <div className="field">
        <div className="field-label-row">
          <label htmlFor="knowledge-title">
            지식 제목 <span className="req">*</span>
          </label>
          {title.trim().length >= 2 && (
            <button
              type="button"
              className="text-link-btn inline-icon-link"
              onClick={() => {
                setManualCategory(false);
                setManualSummary(false);
                runLookup(title, true);
              }}
              disabled={saving || lookingUp}
            >
              {lookingUp ? <Loader2 size={12} className="spin-icon" /> : <Wand2 size={12} />}
              분류·설명 자동 채우기
            </button>
          )}
        </div>
        <input
          id="knowledge-title"
          type="text"
          placeholder="예: 추상화, 인상주의, 양자역학, 대위법, 고딕 건축, 연금술"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setLocalError(null);
          }}
          autoFocus
          disabled={saving}
        />
        {lookingUp && (
          <span className="color-match-hint">
            <Loader2 size={12} className="inline-sparkle spin-icon" /> 지식 분류와 설명을 찾는
            중...
          </span>
        )}
        {!lookingUp && lookupHint && (
          <span className="color-match-hint">
            <Sparkles size={12} className="inline-sparkle" /> {lookupHint}
          </span>
        )}
        {!lookingUp && candidates.length > 1 && (
          <div className="ability-name-suggestions" role="group" aria-label="관련 백과 문서 선택">
            <span className="ability-name-suggestions-label">다른 뜻 선택:</span>
            {candidates.map((cand) => (
              <button
                key={cand.pageTitle}
                type="button"
                className={`mini-chip ${selectedCandidateTitle === cand.pageTitle ? 'is-selected' : ''}`}
                onClick={() => applyCandidate(cand)}
                disabled={saving}
              >
                {cand.pageTitle}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 대분류 / 중분류 */}
      <div className="color-fields-grid">
        <div className="field">
          <label htmlFor="knowledge-major">대분류</label>
          <input
            id="knowledge-major"
            type="text"
            placeholder="예: 미술, 과학, 음악, 역사"
            value={major}
            onChange={(e) => {
              setMajor(e.target.value);
              setManualCategory(true);
            }}
            disabled={saving}
          />
        </div>

        <div className="field">
          <label htmlFor="knowledge-minor">중분류</label>
          <input
            id="knowledge-minor"
            type="text"
            placeholder="예: 그림, 물리학, 이론"
            value={minor}
            onChange={(e) => {
              setMinor(e.target.value);
              setManualCategory(true);
            }}
            disabled={saving}
          />
        </div>
      </div>

      <div className="chip-picker" aria-label="대분류 빠른 선택">
        {KNOWLEDGE_MAJOR_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`mini-chip ${major === preset ? 'is-selected' : ''}`}
            onClick={() => {
              setMajor(preset);
              setManualCategory(true);
            }}
            disabled={saving}
          >
            {preset}
          </button>
        ))}
      </div>

      {/* 간단한 설명 */}
      <div className="field">
        <label htmlFor="knowledge-summary">간단한 설명</label>
        <textarea
          id="knowledge-summary"
          rows={8}
          placeholder="지식 제목을 입력하면 대분류·중분류와 간단한 설명이 자동으로 채워집니다. (Enter 저장 · Shift+Enter 줄바꿈)"
          value={summary}
          onChange={(e) => {
            setSummary(e.target.value);
            setManualSummary(e.target.value.trim().length > 0);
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
          {saving ? '저장 중...' : mode === 'create' ? '지식 추가하기' : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
