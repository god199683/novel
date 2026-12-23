import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookMarked, Pencil, Star, Trash2 } from 'lucide-react';
import {
  deleteNovelSpace,
  fetchNovelSpaceById,
  fetchNovelSpaces,
  updateNovelSpace,
} from '../lib/novelSpaces';
import { fetchCategoryCounts } from '../lib/novelEntries';
import {
  MATERIAL_CATEGORIES,
  type MaterialCategoryKey,
  type NovelSpace,
  type NovelSpaceInput,
} from '../types/novel';
import { CATEGORY_ICON_MAP } from './categoryIcons';
import { SpaceModal } from './SpaceModal';
import { DeleteModal } from './DeleteModal';

export function NovelSpaceView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [space, setSpace] = useState<NovelSpace | null>(null);
  const [allSpaces, setAllSpaces] = useState<NovelSpace[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Partial<Record<MaterialCategoryKey, number>>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setNotFound(false);
    try {
      const [current, list] = await Promise.all([fetchNovelSpaceById(id), fetchNovelSpaces()]);
      setAllSpaces(list);
      if (!current) {
        setNotFound(true);
      } else {
        setSpace(current);
        try {
          const counts = await fetchCategoryCounts(current.id);
          setCategoryCounts(counts);
        } catch {
          // novel_entries 테이블 미생성 시에도 공간 화면은 정상 표시
          setCategoryCounts({});
        }
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (input: NovelSpaceInput) => {
    if (!space) return;
    const updated = await updateNovelSpace(space.id, input);
    setSpace(updated);
    setAllSpaces((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleToggleFavorite = async () => {
    if (!space) return;
    const updated = await updateNovelSpace(space.id, { is_favorite: !space.is_favorite });
    setSpace(updated);
    setAllSpaces((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleDelete = async (target: NovelSpace) => {
    await deleteNovelSpace(target.id);
    navigate('/', { replace: true });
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

        <section className="sections-block">
          <div className="sections-head">
            <div>
              <h2>
                <BookMarked size={18} />
                자료 공간 ({MATERIAL_CATEGORIES.length})
              </h2>
              <p>원하는 자료 카테고리를 클릭해 바로 들어가 정리하세요.</p>
            </div>
          </div>

          <div className="section-cards-grid">
            {MATERIAL_CATEGORIES.map(({ key, title, desc }) => {
              const Icon = CATEGORY_ICON_MAP[key];
              const count = categoryCounts[key] ?? 0;
              return (
                <button
                  key={key}
                  type="button"
                  className="section-preview-card is-clickable"
                  onClick={() => navigate(`/space/${space.id}/${key}`)}
                >
                  <div className="section-card-top">
                    <div className="section-preview-icon">
                      <Icon size={20} strokeWidth={1.8} />
                    </div>
                    <span className="section-count-badge">{count}개</span>
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <div className="section-card-footer">
                    <span>들어가기</span>
                    <ArrowRight size={14} />
                  </div>
                </button>
              );
            })}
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
    </div>
  );
}
