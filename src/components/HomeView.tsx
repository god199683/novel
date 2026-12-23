import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Database,
  LayoutGrid,
  List,
  LogOut,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  createNovelSpace,
  deleteNovelSpace,
  fetchNovelSpaces,
  isMissingTableError,
  updateNovelSpace,
} from '../lib/novelSpaces';
import { STATUS_META, type NovelSpace, type NovelSpaceInput, type NovelStatus } from '../types/novel';
import { SpaceModal } from './SpaceModal';
import { DeleteModal } from './DeleteModal';

type FilterTab = 'all' | 'favorite' | NovelStatus;
type SortKey = 'updated' | 'title' | 'created';
type ViewMode = 'grid' | 'list';

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}일 전`;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function HomeView() {
  const navigate = useNavigate();
  const { username, signOut } = useAuth();

  const [spaces, setSpaces] = useState<NovelSpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [needsSchemaSetup, setNeedsSchemaSetup] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [genreFilter, setGenreFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('updated');
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const saved = localStorage.getItem('novel_archive_view_mode');
    return saved === 'list' ? 'list' : 'grid';
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSpace, setEditingSpace] = useState<NovelSpace | null>(null);
  const [deletingSpace, setDeletingSpace] = useState<NovelSpace | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const loadSpaces = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setNeedsSchemaSetup(false);
    try {
      const data = await fetchNovelSpaces();
      setSpaces(data);
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setLoadError(err instanceof Error ? err.message : '소설 목록을 불러오지 못했습니다.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSpaces();
  }, [loadSpaces]);

  // '/' 키로 검색창 즉시 포커스 (이동·정리 편의성)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        !modalOpen &&
        !deletingSpace
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, deletingSpace]);

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem('novel_archive_view_mode', mode);
  };

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    spaces.forEach((s) => {
      if (s.genre.trim()) set.add(s.genre.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [spaces]);

  const tabCounts = useMemo(() => {
    const counts: Record<FilterTab, number> = {
      all: spaces.length,
      favorite: 0,
      writing: 0,
      planning: 0,
      completed: 0,
      archived: 0,
    };
    spaces.forEach((s) => {
      if (s.is_favorite) counts.favorite += 1;
      counts[s.status] += 1;
    });
    return counts;
  }, [spaces]);

  const filteredSpaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = spaces.filter((s) => {
      if (activeTab === 'favorite' && !s.is_favorite) return false;
      if (activeTab !== 'all' && activeTab !== 'favorite' && s.status !== activeTab) return false;
      if (genreFilter !== 'all' && s.genre !== genreFilter) return false;

      if (q) {
        const haystack = [s.title, s.description, s.genre, ...s.tags].join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      // 즐겨찾기는 항상 상단 우선 정렬
      if (a.is_favorite !== b.is_favorite) {
        return a.is_favorite ? -1 : 1;
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title, 'ko');
      }
      if (sortBy === 'created') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [spaces, activeTab, genreFilter, searchQuery, sortBy]);

  const handleOpenCreate = () => {
    setEditingSpace(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (space: NovelSpace) => {
    setEditingSpace(space);
    setModalOpen(true);
  };

  const handleSaveSpace = async (input: NovelSpaceInput) => {
    if (editingSpace) {
      const updated = await updateNovelSpace(editingSpace.id, input);
      setSpaces((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showToast(`「${updated.title}」 공간을 수정했습니다.`);
    } else {
      const created = await createNovelSpace(input);
      setSpaces((prev) => [created, ...prev]);
      showToast(`「${created.title}」 공간을 만들었습니다.`);
    }
  };

  const handleToggleFavorite = async (space: NovelSpace) => {
    const nextFav = !space.is_favorite;
    setSpaces((prev) =>
      prev.map((s) => (s.id === space.id ? { ...s, is_favorite: nextFav } : s))
    );
    try {
      const updated = await updateNovelSpace(space.id, { is_favorite: nextFav });
      setSpaces((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    } catch {
      setSpaces((prev) =>
        prev.map((s) => (s.id === space.id ? { ...s, is_favorite: space.is_favorite } : s))
      );
      showToast('즐겨찾기 상태를 변경하지 못했습니다.');
    }
  };

  const handleDeleteSpace = async (space: NovelSpace) => {
    await deleteNovelSpace(space.id);
    setSpaces((prev) => prev.filter((s) => s.id !== space.id));
    showToast(`「${space.title}」 공간을 삭제했습니다.`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setActiveTab('all');
    setGenreFilter('all');
  };

  const hasActiveFilters = searchQuery.trim() !== '' || activeTab !== 'all' || genreFilter !== 'all';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand" onClick={() => navigate('/')} role="button" tabIndex={0}>
            <span className="brand-icon">
              <BookOpen size={18} strokeWidth={1.9} />
            </span>
            <div>
              <div className="brand-title">서재</div>
              <div className="brand-sub">Novel Archive</div>
            </div>
          </div>

          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="제목, 장르, 태그, 메모 검색... (/)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="소설 공간 검색"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="검색어 지우기"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="topbar-actions">
            <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
              <Plus size={16} strokeWidth={2.2} />
              <span>새 소설 공간</span>
            </button>
            <div className="account-chip" title={`로그인 계정: ${username}`}>
              <span className="account-avatar">{username.slice(0, 1).toUpperCase()}</span>
              <span className="account-name">@{username}</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={() => signOut()}
              title="로그아웃"
              aria-label="로그아웃"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <section className="hero-strip">
          <div>
            <h1 className="page-title">{username}의 소설 서재</h1>
            <p className="page-subtitle">
              원하는 작품 카드를 눌러 자료 공간으로 바로 이동하세요.
            </p>
          </div>
          <div className="summary-pills">
            <div className="summary-pill">
              <span className="summary-label">전체 공간</span>
              <strong>{tabCounts.all}</strong>
            </div>
            <div className="summary-pill">
              <span className="summary-label">집필 중</span>
              <strong>{tabCounts.writing}</strong>
            </div>
            <div className="summary-pill">
              <span className="summary-label">즐겨찾기</span>
              <strong>{tabCounts.favorite}</strong>
            </div>
          </div>
        </section>

        {needsSchemaSetup && (
          <div className="setup-banner" role="alert">
            <Database size={20} />
            <div className="setup-banner-body">
              <h3>Supabase 테이블 초기 설정이 필요합니다</h3>
              <p>
                현재 연결된 Supabase 프로젝트에 <code>novel_spaces</code> 테이블이 아직 없습니다.
                저장소의 <code>supabase/schema.sql</code> 내용을 Supabase Dashboard → SQL Editor에서
                한 번 실행한 뒤 새로고침해 주세요.
              </p>
              <button type="button" className="btn btn-ghost btn-sm" onClick={loadSpaces}>
                다시 불러오기
              </button>
            </div>
          </div>
        )}

        {loadError && (
          <div className="alert alert-error" role="alert">
            <span>{loadError}</span>
          </div>
        )}

        {/* 정리 & 필터 툴바 */}
        <section className="toolbar" aria-label="소설 필터 및 정렬">
          <div className="filter-tabs" role="tablist">
            {(
              [
                ['all', '전체'],
                ['favorite', '즐겨찾기'],
                ['writing', '집필 중'],
                ['planning', '구상 중'],
                ['completed', '완결'],
                ['archived', '보관'],
              ] as [FilterTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                className={`filter-tab ${activeTab === key ? 'is-active' : ''}`}
                onClick={() => setActiveTab(key)}
              >
                {key === 'favorite' && <Star size={13} />}
                <span>{label}</span>
                <span className="filter-count">{tabCounts[key]}</span>
              </button>
            ))}
          </div>

          <div className="toolbar-right">
            {availableGenres.length > 0 && (
              <select
                className="select-input"
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value)}
                aria-label="장르 필터"
              >
                <option value="all">모든 장르</option>
                {availableGenres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            )}

            <select
              className="select-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="정렬 기준"
            >
              <option value="updated">최근 수정순</option>
              <option value="title">이름순</option>
              <option value="created">최근 생성순</option>
            </select>

            <div className="view-toggle" role="group" aria-label="보기 방식">
              <button
                type="button"
                className={`view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => handleViewModeChange('grid')}
                title="카드 보기"
                aria-label="카드 보기"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={`view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                onClick={() => handleViewModeChange('list')}
                title="목록 보기"
                aria-label="목록 보기"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* 소설 공간 목록 */}
        {loading ? (
          <div className={viewMode === 'grid' ? 'spaces-grid' : 'spaces-list'}>
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-skeleton" />
            ))}
          </div>
        ) : filteredSpaces.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <BookOpen size={28} strokeWidth={1.6} />
            </div>
            {spaces.length === 0 ? (
              <>
                <h2>아직 만든 소설 공간이 없어요</h2>
                <p>
                  첫 번째 작품 공간을 만들어 세계관, 등장인물, 플롯 자료를 차곡차곡 모아 보세요.
                </p>
                <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
                  <Plus size={16} />
                  첫 번째 소설 공간 만들기
                </button>
              </>
            ) : (
              <>
                <h2>조건에 맞는 소설 공간이 없어요</h2>
                <p>검색어나 필터를 초기화하면 전체 서재를 다시 볼 수 있습니다.</p>
                {hasActiveFilters && (
                  <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                    필터 초기화
                  </button>
                )}
              </>
            )}
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'spaces-grid' : 'spaces-list'}>
            {filteredSpaces.map((space) => {
              const statusMeta = STATUS_META[space.status];
              return (
                <article
                  key={space.id}
                  className={`space-card ${viewMode === 'list' ? 'is-list' : ''}`}
                  onClick={() => navigate(`/space/${space.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/space/${space.id}`);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${space.title} 공간으로 들어가기`}
                >
                  <span
                    className="space-spine"
                    style={{ backgroundColor: space.cover_color || '#3D5A80' }}
                    aria-hidden="true"
                  />

                  <div className="space-body">
                    <div className="space-top">
                      <div className="space-badges">
                        <span
                          className="status-badge"
                          style={{ backgroundColor: statusMeta.bg, color: statusMeta.text }}
                        >
                          <span
                            className="status-dot"
                            style={{ backgroundColor: statusMeta.dot }}
                          />
                          {statusMeta.label}
                        </span>
                        {space.genre && <span className="genre-chip">{space.genre}</span>}
                      </div>

                      <div className="space-quick-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className={`card-icon-btn ${space.is_favorite ? 'is-starred' : ''}`}
                          onClick={() => handleToggleFavorite(space)}
                          title={space.is_favorite ? '즐겨찾기 해제' : '즐겨찾기'}
                          aria-label={space.is_favorite ? '즐겨찾기 해제' : '즐겨찾기'}
                        >
                          <Star
                            size={15}
                            fill={space.is_favorite ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          className="card-icon-btn"
                          onClick={() => handleOpenEdit(space)}
                          title="공간 편집"
                          aria-label="공간 편집"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="card-icon-btn is-danger"
                          onClick={() => setDeletingSpace(space)}
                          title="공간 삭제"
                          aria-label="공간 삭제"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <h2 className="space-title">{space.title}</h2>

                    <p className={`space-desc ${space.description ? '' : 'is-placeholder'}`}>
                      {space.description || '작품 소개나 간단한 메모가 아직 없습니다.'}
                    </p>

                    {space.tags.length > 0 && (
                      <div className="space-tags">
                        {space.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="tag-pill">
                            #{tag}
                          </span>
                        ))}
                        {space.tags.length > 4 && (
                          <span className="tag-pill">+{space.tags.length - 4}</span>
                        )}
                      </div>
                    )}

                    <div className="space-footer">
                      <span className="space-updated">
                        수정 {formatRelativeTime(space.updated_at)}
                      </span>
                      <span className="space-enter">
                        들어가기 <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <SpaceModal
        open={modalOpen}
        editingSpace={editingSpace}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveSpace}
      />

      <DeleteModal
        space={deletingSpace}
        onClose={() => setDeletingSpace(null)}
        onConfirm={handleDeleteSpace}
      />

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
