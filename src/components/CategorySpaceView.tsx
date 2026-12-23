import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Database,
  FileText,
  Pencil,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { fetchNovelSpaceById, isMissingTableError } from '../lib/novelSpaces';
import {
  createNovelEntry,
  deleteNovelEntry,
  fetchCategoryCounts,
  fetchEntriesByCategory,
  updateNovelEntry,
} from '../lib/novelEntries';
import {
  parseColorContent,
  serializeColorContent,
  type ColorMeta,
} from '../lib/colorUtils';
import {
  parsePatternContent,
  PATTERN_KIND_LABELS,
  serializePatternContent,
  type PatternKind,
  type PatternMeta,
} from '../lib/patternUtils';
import {
  getMaterialCategory,
  isMaterialCategoryKey,
  MATERIAL_CATEGORIES,
  type MaterialCategoryKey,
  type NovelEntry,
  type NovelSpace,
} from '../types/novel';
import { CATEGORY_ICON_MAP } from './categoryIcons';
import { ColorEntryEditor } from './ColorEntryEditor';
import { ColorEntryReader } from './ColorEntryReader';
import { PatternEntryEditor } from './PatternEntryEditor';
import { PatternEntryReader } from './PatternEntryReader';

type SortKey = 'updated' | 'title' | 'created';
type PatternKindFilter = 'all' | PatternKind;

