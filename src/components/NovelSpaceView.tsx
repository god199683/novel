import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Database,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  deleteNovelSpace,
  fetchNovelSpaceById,
  fetchNovelSpaces,
  isMissingColumnError,
  updateNovelSpace,
} from '../lib/novelSpaces';
import { deleteEntriesByCategory, fetchAllEntriesBySpace } from '../lib/novelEntries';
import {
  computeCountsFromEntries,
  getCachedSpaceById,
  getCachedSpaceEntries,
  getCachedSpaces,
  removeCachedEntriesByCategory,
  removeCachedSpace,
  setCachedSpaceEntries,
  setCachedSpaces,
  upsertCachedSpace,
} from '../lib/dataCache';
import {
  getAllCategoriesForSpace,
  type CustomCategory,
  type NovelSpace,
  type NovelSpaceInput,
} from '../types/novel';
import {
  getCategoryTabShortcutIndex,
  getCategoryTabShortcutLabel,
  isEditableEventTarget,
  isNumpadCategoryTabCode,
} from '../lib/formShortcuts';
import { getCategoryIcon } from './categoryIcons';
import { SpaceModal } from './SpaceModal';
import { DeleteModal } from './DeleteModal';
import { CategoryModal } from './CategoryModal';

export function NovelSpaceView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.id;

  const [space, setSpace] = useState<NovelSpace | null>(() => getCachedSpaceById(userId, id));
  const [allSpaces, setAllSpaces] = useState<NovelSpace[]>(() => getCachedSpaces(userId) ?? []);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>(() => {
    const cachedEntries = getCachedSpaceEntries(userId, id);
    return cachedEntries ? computeCountsFromEntries(cachedEntries) : {};
  });
  const [loading, setLoading] = useState(() => !getCachedSpaceById(userId, id));
  const [notFound, setNotFound] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CustomCategory | null>(null);
  const [deletingCat, setDeletingCat] = useState<CustomCategory | null>(null);
  const [deletingCatLoading, setDeletingCatLoading] = useState(false);
  const [needsColumnUpdate, setNeedsColumnUpdate] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const load = useCallback(async () => {
    if (!id) return;
    const cachedSpace = getCachedSpaceById(userId, id);
    const cachedAll = getCachedSpaces(userId);
    const cachedEntries = getCachedSpaceEntries(userId, id);

    if (cachedSpace) {
      setSpace(cachedSpace);
      setLoading(false);
    } else {
      setLoading(true);
    }
    if (cachedAll) setAllSpaces(cachedAll);
    if (cachedEntries) setCategoryCounts(computeCountsFromEntries(cachedEntries));
    setNotFound(false);

    try {
      const [current, list, entriesResult] = await Promise.all([
        fetchNovelSpaceById(id),
        fetchNovelSpaces(),
        fetchAllEntriesBySpace(id).catch(() => null),
      ]);

      setAllSpaces(list);
      setCachedSpaces(userId, list);

      if (!current) {
        setNotFound(true);
      } else {
        setSpace(current);
        upsertCachedSpace(userId, current);
        if (entriesResult) {
          setCachedSpaceEntries(userId, current.id, entriesResult);
          setCategoryCounts(computeCountsFromEntries(entriesResult));
        }
      }
    } catch {
      if (!cachedSpace) setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id, userId]);

  useEffect(() => {
    load();
  }, [load]);

  // 소설 공간 홈에서도 Alt + 1~9, 0, -, = 로 자료 공간 탭 바로 이동
  useEffect(() => {
    if (!space || editOpen || deleteOpen || catModalOpen || Boolean(deletingCat)) return;
    const cats = getAllCategoriesForSpace(space);
    const handleShortcut = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.getModifierState && e.getModifierState('AltGraph')) return;
      const tabIdx = getCategoryTabShortcutIndex(e.code);
      if (tabIdx < 0) return;
      if (isNumpadCategoryTabCode(e.code) && isEditableEventTarget(e.target)) return;
      const target = cats[tabIdx];
      if (!target) return;
      e.preventDefault();
      navigate(`/space/${space.id}/${target.key}`);
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [space, editOpen, deleteOpen, catModalOpen, deletingCat, navigate]);

  const handleUpdate = async (input: NovelSpaceInput) => {
    if (!space) return;
    const updated = await updateNovelSpace(space.id, input);
    setSpace(updated);
    setAllSpaces((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    upsertCachedSpace(userId, updated);
  };

  const handleToggleFavorite = async () => {
    if (!space) return;
    const updated = await updateNovelSpace(space.id, { is_favorite: !space.is_favorite });
    setSpace(updated);
    setAllSpaces((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    upsertCachedSpace(userId, updated);
  };

  const handleDelete = async (target: NovelSpace) => {
    await deleteNovelSpace(target.id);
    removeCachedSpace(userId, target.id);
    navigate('/', { replace: true });
  };

  const handleSaveCustomCategory = async (input: { title: string; desc: string }) => {
    if (!space) return;
    const existing = space.custom_categories ?? [];
    let nextCategories: CustomCategory[];

    if (editingCat) {
      nextCategories = existing.map((c) =>
        c.key === editingCat.key ? { ...c, title: input.title, desc: input.desc } : c
      );
    } else {
      const newKey = `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      nextCategories = [...existing, { key: newKey, title: input.title, desc: input.desc }];
    }

    try {
      const updated = await updateNovelSpace(space.id, { custom_categories: nextCategories });
      setSpace(updated);
      upsertCachedSpace(userId, updated);
      setNeedsColumnUpdate(false);
      showToast(
        editingCat
          ? `「${input.title}」 자료 공간을 수정했습니다.`
          : `「${input.title}」 자료 공간을 추가했습니다.`
      );
    } catch (err) {
      if (isMissingColumnError(err)) {
        setNeedsColumnUpdate(true);
        throw new Error(
          'Supabase에 custom_categories 컬럼이 아직 없습니다. 최신 supabase/schema.sql을 SQL Editor에서 한 번 실행해 주세요.'
        );
      }
      throw err;
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!space || !deletingCat) return;
    setDeletingCatLoading(true);
    try {
      const nextCategories = (space.custom_categories ?? []).filter(
        (c) => c.key !== deletingCat.key
      );
      const updated = await updateNovelSpace(space.id, { custom_categories: nextCategories });
      try {
        await deleteEntriesByCategory(space.id, deletingCat.key);
      } catch {
        // 항목 삭제 실패 시에도 카테고리 제거는 유지
      }
      setSpace(updated);
      upsertCachedSpace(userId, updated);
      removeCachedEntriesByCategory(userId, space.id, deletingCat.key);
      setCategoryCounts((prev) => {
        const next = { ...prev };
        delete next[deletingCat.key];
        return next;
      });
      showToast(`「${deletingCat.title}」 자료 공간을 삭제했습니다.`);
      setDeletingCat(null);
    } finally {
      setDeletingCatLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="app-shell">
        <div className="center-loading">소설 공간을 여는 중...</div>
      </div>
    );
  }

  if (notFound || !space) {
    return (
      <div className="app-shell">
        <main className="main-container">
          <div className="empty-state">
            <h2>소설 공간을 찾을 수 없어요</h2>
            <p>삭제되었거나 접근 권한이 없는 공간입니다.</p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
              <ArrowLeft size={16} />
              홈 서재로 돌아가기
            </button>
          </div>
        </main>
      </div>
    );
  }

  const allCategories = getAllCategoriesForSpace(space);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner space-topbar">
          <div className="space-nav-left">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
              <ArrowLeft size={15} />
              홈 서재
            </button>

            {allSpaces.length > 1 && (
              <select
                className="select-input space-switcher"
                value={space.id}
                onChange={(e) => navigate(`/space/${e.target.value}`)}
                aria-label="다른 소설 공간으로 빠르게 이동"
              >
                {allSpaces.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.is_favorite ? '★ ' : ''}
                    {item.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="space-nav-right">
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${space.is_favorite ? 'is-starred-text' : ''}`}
              onClick={handleToggleFavorite}
            >
              <Star size={15} fill={space.is_favorite ? 'currentColor' : 'none'} />
              {space.is_favorite ? '즐겨찾기됨' : '즐겨찾기'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setEditOpen(true)}
            >
              <Pencil size={15} />
              편집
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm is-danger-text"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 size={15} />
              삭제
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <section className="space-hero">
          <div className="space-hero-content">
            <span className="space-hero-label">소설 자료 공간</span>
            <h1 className="space-hero-title">{space.title}</h1>
          </div>
        </section>

        {needsColumnUpdate && (
          <div className="setup-banner" role="alert">
            <Database size={20} />
            <div className="setup-banner-body">
              <h3>커스텀 자료 공간 저장을 위한 SQL 업데이트가 필요합니다</h3>
              <p>
                저장소의 최신 <code>supabase/schema.sql</code>을 Supabase Dashboard → SQL Editor에서
                한 번 실행하면 원하는 자료 공간을 자유롭게 추가·저장할 수 있습니다.
              </p>
            </div>
          </div>
        )}

        <section className="sections-block">
          <div className="sections-head sections-head-row">
            <div>
              <h2>
                <BookMarked size={18} />
                자료 공간 ({allCategories.length})
              </h2>
              <p>원하는 자료 카테고리를 클릭해 들어가거나 새 자료 공간을 직접 추가하세요.</p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingCat(null);
                setCatModalOpen(true);
              }}
            >
              <Plus size={15} />
              자료 공간 추가
            </button>
          </div>

          <div className="section-cards-grid">
            {allCategories.map(({ key, title, desc, isCustom }, idx) => {
              const Icon = getCategoryIcon(key);
              const count = categoryCounts[key] ?? 0;
              const shortcutLabel = getCategoryTabShortcutLabel(idx);
              return (
                <div
                  key={key}
                  role="button"
                  tabIndex={0}
                  className="section-preview-card is-clickable"
                  title={shortcutLabel ? `${title} 열기 (Alt+${shortcutLabel})` : `${title} 열기`}
                  onClick={() => navigate(`/space/${space.id}/${key}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/space/${space.id}/${key}`);
                    }
                  }}
                >
                  <div className="section-card-top">
                    <div className="section-preview-icon">
                      <Icon size={20} strokeWidth={1.8} />
                    </div>
                    <div className="section-card-top-right">
                      {shortcutLabel && (
                        <kbd className="category-kbd-hint">Alt+{shortcutLabel}</kbd>
                      )}
                      <span className="section-count-badge">{count}개</span>
                      {isCustom && (
                        <div
                          className="section-custom-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="card-icon-btn"
                            title="자료 공간 편집"
                            aria-label="자료 공간 편집"
                            onClick={() => {
                              setEditingCat({
                                key,
                                title,
                                desc: desc === '직접 만든 자료 공간' ? '' : desc,
                              });
                              setCatModalOpen(true);
                            }}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="card-icon-btn is-danger"
                            title="자료 공간 삭제"
                            aria-label="자료 공간 삭제"
                            onClick={() => setDeletingCat({ key, title, desc })}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <div className="section-card-footer">
                    <span>들어가기</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              className="section-preview-card section-add-card"
              onClick={() => {
                setEditingCat(null);
                setCatModalOpen(true);
              }}
            >
              <div className="section-add-icon">
                <Plus size={22} />
              </div>
              <strong>새 자료 공간 추가</strong>
              <span>원하는 분류를 직접 만들어 보세요</span>
            </button>
          </div>
        </section>
      </main>

      <SpaceModal
        open={editOpen}
        editingSpace={space}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdate}
      />

      <DeleteModal
        space={deleteOpen ? space : null}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />

      <CategoryModal
        open={catModalOpen}
        editingCategory={editingCat}
        onClose={() => setCatModalOpen(false)}
        onSubmit={handleSaveCustomCategory}
      />

      {deletingCat && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deletingCatLoading) setDeletingCat(null);
          }}
        >
          <div className="modal-panel modal-panel-sm">
            <div className="modal-header">
              <h2 className="danger-title">
                <Trash2 size={18} />
                자료 공간 삭제
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDeletingCat(null)}
                disabled={deletingCatLoading}
                aria-label="닫기"
              >
                <X size={18} />
              </button>
            </div>
            <div className="delete-body">
              <p>
                <strong>「{deletingCat.title}」</strong> 자료 공간을 삭제할까요?
              </p>
              <p className="delete-sub">이 공간 안에 저장된 자료 항목도 함께 삭제됩니다.</p>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setDeletingCat(null)}
                disabled={deletingCatLoading}
              >
                취소
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDeleteCategory}
                disabled={deletingCatLoading}
              >
                {deletingCatLoading ? '삭제 중...' : '삭제하기'}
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
