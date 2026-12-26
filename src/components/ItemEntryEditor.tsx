import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cpu,
  Home,
  Loader2,
  Package,
  SlidersHorizontal,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { handleTextareaEnterToSubmit } from '../lib/formShortcuts';
import {
  ACCESSORY_SLOT_LIST,
  DEFAULT_ITEM_META,
  findLocalMedicalItemDescription,
  FOOD_COURSE_LIST,
  INTERIOR_ROOM_LIST,
  isFoodOrDrinkCategory,
  isInteriorCategory,
  isMedicalOrChemicalCategory,
  ITEM_MAJOR_LIST,
  lookupItemClassification,
  lookupMedicalItemDescription,
  normalizeFoodCourses,
  normalizeInteriorRooms,
  type FoodCourse,
  type InteriorRoom,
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
  const [courses, setCourses] = useState<FoodCourse[]>(() => normalizeFoodCourses(base.courses));
  const [rooms, setRooms] = useState<InteriorRoom[]>(() => normalizeInteriorRooms(base.rooms));
  const [title, setTitle] = useState(mode === 'edit' ? initialTitle : '');
  const [description, setDescription] = useState(mode === 'edit' ? initialDescription : '');

  const [showCategoryEditor, setShowCategoryEditor] = useState(false);
  const [manualCategory, setManualCategory] = useState(mode === 'edit');
  const [manualCourses, setManualCourses] = useState(
    mode === 'edit' && normalizeFoodCourses(base.courses).length > 0
  );
  const [manualRooms, setManualRooms] = useState(
    mode === 'edit' && normalizeInteriorRooms(base.rooms).length > 0
  );
  const [manualDescription, setManualDescription] = useState(
    mode === 'edit' && initialDescription.trim().length > 0
  );
  const [autoSource, setAutoSource] = useState<'wiki' | 'wiktionary' | 'fallback' | null>(null);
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
    const nextCourses = normalizeFoodCourses(next.courses);
    const nextRooms = normalizeInteriorRooms(next.rooms);
    setCourses(nextCourses);
    setRooms(nextRooms);
    setTitle(mode === 'edit' ? initialTitle : '');
    setDescription(mode === 'edit' ? initialDescription : '');
    setShowCategoryEditor(false);
    setManualCategory(mode === 'edit');
    setManualCourses(mode === 'edit' && nextCourses.length > 0);
    setManualRooms(mode === 'edit' && nextRooms.length > 0);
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
    classifiedTitle: string,
    force = false
  ) => {
    setMajor(matched.major);
    setMinor(matched.minor);
    setSub(matched.sub);
    setIsElectronic(matched.isElectronic);
    if (force || !manualCourses) {
      setCourses(normalizeFoodCourses(matched.courses));
    }
    if (force || !manualRooms) {
      setRooms(normalizeInteriorRooms(matched.rooms));
    }
    setAutoSource(matched.source);
    lastClassifiedTitleRef.current = classifiedTitle;
  };

  const resetClassificationToDefault = () => {
    setMajor(DEFAULT_ITEM_META.major);
    setMinor(DEFAULT_ITEM_META.minor);
    setSub(DEFAULT_ITEM_META.sub);
    setIsElectronic(DEFAULT_ITEM_META.isElectronic);
    if (!manualCourses) setCourses([]);
    if (!manualRooms) setRooms([]);
    setAutoSource(null);
    lastClassifiedTitleRef.current = '';
  };

  const toggleCourse = (course: FoodCourse) => {
    setManualCourses(true);
    setCourses((prev) =>
      prev.includes(course)
        ? prev.filter((c) => c !== course)
        : normalizeFoodCourses([...prev, course])
    );
  };

  const toggleRoom = (room: InteriorRoom) => {
    setManualRooms(true);
    setRooms((prev) =>
      prev.includes(room)
        ? prev.filter((r) => r !== room)
        : normalizeInteriorRooms([...prev, room])
    );
  };

  const runWikiAutoClassify = async (rawTitle: string, force = false) => {
    const clean = rawTitle.trim();
    if (!clean) return;
    const seq = ++lookupSeqRef.current;
    setLookingUp(true);
    try {
      const result = await lookupItemClassification(clean);
      if (seq !== lookupSeqRef.current) return;
      if (result) {
        applyClassificationResult(result, clean, force);
        if (force) {
          setManualCategory(false);
          setManualCourses(false);
          setManualRooms(false);
        }
        // 화학·의약품(약품·위험물·응급도구)이면 안전·사용법 설명도 자동 채우기
        if (
          isMedicalOrChemicalCategory(result.major, result.minor) &&
          (force || !manualDescription)
        ) {
          const medDesc = await lookupMedicalItemDescription(clean, result.minor || result.sub);
          if (seq === lookupSeqRef.current && medDesc) {
            setDescription(medDesc);
          }
        }
      } else {
        lastClassifiedTitleRef.current = clean;
        setAutoSource(null);
        if (force) {
          setManualCategory(false);
          setMajor(DEFAULT_ITEM_META.major);
          setMinor('');
          setSub('');
          setIsElectronic(false);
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
      const medDesc = await lookupMedicalItemDescription(clean, minor || sub);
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

    // 약품·위험물 로컬 설명은 즉시 표시 가능
    if (!manualDescription) {
      const localMedDesc = findLocalMedicalItemDescription(clean);
      if (localMedDesc) {
        setDescription(localMedDesc);
      }
    }

    // 완성형 한글 1글자("밥", "칼" 등) 이상이면 350ms 후 위키백과 기준 자동 분류
    const isSearchable =
      (clean.length >= 2 || /^[가-힣]$/.test(clean)) && !/[ㄱ-ㅎㅏ-ㅣ]/.test(clean);
    if (!manualCategory) {
      setAutoSource(null);
      if (isSearchable) {
        setLookingUp(true);
        debounceRef.current = window.setTimeout(() => {
          void runWikiAutoClassify(clean, false);
        }, 350);
      }
    }
  };

  const isMedicalLike =
    isMedicalOrChemicalCategory(major, minor) || Boolean(findLocalMedicalItemDescription(title));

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

    let finalMajor = major.trim() || '기타';
    let finalMinor = minor.trim();
    let finalSub = sub.trim();
    let finalElectronic = isElectronic;
    let finalCourses = normalizeFoodCourses(courses);
    let finalRooms = normalizeInteriorRooms(rooms);
    let finalDescription = description;

    // 제목 입력 직후 바로 Enter 저장해도 위키백과 자동 분류 완료 후 저장
    if (!manualCategory && lastClassifiedTitleRef.current !== cleanTitle) {
      setResolvingOnSubmit(true);
      try {
        const result = await lookupItemClassification(cleanTitle);
        if (result) {
          finalMajor = result.major;
          finalMinor = result.minor;
          finalSub = result.sub;
          finalElectronic = result.isElectronic;
          if (!manualCourses) {
            finalCourses = normalizeFoodCourses(result.courses);
          }
          if (!manualRooms) {
            finalRooms = normalizeInteriorRooms(result.rooms);
          }
          applyClassificationResult(result, cleanTitle);

          if (
            isMedicalOrChemicalCategory(result.major, result.minor) &&
            !manualDescription &&
            !finalDescription.trim()
          ) {
            const medDesc = await lookupMedicalItemDescription(cleanTitle, result.minor || result.sub);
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
        ...(finalCourses.length > 0 ? { courses: finalCourses } : {}),
        ...(finalRooms.length > 0 ? { rooms: finalRooms } : {}),
      },
      description: finalDescription,
    });
  };

  const busy = saving || resolvingOnSubmit;
  const isFoodLike = isFoodOrDrinkCategory(major, minor) || courses.length > 0;
  const isInteriorLike = isInteriorCategory(major, minor) || rooms.length > 0;
  const hasClassifiedPath = Boolean(autoSource || manualCategory || (mode === 'edit' && major));
  const sourceTagLabel = manualCategory
    ? '수동'
    : autoSource === 'wiki'
      ? '위키백과'
      : autoSource === 'wiktionary'
        ? '위키낱말사전'
        : autoSource === 'fallback'
          ? '자동'
          : '기본';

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
              ? '위키 분류 중...'
              : saving
                ? '저장 중...'
                : mode === 'create'
                  ? '추가하기'
                  : '저장하기'}
          </button>
        </div>
      </div>

      {/* 1. 제목 입력 (한국어 위키백과 기준 자동 분류) */}
      <div className="field">
        <label htmlFor="item-title">
          제목 <span className="req">*</span>
          <span className="field-inline-hint">
            {' '}
            · 제목을 입력하면 위키백과를 기준으로 대·중·소분류와 전자기기 여부를 자동 분류합니다
          </span>
        </label>
        <input
          id="item-title"
          type="text"
          placeholder="예: 밥, 염산, 스마트폰, 우산, 소파, 세단, 냄비, 칼"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          autoFocus
          disabled={busy}
        />
      </div>

      {/* 2. 위키백과 자동 분류 결과 한 줄 바 + 필요 시 '분류 변경' 토글 */}
      <div className="item-auto-class-bar">
        <div className="item-auto-class-summary">
          <Package size={14} className="knowledge-path-icon" />
          {lookingUp || resolvingOnSubmit ? (
            <span className="item-auto-class-loading">
              <Loader2 size={13} className="spin-icon" />
              위키백과에서 분류 찾는 중...
            </span>
          ) : hasClassifiedPath && title.trim() ? (
            <>
              <span className="knowledge-path-major">{major.trim() || '기타'}</span>
              {minor.trim() && (
                <>
                  <ChevronRight size={13} className="breadcrumb-sep" />
                  <span className="knowledge-path-minor">{minor.trim()}</span>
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
              {courses.map((course) => (
                <span key={course} className="item-course-badge">
                  {course}
                </span>
              ))}
              {rooms.map((room) => (
                <span key={room} className="item-room-badge">
                  {room}
                </span>
              ))}
              <span className="item-auto-class-tag">{sourceTagLabel}</span>
            </>
          ) : title.trim() ? (
            <span className="item-auto-class-muted">
              위키백과에서 일치 분류를 찾지 못했습니다 (저장 시 기타로 분류 · 오른쪽에서 직접 수정 가능)
            </span>
          ) : (
            <span className="item-auto-class-muted">
              제목을 입력하면 위키백과 기준 분류가 자동으로 표시됩니다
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

      {/* 2-1. 요리·음식·음료일 때 자동 선택 및 중복 선택 가능한 7종 요리 분류 바 */}
      {isFoodLike && (
        <div className="item-course-strip" role="group" aria-label="요리 분류 선택">
          <span className="item-course-strip-label">
            <UtensilsCrossed size={12} />
            요리 분류
          </span>
          <div className="item-course-chips">
            {FOOD_COURSE_LIST.map((course) => {
              const active = courses.includes(course);
              return (
                <button
                  key={course}
                  type="button"
                  aria-pressed={active}
                  className={`item-course-chip ${active ? 'is-active' : ''}`}
                  onClick={() => toggleCourse(course)}
                  disabled={busy}
                >
                  {active && <Check size={10} strokeWidth={2.8} />}
                  <span>{course}</span>
                </button>
              );
            })}
          </div>
          {!isInteriorLike && (
            <div className="field">
              <label>
                공간 용도{' '}
                <span className="field-inline-hint">(가구·인테리어일 때 공용/방별 전용 선택)</span>
              </label>
              <div className="item-course-chips">
                {INTERIOR_ROOM_LIST.map((room) => {
                  const active = rooms.includes(room);
                  return (
                    <button
                      key={room}
                      type="button"
                      aria-pressed={active}
                      className={`item-room-chip ${active ? 'is-active' : ''}`}
                      onClick={() => toggleRoom(room)}
                      disabled={busy}
                    >
                      {active && <Check size={10} strokeWidth={2.8} />}
                      <span>{room}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2-2. 가구·인테리어일 때 공용 / 방별 전용 공간 용도 선택 바 */}
      {isInteriorLike && (
        <div className="item-room-strip" role="group" aria-label="공간 용도 선택">
          <span className="item-room-strip-label">
            <Home size={12} />
            공간 용도
          </span>
          <div className="item-course-chips">
            {INTERIOR_ROOM_LIST.map((room) => {
              const active = rooms.includes(room);
              return (
                <button
                  key={room}
                  type="button"
                  aria-pressed={active}
                  className={`item-room-chip ${active ? 'is-active' : ''}`}
                  onClick={() => toggleRoom(room)}
                  disabled={busy}
                >
                  {active && <Check size={10} strokeWidth={2.8} />}
                  <span>{room}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. 필요할 때만 펼쳐지는 분류 직접 수정 패널 */}
      {showCategoryEditor && (
        <div className="item-category-collapse-panel">
          <div className="item-category-collapse-head">
            <span className="item-category-collapse-title">분류 직접 수정</span>
            {title.trim().length >= 1 && (
              <button
                type="button"
                className="text-link-btn inline-icon-link"
                onClick={() => void runWikiAutoClassify(title, true)}
                disabled={busy || lookingUp}
              >
                <Sparkles size={12} />
                위키백과 기준 자동 재분류
              </button>
            )}
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="item-major">대분류</label>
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
            <input
              id="item-major"
              type="text"
              placeholder="예: 음식·요리, 생활용품, 화학·의약품, 전자·정보기기 (직접 입력 가능)"
              value={major}
              onChange={(e) => {
                setManualCategory(true);
                setAutoSource(null);
                setMajor(e.target.value);
              }}
              disabled={busy}
            />
            <div className="chip-picker" aria-label="대분류 추천 선택">
              {ITEM_MAJOR_LIST.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`mini-chip ${major === preset ? 'is-selected' : ''}`}
                  onClick={() => {
                    setManualCategory(true);
                    setAutoSource(null);
                    setMajor(preset);
                  }}
                  disabled={busy}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="color-fields-grid">
            <div className="field">
              <label htmlFor="item-minor">중분류</label>
              <input
                id="item-minor"
                type="text"
                placeholder="예: 아시아 요리, 무기산, 주방용품, 가구"
                value={minor}
                onChange={(e) => {
                  setManualCategory(true);
                  setAutoSource(null);
                  setMinor(e.target.value);
                }}
                disabled={busy}
              />
            </div>

            <div className="field">
              <label htmlFor="item-sub">
                소분류 <span className="field-inline-hint">(선택)</span>
              </label>
              <input
                id="item-sub"
                type="text"
                placeholder={
                  minor.trim() === '장신구' || minor.trim() === '액세서리'
                    ? '예: 머리, 귀, 목, 팔, 손, 다리, 물품'
                    : '예: 조리도구, 염화물, 휴대전화, 의자'
                }
                value={sub}
                onChange={(e) => {
                  setManualCategory(true);
                  setAutoSource(null);
                  setSub(e.target.value);
                }}
                disabled={busy}
              />
              {(minor.trim() === '장신구' || minor.trim() === '액세서리') && (
                <div className="chip-picker" aria-label="장신구 세부 분류 선택">
                  {ACCESSORY_SLOT_LIST.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`mini-chip ${sub === slot ? 'is-selected' : ''}`}
                      onClick={() => {
                        setManualCategory(true);
                        setAutoSource(null);
                        setSub(slot);
                      }}
                      disabled={busy}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="item-detail">
              세부 사양 <span className="field-inline-hint">(선택)</span>
            </label>
            <input
              id="item-detail"
              type="text"
              placeholder="예: 검은색, 휴대용, 고급, 수제"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              disabled={busy}
            />
          </div>

          {!isFoodLike && (
            <div className="field">
              <label>
                요리 분류 <span className="field-inline-hint">(요리·음료일 때 해당 항목 중복 선택)</span>
              </label>
              <div className="item-course-chips">
                {FOOD_COURSE_LIST.map((course) => {
                  const active = courses.includes(course);
                  return (
                    <button
                      key={course}
                      type="button"
                      aria-pressed={active}
                      className={`item-course-chip ${active ? 'is-active' : ''}`}
                      onClick={() => toggleCourse(course)}
                      disabled={busy}
                    >
                      {active && <Check size={10} strokeWidth={2.8} />}
                      <span>{course}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {!isInteriorLike && (
            <div className="field">
              <label>
                공간 용도{' '}
                <span className="field-inline-hint">(가구·인테리어일 때 공용/방별 전용 선택)</span>
              </label>
              <div className="item-course-chips">
                {INTERIOR_ROOM_LIST.map((room) => {
                  const active = rooms.includes(room);
                  return (
                    <button
                      key={room}
                      type="button"
                      aria-pressed={active}
                      className={`item-room-chip ${active ? 'is-active' : ''}`}
                      onClick={() => toggleRoom(room)}
                      disabled={busy}
                    >
                      {active && <Check size={10} strokeWidth={2.8} />}
                      <span>{room}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. 설명 (화학·의약품은 효과·사용법·주의사항·해독법 자동 채우기 지원) */}
      <div className="field entry-content-field">
        <div className="field-label-row">
          <label htmlFor="item-description">
            설명
            {isMedicalLike && (
              <span className="field-inline-hint">
                {' '}
                (약품·화학물질은 효과·사용법·주의사항·해독법 자동 입력)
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
          {!isInteriorLike && (
            <div className="field">
              <label>
                공간 용도{' '}
                <span className="field-inline-hint">(가구·인테리어일 때 공용/방별 전용 선택)</span>
              </label>
              <div className="item-course-chips">
                {INTERIOR_ROOM_LIST.map((room) => {
                  const active = rooms.includes(room);
                  return (
                    <button
                      key={room}
                      type="button"
                      aria-pressed={active}
                      className={`item-room-chip ${active ? 'is-active' : ''}`}
                      onClick={() => toggleRoom(room)}
                      disabled={busy}
                    >
                      {active && <Check size={10} strokeWidth={2.8} />}
                      <span>{room}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="entry-editor-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
          취소
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {resolvingOnSubmit
            ? '위키 분류·저장 중...'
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