function formatDate(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}.${m}.${day} ${hh}:${mm}`;
}

export function CategorySpaceView() {
  const { id, category: rawCategory } = useParams<{ id: string; category: string }>();
  const navigate = useNavigate();

  const validCategory: MaterialCategoryKey = isMaterialCategoryKey(rawCategory)
    ? rawCategory
    : 'world';
  const isColorCategory = validCategory === 'color';
  const isPatternCategory = validCategory === 'pattern';
  const isTitleOnlyCategory = validCategory === 'world';
  const categoryMeta = getMaterialCategory(validCategory);
  const CategoryIcon = CATEGORY_ICON_MAP[validCategory];

  const [space, setSpace] = useState<NovelSpace | null>(null);
  const [entries, setEntries] = useState<NovelEntry[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Partial<Record<MaterialCategoryKey, number>>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [needsSchemaSetup, setNeedsSchemaSetup] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('updated');
  const [patternKindFilter, setPatternKindFilter] = useState<PatternKindFilter>('all');
  const [patternClassFilter, setPatternClassFilter] = useState<string>('all');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState<'view' | 'create' | 'edit'>('view');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingEntry, setDeletingEntry] = useState<NovelEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setNeedsSchemaSetup(false);
    try {
      const currentSpace = await fetchNovelSpaceById(id);
      if (!currentSpace) {
        navigate('/', { replace: true });
        return;
      }
      setSpace(currentSpace);

      try {
        const [list, counts] = await Promise.all([
          fetchEntriesByCategory(currentSpace.id, validCategory),
          fetchCategoryCounts(currentSpace.id),
        ]);
        setEntries(list);
        setCategoryCounts(counts);
        setSelectedId((prev) => {
          if (prev && list.some((item) => item.id === prev)) return prev;
          return list[0]?.id ?? null;
        });
      } catch (entryErr) {
        if (isMissingTableError(entryErr)) {
          setNeedsSchemaSetup(true);
          setEntries([]);
        } else {
          setError(entryErr instanceof Error ? entryErr.message : '자료를 불러오지 못했습니다.');
        }
      }
    } catch {
      setError('소설 공간 정보를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [id, validCategory, navigate]);

  useEffect(() => {
    setEditorMode('view');
    setSearchQuery('');
    setPatternKindFilter('all');
    setPatternClassFilter('all');
    setSelectedId(null);
    loadData();
  }, [loadData]);

  const availablePatternClasses = useMemo(() => {
    if (!isPatternCategory) return [];
    const set = new Set<string>();
    entries.forEach((entry) => {
      const parsed = parsePatternContent(entry.content);
      if (parsed.meta?.classification) {
        set.add(parsed.meta.classification);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [isPatternCategory, entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = entries.filter((item) => {
      if (isPatternCategory) {
        const parsed = parsePatternContent(item.content);
        if (patternKindFilter !== 'all' && parsed.meta?.kind !== patternKindFilter) {
          return false;
        }
        if (
          patternClassFilter !== 'all' &&
          parsed.meta?.classification !== patternClassFilter
        ) {
          return false;
        }
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
      if (sortBy === 'title') return a.title.localeCompare(b.title, 'ko');
      if (sortBy === 'created') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [entries, searchQuery, sortBy, isPatternCategory, patternKindFilter, patternClassFilter]);

  const selectedEntry = useMemo(
    () => entries.find((item) => item.id === selectedId) ?? null,
    [entries, selectedId]
  );

  const selectedColorParsed = useMemo(() => {
    if (!isColorCategory || !selectedEntry) return null;
    return parseColorContent(selectedEntry.content);
  }, [isColorCategory, selectedEntry]);

  const selectedPatternParsed = useMemo(() => {
    if (!isPatternCategory || !selectedEntry) return null;
    return parsePatternContent(selectedEntry.content);
  }, [isPatternCategory, selectedEntry]);

  const startCreate = () => {
    setDraftTitle('');
    setDraftContent('');
    setError(null);
    setEditorMode('create');
  };

  const startEdit = (entry: NovelEntry) => {
    setSelectedId(entry.id);
    setDraftTitle(entry.title);
    setDraftContent(entry.content);
    setError(null);
    setEditorMode('edit');
  };

  const handleSelectEntry = (entry: NovelEntry) => {
    setSelectedId(entry.id);
    setEditorMode('view');
    setError(null);
  };

  const handleSaveStandardDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!space) return;
    if (!draftTitle.trim()) {
      setError('제목을 입력해 주세요.');
      return;
    }

    const finalContent = isTitleOnlyCategory ? '' : draftContent;

    setSaving(true);
    setError(null);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: space.id,
          category: validCategory,
          title: draftTitle.trim(),
          content: finalContent,
        });
        setEntries((prev) => [created, ...prev]);
        setCategoryCounts((prev) => ({
          ...prev,
          [validCategory]: (prev[validCategory] ?? 0) + 1,
        }));
        setSelectedId(created.id);
        setEditorMode('view');
        showToast(`「${created.title}」 자료를 저장했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: draftTitle.trim(),
          content: finalContent,
        });
        setEntries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setEditorMode('view');
        showToast(`「${updated.title}」 자료를 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveColorDraft = async (payload: {
    title: string;
    meta: ColorMeta;
    memo: string;
  }) => {
    if (!space) return;
    setSaving(true);
    setError(null);
    const serialized = serializeColorContent(payload.meta, payload.memo);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: space.id,
          category: 'color',
          title: payload.title,
          content: serialized,
        });
        setEntries((prev) => [created, ...prev]);
        setCategoryCounts((prev) => ({
          ...prev,
          color: (prev.color ?? 0) + 1,
        }));
        setSelectedId(created.id);
        setEditorMode('view');
        showToast(`「${created.title}」 색 자료를 저장했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        setEntries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setEditorMode('view');
        showToast(`「${updated.title}」 색 자료를 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSavePatternDraft = async (payload: {
    title: string;
    meta: PatternMeta;
    memo: string;
  }) => {
    if (!space) return;
    setSaving(true);
    setError(null);
    const serialized = serializePatternContent(payload.meta, payload.memo);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: space.id,
          category: 'pattern',
          title: payload.title,
          content: serialized,
        });
        setEntries((prev) => [created, ...prev]);
        setCategoryCounts((prev) => ({
          ...prev,
          pattern: (prev.pattern ?? 0) + 1,
        }));
        setSelectedId(created.id);
        setEditorMode('view');
        showToast(`「${created.title}」 자료를 저장했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        setEntries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setEditorMode('view');
        showToast(`「${updated.title}」 자료를 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (entry: NovelEntry) => {
    const nextPinned = !entry.is_pinned;
    setEntries((prev) =>
      prev.map((item) => (item.id === entry.id ? { ...item, is_pinned: nextPinned } : item))
    );
    try {
      const updated = await updateNovelEntry(entry.id, { is_pinned: nextPinned });
      setEntries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch {
      setEntries((prev) =>
        prev.map((item) => (item.id === entry.id ? { ...item, is_pinned: entry.is_pinned } : item))
      );
      showToast('상단 고정 상태를 변경하지 못했습니다.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEntry) return;
    setDeleting(true);
    try {
      await deleteNovelEntry(deletingEntry.id);
      const remaining = entries.filter((item) => item.id !== deletingEntry.id);
      setEntries(remaining);
      setCategoryCounts((prev) => ({
        ...prev,
        [validCategory]: Math.max(0, (prev[validCategory] ?? 1) - 1),
      }));
      if (selectedId === deletingEntry.id) {
        setSelectedId(remaining[0]?.id ?? null);
        setEditorMode('view');
      }
      showToast(`「${deletingEntry.title}」 자료를 삭제했습니다.`);
      setDeletingEntry(null);
    } finally {
      setDeleting(false);
    }
  };

  if (loading && !space) {
    return (
      <div className="app-shell">
        <div className="center-loading">자료 공간을 여는 중...</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner space-topbar">
          <div className="breadcrumb-nav">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
              <ArrowLeft size={15} />
              홈
            </button>
            <ChevronRight size={14} className="breadcrumb-sep" />
            <button
              type="button"
              className="breadcrumb-link"
              onClick={() => navigate(`/space/${id}`)}
            >
              {space?.title ?? '소설 공간'}
            </button>
            <ChevronRight size={14} className="breadcrumb-sep" />
            <span className="breadcrumb-current">
              <CategoryIcon size={15} />
              {categoryMeta.title}
            </span>
          </div>

          <div className="space-nav-right">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={startCreate}
              disabled={needsSchemaSetup}
            >
              <Plus size={15} />
              새 자료 추가
            </button>
          </div>
        </div>
      </header>

      {/* 10개 카테고리 빠른 이동 탭바 */}
      <nav className="category-strip" aria-label="자료 카테고리 빠른 이동">
        <div className="category-strip-inner">
          {MATERIAL_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICON_MAP[cat.key];
            const active = cat.key === validCategory;
            const count = categoryCounts[cat.key] ?? 0;
            return (
              <button
                key={cat.key}
                type="button"
                className={`category-pill ${active ? 'is-active' : ''}`}
                onClick={() => navigate(`/space/${id}/${cat.key}`)}
              >
                <Icon size={14} />
                <span>{cat.title}</span>
                <span className="category-pill-count">{count}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <main className="main-container category-main">
        <section className="category-header">
          <div className="category-header-left">
            <div className="category-hero-icon">
              <CategoryIcon size={22} strokeWidth={1.8} />
            </div>
            <div>
              <h1 className="category-title">{categoryMeta.title}</h1>
              <p className="category-desc">{categoryMeta.desc}</p>
            </div>
          </div>
        </section>

        {needsSchemaSetup && (
          <div className="setup-banner" role="alert">
            <Database size={20} />
            <div className="setup-banner-body">
              <h3>자료 저장 테이블(novel_entries) 추가 실행이 필요합니다</h3>
              <p>
                저장소의 최신 <code>supabase/schema.sql</code> 내용을 Supabase Dashboard → SQL
                Editor에서 한 번 더 실행해 주세요. (기존 <code>novel_spaces</code> 데이터는 그대로
                유지됩니다.)
              </p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={loadData}>
                다시 불러오기
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
            <span>{error}</span>
          </div>
        )}

        <div className="workspace-split">
          {/* 왼쪽: 자료 목록 */}
          <aside className="entry-list-pane">
            <div className="entry-list-controls">
              <div className="entry-search-wrap">
                <Search size={15} className="search-icon" />
                <input
                  type="text"
                  placeholder={
                    isColorCategory
                      ? '한글명, 영어명, HEX, RGB 검색...'
                      : isPatternCategory
                        ? '모양, 무늬, 분류 검색...'
                        : `${categoryMeta.title} 내 검색...`
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="검색어 지우기"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {isPatternCategory && (
                <div className="pattern-filter-bar">
                  <div className="pattern-kind-pills">
                    {(
                      [
                        ['all', '전체'],
                        ['shape', '모양'],
                        ['pattern', '무늬'],
                      ] as [PatternKindFilter, string][]
                    ).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        className={`mini-chip ${patternKindFilter === k ? 'is-selected' : ''}`}
                        onClick={() => setPatternKindFilter(k)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {availablePatternClasses.length > 0 && (
                    <select
                      className="select-input entry-sort"
                      value={patternClassFilter}
                      onChange={(e) => setPatternClassFilter(e.target.value)}
                      aria-label="분류 필터"
                    >
                      <option value="all">모든 분류</option>
                      {availablePatternClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <select
                className="select-input entry-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="자료 정렬"
              >
                <option value="updated">최근 수정순</option>
                <option value="title">이름순</option>
                <option value="created">최근 생성순</option>
              </select>
            </div>

            {loading ? (
              <div className="entry-list-empty">자료를 불러오는 중...</div>
            ) : filteredEntries.length === 0 ? (
              <div className="entry-list-empty">
                <FileText size={24} strokeWidth={1.6} />
                <p>
                  {entries.length === 0
                    ? `아직 ${categoryMeta.title} 자료가 없습니다.`
                    : '조건에 맞는 자료가 없습니다.'}
                </p>
                {entries.length === 0 && !needsSchemaSetup && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={startCreate}>
                    <Plus size={14} />첫 자료 작성하기
                  </button>
                )}
              </div>
            ) : (
              <div className="entry-list">
                {filteredEntries.map((entry) => {
                  const active = editorMode !== 'create' && entry.id === selectedId;
                  const parsedColor = isColorCategory ? parseColorContent(entry.content) : null;
                  const parsedPattern = isPatternCategory
                    ? parsePatternContent(entry.content)
                    : null;

                  return (
                    <div
                      key={entry.id}
                      role="button"
                      tabIndex={0}
                      className={`entry-item ${active ? 'is-selected' : ''}`}
                      onClick={() => handleSelectEntry(entry)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectEntry(entry);
                        }
                      }}
                    >
                      <div className="entry-item-top">
                        <span className="entry-item-title">
                          {parsedColor?.meta && (
                            <span
                              className="color-dot-sm"
                              style={{ backgroundColor: parsedColor.meta.hex }}
                              aria-hidden="true"
                            />
                          )}
                          {entry.is_pinned && <Pin size={12} className="pin-inline" />}
                          {entry.title}
                        </span>
                      </div>

                      {isColorCategory && parsedColor?.meta ? (
                        <p className="entry-item-preview">
                          {parsedColor.meta.en ? `${parsedColor.meta.en} · ` : ''}
                          {parsedColor.meta.hex}
                        </p>
                      ) : isPatternCategory && parsedPattern?.meta ? (
                        <div className="entry-pattern-tags">
                          <span className={`pattern-kind-badge is-${parsedPattern.meta.kind}`}>
                            {PATTERN_KIND_LABELS[parsedPattern.meta.kind]}
                          </span>
                          <span className="pattern-class-badge">
                            {parsedPattern.meta.classification}
                          </span>
                        </div>
                      ) : !isTitleOnlyCategory ? (
                        <p className="entry-item-preview">
                          {entry.content.trim() || '내용이 비어 있습니다.'}
                        </p>
                      ) : null}

                      <span className="entry-item-date">{formatDate(entry.updated_at)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>

          {/* 오른쪽: 읽기 & 작성/편집 패널 */}
          <section className="entry-detail-pane">
            {editorMode === 'create' || editorMode === 'edit' ? (
              isColorCategory ? (
                <ColorEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedColorParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialMemo={editorMode === 'edit' ? selectedColorParsed?.memo ?? '' : ''}
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveColorDraft}
                />
              ) : isPatternCategory ? (
                <PatternEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedPatternParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialMemo={editorMode === 'edit' ? selectedPatternParsed?.memo ?? '' : ''}
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSavePatternDraft}
                />
              ) : (
                <form className="entry-editor" onSubmit={handleSaveStandardDraft}>
                  <div className="entry-editor-head">
                    <h2>
                      {editorMode === 'create'
                        ? `새 ${categoryMeta.title} 자료 작성`
                        : `${categoryMeta.title} 자료 편집`}
                    </h2>
                    <div className="entry-editor-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setEditorMode('view');
                          setError(null);
                        }}
                        disabled={saving}
                      >
                        취소
                      </button>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                        {saving ? '저장 중...' : '저장하기'}
                      </button>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="entry-title">
                      제목 <span className="req">*</span>
                    </label>
                    <input
                      id="entry-title"
                      type="text"
                      placeholder={`예: ${categoryMeta.title} 항목 이름`}
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      autoFocus
                      disabled={saving}
                    />
                  </div>

                  {!isTitleOnlyCategory && (
                    <div className="field entry-content-field">
                      <label htmlFor="entry-content">내용</label>
                      <textarea
                        id="entry-content"
                        rows={14}
                        placeholder="설정, 특징, 메모 등을 자유롭게 적어 주세요."
                        value={draftContent}
                        onChange={(e) => setDraftContent(e.target.value)}
                        disabled={saving}
                      />
                    </div>
                  )}
                </form>
              )
            ) : selectedEntry ? (
              isColorCategory && selectedColorParsed?.meta ? (
                <ColorEntryReader
                  entry={selectedEntry}
                  meta={selectedColorParsed.meta}
                  memo={selectedColorParsed.memo}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isPatternCategory && selectedPatternParsed?.meta ? (
                <PatternEntryReader
                  entry={selectedEntry}
                  meta={selectedPatternParsed.meta}
                  memo={selectedPatternParsed.memo}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : (
                <article className="entry-reader">
                  <div className="entry-reader-head">
                    <div>
                      <h2 className="entry-reader-title">{selectedEntry.title}</h2>
                      <span className="entry-reader-meta">
                        마지막 수정: {formatDate(selectedEntry.updated_at)}
                      </span>
                    </div>
                    <div className="entry-reader-actions">
                      <button
                        type="button"
                        className={`btn btn-ghost btn-sm ${
                          selectedEntry.is_pinned ? 'is-pinned-btn' : ''
                        }`}
                        onClick={() => handleTogglePin(selectedEntry)}
                      >
                        <Pin size={14} />
                        {selectedEntry.is_pinned ? '고정됨' : '상단 고정'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => startEdit(selectedEntry)}
                      >
                        <Pencil size={14} />
                        편집
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm is-danger-text"
                        onClick={() => setDeletingEntry(selectedEntry)}
                      >
                        <Trash2 size={14} />
                        삭제
                      </button>
                    </div>
                  </div>

                  {!isTitleOnlyCategory && (
                    <div className="entry-reader-body">
                      {selectedEntry.content.trim() ? (
                        selectedEntry.content
                      ) : (
                        <span className="entry-empty-text">
                          아직 작성된 내용이 없습니다. 우측 상단 [편집]을 눌러 내용을 채워 보세요.
                        </span>
                      )}
                    </div>
                  )}
                </article>
              )
            ) : (
              <div className="entry-reader-placeholder">
                <div className="empty-icon">
                  <CategoryIcon size={26} strokeWidth={1.6} />
                </div>
                <h3>{categoryMeta.title} 공간이 열렸습니다</h3>
                <p>
                  새 자료를 추가하거나 왼쪽 목록에서 자료를 선택하면 이곳에서 편하게 확인하고
                  관리할 수 있습니다.
                </p>
                {!needsSchemaSetup && (
                  <button type="button" className="btn btn-primary" onClick={startCreate}>
                    <Plus size={16} />새 {categoryMeta.title} 자료 추가
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {deletingEntry && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) setDeletingEntry(null);
          }}
        >
          <div className="modal-panel modal-panel-sm">
            <div className="modal-header">
              <h2 className="danger-title">
                <Trash2 size={18} />
                자료 삭제
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDeletingEntry(null)}
                disabled={deleting}
                aria-label="닫기"
              >
                <X size={18} />
              </button>
            </div>
            <div className="delete-body">
              <p>
                <strong>「{deletingEntry.title}」</strong> 자료를 삭제할까요?
              </p>
              <p className="delete-sub">삭제한 자료는 되돌릴 수 없습니다.</p>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setDeletingEntry(null)}
                disabled={deleting}
              >
                취소
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? '삭제 중...' : '삭제하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
