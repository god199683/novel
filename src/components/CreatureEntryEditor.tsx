import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Layers, Loader2, Sparkles } from 'lucide-react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  CREATURE_HABITAT_LABELS,
  CREATURE_HABITAT_LIST,
  CREATURE_KIND_LABELS,
  CREATURE_KIND_LIST,
  CREATURE_REALM_LABELS,
  CREATURE_REALM_LIST,
  formatCreatureHabitatLabel,
  getCreatureHabitatComboKey,
  getMetaHabitats,
  inferCreatureHabitats,
  inferLocalCreatureProfile,
  lookupCreatureProfile,
  normalizeCreatureHabitats,
  type CreatureAutoFillResult,
  type CreatureHabitat,
  type CreatureKind,
  type CreatureMeta,
  type CreatureRealm,
} from '../lib/creatureUtils';

export interface CreatureSavePayload {
  title: string;
  meta: CreatureMeta;
  description: string;
}

interface CreatureEntryEditorProps {
  mode: 'create' | 'edit';
  initialMeta: CreatureMeta | null;
  initialTitle: string;
  initialDescription: string;
  saving: boolean;
  onCancel: () => void;
  onSave: (payload: CreatureSavePayload | CreatureSavePayload[]) => Promise<void>;
}

export function CreatureEntryEditor({
  mode,
  initialMeta,
  initialTitle,
  initialDescription,
  saving,
  onCancel,
  onSave,
}: CreatureEntryEditorProps) {
  const [kind, setKind] = useState<CreatureKind>(initialMeta?.kind ?? 'animal');
  const [realm, setRealm] = useState<CreatureRealm>(initialMeta?.realm ?? 'real');
  const [habitats, setHabitats] = useState<CreatureHabitat[]>(() => getMetaHabitats(initialMeta));
  const [saveBothRealms, setSaveBothRealms] = useState(false);

  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [realDescription, setRealDescription] = useState(
    mode === 'edit' && (initialMeta?.realm ?? 'real') === 'real' ? initialDescription : ''
  );
  const [fantasyDescription, setFantasyDescription] = useState(
    mode === 'edit' && initialMeta?.realm === 'fantasy' ? initialDescription : ''
  );

  const [manualKind, setManualKind] = useState(mode === 'edit');
  const [manualHabitat, setManualHabitat] = useState(mode === 'edit');
  const [manualRealmChoice, setManualRealmChoice] = useState(mode === 'edit');

  const [autoStatus, setAutoStatus] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const lookupSeqRef = useRef(0);
  const debounceRef = useRef<number | null>(null);
  const isComposingRef = useRef(false);

  useEffect(() => {
    const initRealm = initialMeta?.realm ?? 'real';
    setKind(initialMeta?.kind ?? 'animal');
    setRealm(initRealm);
    setHabitats(getMetaHabitats(initialMeta));
    setSaveBothRealms(false);
    setTitle(mode === 'edit' ? initialTitle : '');
    setRealDescription(mode === 'edit' && initRealm === 'real' ? initialDescription : '');
    setFantasyDescription(mode === 'edit' && initRealm === 'fantasy' ? initialDescription : '');
    setManualKind(mode === 'edit');
    setManualHabitat(mode === 'edit');
    setManualRealmChoice(mode === 'edit');
    setAutoStatus(null);
    setLookingUp(false);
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

  const applyProfileResult = (result: CreatureAutoFillResult, force = false) => {
    const effectiveKind: CreatureKind = force || !manualKind ? result.kind : kind;
    if (force || !manualKind) {
      setKind(result.kind);
    }
    if (force || !manualHabitat) {
      setHabitats(result.habitats);
    }

    if (mode === 'create' && (force || !manualRealmChoice)) {
      if (result.hasBothRealms) {
        setSaveBothRealms(true);
        setRealm('real');
      } else {
        setSaveBothRealms(false);
        setRealm(result.defaultRealm);
      }
    }

    const realmText = result.hasBothRealms
      ? '현실 + 판타지 둘 다 감지'
      : CREATURE_REALM_LABELS[result.defaultRealm];
    const srcText = result.source === 'wiki' ? ' · 백과' : '';
    setAutoStatus(
      `${CREATURE_KIND_LABELS[effectiveKind]} · ${formatCreatureHabitatLabel(result.habitats)} · ${realmText}${srcText}`
    );
  };

  const runAsyncAutoFill = async (rawTitle: string, force = false) => {
    const clean = rawTitle.trim();
    if (!clean) return;
    const seq = ++lookupSeqRef.current;
    setLookingUp(true);
    try {
      const result = await lookupCreatureProfile(clean);
      if (seq !== lookupSeqRef.current) return;
      if (result) {
        applyProfileResult(result, force);
        if (force) {
          setManualKind(false);
          setManualHabitat(false);
          if (mode === 'create') setManualRealmChoice(false);
        }
      } else if (!force) {
        if (!manualHabitat) setHabitats(inferCreatureHabitats(clean));
        setAutoStatus(null);
      }
    } finally {
      if (seq === lookupSeqRef.current) {
        setLookingUp(false);
      }
    }
  };

  const toggleHabitat = (target: CreatureHabitat) => {
    setManualHabitat(true);
    setHabitats((prev) => {
      if (prev.includes(target)) {
        if (prev.length === 1) return prev; // 최소 1개 유지
        return normalizeCreatureHabitats(prev.filter((h) => h !== target));
      }
      return normalizeCreatureHabitats([...prev, target]);
    });
  };

  const triggerAutoDetect = (rawTitle: string) => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    lookupSeqRef.current += 1;
    setLookingUp(false);

    const clean = rawTitle.trim();
    if (!clean) {
      setAutoStatus(null);
      return;
    }

    // 1) 로컬 사전 즉시 자동 분류 (한글 조합 중 중간 글자 '배'→'뱀' 오매칭을 막기 위해 조합 완료 시 또는 220ms 후 적용)
    const localHit = inferLocalCreatureProfile(clean);
    if (localHit) {
      const delay = isComposingRef.current ? 260 : 0;
      if (delay === 0) {
        applyProfileResult(localHit, false);
      } else {
        debounceRef.current = window.setTimeout(() => {
          applyProfileResult(localHit, false);
        }, delay);
      }
      return;
    }

    // 2) 사전에 없는 동식물은 완성형 한글 1글자 이상이면 420ms 후 무료 위키백과·위키낱말사전 자동 조회
    setAutoStatus(null);
    const isSearchable =
      (clean.length >= 2 || /^[가-힣]$/.test(clean)) && !/[ㄱ-ㅎㅏ-ㅣ]/.test(clean);
    if (isSearchable) {
      debounceRef.current = window.setTimeout(() => {
        void runAsyncAutoFill(clean, false);
      }, 420);
    }
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    setLocalError(null);
    triggerAutoDetect(nextTitle);
  };

  const activeSingleDescription = realm === 'fantasy' ? fantasyDescription : realDescription;

  const handleSingleDescChange = (val: string) => {
    if (realm === 'fantasy') {
      setFantasyDescription(val);
    } else {
      setRealDescription(val);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setLocalError('생명체 이름을 입력해 주세요.');
      return;
    }

    const cleanHabitats = normalizeCreatureHabitats(habitats);

    if (mode === 'create' && saveBothRealms) {
      await onSave([
        {
          title: cleanTitle,
          meta: { kind, realm: 'real', habitats: cleanHabitats, habitat: cleanHabitats[0] },
          description: realDescription,
        },
        {
          title: cleanTitle.includes('(판타지)') ? cleanTitle : `${cleanTitle} (판타지)`,
          meta: { kind, realm: 'fantasy', habitats: cleanHabitats, habitat: cleanHabitats[0] },
          description: fantasyDescription,
        },
      ]);
      return;
    }

    const habitatChanged =
      mode === 'edit' &&
      getCreatureHabitatComboKey(cleanHabitats) !==
        getCreatureHabitatComboKey(getMetaHabitats(initialMeta));

    const preservedPlacement =
      !habitatChanged && initialMeta?.hasPlaced
        ? {
            x: initialMeta.x,
            y: initialMeta.y,
            hasPlaced: initialMeta.hasPlaced,
            ...(initialMeta.manualPos ? { manualPos: true } : {}),
          }
        : {};

    await onSave({
      title: cleanTitle,
      meta: {
        ...preservedPlacement,
        kind,
        realm,
        habitats: cleanHabitats,
        habitat: cleanHabitats[0],
      },
      description: activeSingleDescription,
    });
  };

  return (
    <form className="entry-editor" onSubmit={handleSubmit}>
      <div className="entry-editor-head">
        <h2>{mode === 'create' ? '새 생명체 추가' : '생명체 편집'}</h2>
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
            {saving
              ? '저장 중...'
              : mode === 'create' && saveBothRealms
                ? '현실·판타지 2개 저장'
                : mode === 'create'
                  ? '추가하기'
                  : '저장하기'}
          </button>
        </div>
      </div>

      {/* 초컴팩트 인라인 구분(동물/식물) + 영역(공/육/해) + 세계(현실/판타지/둘 다 따로) 선택 */}
      <div className="relation-selector-panel">
        <div className="relation-selector-grid">
          <div className="relation-selector-cell">
            <span className="relation-selector-label">구분</span>
            <div className="relation-seg-row is-two" role="radiogroup" aria-label="생명체 구분 선택">
              {CREATURE_KIND_LIST.map((item) => {
                const active = kind === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                    onClick={() => {
                      setManualKind(true);
                      setKind(item);
                    }}
                    disabled={saving}
                  >
                    {CREATURE_KIND_LABELS[item]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relation-selector-cell">
            <span className="relation-selector-label">영역</span>
            <div className="relation-seg-row is-three" role="group" aria-label="공·육·해 중복 선택">
              {CREATURE_HABITAT_LIST.map((item) => {
                const active = habitats.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    className={`relation-seg-btn is-check-seg ${active ? 'is-active' : ''}`}
                    onClick={() => toggleHabitat(item)}
                    disabled={saving}
                    title="중복 선택 가능 (예: 공·육, 육·해, 공·육·해)"
                  >
                    {active && <Check size={10} strokeWidth={2.8} />}
                    <span>{CREATURE_HABITAT_LABELS[item]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relation-selector-inline-row is-creation-kinds">
          <span className="relation-selector-label">세계</span>
          <div
            className="relation-seg-row is-two is-narrow"
            role="radiogroup"
            aria-label="현실/판타지 선택"
          >
            {CREATURE_REALM_LIST.map((item) => {
              const active = !saveBothRealms && realm === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`relation-seg-btn ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setManualRealmChoice(true);
                    setSaveBothRealms(false);
                    setRealm(item);
                  }}
                  disabled={saving}
                >
                  {CREATURE_REALM_LABELS[item]}
                </button>
              );
            })}
          </div>
          {mode === 'create' && (
            <button
              type="button"
              aria-pressed={saveBothRealms}
              className={`item-electronic-pill ${saveBothRealms ? 'is-active' : ''}`}
              onClick={() => {
                setManualRealmChoice(true);
                setSaveBothRealms((prev) => !prev);
              }}
              disabled={saving}
              title="현실 버전과 판타지 버전을 각각 따로 2개의 항목으로 저장합니다"
            >
              {saveBothRealms ? <Check size={11} strokeWidth={2.8} /> : <Layers size={11} />}
              <span>둘 다 따로</span>
            </button>
          )}
        </div>
      </div>

      {/* 이름 + 자동 채우기 */}
      <div className="field">
        <div className="field-label-row">
          <label htmlFor="creature-name">
            이름 <span className="req">*</span>
            {lookingUp ? (
              <span className="field-inline-hint">
                {' '}
                · <Loader2 size={11} className="spin-icon" /> 백과로 자동 채우는 중...
              </span>
            ) : autoStatus ? (
              <span className="field-inline-hint"> · 자동 분류 ({autoStatus})</span>
            ) : null}
          </label>
          {title.trim().length >= 1 && (
            <button
              type="button"
              className="text-link-btn inline-icon-link"
              onClick={() => void runAsyncAutoFill(title, true)}
              disabled={saving || lookingUp}
            >
              <Sparkles size={12} />
              분류 자동 채우기
            </button>
          )}
        </div>
        <input
          id="creature-name"
          type="text"
          placeholder={
            kind === 'animal'
              ? '예: 소, 뱀, 늑대, 오징어, 꿀벌, 드래곤 (구분·영역·세계 자동 분류)'
              : '예: 무궁화, 고추, 벼, 장미, 세계수, 만드라고라 (구분·영역·세계 자동 분류)'
          }
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          onCompositionStart={() => {
            isComposingRef.current = true;
          }}
          onCompositionEnd={(e) => {
            isComposingRef.current = false;
            triggerAutoDetect(e.currentTarget.value);
          }}
          autoFocus
          disabled={saving}
        />
      </div>

      {/* 설명 입력: 둘 다 따로 저장 모드일 때는 현실·판타지 2개 입력칸을 나란히 표시 */}
      {mode === 'create' && saveBothRealms ? (
        <div className="creature-dual-editors">
          <div className="field">
            <label htmlFor="creature-desc-real">
              <span className="creature-realm-badge is-real">현실</span> 저장 제목:{' '}
              <strong>{title.trim() || '이름'}</strong>
            </label>
            <textarea
              id="creature-desc-real"
              rows={7}
              placeholder="현실 기준 설명을 직접 입력하세요. (Enter 저장 · Shift+Enter 줄바꿈)"
              value={realDescription}
              onChange={(e) => setRealDescription(e.target.value)}
              onKeyDown={handleTextareaEnterToSubmit}
              disabled={saving}
            />
          </div>

          <div className="field">
            <label htmlFor="creature-desc-fantasy">
              <span className="creature-realm-badge is-fantasy">판타지</span> 저장 제목:{' '}
              <strong>{title.trim() ? `${title.trim()} (판타지)` : '이름 (판타지)'}</strong>
            </label>
            <textarea
              id="creature-desc-fantasy"
              rows={7}
              placeholder="판타지 기준 설명을 직접 입력하세요. (Enter 저장 · Shift+Enter 줄바꿈)"
              value={fantasyDescription}
              onChange={(e) => setFantasyDescription(e.target.value)}
              onKeyDown={handleTextareaEnterToSubmit}
              disabled={saving}
            />
          </div>
        </div>
      ) : (
        <div className="field entry-content-field">
          <label htmlFor="creature-desc">
            설명{' '}
            <span className="field-inline-hint">
              ({CREATURE_REALM_LABELS[realm]} · 직접 입력)
            </span>
          </label>
          <textarea
            id="creature-desc"
            rows={10}
            placeholder="생명체 설명을 직접 입력하세요. (Enter 저장 · Shift+Enter 줄바꿈)"
            value={activeSingleDescription}
            onChange={(e) => handleSingleDescChange(e.target.value)}
            onKeyDown={handleTextareaEnterToSubmit}
            disabled={saving}
          />
        </div>
      )}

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
          {saving
            ? '저장 중...'
            : mode === 'create' && saveBothRealms
              ? '현실·판타지 2개 따로 추가하기'
              : mode === 'create'
                ? '생명체 추가하기'
                : '변경사항 저장'}
        </button>
      </div>
    </form>
  );
}
