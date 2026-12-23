import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookMarked,
  Compass,
  FileText,
  FolderKanban,
  Pencil,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import {
  deleteNovelSpace,
  fetchNovelSpaceById,
  fetchNovelSpaces,
  updateNovelSpace,
} from '../lib/novelSpaces';
import { STATUS_META, type NovelSpace, type NovelSpaceInput } from '../types/novel';
import { SpaceModal } from './SpaceModal';
import { DeleteModal } from './DeleteModal';

const MATERIAL_SECTIONS = [
  {
    key: 'world',
    title: '세계관 · 배경',
    desc: '지명, 역사, 마법/기술 체계, 국가와 조직 설정을 정리하는 공간',
    icon: Compass,
  },
  {
    key: 'characters',
    title: '등장인물',
    desc: '인물 프로필, 성격, 말투, 관계도와 성장 변화를 모아두는 공간',
    icon: Users,
  },
  {
    key: 'plot',
    title: '플롯 · 회차 구성',
    desc: '기승전결, 챕터별 개요, 복선과 사건 타임라인을 정리하는 공간',
    icon: FolderKanban,
  },
  {
    key: 'notes',
    title: '설정 · 자유 자료함',
    desc: '참고 링크, 대사 아이디어, 장면 스케치와 자료 메모를 저장하는 공간',
    icon: FileText,
  },
];

export function NovelSpaceView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [space, setSpace] = useState<NovelSpace | null>(null);
  const [allSpaces, setAllSpaces] = useState<NovelSpace[]>([]);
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

  const statusMeta = STATUS_META[space.status];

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
          <span
            className="space-hero-bar"
            style={{ backgroundColor: space.cover_color || '#3D5A80' }}
            aria-hidden="true"
          />
          <div className="space-hero-content">
            <div className="space-badges">
              <span
                className="status-badge"
                style={{ backgroundColor: statusMeta.bg, color: statusMeta.text }}
              >
                <span className="status-dot" style={{ backgroundColor: statusMeta.dot }} />
                {statusMeta.label}
              </span>
              {space.genre && <span className="genre-chip">{space.genre}</span>}
            </div>
            <h1 className="space-hero-title">{space.title}</h1>
            <p className="space-hero-desc">
              {space.description || '우측 상단 [편집] 버튼으로 작품의 한 줄 소개를 추가해 보세요.'}
            </p>
            {space.tags.length > 0 && (
              <div className="space-tags">
                {space.tags.map((tag) => (
                  <span key={tag} className="tag-pill">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="sections-block">
          <div className="sections-head">
            <div>
              <h2>
                <BookMarked size={18} />
                자료 공간 구성
              </h2>
              <p>
                홈과 공간 이동의 뼈대가 준비되었습니다. 다음 단계에서 아래 자료함의 글 작성·정리
                기능을 추가할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="section-cards-grid">
            {MATERIAL_SECTIONS.map(({ key, title, desc, icon: Icon }) => (
              <div key={key} className="section-preview-card">
                <div
                  className="section-preview-icon"
                  style={{ color: space.cover_color || '#3D5A80' }}
                >
                  <Icon size={20} strokeWidth={1.8} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <span className="coming-badge">자료함 준비 중</span>
              </div>
            ))}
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
