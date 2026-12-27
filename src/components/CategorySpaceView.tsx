import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Database,
  FileText,
  List,
  Map as MapIcon,
  Pencil,
  Pin,
  Plus,
  Search,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { fetchNovelSpaceById, isMissingTableError } from '../lib/novelSpaces';
import {
  createNovelEntry,
  deleteNovelEntries,
  deleteNovelEntry,
  fetchAllEntriesBySpace,
  updateNovelEntry,
} from '../lib/novelEntries';
import {
  computeCountsFromEntries,
  getCachedSpaceById,
  getCachedSpaceEntries,
  removeCachedEntries,
  removeCachedEntry,
  setCachedSpaceEntries,
  upsertCachedEntry,
  upsertCachedSpace,
} from '../lib/dataCache';
import {
  parseColorContent,
  serializeColorContent,
  type ColorMeta,
} from '../lib/colorUtils';
import { groupColorEntries } from '../lib/colorGrouping';
import {
  groupPatternEntries,
  parsePatternContent,
  PATTERN_KIND_LABELS,
  serializePatternContent,
  type PatternKind,
  type PatternMeta,
} from '../lib/patternUtils';
import {
  ABILITY_TRIGGER_LABELS,
  groupAbilityEntries,
  parseAbilityContent,
  serializeAbilityContent,
  type AbilityMeta,
  type AbilityOrigin,
  type AbilityTrigger,
} from '../lib/abilityUtils';
import {
  AFFINITY_LABELS,
  GENDER_LABELS,
  groupRelationEntries,
  parseRelationContent,
  serializeRelationContent,
  type RelationAffinity,
  type RelationBond,
  type RelationMeta,
} from '../lib/relationUtils';
import {
  groupKnowledgeEntries,
  parseKnowledgeContent,
  serializeKnowledgeContent,
  type KnowledgeMeta,
} from '../lib/knowledgeUtils';
import {
  groupTitleEntries,
  parseTitleContent,
  serializeTitleContent,
  type TitleMeta,
  type TitleOrigin,
} from '../lib/titleUtils';
import {
  CREATION_KIND_LABELS,
  CREATION_KIND_LIST,
  CREATION_USAGE_LABELS,
  groupCreationEntries,
  parseCreationContent,
  serializeCreationContent,
  type CreationKind,
  type CreationMeta,
  type CreationOrigin,
  type CreationUsage,
} from '../lib/creationUtils';
import {
  CREATURE_REALM_LABELS,
  formatCreatureHabitatLabel,
  getCreatureHabitatComboKey,
  getMetaHabitats,
  groupCreatureEntries,
  parseCreatureContent,
  serializeCreatureContent,
  type CreatureHabitat,
  type CreatureKind,
  type CreatureRealm,
} from '../lib/creatureUtils';
import {
  groupItemEntries,
  parseItemContent,
  serializeItemContent,
  type ItemMeta,
} from '../lib/itemUtils';
import {
  DEFAULT_PLACE_META,
  findNextAutoPosition,
  groupPlaceEntries,
  parsePlaceContent,
  PLACE_TYPE_LABELS,
  PLACE_TYPE_LIST,
  serializePlaceContent,
  type PlaceConnectionKind,
  type PlaceEntryNode,
  type PlaceMeta,
  type PlaceType,
  type SystemMapNode,
} from '../lib/placeUtils';
import {
  computeFarmAutoLayout,
  inferTerrainForNode,
  pixelToTile,
} from '../lib/farmMapUtils';
import {
  getCategoryTabShortcutIndex,
  getCategoryTabShortcutLabel,
  handleTextareaEnterToSubmit,
  isEditableEventTarget,
  isNumpadCategoryTabCode,
} from '../lib/formShortcuts';
import {
  extractManaStoneGrade,
  getManaStoneGradeColor,
  getManaStoneGradeRank,
  getManaStonePresetByGrade,
  insertManaAmountIfMissing,
  MANASTONE_PRESETS,
} from '../lib/manastoneUtils';
import {
  findCategoryForSpace,
  getAllCategoriesForSpace,
  MATERIAL_CATEGORIES,
  type NovelEntry,
  type NovelSpace,
} from '../types/novel';
import { getCategoryIcon } from './categoryIcons';
import { ColorEntryEditor } from './ColorEntryEditor';
import { ColorEntryReader } from './ColorEntryReader';
import { PatternEntryEditor } from './PatternEntryEditor';
import { PatternEntryReader } from './PatternEntryReader';
import { AbilityEntryEditor } from './AbilityEntryEditor';
import { AbilityEntryReader } from './AbilityEntryReader';
import { RelationEntryEditor } from './RelationEntryEditor';
import { RelationEntryReader } from './RelationEntryReader';
import { KnowledgeEntryEditor } from './KnowledgeEntryEditor';
import { KnowledgeEntryReader } from './KnowledgeEntryReader';
import { TitleEntryEditor } from './TitleEntryEditor';
import { TitleEntryReader } from './TitleEntryReader';
import { CreationEntryEditor } from './CreationEntryEditor';
import { CreationEntryReader } from './CreationEntryReader';
import { CreatureEntryEditor, type CreatureSavePayload } from './CreatureEntryEditor';
import { CreatureEntryReader } from './CreatureEntryReader';
import { ItemEntryEditor, type ItemCategorySuggestions } from './ItemEntryEditor';
import { ItemEntryReader } from './ItemEntryReader';
import { PlaceEntryEditor } from './PlaceEntryEditor';
import { PlaceEntryReader } from './PlaceEntryReader';
import { PlaceSystemMap } from './PlaceSystemMap';

type SortKey = 'updated' | 'title' | 'created';
type PatternKindFilter = 'all' | PatternKind;
type AbilityOriginFilter = 'all' | AbilityOrigin;
type AbilityTriggerFilter = 'all' | AbilityTrigger;
type RelationAffinityFilter = 'all' | RelationAffinity;
type RelationBondFilter = 'all' | RelationBond;
type TitleOriginFilter = 'all' | TitleOrigin;
type CreationOriginFilter = 'all' | CreationOrigin;
type CreationKindFilter = 'all' | CreationKind;
type CreationUsageFilter = 'all' | CreationUsage;
type CreatureKindFilter = 'all' | CreatureKind;
type CreatureRealmFilter = 'all' | CreatureRealm;
type CreatureHabitatFilter =
  | 'all'
  | CreatureHabitat
  | 'air-land'
  | 'air-sea'
  | 'land-sea'
  | 'air-land-sea';
type PlaceTypeFilter = 'all' | PlaceType;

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
  const { user } = useAuth();
  const userId = user?.id;

  const [space, setSpace] = useState<NovelSpace | null>(() => getCachedSpaceById(userId, id));
  const [allSpaceEntries, setAllSpaceEntries] = useState<NovelEntry[]>(
    () => getCachedSpaceEntries(userId, id) ?? []
  );
  const [loading, setLoading] = useState(() => getCachedSpaceEntries(userId, id) === null);
  const [needsSchemaSetup, setNeedsSchemaSetup] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('title');
  const [patternKindFilter, setPatternKindFilter] = useState<PatternKindFilter>('all');
  const [patternClassFilter, setPatternClassFilter] = useState<string>('all');
  const [abilityOriginFilter, setAbilityOriginFilter] = useState<AbilityOriginFilter>('all');
  const [abilityTriggerFilter, setAbilityTriggerFilter] = useState<AbilityTriggerFilter>('all');
  const [relationAffinityFilter, setRelationAffinityFilter] =
    useState<RelationAffinityFilter>('all');
  const [relationBondFilter, setRelationBondFilter] = useState<RelationBondFilter>('all');
  const [relationWorldFilter, setRelationWorldFilter] = useState<string>('all');
  const [knowledgeMajorFilter, setKnowledgeMajorFilter] = useState<string>('all');
  const [titleOriginFilter, setTitleOriginFilter] = useState<TitleOriginFilter>('all');
  const [creationOriginFilter, setCreationOriginFilter] = useState<CreationOriginFilter>('all');
  const [creationKindFilter, setCreationKindFilter] = useState<CreationKindFilter>('all');
  const [creationUsageFilter, setCreationUsageFilter] = useState<CreationUsageFilter>('all');
  const [creatureKindFilter, setCreatureKindFilter] = useState<CreatureKindFilter>('all');
  const [creatureRealmFilter, setCreatureRealmFilter] = useState<CreatureRealmFilter>('all');
  const [creatureHabitatFilter, setCreatureHabitatFilter] =
    useState<CreatureHabitatFilter>('all');
  const [itemMajorFilter, setItemMajorFilter] = useState<string>('all');
  const [itemMinorFilter, setItemMinorFilter] = useState<string>('all');
  const [placeViewMode, setPlaceViewMode] = useState<'map' | 'list'>('map');
  const [mapExpanded, setMapExpanded] = useState(false);
  const [placeTypeFilter, setPlaceTypeFilter] = useState<PlaceTypeFilter>('all');
  const [placeDraftSeed, setPlaceDraftSeed] = useState<{
    x: number;
    y: number;
    hasPlaced: boolean;
  } | null>(null);
  const [colorLetterFilter, setColorLetterFilter] = useState<string>('all');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [categoryStripExpanded, setCategoryStripExpanded] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState<'view' | 'create' | 'edit'>('view');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingEntry, setDeletingEntry] = useState<NovelEntry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [seedingManaStones, setSeedingManaStones] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const allCategories = useMemo(() => getAllCategoriesForSpace(space), [space]);
  const categoryMeta = useMemo(() => {
    const found = findCategoryForSpace(space, rawCategory);
    if (found) return found;
    if (rawCategory) {
      return {
        key: rawCategory,
        title: rawCategory,
        desc: '직접 만든 자료 공간',
        isCustom: true,
      };
    }
    return MATERIAL_CATEGORIES[0];
  }, [space, rawCategory]);

  const activeCategoryKey = categoryMeta.key;
  const isColorCategory = activeCategoryKey === 'color';
  const isPatternCategory = activeCategoryKey === 'pattern';
  const isRelationCategory = activeCategoryKey === 'relation';
  const isAbilityCategory = activeCategoryKey === 'ability';
  const isKnowledgeCategory = activeCategoryKey === 'knowledge';
  const isTitleCategory = activeCategoryKey === 'title';
  const isCreationCategory = activeCategoryKey === 'creation';
  const isCreatureCategory = activeCategoryKey === 'creature';
  const isItemCategory = activeCategoryKey === 'item';
  const isPlaceCategory = activeCategoryKey === 'place';
  const isManaStoneCategory = activeCategoryKey === 'manastone';
  const isTitleOnlyCategory = activeCategoryKey === 'world';
  const CategoryIcon = getCategoryIcon(activeCategoryKey);

  const categoryCounts = useMemo(
    () => computeCountsFromEntries(allSpaceEntries),
    [allSpaceEntries]
  );

  const entries = useMemo(
    () =>
      allSpaceEntries
        .filter((item) => item.category === activeCategoryKey)
        .sort((a, b) => {
          if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
          return a.title.localeCompare(b.title, 'ko', { numeric: true });
        }),
    [allSpaceEntries, activeCategoryKey]
  );

  const availableWorlds = useMemo(
    () =>
      allSpaceEntries
        .filter((item) => item.category === 'world')
        .map((item) => item.title)
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b, 'ko', { numeric: true })),
    [allSpaceEntries]
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  // 소설 공간(id) 단위로 한 번만 병렬 조회 + 캐시 즉시 표시 → 카테고리 전환은 0ms!
  const loadSpaceData = useCallback(async () => {
    if (!id) return;
    const cachedSpace = getCachedSpaceById(userId, id);
    const cachedEntries = getCachedSpaceEntries(userId, id);

    if (cachedSpace) setSpace(cachedSpace);
    if (cachedEntries) {
      setAllSpaceEntries(cachedEntries);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError(null);
    setNeedsSchemaSetup(false);

    try {
      const [spaceRes, entriesRes] = await Promise.all([
        fetchNovelSpaceById(id),
        fetchAllEntriesBySpace(id)
          .then((data) => ({ data, error: null as unknown }))
          .catch((err) => ({ data: null as NovelEntry[] | null, error: err })),
      ]);

      if (!spaceRes) {
        navigate('/', { replace: true });
        return;
      }
      setSpace(spaceRes);
      upsertCachedSpace(userId, spaceRes);

      if (entriesRes.error) {
        if (isMissingTableError(entriesRes.error)) {
          setNeedsSchemaSetup(true);
          setAllSpaceEntries([]);
        } else if (!cachedEntries) {
          setError(
            entriesRes.error instanceof Error
              ? entriesRes.error.message
              : '자료를 불러오지 못했습니다.'
          );
        }
      } else if (entriesRes.data) {
        setAllSpaceEntries(entriesRes.data);
        setCachedSpaceEntries(userId, spaceRes.id, entriesRes.data);
      }
    } catch {
      if (!cachedSpace) {
        setError('소설 공간 정보를 불러오지 못했습니다.');
      }
    } finally {
      setLoading(false);
    }
  }, [id, userId, navigate]);

  useEffect(() => {
    loadSpaceData();
  }, [loadSpaceData]);

  // 카테고리 탭 전환 시 네트워크 대기 없이 즉시 선택 초기화
  useEffect(() => {
    setEditorMode('view');
    setSearchQuery('');
    setPatternKindFilter('all');
    setPatternClassFilter('all');
    setAbilityOriginFilter('all');
    setAbilityTriggerFilter('all');
    setRelationAffinityFilter('all');
    setRelationBondFilter('all');
    setRelationWorldFilter('all');
    setKnowledgeMajorFilter('all');
    setTitleOriginFilter('all');
    setCreationOriginFilter('all');
    setCreationKindFilter('all');
    setCreationUsageFilter('all');
    setCreatureKindFilter('all');
    setCreatureRealmFilter('all');
    setCreatureHabitatFilter('all');
    setItemMajorFilter('all');
    setItemMinorFilter('all');
    setPlaceTypeFilter('all');
    setMapExpanded(false);
    setPlaceDraftSeed(null);
    setColorLetterFilter('all');
    setExpandedGroups({});
    setSelectMode(false);
    setBulkSelectedIds([]);
    setError(null);
  }, [activeCategoryKey]);

  // 현재 카테고리의 항목 목록이 준비되면 첫 번째 항목 자동 선택
  useEffect(() => {
    setSelectedId((prev) => {
      if (prev && entries.some((item) => item.id === prev)) return prev;
      return entries[0]?.id ?? null;
    });
  }, [entries]);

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

  const availableKnowledgeMajors = useMemo(() => {
    if (!isKnowledgeCategory) return [];
    const set = new Set<string>();
    entries.forEach((entry) => {
      const parsed = parseKnowledgeContent(entry.content);
      set.add(parsed.meta?.major ?? '기타');
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [isKnowledgeCategory, entries]);

  const itemCategorySuggestions = useMemo<ItemCategorySuggestions>(() => {
    if (!isItemCategory) return { cat1: [], cat2: [], cat3: [], cat4: [] };
    const s1 = new Set<string>();
    const s2 = new Set<string>();
    const s3 = new Set<string>();
    const s4 = new Set<string>();
    entries.forEach((entry) => {
      const parsed = parseItemContent(entry.content);
      if (parsed.meta?.major) s1.add(parsed.meta.major);
      if (parsed.meta?.minor) s2.add(parsed.meta.minor);
      if (parsed.meta?.sub) s3.add(parsed.meta.sub);
      if (parsed.meta?.detail) s4.add(parsed.meta.detail);
    });
    const sortKo = (set: Set<string>) =>
      Array.from(set).sort((a, b) => a.localeCompare(b, 'ko', { numeric: true }));
    return {
      cat1: sortKo(s1),
      cat2: sortKo(s2),
      cat3: sortKo(s3),
      cat4: sortKo(s4),
    };
  }, [isItemCategory, entries]);

  const availableItemMajors = useMemo(() => {
    if (!isItemCategory) return [];
    const set = new Set<string>();
    entries.forEach((entry) => {
      const parsed = parseItemContent(entry.content);
      set.add(parsed.meta?.major || '미분류');
    });
    return Array.from(set).sort((a, b) => {
      if ((a === '미분류' || a === '기타') && b !== '미분류' && b !== '기타') return 1;
      if ((b === '미분류' || b === '기타') && a !== '미분류' && a !== '기타') return -1;
      return a.localeCompare(b, 'ko', { numeric: true });
    });
  }, [isItemCategory, entries]);

  const availableItemMinors = useMemo(() => {
    if (!isItemCategory) return [];
    const set = new Set<string>();
    entries.forEach((entry) => {
      const parsed = parseItemContent(entry.content);
      if (itemMajorFilter !== 'all' && (parsed.meta?.major || '미분류') !== itemMajorFilter) {
        return;
      }
      if (parsed.meta?.minor) {
        set.add(parsed.meta.minor);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ko', { numeric: true }));
  }, [isItemCategory, entries, itemMajorFilter]);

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

      if (isAbilityCategory) {
        const parsed = parseAbilityContent(item.content);
        if (abilityOriginFilter !== 'all' && parsed.meta?.origin !== abilityOriginFilter) {
          return false;
        }
        if (
          abilityTriggerFilter !== 'all' &&
          !(parsed.meta?.triggers ?? []).includes(abilityTriggerFilter)
        ) {
          return false;
        }
      }

      if (isRelationCategory) {
        const meta = parseRelationContent(item.content);
        if (relationAffinityFilter !== 'all' && meta?.affinity !== relationAffinityFilter) {
          return false;
        }
        if (relationBondFilter !== 'all' && meta?.bond !== relationBondFilter) {
          return false;
        }
        if (
          relationWorldFilter !== 'all' &&
          !(meta?.worlds ?? []).includes(relationWorldFilter)
        ) {
          return false;
        }
      }

      if (isKnowledgeCategory && knowledgeMajorFilter !== 'all') {
        const parsed = parseKnowledgeContent(item.content);
        if ((parsed.meta?.major ?? '기타') !== knowledgeMajorFilter) {
          return false;
        }
      }

      if (isTitleCategory && titleOriginFilter !== 'all') {
        const parsed = parseTitleContent(item.content);
        if (parsed.meta?.origin !== titleOriginFilter) {
          return false;
        }
      }

      if (isCreationCategory) {
        const parsed = parseCreationContent(item.content);
        if (creationOriginFilter !== 'all' && parsed.meta?.origin !== creationOriginFilter) {
          return false;
        }
        if (creationKindFilter !== 'all' && parsed.meta?.kind !== creationKindFilter) {
          return false;
        }
        if (
          creationUsageFilter !== 'all' &&
          !(parsed.meta?.usages ?? []).includes(creationUsageFilter)
        ) {
          return false;
        }
      }

      if (isCreatureCategory) {
        const parsed = parseCreatureContent(item.content);
        if (creatureKindFilter !== 'all' && parsed.meta?.kind !== creatureKindFilter) {
          return false;
        }
        if (
          creatureRealmFilter !== 'all' &&
          (parsed.meta?.realm ?? 'real') !== creatureRealmFilter
        ) {
          return false;
        }
        if (creatureHabitatFilter !== 'all') {
          const itemHabitats = getMetaHabitats(parsed.meta);
          const comboKey = getCreatureHabitatComboKey(itemHabitats);
          if (creatureHabitatFilter.includes('-')) {
            if (comboKey !== creatureHabitatFilter) return false;
          } else {
            if (!itemHabitats.includes(creatureHabitatFilter as CreatureHabitat)) return false;
          }
        }
      }

      if (isItemCategory) {
        const parsed = parseItemContent(item.content);
        if (itemMajorFilter !== 'all' && (parsed.meta?.major || '미분류') !== itemMajorFilter) {
          return false;
        }
        if (itemMinorFilter !== 'all' && (parsed.meta?.minor ?? '') !== itemMinorFilter) {
          return false;
        }
      }

      if (isPlaceCategory && placeTypeFilter !== 'all') {
        const parsed = parsePlaceContent(item.content);
        if (parsed.meta.placeType !== placeTypeFilter) {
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
      if (sortBy === 'title') {
        if (isManaStoneCategory) {
          const ra = getManaStoneGradeRank(a.title);
          const rb = getManaStoneGradeRank(b.title);
          if (ra !== rb) return ra - rb;
        }
        return a.title.localeCompare(b.title, 'ko', { numeric: true });
      }
      if (sortBy === 'created') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [
    entries,
    searchQuery,
    sortBy,
    isManaStoneCategory,
    isPatternCategory,
    patternKindFilter,
    patternClassFilter,
    isAbilityCategory,
    abilityOriginFilter,
    abilityTriggerFilter,
    isRelationCategory,
    relationAffinityFilter,
    relationBondFilter,
    relationWorldFilter,
    isKnowledgeCategory,
    knowledgeMajorFilter,
    isTitleCategory,
    titleOriginFilter,
    isCreationCategory,
    creationOriginFilter,
    creationKindFilter,
    creationUsageFilter,
    isCreatureCategory,
    creatureKindFilter,
    creatureRealmFilter,
    creatureHabitatFilter,
    isItemCategory,
    itemMajorFilter,
    itemMinorFilter,
    isPlaceCategory,
    placeTypeFilter,
  ]);

  const colorSections = useMemo(() => {
    if (!isColorCategory) return [];
    return groupColorEntries(filteredEntries);
  }, [isColorCategory, filteredEntries]);

  const visibleColorSections = useMemo(() => {
    if (colorLetterFilter === 'all') return colorSections;
    return colorSections.filter((sec) => sec.letter === colorLetterFilter);
  }, [colorSections, colorLetterFilter]);

  const visibleSelectableIds = useMemo(() => {
    if (isColorCategory) {
      const ids: string[] = [];
      for (const sec of visibleColorSections) {
        for (const fam of sec.families) {
          if (fam.parent) ids.push(fam.parent.entry.id);
          for (const ch of fam.children) ids.push(ch.entry.id);
        }
      }
      return ids;
    }
    return filteredEntries.map((item) => item.id);
  }, [isColorCategory, visibleColorSections, filteredEntries]);

  const bulkSelectedSet = useMemo(() => new Set(bulkSelectedIds), [bulkSelectedIds]);
  const allVisibleSelected =
    visibleSelectableIds.length > 0 &&
    visibleSelectableIds.every((entryId) => bulkSelectedSet.has(entryId));

  const toggleSelectMode = () => {
    setSelectMode((prev) => {
      if (prev) setBulkSelectedIds([]);
      return !prev;
    });
  };

  const toggleBulkItem = (entryId: string) => {
    setBulkSelectedIds((prev) =>
      prev.includes(entryId) ? prev.filter((item) => item !== entryId) : [...prev, entryId]
    );
  };

  const handleToggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(visibleSelectableIds);
      setBulkSelectedIds((prev) => prev.filter((entryId) => !visibleSet.has(entryId)));
    } else {
      setBulkSelectedIds((prev) => Array.from(new Set([...prev, ...visibleSelectableIds])));
    }
  };

  const handleConfirmBulkDelete = async () => {
    if (!id || bulkSelectedIds.length === 0) return;
    setBulkDeleting(true);
    try {
      const targetIds = [...bulkSelectedIds];
      const targetSet = new Set(targetIds);
      await deleteNovelEntries(targetIds);
      const nextAll = allSpaceEntries.filter((item) => !targetSet.has(item.id));
      setAllSpaceEntries(nextAll);
      removeCachedEntries(userId, id, targetIds);
      if (selectedId && targetSet.has(selectedId)) {
        const remainingInCat = nextAll.filter((item) => item.category === activeCategoryKey);
        setSelectedId(remainingInCat[0]?.id ?? null);
        setEditorMode('view');
      }
      setBulkSelectedIds([]);
      setSelectMode(false);
      setBulkDeleteOpen(false);
      showToast(`${targetIds.length}개 항목을 삭제했습니다.`);
    } finally {
      setBulkDeleting(false);
    }
  };

  const isSearching = searchQuery.trim().length > 0;
  const isGroupExpanded = (groupKey: string) => isSearching || Boolean(expandedGroups[groupKey]);
  const toggleGroupExpanded = (groupKey: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const hasGroupedList =
    isColorCategory ||
    isPatternCategory ||
    isAbilityCategory ||
    isRelationCategory ||
    isKnowledgeCategory ||
    isTitleCategory ||
    isCreationCategory ||
    isCreatureCategory ||
    isItemCategory ||
    isPlaceCategory;

  const hasAnyExpandedGroup = Object.values(expandedGroups).some(Boolean);

  const handleToggleAllGroups = () => {
    if (hasAnyExpandedGroup) {
      setExpandedGroups({});
      return;
    }
    const next: Record<string, boolean> = {};
    if (isColorCategory) {
      visibleColorSections.forEach((sec) => {
        next[`color-letter:${sec.letter}`] = true;
        sec.families.forEach((fam) => {
          next[`color-family:${fam.familyKey}`] = true;
        });
      });
    } else if (isPatternCategory) {
      patternSections.forEach((sec) => {
        next[`pattern:${sec.classification}`] = true;
      });
    } else if (isAbilityCategory) {
      abilitySections.forEach((sec) => {
        next[`ability:${sec.originKey}`] = true;
      });
    } else if (isRelationCategory) {
      relationSections.forEach((sec) => {
        next[`rel-species:${sec.speciesKey}`] = true;
        sec.bonds.forEach((b) => {
          next[`rel-bond:${sec.speciesKey}:${b.bondKey}`] = true;
          b.surnames.forEach((s) => {
            next[`rel-surname:${sec.speciesKey}:${b.bondKey}:${s.surnameKey}`] = true;
          });
        });
      });
    } else if (isKnowledgeCategory) {
      knowledgeSections.forEach((sec) => {
        next[`know-major:${sec.major}`] = true;
        sec.minors.forEach((m) => {
          next[`know-minor:${sec.major}:${m.minor}`] = true;
        });
      });
    } else if (isTitleCategory) {
      titleSections.forEach((sec) => {
        next[`title:${sec.originKey}`] = true;
      });
    } else if (isCreationCategory) {
      creationSections.forEach((sec) => {
        next[`creation-origin:${sec.originKey}`] = true;
        sec.kinds.forEach((k) => {
          next[`creation-kind:${sec.originKey}:${k.kindKey}`] = true;
        });
      });
    } else if (isCreatureCategory) {
      creatureSections.forEach((sec) => {
        next[`creature:${sec.kindKey}`] = true;
        sec.realms.forEach((r) => {
          next[`creature-realm:${sec.kindKey}:${r.realmKey}`] = true;
          r.habitats.forEach((h) => {
            next[`creature-habitat:${sec.kindKey}:${r.realmKey}:${h.habitatKey}`] = true;
          });
        });
      });
    } else if (isItemCategory) {
      itemSections.forEach((sec) => {
        next[`item-major:${sec.major}`] = true;
        sec.minors.forEach((m) => {
          next[`item-minor:${sec.major}:${m.minorKey}`] = true;
          m.subs.forEach((s) => {
            if (s.label) next[`item-sub:${sec.major}:${m.minorKey}:${s.subKey}`] = true;
          });
        });
      });
    } else if (isPlaceCategory) {
      placeSections.forEach((sec) => {
        next[`place:${sec.typeKey}`] = true;
      });
    }
    setExpandedGroups(next);
  };

  const patternSections = useMemo(() => {
    if (!isPatternCategory) return [];
    return groupPatternEntries(filteredEntries);
  }, [isPatternCategory, filteredEntries]);

  const abilitySections = useMemo(() => {
    if (!isAbilityCategory) return [];
    return groupAbilityEntries(filteredEntries);
  }, [isAbilityCategory, filteredEntries]);

  const relationSections = useMemo(() => {
    if (!isRelationCategory) return [];
    return groupRelationEntries(filteredEntries);
  }, [isRelationCategory, filteredEntries]);

  const knowledgeSections = useMemo(() => {
    if (!isKnowledgeCategory) return [];
    return groupKnowledgeEntries(filteredEntries);
  }, [isKnowledgeCategory, filteredEntries]);

  const titleSections = useMemo(() => {
    if (!isTitleCategory) return [];
    return groupTitleEntries(filteredEntries);
  }, [isTitleCategory, filteredEntries]);

  const creationSections = useMemo(() => {
    if (!isCreationCategory) return [];
    return groupCreationEntries(filteredEntries);
  }, [isCreationCategory, filteredEntries]);

  const creatureSections = useMemo(() => {
    if (!isCreatureCategory) return [];
    return groupCreatureEntries(filteredEntries);
  }, [isCreatureCategory, filteredEntries]);

  const itemSections = useMemo(() => {
    if (!isItemCategory) return [];
    return groupItemEntries(filteredEntries);
  }, [isItemCategory, filteredEntries]);

  const placeSections = useMemo(() => {
    if (!isPlaceCategory) return [];
    return groupPlaceEntries(filteredEntries);
  }, [isPlaceCategory, filteredEntries]);

  const allPlaceNodes = useMemo<PlaceEntryNode[]>(() => {
    if (!isPlaceCategory) return [];
    return entries.map((entry) => {
      const parsed = parsePlaceContent(entry.content);
      return { entry, meta: parsed.meta, description: parsed.description };
    });
  }, [isPlaceCategory, entries]);

  const placeNodeMap = useMemo(() => {
    const map = new Map<string, PlaceEntryNode>();
    for (const n of allPlaceNodes) map.set(n.entry.id, n);
    return map;
  }, [allPlaceNodes]);

  // 공간 + 생명체(동물·식물)를 시스템 맵 통합 노드로 결합
  const allCreatureMapNodes = useMemo(() => {
    if (!isPlaceCategory) return [];
    return allSpaceEntries
      .filter((item) => item.category === 'creature')
      .map((entry) => {
        const parsed = parseCreatureContent(entry.content);
        const kind = parsed.meta?.kind ?? 'animal';
        return {
          entry,
          meta: parsed.meta ?? { kind },
          description: parsed.description,
        };
      });
  }, [isPlaceCategory, allSpaceEntries]);

  const allSystemMapNodes = useMemo<SystemMapNode[]>(() => {
    if (!isPlaceCategory) return [];
    const placePart: SystemMapNode[] = allPlaceNodes.map((n) => ({
      id: n.entry.id,
      source: 'place',
      title: n.entry.title,
      description: n.description,
      kind: n.meta.placeType,
      x: n.meta.x,
      y: n.meta.y,
      hasPlaced: n.meta.hasPlaced,
      connections: n.meta.connections,
      entry: n.entry,
    }));

    const creatureEntries = allCreatureMapNodes.map((c) => {
      const habitats = getMetaHabitats(c.meta);
      const isManual = Boolean(c.meta.hasPlaced && c.meta.manualPos);
      const node: SystemMapNode = {
        id: c.entry.id,
        source: 'creature',
        title: c.entry.title,
        description: c.description,
        kind: c.meta.kind,
        habitats,
        x: c.meta.x ?? 500,
        y: c.meta.y ?? 320,
        hasPlaced: isManual,
        connections: [],
        entry: c.entry,
      };
      return { node, isManual };
    });

    // 생명체(동물·식물)는 별도 선택 없이도 서식 영역(공·육·해)에 맞춰 맵에 항상 자동 배치
    // (사용자가 직접 드래그한 경우에만 manualPos=true로 수동 위치 유지)
    const autoCreatures = creatureEntries.filter((c) => !c.isManual).map((c) => c.node);
    const pinnedTiles = [
      ...placePart.filter((p) => p.hasPlaced),
      ...creatureEntries.filter((c) => c.isManual).map((c) => c.node),
    ].map((n) => {
      const tile = pixelToTile(n.x, n.y);
      return {
        col: tile.col,
        row: tile.row,
        terrain: inferTerrainForNode(n),
      };
    });

    const autoPosMap =
      autoCreatures.length > 0 ? computeFarmAutoLayout(autoCreatures, pinnedTiles) : null;

    const creaturePart: SystemMapNode[] = creatureEntries.map(({ node, isManual }) => {
      if (isManual) return node;
      const autoPos = autoPosMap?.get(node.id);
      return {
        ...node,
        x: autoPos?.x ?? node.x,
        y: autoPos?.y ?? node.y,
        hasPlaced: true,
      };
    });

    return [...placePart, ...creaturePart];
  }, [isPlaceCategory, allPlaceNodes, allCreatureMapNodes]);

  const selectedEntry = useMemo(() => {
    const inCategory = entries.find((item) => item.id === selectedId);
    if (inCategory) return inCategory;
    // 공간 시스템 맵에서 동물·식물(creature) 마커를 선택한 경우에도 우측 상세 표시
    if (isPlaceCategory && selectedId) {
      return (
        allSpaceEntries.find((item) => item.id === selectedId && item.category === 'creature') ??
        null
      );
    }
    return null;
  }, [entries, selectedId, isPlaceCategory, allSpaceEntries]);

  const selectedColorParsed = useMemo(() => {
    if (!isColorCategory || !selectedEntry) return null;
    return parseColorContent(selectedEntry.content);
  }, [isColorCategory, selectedEntry]);

  const selectedPatternParsed = useMemo(() => {
    if (!isPatternCategory || !selectedEntry) return null;
    return parsePatternContent(selectedEntry.content);
  }, [isPatternCategory, selectedEntry]);

  const selectedAbilityParsed = useMemo(() => {
    if (!isAbilityCategory || !selectedEntry) return null;
    return parseAbilityContent(selectedEntry.content);
  }, [isAbilityCategory, selectedEntry]);

  const selectedRelationMeta = useMemo(() => {
    if (!isRelationCategory || !selectedEntry) return null;
    return parseRelationContent(selectedEntry.content);
  }, [isRelationCategory, selectedEntry]);

  const selectedKnowledgeParsed = useMemo(() => {
    if (!isKnowledgeCategory || !selectedEntry) return null;
    return parseKnowledgeContent(selectedEntry.content);
  }, [isKnowledgeCategory, selectedEntry]);

  const selectedTitleParsed = useMemo(() => {
    if (!isTitleCategory || !selectedEntry) return null;
    return parseTitleContent(selectedEntry.content);
  }, [isTitleCategory, selectedEntry]);

  const selectedCreationParsed = useMemo(() => {
    if (!isCreationCategory || !selectedEntry) return null;
    return parseCreationContent(selectedEntry.content);
  }, [isCreationCategory, selectedEntry]);

  const selectedCreatureParsed = useMemo(() => {
    if (!isCreatureCategory || !selectedEntry) return null;
    return parseCreatureContent(selectedEntry.content);
  }, [isCreatureCategory, selectedEntry]);

  const selectedItemParsed = useMemo(() => {
    if (!isItemCategory || !selectedEntry) return null;
    return parseItemContent(selectedEntry.content);
  }, [isItemCategory, selectedEntry]);

  const selectedPlaceNode = useMemo(() => {
    if (!isPlaceCategory || !selectedEntry || selectedEntry.category !== 'place') return null;
    return placeNodeMap.get(selectedEntry.id) ?? null;
  }, [isPlaceCategory, selectedEntry, placeNodeMap]);

  const selectedMapCreature = useMemo(() => {
    if (!isPlaceCategory || !selectedEntry || selectedEntry.category !== 'creature') return null;
    return allCreatureMapNodes.find((c) => c.entry.id === selectedEntry.id) ?? null;
  }, [isPlaceCategory, selectedEntry, allCreatureMapNodes]);

  const selectedPlaceConnections = useMemo(() => {
    if (!selectedPlaceNode) return [];
    const results: { node: PlaceEntryNode; kind: PlaceConnectionKind; label: string }[] = [];
    for (const conn of selectedPlaceNode.meta.connections) {
      const target = placeNodeMap.get(conn.targetId);
      if (target) {
        results.push({ node: target, kind: conn.kind, label: conn.label });
      }
    }
    return results;
  }, [selectedPlaceNode, placeNodeMap]);

  const startCreate = useCallback(() => {
    setDraftTitle('');
    setDraftContent('');
    setMapExpanded(false);
    setPlaceDraftSeed(
      isPlaceCategory
        ? { ...findNextAutoPosition(allPlaceNodes, 'city'), hasPlaced: false }
        : null
    );
    setError(null);
    setEditorMode('create');
  }, [isPlaceCategory, allPlaceNodes]);

  const startEdit = useCallback((entry: NovelEntry) => {
    setSelectedId(entry.id);
    setDraftTitle(entry.title);
    setDraftContent(entry.content);
    setError(null);
    setEditorMode('edit');
  }, []);

  // 전역 단축키 (한글 입력 상태에서도 동작):
  // - Alt + [ / Alt + ] : 이전 / 다음 자료 공간 탭으로 순환 이동
  // - Alt + 1~9, 0, -, = : 1~12번 자료 공간 탭으로 바로 이동
  // - Alt + T : 상단 자료 공간 탭 목록 펼치기/접기
  // - Alt + N : 새 항목 추가
  // - Alt + E : 현재 항목 편집
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.getModifierState && e.getModifierState('AltGraph')) return;
      if (saving || deleting || bulkDeleting) return;

      // 탭 목록 펼치기/접기 (Alt + T)
      if (e.code === 'KeyT' || e.key.toLowerCase() === 't') {
        e.preventDefault();
        setCategoryStripExpanded((prev) => !prev);
        return;
      }

      // 이전 / 다음 탭 순환 이동 (Alt + [ / Alt + ])
      if ((e.code === 'BracketLeft' || e.code === 'BracketRight') && id && allCategories.length > 1) {
        e.preventDefault();
        const currentIdx = allCategories.findIndex((c) => c.key === activeCategoryKey);
        const baseIdx = currentIdx >= 0 ? currentIdx : 0;
        const delta = e.code === 'BracketLeft' ? -1 : 1;
        const nextIdx = (baseIdx + delta + allCategories.length) % allCategories.length;
        const targetCat = allCategories[nextIdx];
        if (targetCat && targetCat.key !== activeCategoryKey) {
          setCategoryStripExpanded(false);
          setMapExpanded(false);
          navigate(`/space/${id}/${targetCat.key}`);
        }
        return;
      }

      // 번호 단축키로 탭 바로 이동 (상단 숫자열 Alt + 1~9, 0, -, = / 키패드 Alt + 1~9, 0, -, +)
      const tabIdx = getCategoryTabShortcutIndex(e.code);
      if (tabIdx >= 0 && id) {
        if (isNumpadCategoryTabCode(e.code) && isEditableEventTarget(e.target)) {
          return;
        }
        const targetCat = allCategories[tabIdx];
        if (targetCat) {
          e.preventDefault();
          if (targetCat.key !== activeCategoryKey) {
            setCategoryStripExpanded(false);
            setMapExpanded(false);
            navigate(`/space/${id}/${targetCat.key}`);
          }
          return;
        }
      }

      if (needsSchemaSetup) return;

      if (e.code === 'KeyN' || e.key.toLowerCase() === 'n') {
        e.preventDefault();
        startCreate();
        return;
      }

      if (e.code === 'KeyE' || e.key.toLowerCase() === 'e') {
        if (editorMode !== 'view') return;
        const targetEntry = selectedEntry ?? (isPlaceCategory ? selectedMapCreature?.entry : null);
        if (!targetEntry) return;
        e.preventDefault();
        startEdit(targetEntry);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [
    id,
    navigate,
    allCategories,
    activeCategoryKey,
    startCreate,
    startEdit,
    editorMode,
    selectedEntry,
    isPlaceCategory,
    selectedMapCreature,
    needsSchemaSetup,
    saving,
    deleting,
    bulkDeleting,
  ]);

  const handleSelectEntry = (entry: NovelEntry) => {
    setSelectedId(entry.id);
    setEditorMode('view');
    setError(null);
  };

  const formatSaveError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.';
    if (msg.toLowerCase().includes('check constraint')) {
      return '커스텀 자료 공간에 항목을 저장하려면 최신 supabase/schema.sql을 SQL Editor에서 한 번 실행해 주세요.';
    }
    return msg;
  };

  const applySavedEntry = (saved: NovelEntry, isNew: boolean) => {
    if (!id) return;
    setAllSpaceEntries((prev) =>
      isNew ? [saved, ...prev] : prev.map((item) => (item.id === saved.id ? saved : item))
    );
    upsertCachedEntry(userId, id, saved);
    setSelectedId(saved.id);
    setEditorMode('view');
  };

  const handleSaveStandardDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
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
          space_id: id,
          category: activeCategoryKey,
          title: draftTitle.trim(),
          content: finalContent,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 자료를 저장했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: draftTitle.trim(),
          content: finalContent,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 자료를 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveColorDraft = async (payload: { title: string; meta: ColorMeta }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializeColorContent(payload.meta, '');
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'color',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 색 자료를 저장했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 색 자료를 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSavePatternDraft = async (payload: {
    title: string;
    meta: PatternMeta;
  }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializePatternContent(payload.meta, '');
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'pattern',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 자료를 저장했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 자료를 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAbilityDraft = async (payload: {
    title: string;
    meta: AbilityMeta;
    description: string;
  }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializeAbilityContent(payload.meta, payload.description);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'ability',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 능력을 추가했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 능력을 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRelationDraft = async (payload: { title: string; meta: RelationMeta }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializeRelationContent(payload.meta);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'relation',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 관계를 추가했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 관계를 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveKnowledgeDraft = async (payload: {
    title: string;
    meta: KnowledgeMeta;
    summary: string;
  }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializeKnowledgeContent(payload.meta, payload.summary);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'knowledge',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 지식을 추가했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 지식을 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTitleDraft = async (payload: {
    title: string;
    meta: TitleMeta;
    description: string;
  }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializeTitleContent(payload.meta, payload.description);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'title',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 칭호를 추가했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 칭호를 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCreationDraft = async (payload: {
    title: string;
    meta: CreationMeta;
    description: string;
  }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializeCreationContent(payload.meta, payload.description);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'creation',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 제작창조 항목을 추가했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 제작창조 항목을 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCreatureDraft = async (
    payloadOrList: CreatureSavePayload | CreatureSavePayload[]
  ) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    try {
      if (Array.isArray(payloadOrList)) {
        const createdList = await Promise.all(
          payloadOrList.map((item) =>
            createNovelEntry({
              space_id: id,
              category: 'creature',
              title: item.title,
              content: serializeCreatureContent(item.meta, item.description),
            })
          )
        );
        setAllSpaceEntries((prev) => [...createdList, ...prev]);
        for (const item of createdList) upsertCachedEntry(userId, id, item);
        setSelectedId(createdList[0]?.id ?? null);
        setEditorMode('view');
        showToast(
          `「${payloadOrList[0]?.title ?? '생명체'}」 현실·판타지 ${createdList.length}개 항목을 따로 저장했습니다.`
        );
      } else {
        const serialized = serializeCreatureContent(
          payloadOrList.meta,
          payloadOrList.description
        );
        if (editorMode === 'create') {
          const created = await createNovelEntry({
            space_id: id,
            category: 'creature',
            title: payloadOrList.title,
            content: serialized,
          });
          applySavedEntry(created, true);
          showToast(`「${created.title}」 생명체를 추가했습니다.`);
        } else if (editorMode === 'edit' && selectedEntry) {
          const updated = await updateNovelEntry(selectedEntry.id, {
            title: payloadOrList.title,
            content: serialized,
          });
          applySavedEntry(updated, false);
          showToast(`「${updated.title}」 생명체를 수정했습니다.`);
        }
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveItemDraft = async (payload: {
    title: string;
    meta: ItemMeta;
    description: string;
  }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializeItemContent(payload.meta, payload.description);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'item',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        showToast(`「${created.title}」 물품을 추가했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 물품을 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSavePlaceDraft = async (payload: {
    title: string;
    meta: PlaceMeta;
    description: string;
  }) => {
    if (!id) return;
    setSaving(true);
    setError(null);
    const serialized = serializePlaceContent(payload.meta, payload.description);
    try {
      if (editorMode === 'create') {
        const created = await createNovelEntry({
          space_id: id,
          category: 'place',
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(created, true);
        setPlaceDraftSeed(null);
        showToast(`「${created.title}」 공간을 추가했습니다.`);
      } else if (editorMode === 'edit' && selectedEntry) {
        const updated = await updateNovelEntry(selectedEntry.id, {
          title: payload.title,
          content: serialized,
        });
        applySavedEntry(updated, false);
        showToast(`「${updated.title}」 공간을 수정했습니다.`);
      }
    } catch (err) {
      if (isMissingTableError(err)) {
        setNeedsSchemaSetup(true);
      } else {
        setError(formatSaveError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const persistPlaceMetaUpdate = async (entryId: string, updater: (meta: PlaceMeta) => PlaceMeta) => {
    if (!id) return;
    const node = placeNodeMap.get(entryId);
    if (!node) return;
    const nextMeta = updater(node.meta);
    const nextContent = serializePlaceContent(nextMeta, node.description);
    const optimistic: NovelEntry = { ...node.entry, content: nextContent };

    setAllSpaceEntries((prev) => prev.map((e) => (e.id === entryId ? optimistic : e)));
    upsertCachedEntry(userId, id, optimistic);

    try {
      const updated = await updateNovelEntry(entryId, { content: nextContent });
      setAllSpaceEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      upsertCachedEntry(userId, id, updated);
    } catch {
      setAllSpaceEntries((prev) => prev.map((e) => (e.id === entryId ? node.entry : e)));
      upsertCachedEntry(userId, id, node.entry);
      showToast('맵 변경사항을 저장하지 못했습니다.');
    }
  };

  const persistCreatureCoordsUpdate = async (entryId: string, x: number, y: number) => {
    if (!id) return;
    const target = allCreatureMapNodes.find((c) => c.entry.id === entryId);
    if (!target) return;
    const nextContent = serializeCreatureContent(
      { ...target.meta, x, y, hasPlaced: true, manualPos: true },
      target.description
    );
    const optimistic: NovelEntry = { ...target.entry, content: nextContent };

    setAllSpaceEntries((prev) => prev.map((e) => (e.id === entryId ? optimistic : e)));
    upsertCachedEntry(userId, id, optimistic);

    try {
      const updated = await updateNovelEntry(entryId, { content: nextContent });
      setAllSpaceEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      upsertCachedEntry(userId, id, updated);
    } catch {
      setAllSpaceEntries((prev) => prev.map((e) => (e.id === entryId ? target.entry : e)));
      upsertCachedEntry(userId, id, target.entry);
      showToast('생명체 위치 변경을 저장하지 못했습니다.');
    }
  };

  const handleMoveMapNode = async (node: SystemMapNode, x: number, y: number) => {
    if (node.source === 'creature') {
      await persistCreatureCoordsUpdate(node.id, x, y);
      return;
    }
    await persistPlaceMetaUpdate(node.id, (meta) => ({
      ...meta,
      x,
      y,
      hasPlaced: true,
    }));
  };

  const handleAutoLayoutPlaces = async (selectedPlaceIds: string[]) => {
    if (!id || allSystemMapNodes.length === 0) return;
    const selectedSet = new Set(selectedPlaceIds);
    // 공간은 선택한 항목만, 생명체(동물·식물)는 선택 없이 전부 자동 배치
    const chosenNodes = allSystemMapNodes.filter(
      (n) => n.source === 'creature' || selectedSet.has(n.id)
    );
    const chosenPlaceCount = chosenNodes.filter((n) => n.source === 'place').length;
    const chosenCreatureCount = chosenNodes.filter((n) => n.source === 'creature').length;
    const layoutMap = computeFarmAutoLayout(chosenNodes);
    const updates: { entry: NovelEntry; nextContent: string; optimistic: NovelEntry }[] = [];

    for (const node of allSystemMapNodes) {
      const nextPos = layoutMap.get(node.id);
      const shouldPlace = Boolean(nextPos);
      let nextContent = node.entry.content;

      if (node.source === 'place') {
        const placeNode = placeNodeMap.get(node.id);
        if (!placeNode) continue;
        if (!shouldPlace && !placeNode.meta.hasPlaced) continue;
        const nextMeta: PlaceMeta = shouldPlace
          ? {
              ...placeNode.meta,
              x: nextPos!.x,
              y: nextPos!.y,
              hasPlaced: true,
            }
          : {
              ...placeNode.meta,
              hasPlaced: false,
            };
        nextContent = serializePlaceContent(nextMeta, placeNode.description);
      } else {
        const creatureNode = allCreatureMapNodes.find((c) => c.entry.id === node.id);
        if (!creatureNode || !nextPos) continue;
        nextContent = serializeCreatureContent(
          { ...creatureNode.meta, x: nextPos.x, y: nextPos.y, hasPlaced: true, manualPos: false },
          creatureNode.description
        );
      }

      if (nextContent !== node.entry.content) {
        updates.push({
          entry: node.entry,
          nextContent,
          optimistic: { ...node.entry, content: nextContent },
        });
      }
    }

    if (updates.length === 0) {
      showToast(
        chosenNodes.length === 0
          ? '선택된 공간이 없어 공간 배치를 비웠습니다.'
          : '이미 깔끔하게 배치되어 있습니다.'
      );
      return;
    }

    const optMap = new Map(updates.map((u) => [u.entry.id, u.optimistic]));
    setAllSpaceEntries((prev) => prev.map((e) => optMap.get(e.id) ?? e));
    for (const u of updates) upsertCachedEntry(userId, id, u.optimistic);

    try {
      const saved = await Promise.all(
        updates.map((u) => updateNovelEntry(u.entry.id, { content: u.nextContent }))
      );
      const savedMap = new Map(saved.map((e) => [e.id, e]));
      setAllSpaceEntries((prev) => prev.map((e) => savedMap.get(e.id) ?? e));
      for (const s of saved) upsertCachedEntry(userId, id, s);
      showToast(
        chosenCreatureCount > 0
          ? `공간 ${chosenPlaceCount}개와 생명체 ${chosenCreatureCount}종을 영수·세계수 주위로 자동 배치했습니다.`
          : chosenPlaceCount > 0
            ? `선택한 공간 ${chosenPlaceCount}개를 영수·세계수 주위로 자동 배치했습니다.`
            : '맵의 공간 배치를 모두 내렸습니다.'
      );
    } catch {
      const origMap = new Map(updates.map((u) => [u.entry.id, u.entry]));
      setAllSpaceEntries((prev) => prev.map((e) => origMap.get(e.id) ?? e));
      for (const u of updates) upsertCachedEntry(userId, id, u.entry);
      showToast('자동 배치 저장 중 오류가 발생했습니다.');
    }
  };

  const handleUpsertPlaceConnection = async (
    fromId: string,
    toId: string,
    kind: PlaceConnectionKind,
    label: string
  ) => {
    if (fromId === toId) return;
    const cleanLabel = label.trim();
    const upsertOn = (meta: PlaceMeta, targetId: string): PlaceMeta => {
      const filtered = meta.connections.filter((c) => c.targetId !== targetId);
      return {
        ...meta,
        connections: [...filtered, { targetId, kind, label: cleanLabel }],
      };
    };
    await Promise.all([
      persistPlaceMetaUpdate(fromId, (m) => upsertOn(m, toId)),
      persistPlaceMetaUpdate(toId, (m) => upsertOn(m, fromId)),
    ]);
    showToast(kind === 'portal' ? '포털 연결을 저장했습니다.' : '이동 경로를 저장했습니다.');
  };

  const handleRemovePlaceConnection = async (fromId: string, toId: string) => {
    await Promise.all([
      persistPlaceMetaUpdate(fromId, (m) => ({
        ...m,
        connections: m.connections.filter((c) => c.targetId !== toId),
      })),
      persistPlaceMetaUpdate(toId, (m) => ({
        ...m,
        connections: m.connections.filter((c) => c.targetId !== fromId),
      })),
    ]);
    showToast('연결을 삭제했습니다.');
  };

  const handleTogglePin = async (entry: NovelEntry) => {
    if (!id) return;
    const nextPinned = !entry.is_pinned;
    const optimistic = { ...entry, is_pinned: nextPinned };
    setAllSpaceEntries((prev) =>
      prev.map((item) => (item.id === entry.id ? optimistic : item))
    );
    upsertCachedEntry(userId, id, optimistic);
    try {
      const updated = await updateNovelEntry(entry.id, { is_pinned: nextPinned });
      setAllSpaceEntries((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      upsertCachedEntry(userId, id, updated);
    } catch {
      setAllSpaceEntries((prev) =>
        prev.map((item) => (item.id === entry.id ? entry : item))
      );
      upsertCachedEntry(userId, id, entry);
      showToast('상단 고정 상태를 변경하지 못했습니다.');
    }
  };

  const handleSeedManaStones = useCallback(
    async (silentIfFull = false) => {
      if (!id || seedingManaStones || needsSchemaSetup) return;
      const existingByGrade = new Map<string, NovelEntry>();
      for (const e of entries) {
        const g = extractManaStoneGrade(e.title);
        if (g && !existingByGrade.has(g)) existingByGrade.set(g, e);
      }

      const missing = MANASTONE_PRESETS.filter((p) => !existingByGrade.has(p.grade));
      const toBackfillMana: { entry: NovelEntry; nextContent: string }[] = [];
      for (const preset of MANASTONE_PRESETS) {
        const existing = existingByGrade.get(preset.grade);
        if (!existing) continue;
        if (!existing.content.includes('마나량')) {
          toBackfillMana.push({
            entry: existing,
            nextContent: insertManaAmountIfMissing(existing.content, preset),
          });
        }
      }

      if (missing.length === 0 && toBackfillMana.length === 0) {
        if (!silentIfFull) showToast('F급부터 EX급까지 마나석(마나량 포함)이 이미 모두 채워져 있습니다.');
        return;
      }

      setSeedingManaStones(true);
      try {
        const [createdList, updatedList] = await Promise.all([
          Promise.all(
            missing.map((preset) =>
              createNovelEntry({
                space_id: id,
                category: 'manastone',
                title: preset.title,
                content: preset.content,
              })
            )
          ),
          Promise.all(
            toBackfillMana.map(({ entry, nextContent }) =>
              updateNovelEntry(entry.id, { content: nextContent })
            )
          ),
        ]);

        const updatedMap = new Map(updatedList.map((item) => [item.id, item]));
        setAllSpaceEntries((prev) => {
          const patched = prev.map((item) => updatedMap.get(item.id) ?? item);
          const existingIds = new Set(patched.map((item) => item.id));
          const fresh = createdList.filter((item) => !existingIds.has(item.id));
          return [...fresh, ...patched];
        });
        for (const item of [...createdList, ...updatedList]) {
          upsertCachedEntry(userId, id, item);
        }
        setSelectedId((prev) => prev ?? createdList[0]?.id ?? updatedList[0]?.id ?? null);
        try {
          window.localStorage.setItem(`manastone_seeded_v2:${id}`, '1');
        } catch {
          // ignore storage quota errors
        }
        if (createdList.length > 0 && updatedList.length > 0) {
          showToast(
            `마나석 ${createdList.length}개 추가 및 기존 ${updatedList.length}개에 마나량을 반영했습니다.`
          );
        } else if (createdList.length > 0) {
          showToast(`F급~EX급 마나석 ${createdList.length}개(최소~최대 마나량 포함)를 채웠습니다.`);
        } else {
          showToast(`기존 마나석 ${updatedList.length}개에 최소~최대 마나량을 자동 반영했습니다.`);
        }
      } catch (err) {
        setError(formatSaveError(err));
      } finally {
        setSeedingManaStones(false);
      }
    },
    [id, entries, seedingManaStones, needsSchemaSetup, userId, showToast]
  );

  // 마나석 공간이 비어 있거나 기존 F~EX급 항목에 마나량이 빠진 경우 1회 자동 반영
  useEffect(() => {
    if (!isManaStoneCategory || loading || needsSchemaSetup || !id) return;
    if (seedingManaStones) return;
    let alreadySeededV2 = false;
    try {
      alreadySeededV2 = window.localStorage.getItem(`manastone_seeded_v2:${id}`) === '1';
    } catch {
      alreadySeededV2 = false;
    }
    const needsBackfill = entries.some((e) => {
      const g = extractManaStoneGrade(e.title);
      return Boolean(g) && !e.content.includes('마나량');
    });
    if ((entries.length === 0 && !alreadySeededV2) || needsBackfill) {
      void handleSeedManaStones(true);
    }
  }, [
    isManaStoneCategory,
    loading,
    needsSchemaSetup,
    id,
    entries,
    seedingManaStones,
    handleSeedManaStones,
  ]);

  const handleConfirmDelete = async () => {
    if (!deletingEntry || !id) return;
    setDeleting(true);
    try {
      await deleteNovelEntry(deletingEntry.id);
      const nextAll = allSpaceEntries.filter((item) => item.id !== deletingEntry.id);
      setAllSpaceEntries(nextAll);
      removeCachedEntry(userId, id, deletingEntry.id);
      if (selectedId === deletingEntry.id) {
        const remainingInCat = nextAll.filter((item) => item.category === activeCategoryKey);
        setSelectedId(remainingInCat[0]?.id ?? null);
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
      <div className="category-sticky-header">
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
              title="새 항목 추가 (Alt + N)"
            >
              <Plus size={15} />
              새 항목 추가
              <kbd className="btn-kbd-hint">Alt+N</kbd>
            </button>
          </div>
        </div>
      </header>

      {/* 카테고리 빠른 이동 탭바 — 스크롤 없이 접기/펼치기 */}
      <nav className="category-strip" aria-label="자료 카테고리 빠른 이동">
        <div className="category-strip-inner is-collapsible">
          <div className="category-strip-bar">
            <button
              type="button"
              className="category-strip-toggle"
              onClick={() => setCategoryStripExpanded((prev) => !prev)}
              aria-expanded={categoryStripExpanded}
              title="Alt+T 목록 펼치기/접기 · Alt+[ / ] 이전·다음 탭 · Alt+1~= (또는 키패드 1~+) 번호 탭 이동"
            >
              <span className="category-strip-toggle-left">
                <span className="category-strip-current-pill">
                  <CategoryIcon size={13} />
                  <span>{categoryMeta.title}</span>
                  <span className="category-pill-count">
                    {categoryCounts[activeCategoryKey] ?? 0}
                  </span>
                </span>
                <span className="category-strip-meta">
                  전체 자료 공간 {allCategories.length}개
                </span>
                <kbd className="category-kbd-hint">Alt+[ / ] 이동</kbd>
              </span>
              <span className="category-strip-toggle-right">
                <kbd className="category-kbd-hint">Alt+T</kbd>
                {categoryStripExpanded ? (
                  <>
                    접기 <ChevronUp size={14} />
                  </>
                ) : (
                  <>
                    펼치기 <ChevronDown size={14} />
                  </>
                )}
              </span>
            </button>
          </div>

          {categoryStripExpanded && (
            <div className="category-strip-grid">
              {allCategories.map((cat, idx) => {
                const Icon = getCategoryIcon(cat.key);
                const active = cat.key === activeCategoryKey;
                const count = categoryCounts[cat.key] ?? 0;
                const shortcutLabel = getCategoryTabShortcutLabel(idx);
                return (
                  <button
                    key={cat.key}
                    type="button"
                    className={`category-pill ${active ? 'is-active' : ''}`}
                    title={shortcutLabel ? `${cat.title} (Alt+${shortcutLabel})` : cat.title}
                    onClick={() => {
                      navigate(`/space/${id}/${cat.key}`);
                      setCategoryStripExpanded(false);
                    }}
                  >
                    {shortcutLabel && (
                      <kbd className="category-pill-kbd">{shortcutLabel}</kbd>
                    )}
                    <Icon size={13} />
                    <span>{cat.title}</span>
                    <span className="category-pill-count">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>
      </div>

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

          {isManaStoneCategory && !needsSchemaSetup && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => void handleSeedManaStones(false)}
              disabled={seedingManaStones}
              title="누락된 F급~EX급 마나석 설정을 자동으로 채웁니다"
            >
              <Sparkles size={14} />
              {seedingManaStones ? '채우는 중...' : 'F급~EX급 채우기'}
            </button>
          )}

          {isPlaceCategory && (
            <div className="place-view-switcher" role="tablist" aria-label="공간 보기 방식">
              <button
                type="button"
                role="tab"
                aria-selected={placeViewMode === 'map'}
                className={`place-view-tab ${placeViewMode === 'map' ? 'is-active' : ''}`}
                onClick={() => setPlaceViewMode('map')}
              >
                <MapIcon size={14} />
                농장 맵
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={placeViewMode === 'list'}
                className={`place-view-tab ${placeViewMode === 'list' ? 'is-active' : ''}`}
                onClick={() => setPlaceViewMode('list')}
              >
                <List size={14} />
                목록 보기
              </button>
            </div>
          )}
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
              <button type="button" className="btn btn-ghost btn-sm" onClick={loadSpaceData}>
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

        <div
          className={`workspace-split ${
            isPlaceCategory && placeViewMode === 'map'
              ? mapExpanded
                ? 'is-map-mode is-map-expanded'
                : 'is-map-mode'
              : ''
          }`}
        >
          {/* 왼쪽: 농장 마을 맵 또는 자료 목록 */}
          {isPlaceCategory && placeViewMode === 'map' ? (
            <div className="sysmap-pane">
              <PlaceSystemMap
                allNodes={allSystemMapNodes}
                selectedId={selectedId}
                isExpanded={mapExpanded}
                onToggleExpand={() => setMapExpanded((prev) => !prev)}
                onSelectNode={(node) => {
                  setSelectedId(node.id);
                  setEditorMode('view');
                  setError(null);
                }}
                onEditNode={(node) => {
                  startEdit(node.entry);
                }}
                onCreateAtPoint={(coords) => {
                  setMapExpanded(false);
                  setPlaceDraftSeed({ ...coords, hasPlaced: true });
                  setError(null);
                  setEditorMode('create');
                }}
                onMoveNode={handleMoveMapNode}
                onAutoLayout={handleAutoLayoutPlaces}
                onUpsertConnection={handleUpsertPlaceConnection}
                onRemoveConnection={handleRemovePlaceConnection}
              />
            </div>
          ) : (
            <aside className="entry-list-pane">
            <div className="entry-list-header">
              <span className="entry-list-title">
                목록 <strong>{filteredEntries.length}</strong>
              </span>
              <div className="entry-list-header-actions">
                {hasGroupedList && filteredEntries.length > 0 && !selectMode && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs"
                    onClick={handleToggleAllGroups}
                    title={hasAnyExpandedGroup ? '모든 분류 접기' : '모든 분류 펼치기'}
                  >
                    {hasAnyExpandedGroup ? '접기' : '펼치기'}
                  </button>
                )}
                {entries.length > 0 && (
                  <button
                    type="button"
                    className={`btn btn-ghost btn-xs ${selectMode ? 'is-pinned-btn' : ''}`}
                    onClick={toggleSelectMode}
                  >
                    {selectMode ? '완료' : '선택'}
                  </button>
                )}
                {!selectMode && (
                  <button
                    type="button"
                    className="btn btn-primary btn-xs"
                    onClick={startCreate}
                    disabled={needsSchemaSetup}
                  >
                    <Plus size={14} />
                    항목 추가
                  </button>
                )}
              </div>
            </div>

            {selectMode && (
              <div className="bulk-action-bar">
                <button
                  type="button"
                  className="bulk-select-all-btn"
                  onClick={handleToggleSelectAllVisible}
                  disabled={visibleSelectableIds.length === 0}
                >
                  {allVisibleSelected ? (
                    <CheckSquare size={15} className="bulk-check-active" />
                  ) : (
                    <Square size={15} />
                  )}
                  <span>{allVisibleSelected ? '선택 해제' : '전체 선택'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-xs"
                  disabled={bulkSelectedIds.length === 0}
                  onClick={() => setBulkDeleteOpen(true)}
                >
                  <Trash2 size={13} />
                  선택 삭제 ({bulkSelectedIds.length})
                </button>
              </div>
            )}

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
                <div className="relation-filter-compact">
                  <select
                    className="select-input relation-filter-select"
                    value={patternKindFilter}
                    onChange={(e) => setPatternKindFilter(e.target.value as PatternKindFilter)}
                    aria-label="구분 필터"
                  >
                    <option value="all">구분: 전체</option>
                    <option value="shape">모양</option>
                    <option value="pattern">무늬</option>
                  </select>
                  {availablePatternClasses.length > 0 && (
                    <select
                      className="select-input relation-filter-select"
                      value={patternClassFilter}
                      onChange={(e) => setPatternClassFilter(e.target.value)}
                      aria-label="분류 필터"
                    >
                      <option value="all">분류: 전체</option>
                      {availablePatternClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {isKnowledgeCategory && availableKnowledgeMajors.length > 0 && (
                <div className="relation-filter-compact">
                  <select
                    className="select-input relation-filter-select"
                    value={knowledgeMajorFilter}
                    onChange={(e) => setKnowledgeMajorFilter(e.target.value)}
                    aria-label="대분류 필터"
                  >
                    <option value="all">대분류: 전체</option>
                    {availableKnowledgeMajors.map((maj) => (
                      <option key={maj} value={maj}>
                        {maj}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isRelationCategory && (
                <div className="relation-filter-compact">
                  <select
                    className="select-input relation-filter-select"
                    value={relationAffinityFilter}
                    onChange={(e) =>
                      setRelationAffinityFilter(e.target.value as RelationAffinityFilter)
                    }
                    aria-label="호감도 필터"
                  >
                    <option value="all">호감도: 전체</option>
                    <option value="enemy">적</option>
                    <option value="distrust">불신</option>
                    <option value="neutral">중립</option>
                    <option value="trust">신뢰</option>
                    <option value="ally">아군</option>
                  </select>
                  <select
                    className="select-input relation-filter-select"
                    value={relationBondFilter}
                    onChange={(e) => setRelationBondFilter(e.target.value as RelationBondFilter)}
                    aria-label="관계 필터"
                  >
                    <option value="all">관계: 전체</option>
                    <option value="family">가족</option>
                    <option value="partner">파트너</option>
                    <option value="friend">친구</option>
                    <option value="acquaintance">지인</option>
                  </select>
                  {availableWorlds.length > 0 && (
                    <select
                      className="select-input relation-filter-select"
                      value={relationWorldFilter}
                      onChange={(e) => setRelationWorldFilter(e.target.value)}
                      aria-label="세계관 필터"
                    >
                      <option value="all">세계관: 전체</option>
                      {availableWorlds.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {isAbilityCategory && (
                <div className="relation-filter-compact">
                  <select
                    className="select-input relation-filter-select"
                    value={abilityOriginFilter}
                    onChange={(e) => setAbilityOriginFilter(e.target.value as AbilityOriginFilter)}
                    aria-label="구분 필터"
                  >
                    <option value="all">구분: 전체</option>
                    <option value="unique">고유</option>
                    <option value="acquired">습득</option>
                    <option value="created">창조</option>
                  </select>
                  <select
                    className="select-input relation-filter-select"
                    value={abilityTriggerFilter}
                    onChange={(e) =>
                      setAbilityTriggerFilter(e.target.value as AbilityTriggerFilter)
                    }
                    aria-label="발동 형태 필터"
                  >
                    <option value="all">형태: 전체</option>
                    <option value="active">액티브</option>
                    <option value="passive">패시브</option>
                  </select>
                </div>
              )}

              {isTitleCategory && (
                <div className="relation-seg-row is-four" role="tablist" aria-label="칭호 구분 필터">
                  {(
                    [
                      ['all', '전체'],
                      ['unique', '고유'],
                      ['acquired', '습득'],
                      ['created', '창조'],
                    ] as [TitleOriginFilter, string][]
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      className={`relation-seg-btn ${titleOriginFilter === k ? 'is-active' : ''}`}
                      onClick={() => setTitleOriginFilter(k)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}

              {isCreationCategory && (
                <div className="relation-filter-compact">
                  <select
                    className="select-input relation-filter-select"
                    value={creationOriginFilter}
                    onChange={(e) =>
                      setCreationOriginFilter(e.target.value as CreationOriginFilter)
                    }
                    aria-label="구분 필터"
                  >
                    <option value="all">구분: 전체</option>
                    <option value="unique">고유</option>
                    <option value="acquired">습득</option>
                    <option value="created">창조</option>
                  </select>
                  <select
                    className="select-input relation-filter-select"
                    value={creationKindFilter}
                    onChange={(e) => setCreationKindFilter(e.target.value as CreationKindFilter)}
                    aria-label="종류 필터"
                  >
                    <option value="all">종류: 전체</option>
                    {CREATION_KIND_LIST.map((k) => (
                      <option key={k} value={k}>
                        {CREATION_KIND_LABELS[k]}
                      </option>
                    ))}
                  </select>
                  <select
                    className="select-input relation-filter-select"
                    value={creationUsageFilter}
                    onChange={(e) => setCreationUsageFilter(e.target.value as CreationUsageFilter)}
                    aria-label="용도 필터"
                  >
                    <option value="all">용도: 전체</option>
                    <option value="personal">개인</option>
                    <option value="sale">판매</option>
                    <option value="gift">선물</option>
                  </select>
                </div>
              )}

              {isCreatureCategory && (
                <div className="relation-filter-compact">
                  <select
                    className="select-input relation-filter-select"
                    value={creatureKindFilter}
                    onChange={(e) => setCreatureKindFilter(e.target.value as CreatureKindFilter)}
                    aria-label="생명체 구분 필터"
                  >
                    <option value="all">구분: 전체</option>
                    <option value="animal">동물</option>
                    <option value="plant">식물</option>
                  </select>
                  <select
                    className="select-input relation-filter-select"
                    value={creatureRealmFilter}
                    onChange={(e) => setCreatureRealmFilter(e.target.value as CreatureRealmFilter)}
                    aria-label="현실/판타지 필터"
                  >
                    <option value="all">세계: 전체</option>
                    <option value="real">현실</option>
                    <option value="fantasy">판타지</option>
                  </select>
                  <select
                    className="select-input relation-filter-select"
                    value={creatureHabitatFilter}
                    onChange={(e) =>
                      setCreatureHabitatFilter(e.target.value as CreatureHabitatFilter)
                    }
                    aria-label="공·육·해 영역 필터"
                  >
                    <option value="all">영역: 전체</option>
                    <option value="air">공 (포함)</option>
                    <option value="land">육 (포함)</option>
                    <option value="sea">해 (포함)</option>
                    <option value="air-land">공·육</option>
                    <option value="land-sea">육·해</option>
                    <option value="air-sea">공·해</option>
                    <option value="air-land-sea">공·육·해</option>
                  </select>
                </div>
              )}

              {isItemCategory && availableItemMajors.length > 0 && (
                <div className="relation-filter-compact">
                  <select
                    className="select-input relation-filter-select"
                    value={itemMajorFilter}
                    onChange={(e) => {
                      setItemMajorFilter(e.target.value);
                      setItemMinorFilter('all');
                    }}
                    aria-label="분류 1 필터"
                  >
                    <option value="all">분류 1: 전체</option>
                    {availableItemMajors.map((maj) => (
                      <option key={maj} value={maj}>
                        {maj}
                      </option>
                    ))}
                  </select>
                  {availableItemMinors.length > 0 && (
                    <select
                      className="select-input relation-filter-select"
                      value={itemMinorFilter}
                      onChange={(e) => setItemMinorFilter(e.target.value)}
                      aria-label="분류 2 필터"
                    >
                      <option value="all">분류 2: 전체</option>
                      {availableItemMinors.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {isPlaceCategory && (
                <div className="relation-seg-row is-five" role="tablist" aria-label="공간 유형 필터">
                  <button
                    type="button"
                    className={`relation-seg-btn ${placeTypeFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setPlaceTypeFilter('all')}
                  >
                    전체
                  </button>
                  {PLACE_TYPE_LIST.map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      className={`relation-seg-btn ${placeTypeFilter === pt ? 'is-active' : ''}`}
                      onClick={() => setPlaceTypeFilter(pt)}
                    >
                      {PLACE_TYPE_LABELS[pt]}
                    </button>
                  ))}
                </div>
              )}

              {isColorCategory && colorSections.length > 0 && (
                <div className="color-letter-bar" role="tablist" aria-label="영문 앞글자 필터">
                  <button
                    type="button"
                    className={`letter-chip ${colorLetterFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setColorLetterFilter('all')}
                  >
                    전체
                  </button>
                  {colorSections.map((sec) => (
                    <button
                      key={sec.letter}
                      type="button"
                      className={`letter-chip ${colorLetterFilter === sec.letter ? 'is-active' : ''}`}
                      onClick={() => setColorLetterFilter(sec.letter)}
                    >
                      {sec.letter}
                    </button>
                  ))}
                </div>
              )}

              {!isColorCategory && (
                <select
                  className="select-input entry-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  aria-label="자료 정렬"
                >
                  <option value="title">ㄱㄴㄷ순</option>
                  <option value="updated">최근 수정순</option>
                  <option value="created">최근 생성순</option>
                </select>
              )}
            </div>

            {loading ? (
              <div className="entry-list-empty">자료를 불러오는 중...</div>
            ) : filteredEntries.length === 0 ? (
              <div className="entry-list-empty">
                <FileText size={24} strokeWidth={1.6} />
                <p>
                  {entries.length === 0
                    ? `아직 ${categoryMeta.title} 항목이 없습니다.`
                    : '조건에 맞는 항목이 없습니다.'}
                </p>
                {entries.length === 0 && !needsSchemaSetup && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={startCreate}>
                    <Plus size={14} />첫 항목 추가하기
                  </button>
                )}
              </div>
            ) : isColorCategory ? (
              <div className="entry-list color-tree-list">
                {visibleColorSections.map((section) => {
                  const letterKey = `color-letter:${section.letter}`;
                  const isLetterExpanded =
                    colorLetterFilter === section.letter || isGroupExpanded(letterKey);
                  return (
                    <div key={section.letter} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(letterKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isLetterExpanded ? (
                            <ChevronDown size={14} />
                          ) : (
                            <ChevronRight size={14} />
                          )}
                          <span className="color-letter-badge">{section.letter}</span>
                        </span>
                        <span className="color-letter-count">{section.count}개</span>
                      </button>

                      {isLetterExpanded &&
                        section.families.map((family) => {
                          const hasChildren = family.children.length > 0;
                          const famKey = `color-family:${family.familyKey}`;
                          const isCollapsed = !isGroupExpanded(famKey);

                          return (
                            <div key={family.familyKey} className="color-family-group">
                              {family.parent ? (
                                <div
                                  role="button"
                                  tabIndex={0}
                                  className={`entry-item color-parent-item ${
                                    selectMode
                                      ? bulkSelectedSet.has(family.parent.entry.id)
                                        ? 'is-bulk-checked'
                                        : ''
                                      : editorMode !== 'create' &&
                                          family.parent.entry.id === selectedId
                                        ? 'is-selected'
                                        : ''
                                  }`}
                                  onClick={() =>
                                    selectMode
                                      ? toggleBulkItem(family.parent!.entry.id)
                                      : handleSelectEntry(family.parent!.entry)
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      if (selectMode) {
                                        toggleBulkItem(family.parent!.entry.id);
                                      } else {
                                        handleSelectEntry(family.parent!.entry);
                                      }
                                    }
                                  }}
                                >
                                  <div className="color-tree-row">
                                    {selectMode ? (
                                      <span className="bulk-checkbox-icon" aria-hidden="true">
                                        {bulkSelectedSet.has(family.parent.entry.id) ? (
                                          <CheckSquare size={15} className="bulk-check-active" />
                                        ) : (
                                          <Square size={15} />
                                        )}
                                      </span>
                                    ) : hasChildren ? (
                                      <button
                                        type="button"
                                        className="tree-toggle-btn"
                                        aria-label={isCollapsed ? '하위 색 펼치기' : '하위 색 접기'}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          toggleGroupExpanded(famKey);
                                        }}
                                      >
                                        {isCollapsed ? (
                                          <ChevronRight size={14} />
                                        ) : (
                                          <ChevronDown size={14} />
                                        )}
                                      </button>
                                    ) : (
                                      <span className="tree-toggle-spacer" aria-hidden="true" />
                                    )}
                                    {family.parent.meta && (
                                      <span
                                        className="color-dot-sm"
                                        style={{ backgroundColor: family.parent.meta.hex }}
                                        aria-hidden="true"
                                      />
                                    )}
                                    <div className="color-tree-text">
                                      <span className="entry-item-title">
                                        {family.parent.entry.is_pinned && (
                                          <Pin size={12} className="pin-inline" />
                                        )}
                                        {family.parent.entry.title}
                                      </span>
                                      <span className="color-tree-sub">
                                        {family.parent.enName}
                                        {family.parent.meta?.hex
                                          ? ` · ${family.parent.meta.hex}`
                                          : ''}
                                      </span>
                                    </div>
                                    {hasChildren && (
                                      <span className="family-child-count">
                                        +{family.children.length}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  className="color-virtual-parent"
                                  onClick={() => toggleGroupExpanded(famKey)}
                                >
                                  {isCollapsed ? (
                                    <ChevronRight size={14} />
                                  ) : (
                                    <ChevronDown size={14} />
                                  )}
                                  <span className="virtual-parent-name">{family.familyLabel}</span>
                                  <span className="family-child-count">
                                    {family.children.length}
                                  </span>
                                </button>
                              )}

                              {hasChildren && !isCollapsed && (
                                <div className="color-children-list">
                                  {family.children.map((child) => {
                                    const childActive =
                                      editorMode !== 'create' && child.entry.id === selectedId;
                                    return (
                                      <div
                                        key={child.entry.id}
                                        role="button"
                                        tabIndex={0}
                                        className={`entry-item color-child-item ${
                                          selectMode
                                            ? bulkSelectedSet.has(child.entry.id)
                                              ? 'is-bulk-checked'
                                              : ''
                                            : childActive
                                              ? 'is-selected'
                                              : ''
                                        }`}
                                        onClick={() =>
                                          selectMode
                                            ? toggleBulkItem(child.entry.id)
                                            : handleSelectEntry(child.entry)
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            if (selectMode) {
                                              toggleBulkItem(child.entry.id);
                                            } else {
                                              handleSelectEntry(child.entry);
                                            }
                                          }
                                        }}
                                      >
                                        <div className="color-tree-row">
                                          {selectMode ? (
                                            <span
                                              className="bulk-checkbox-icon"
                                              aria-hidden="true"
                                            >
                                              {bulkSelectedSet.has(child.entry.id) ? (
                                                <CheckSquare
                                                  size={15}
                                                  className="bulk-check-active"
                                                />
                                              ) : (
                                                <Square size={15} />
                                              )}
                                            </span>
                                          ) : (
                                            <span className="tree-branch-mark" aria-hidden="true">
                                              └
                                            </span>
                                          )}
                                          {child.meta && (
                                            <span
                                              className="color-dot-sm"
                                              style={{ backgroundColor: child.meta.hex }}
                                              aria-hidden="true"
                                            />
                                          )}
                                          <div className="color-tree-text">
                                            <span className="entry-item-title">
                                              {child.entry.is_pinned && (
                                                <Pin size={12} className="pin-inline" />
                                              )}
                                              {child.entry.title}
                                            </span>
                                            <span className="color-tree-sub">
                                              {child.enName}
                                              {child.meta?.hex ? ` · ${child.meta.hex}` : ''}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isPatternCategory ? (
              <div className="entry-list color-tree-list">
                {patternSections.map((section) => {
                  const groupKey = `pattern:${section.classification}`;
                  const isCollapsed = !isGroupExpanded(groupKey);
                  return (
                    <div key={section.classification} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(groupKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.classification}</span>
                        </span>
                        <span className="color-letter-count">{section.items.length}개</span>
                      </button>

                      {!isCollapsed &&
                        section.items.map(({ entry, meta }) => {
                          const active = editorMode !== 'create' && entry.id === selectedId;
                          const isBulkChecked = bulkSelectedSet.has(entry.id);
                          return (
                            <div
                              key={entry.id}
                              role="button"
                              tabIndex={0}
                              className={`entry-item pattern-grouped-item ${
                                selectMode
                                  ? isBulkChecked
                                    ? 'is-bulk-checked'
                                    : ''
                                  : active
                                    ? 'is-selected'
                                    : ''
                              }`}
                              onClick={() =>
                                selectMode ? toggleBulkItem(entry.id) : handleSelectEntry(entry)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  if (selectMode) {
                                    toggleBulkItem(entry.id);
                                  } else {
                                    handleSelectEntry(entry);
                                  }
                                }
                              }}
                            >
                              <div className="color-tree-row">
                                {selectMode && (
                                  <span className="bulk-checkbox-icon" aria-hidden="true">
                                    {isBulkChecked ? (
                                      <CheckSquare size={15} className="bulk-check-active" />
                                    ) : (
                                      <Square size={15} />
                                    )}
                                  </span>
                                )}
                                <div className="color-tree-text">
                                  <span className="entry-item-title">
                                    {entry.is_pinned && <Pin size={12} className="pin-inline" />}
                                    {entry.title}
                                  </span>
                                </div>
                                {meta && (
                                  <span className={`pattern-kind-badge is-${meta.kind}`}>
                                    {PATTERN_KIND_LABELS[meta.kind]}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isAbilityCategory ? (
              <div className="entry-list color-tree-list">
                {abilitySections.map((section) => {
                  const groupKey = `ability:${section.originKey}`;
                  const isCollapsed = !isGroupExpanded(groupKey);
                  return (
                    <div key={section.originKey} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(groupKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.label}</span>
                        </span>
                        <span className="color-letter-count">{section.items.length}개</span>
                      </button>

                      {!isCollapsed &&
                        section.items.map(({ entry, meta, description }) => {
                          const active = editorMode !== 'create' && entry.id === selectedId;
                          const isBulkChecked = bulkSelectedSet.has(entry.id);
                          return (
                            <div
                              key={entry.id}
                              role="button"
                              tabIndex={0}
                              className={`entry-item pattern-grouped-item ${
                                selectMode
                                  ? isBulkChecked
                                    ? 'is-bulk-checked'
                                    : ''
                                  : active
                                    ? 'is-selected'
                                    : ''
                              }`}
                              onClick={() =>
                                selectMode ? toggleBulkItem(entry.id) : handleSelectEntry(entry)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  if (selectMode) {
                                    toggleBulkItem(entry.id);
                                  } else {
                                    handleSelectEntry(entry);
                                  }
                                }
                              }}
                            >
                              <div className="color-tree-row">
                                {selectMode && (
                                  <span className="bulk-checkbox-icon" aria-hidden="true">
                                    {isBulkChecked ? (
                                      <CheckSquare size={15} className="bulk-check-active" />
                                    ) : (
                                      <Square size={15} />
                                    )}
                                  </span>
                                )}
                                <div className="color-tree-text">
                                  <span className="entry-item-title">
                                    {entry.is_pinned && <Pin size={12} className="pin-inline" />}
                                    {entry.title}
                                  </span>
                                  {description.trim() && (
                                    <span className="color-tree-sub">{description.trim()}</span>
                                  )}
                                </div>
                                {meta && (
                                  <div className="ability-row-badges">
                                    {meta.triggers.map((tr) => (
                                      <span
                                        key={tr}
                                        className={`ability-trigger-badge is-${tr}`}
                                      >
                                        {ABILITY_TRIGGER_LABELS[tr]}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isRelationCategory ? (
              <div className="entry-list color-tree-list">
                {relationSections.map((section) => {
                  const speciesKey = `rel-species:${section.speciesKey}`;
                  const isCollapsed = !isGroupExpanded(speciesKey);
                  return (
                    <div key={section.speciesKey} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(speciesKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.label}</span>
                        </span>
                        <span className="color-letter-count">{section.count}개</span>
                      </button>

                      {!isCollapsed &&
                        section.bonds.map((bondGroup) => {
                          const bondKey = `rel-bond:${section.speciesKey}:${bondGroup.bondKey}`;
                          const isBondExpanded = isGroupExpanded(bondKey);
                          return (
                            <div
                              key={`${section.speciesKey}-${bondGroup.bondKey}`}
                              className="color-family-group"
                            >
                              <button
                                type="button"
                                className="knowledge-minor-heading is-collapsible"
                                onClick={() => toggleGroupExpanded(bondKey)}
                              >
                                <span className="pattern-group-heading-left">
                                  {isBondExpanded ? (
                                    <ChevronDown size={13} />
                                  ) : (
                                    <ChevronRight size={13} />
                                  )}
                                  <span>{bondGroup.label}</span>
                                </span>
                                <span className="family-child-count">{bondGroup.count}</span>
                              </button>

                              {isBondExpanded &&
                                bondGroup.surnames.map((surnameGroup) => {
                                  const surnameKey = `rel-surname:${section.speciesKey}:${bondGroup.bondKey}:${surnameGroup.surnameKey}`;
                                  const isSurnameExpanded = isGroupExpanded(surnameKey);
                                  return (
                                    <div
                                      key={`${section.speciesKey}-${bondGroup.bondKey}-${surnameGroup.surnameKey}`}
                                      className="relation-surname-group"
                                    >
                                      <button
                                        type="button"
                                        className="relation-surname-heading is-collapsible"
                                        onClick={() => toggleGroupExpanded(surnameKey)}
                                      >
                                        <span className="relation-surname-label">
                                          {isSurnameExpanded ? (
                                            <ChevronDown size={12} />
                                          ) : (
                                            <ChevronRight size={12} />
                                          )}
                                          {surnameGroup.label}
                                        </span>
                                        <span className="family-child-count">
                                          {surnameGroup.items.length}
                                        </span>
                                      </button>

                                      {isSurnameExpanded && (
                                        <div className="color-children-list">
                                          {surnameGroup.items.map(({ entry, meta }) => {
                                            const active =
                                              editorMode !== 'create' && entry.id === selectedId;
                                            const isBulkChecked = bulkSelectedSet.has(entry.id);
                                            return (
                                              <div
                                                key={entry.id}
                                                role="button"
                                                tabIndex={0}
                                                className={`entry-item color-child-item relation-surname-item ${
                                                  selectMode
                                                    ? isBulkChecked
                                                      ? 'is-bulk-checked'
                                                      : ''
                                                    : active
                                                      ? 'is-selected'
                                                      : ''
                                                }`}
                                                onClick={() =>
                                                  selectMode
                                                    ? toggleBulkItem(entry.id)
                                                    : handleSelectEntry(entry)
                                                }
                                                onKeyDown={(e) => {
                                                  if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    if (selectMode) {
                                                      toggleBulkItem(entry.id);
                                                    } else {
                                                      handleSelectEntry(entry);
                                                    }
                                                  }
                                                }}
                                              >
                                                <div className="color-tree-row">
                                                  {selectMode ? (
                                                    <span
                                                      className="bulk-checkbox-icon"
                                                      aria-hidden="true"
                                                    >
                                                      {isBulkChecked ? (
                                                        <CheckSquare
                                                          size={15}
                                                          className="bulk-check-active"
                                                        />
                                                      ) : (
                                                        <Square size={15} />
                                                      )}
                                                    </span>
                                                  ) : (
                                                    <span
                                                      className="tree-branch-mark"
                                                      aria-hidden="true"
                                                    >
                                                      └
                                                    </span>
                                                  )}
                                                  <div className="color-tree-text">
                                                    <span className="entry-item-title">
                                                      {entry.is_pinned && (
                                                        <Pin size={12} className="pin-inline" />
                                                      )}
                                                      {entry.title}
                                                    </span>
                                                    {meta && (
                                                      <span className="color-tree-sub">
                                                        {[
                                                          meta.honorific,
                                                          meta.gender
                                                            ? GENDER_LABELS[meta.gender]
                                                            : '',
                                                          meta.occupation,
                                                        ]
                                                          .filter(Boolean)
                                                          .join(' · ')}
                                                      </span>
                                                    )}
                                                  </div>
                                                  {meta && (
                                                    <span
                                                      className={`affinity-badge is-${meta.affinity}`}
                                                    >
                                                      {AFFINITY_LABELS[meta.affinity]}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isKnowledgeCategory ? (
              <div className="entry-list color-tree-list">
                {knowledgeSections.map((section) => {
                  const majorKey = `know-major:${section.major}`;
                  const isCollapsed = !isGroupExpanded(majorKey);
                  return (
                    <div key={section.major} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(majorKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.major}</span>
                        </span>
                        <span className="color-letter-count">{section.count}개</span>
                      </button>

                      {!isCollapsed &&
                        section.minors.map((minorGroup) => {
                          const minorKey = `know-minor:${section.major}:${minorGroup.minor}`;
                          const isMinorExpanded = isGroupExpanded(minorKey);
                          return (
                            <div
                              key={`${section.major}-${minorGroup.minor}`}
                              className="color-family-group"
                            >
                              <button
                                type="button"
                                className="knowledge-minor-heading is-collapsible"
                                onClick={() => toggleGroupExpanded(minorKey)}
                              >
                                <span className="pattern-group-heading-left">
                                  {isMinorExpanded ? (
                                    <ChevronDown size={13} />
                                  ) : (
                                    <ChevronRight size={13} />
                                  )}
                                  <span>{minorGroup.minor}</span>
                                </span>
                                <span className="family-child-count">
                                  {minorGroup.items.length}
                                </span>
                              </button>

                              {isMinorExpanded && (
                                <div className="color-children-list">
                                  {minorGroup.items.map(({ entry, summary }) => {
                                    const active =
                                      editorMode !== 'create' && entry.id === selectedId;
                                    const isBulkChecked = bulkSelectedSet.has(entry.id);
                                    return (
                                      <div
                                        key={entry.id}
                                        role="button"
                                        tabIndex={0}
                                        className={`entry-item color-child-item ${
                                          selectMode
                                            ? isBulkChecked
                                              ? 'is-bulk-checked'
                                              : ''
                                            : active
                                              ? 'is-selected'
                                              : ''
                                        }`}
                                        onClick={() =>
                                          selectMode
                                            ? toggleBulkItem(entry.id)
                                            : handleSelectEntry(entry)
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            if (selectMode) {
                                              toggleBulkItem(entry.id);
                                            } else {
                                              handleSelectEntry(entry);
                                            }
                                          }
                                        }}
                                      >
                                        <div className="color-tree-row">
                                          {selectMode ? (
                                            <span
                                              className="bulk-checkbox-icon"
                                              aria-hidden="true"
                                            >
                                              {isBulkChecked ? (
                                                <CheckSquare
                                                  size={15}
                                                  className="bulk-check-active"
                                                />
                                              ) : (
                                                <Square size={15} />
                                              )}
                                            </span>
                                          ) : (
                                            <span className="tree-branch-mark" aria-hidden="true">
                                              └
                                            </span>
                                          )}
                                          <div className="color-tree-text">
                                            <span className="entry-item-title">
                                              {entry.is_pinned && (
                                                <Pin size={12} className="pin-inline" />
                                              )}
                                              {entry.title}
                                            </span>
                                            {summary.trim() && (
                                              <span className="color-tree-sub">
                                                {summary.trim()}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isTitleCategory ? (
              <div className="entry-list color-tree-list">
                {titleSections.map((section) => {
                  const groupKey = `title:${section.originKey}`;
                  const isCollapsed = !isGroupExpanded(groupKey);
                  return (
                    <div key={section.originKey} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(groupKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.label}</span>
                        </span>
                        <span className="color-letter-count">{section.items.length}개</span>
                      </button>

                      {!isCollapsed &&
                        section.items.map(({ entry, description }) => {
                          const active = editorMode !== 'create' && entry.id === selectedId;
                          const isBulkChecked = bulkSelectedSet.has(entry.id);
                          return (
                            <div
                              key={entry.id}
                              role="button"
                              tabIndex={0}
                              className={`entry-item pattern-grouped-item ${
                                selectMode
                                  ? isBulkChecked
                                    ? 'is-bulk-checked'
                                    : ''
                                  : active
                                    ? 'is-selected'
                                    : ''
                              }`}
                              onClick={() =>
                                selectMode ? toggleBulkItem(entry.id) : handleSelectEntry(entry)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  if (selectMode) {
                                    toggleBulkItem(entry.id);
                                  } else {
                                    handleSelectEntry(entry);
                                  }
                                }
                              }}
                            >
                              <div className="color-tree-row">
                                {selectMode && (
                                  <span className="bulk-checkbox-icon" aria-hidden="true">
                                    {isBulkChecked ? (
                                      <CheckSquare size={15} className="bulk-check-active" />
                                    ) : (
                                      <Square size={15} />
                                    )}
                                  </span>
                                )}
                                <div className="color-tree-text">
                                  <span className="entry-item-title">
                                    {entry.is_pinned && <Pin size={12} className="pin-inline" />}
                                    {entry.title}
                                  </span>
                                  {description.trim() && (
                                    <span className="color-tree-sub">{description.trim()}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isCreationCategory ? (
              <div className="entry-list color-tree-list">
                {creationSections.map((section) => {
                  const originKey = `creation-origin:${section.originKey}`;
                  const isCollapsed = !isGroupExpanded(originKey);
                  return (
                    <div key={section.originKey} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(originKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.label}</span>
                        </span>
                        <span className="color-letter-count">{section.count}개</span>
                      </button>

                      {!isCollapsed &&
                        section.kinds.map((kindGroup) => {
                          const kindKey = `creation-kind:${section.originKey}:${kindGroup.kindKey}`;
                          const isKindExpanded = isGroupExpanded(kindKey);
                          return (
                            <div
                              key={`${section.originKey}-${kindGroup.kindKey}`}
                              className="color-family-group"
                            >
                              <button
                                type="button"
                                className="knowledge-minor-heading is-collapsible"
                                onClick={() => toggleGroupExpanded(kindKey)}
                              >
                                <span className="pattern-group-heading-left">
                                  {isKindExpanded ? (
                                    <ChevronDown size={13} />
                                  ) : (
                                    <ChevronRight size={13} />
                                  )}
                                  <span>{kindGroup.label}</span>
                                </span>
                                <span className="family-child-count">
                                  {kindGroup.items.length}
                                </span>
                              </button>

                              {isKindExpanded && (
                                <div className="color-children-list">
                                  {kindGroup.items.map(({ entry, meta }) => {
                                    const active =
                                      editorMode !== 'create' && entry.id === selectedId;
                                    const isBulkChecked = bulkSelectedSet.has(entry.id);
                                    return (
                                      <div
                                        key={entry.id}
                                        role="button"
                                        tabIndex={0}
                                        className={`entry-item color-child-item ${
                                          selectMode
                                            ? isBulkChecked
                                              ? 'is-bulk-checked'
                                              : ''
                                            : active
                                              ? 'is-selected'
                                              : ''
                                        }`}
                                        onClick={() =>
                                          selectMode
                                            ? toggleBulkItem(entry.id)
                                            : handleSelectEntry(entry)
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            if (selectMode) {
                                              toggleBulkItem(entry.id);
                                            } else {
                                              handleSelectEntry(entry);
                                            }
                                          }
                                        }}
                                      >
                                        <div className="color-tree-row">
                                          {selectMode ? (
                                            <span
                                              className="bulk-checkbox-icon"
                                              aria-hidden="true"
                                            >
                                              {isBulkChecked ? (
                                                <CheckSquare
                                                  size={15}
                                                  className="bulk-check-active"
                                                />
                                              ) : (
                                                <Square size={15} />
                                              )}
                                            </span>
                                          ) : (
                                            <span className="tree-branch-mark" aria-hidden="true">
                                              └
                                            </span>
                                          )}
                                          <div className="color-tree-text">
                                            <span className="entry-item-title">
                                              {entry.is_pinned && (
                                                <Pin size={12} className="pin-inline" />
                                              )}
                                              {entry.title}
                                            </span>
                                            {meta && (
                                              <span className="color-tree-sub">
                                                {[
                                                  meta.usages
                                                    .map((u) => CREATION_USAGE_LABELS[u])
                                                    .join('·'),
                                                  meta.ownership ? `소유권: ${meta.ownership}` : '',
                                                ]
                                                  .filter(Boolean)
                                                  .join(' · ')}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isCreatureCategory ? (
              <div className="entry-list color-tree-list">
                {creatureSections.map((section) => {
                  const groupKey = `creature:${section.kindKey}`;
                  const isCollapsed = !isGroupExpanded(groupKey);
                  return (
                    <div key={section.kindKey} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(groupKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.label}</span>
                        </span>
                        <span className="color-letter-count">{section.count}개</span>
                      </button>

                      {!isCollapsed &&
                        section.realms.map((realmGroup) => {
                          const realmKey = `creature-realm:${section.kindKey}:${realmGroup.realmKey}`;
                          const isRealmExpanded = isGroupExpanded(realmKey);
                          return (
                            <div
                              key={`${section.kindKey}-${realmGroup.realmKey}`}
                              className="color-family-group"
                            >
                              <button
                                type="button"
                                className="knowledge-minor-heading is-collapsible"
                                onClick={() => toggleGroupExpanded(realmKey)}
                              >
                                <span className="pattern-group-heading-left">
                                  {isRealmExpanded ? (
                                    <ChevronDown size={13} />
                                  ) : (
                                    <ChevronRight size={13} />
                                  )}
                                  <span>{realmGroup.label}</span>
                                </span>
                                <span className="family-child-count">
                                  {realmGroup.items.length}
                                </span>
                              </button>

                              {isRealmExpanded &&
                                realmGroup.habitats.map((habGroup) => {
                                  const habKey = `creature-habitat:${section.kindKey}:${realmGroup.realmKey}:${habGroup.habitatKey}`;
                                  const isHabExpanded = isGroupExpanded(habKey);
                                  return (
                                    <div
                                      key={`${section.kindKey}-${realmGroup.realmKey}-${habGroup.habitatKey}`}
                                      className="relation-surname-group"
                                    >
                                      <button
                                        type="button"
                                        className="relation-surname-heading is-collapsible"
                                        onClick={() => toggleGroupExpanded(habKey)}
                                      >
                                        <span className="relation-surname-label">
                                          {isHabExpanded ? (
                                            <ChevronDown size={12} />
                                          ) : (
                                            <ChevronRight size={12} />
                                          )}
                                          <span
                                            className={`creature-habitat-badge is-${habGroup.habitatKey}`}
                                          >
                                            {habGroup.label}
                                          </span>
                                        </span>
                                        <span className="family-child-count">
                                          {habGroup.items.length}
                                        </span>
                                      </button>

                                      {isHabExpanded && (
                                        <div className="color-children-list">
                                          {habGroup.items.map(({ entry, meta, description }) => {
                                            const active =
                                              editorMode !== 'create' && entry.id === selectedId;
                                            const isBulkChecked = bulkSelectedSet.has(entry.id);
                                            const itemRealm = meta?.realm ?? 'real';
                                            const itemHabitats = getMetaHabitats(meta);
                                            const itemHabKey =
                                              getCreatureHabitatComboKey(itemHabitats);
                                            const itemHabLabel =
                                              formatCreatureHabitatLabel(itemHabitats);
                                            return (
                                              <div
                                                key={entry.id}
                                                role="button"
                                                tabIndex={0}
                                                className={`entry-item color-child-item relation-surname-item ${
                                                  selectMode
                                                    ? isBulkChecked
                                                      ? 'is-bulk-checked'
                                                      : ''
                                                    : active
                                                      ? 'is-selected'
                                                      : ''
                                                }`}
                                                onClick={() =>
                                                  selectMode
                                                    ? toggleBulkItem(entry.id)
                                                    : handleSelectEntry(entry)
                                                }
                                                onKeyDown={(e) => {
                                                  if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    if (selectMode) {
                                                      toggleBulkItem(entry.id);
                                                    } else {
                                                      handleSelectEntry(entry);
                                                    }
                                                  }
                                                }}
                                              >
                                                <div className="color-tree-row">
                                                  {selectMode ? (
                                                    <span
                                                      className="bulk-checkbox-icon"
                                                      aria-hidden="true"
                                                    >
                                                      {isBulkChecked ? (
                                                        <CheckSquare
                                                          size={15}
                                                          className="bulk-check-active"
                                                        />
                                                      ) : (
                                                        <Square size={15} />
                                                      )}
                                                    </span>
                                                  ) : (
                                                    <span
                                                      className="tree-branch-mark"
                                                      aria-hidden="true"
                                                    >
                                                      └
                                                    </span>
                                                  )}
                                                  <div className="color-tree-text">
                                                    <span className="entry-item-title">
                                                      {entry.is_pinned && (
                                                        <Pin size={12} className="pin-inline" />
                                                      )}
                                                      {entry.title}
                                                    </span>
                                                    {description.trim() && (
                                                      <span className="color-tree-sub">
                                                        {description.trim()}
                                                      </span>
                                                    )}
                                                  </div>
                                                  <span
                                                    className={`creature-habitat-badge is-${itemHabKey}`}
                                                  >
                                                    {itemHabLabel}
                                                  </span>
                                                  <span
                                                    className={`creature-realm-badge is-${itemRealm}`}
                                                  >
                                                    {CREATURE_REALM_LABELS[itemRealm]}
                                                  </span>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isItemCategory ? (
              <div className="entry-list color-tree-list">
                {itemSections.map((section) => {
                  const majorKey = `item-major:${section.major}`;
                  const isCollapsed = !isGroupExpanded(majorKey);
                  return (
                    <div key={section.major} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(majorKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.major}</span>
                        </span>
                        <span className="color-letter-count">{section.count}개</span>
                      </button>

                      {!isCollapsed &&
                        section.minors.map((minorGroup) => {
                          const minorKey = `item-minor:${section.major}:${minorGroup.minorKey}`;
                          const isMinorExpanded = isGroupExpanded(minorKey);
                          return (
                            <div
                              key={`${section.major}-${minorGroup.minorKey}`}
                              className="color-family-group"
                            >
                              <button
                                type="button"
                                className="knowledge-minor-heading is-collapsible"
                                onClick={() => toggleGroupExpanded(minorKey)}
                              >
                                <span className="pattern-group-heading-left">
                                  {isMinorExpanded ? (
                                    <ChevronDown size={13} />
                                  ) : (
                                    <ChevronRight size={13} />
                                  )}
                                  <span>{minorGroup.label}</span>
                                </span>
                                <span className="family-child-count">{minorGroup.count}</span>
                              </button>

                              {isMinorExpanded &&
                                minorGroup.subs.map((subGroup) => {
                                  const subKey = `item-sub:${section.major}:${minorGroup.minorKey}:${subGroup.subKey}`;
                                  const isSubExpanded =
                                    !subGroup.label || isGroupExpanded(subKey);
                                  return (
                                    <div
                                      key={`${section.major}-${minorGroup.minorKey}-${subGroup.subKey}`}
                                      className={subGroup.label ? 'relation-surname-group' : ''}
                                    >
                                      {subGroup.label && (
                                        <button
                                          type="button"
                                          className="relation-surname-heading is-collapsible"
                                          onClick={() => toggleGroupExpanded(subKey)}
                                        >
                                          <span className="relation-surname-label">
                                            {isSubExpanded ? (
                                              <ChevronDown size={12} />
                                            ) : (
                                              <ChevronRight size={12} />
                                            )}
                                            {subGroup.label}
                                          </span>
                                          <span className="family-child-count">
                                            {subGroup.items.length}
                                          </span>
                                        </button>
                                      )}

                                      {isSubExpanded && (
                                        <div className="color-children-list">
                                          {subGroup.items.map(({ entry, meta, description }) => {
                                            const active =
                                              editorMode !== 'create' && entry.id === selectedId;
                                            const isBulkChecked = bulkSelectedSet.has(entry.id);
                                            return (
                                              <div
                                                key={entry.id}
                                                role="button"
                                                tabIndex={0}
                                                className={`entry-item color-child-item ${
                                                  subGroup.label ? 'relation-surname-item' : ''
                                                } ${
                                                  selectMode
                                                    ? isBulkChecked
                                                      ? 'is-bulk-checked'
                                                      : ''
                                                    : active
                                                      ? 'is-selected'
                                                      : ''
                                                }`}
                                                onClick={() =>
                                                  selectMode
                                                    ? toggleBulkItem(entry.id)
                                                    : handleSelectEntry(entry)
                                                }
                                                onKeyDown={(e) => {
                                                  if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    if (selectMode) {
                                                      toggleBulkItem(entry.id);
                                                    } else {
                                                      handleSelectEntry(entry);
                                                    }
                                                  }
                                                }}
                                              >
                                                <div className="color-tree-row">
                                                  {selectMode ? (
                                                    <span
                                                      className="bulk-checkbox-icon"
                                                      aria-hidden="true"
                                                    >
                                                      {isBulkChecked ? (
                                                        <CheckSquare
                                                          size={15}
                                                          className="bulk-check-active"
                                                        />
                                                      ) : (
                                                        <Square size={15} />
                                                      )}
                                                    </span>
                                                  ) : (
                                                    <span
                                                      className="tree-branch-mark"
                                                      aria-hidden="true"
                                                    >
                                                      └
                                                    </span>
                                                  )}
                                                  <div className="color-tree-text">
                                                    <span className="entry-item-title">
                                                      {entry.is_pinned && (
                                                        <Pin size={12} className="pin-inline" />
                                                      )}
                                                      {entry.title}
                                                      {meta?.detail && (
                                                        <span className="item-detail-inline">
                                                          {' '}
                                                          ({meta.detail})
                                                        </span>
                                                      )}
                                                    </span>
                                                    {description.trim() && (
                                                      <span className="color-tree-sub">
                                                        {description.trim()}
                                                      </span>
                                                    )}
                                                  </div>
                                                  {meta?.detail && (
                                                    <span className="pattern-class-badge">
                                                      {meta.detail}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : isPlaceCategory ? (
              <div className="entry-list color-tree-list">
                {placeSections.map((section) => {
                  const groupKey = `place:${section.typeKey}`;
                  const isCollapsed = !isGroupExpanded(groupKey);
                  return (
                    <div key={section.typeKey} className="color-letter-section">
                      <button
                        type="button"
                        className="color-letter-heading pattern-group-heading"
                        onClick={() => toggleGroupExpanded(groupKey)}
                      >
                        <span className="pattern-group-heading-left">
                          {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                          <span className="color-letter-badge">{section.label}</span>
                        </span>
                        <span className="color-letter-count">{section.items.length}곳</span>
                      </button>

                      {!isCollapsed &&
                        section.items.map(({ entry, description }) => {
                          const active = editorMode !== 'create' && entry.id === selectedId;
                          const isBulkChecked = bulkSelectedSet.has(entry.id);
                          return (
                            <div
                              key={entry.id}
                              role="button"
                              tabIndex={0}
                              className={`entry-item pattern-grouped-item ${
                                selectMode
                                  ? isBulkChecked
                                    ? 'is-bulk-checked'
                                    : ''
                                  : active
                                    ? 'is-selected'
                                    : ''
                              }`}
                              onClick={() =>
                                selectMode ? toggleBulkItem(entry.id) : handleSelectEntry(entry)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  if (selectMode) {
                                    toggleBulkItem(entry.id);
                                  } else {
                                    handleSelectEntry(entry);
                                  }
                                }
                              }}
                            >
                              <div className="color-tree-row">
                                {selectMode && (
                                  <span className="bulk-checkbox-icon" aria-hidden="true">
                                    {isBulkChecked ? (
                                      <CheckSquare size={15} className="bulk-check-active" />
                                    ) : (
                                      <Square size={15} />
                                    )}
                                  </span>
                                )}
                                <div className="color-tree-text">
                                  <span className="entry-item-title">
                                    {entry.is_pinned && <Pin size={12} className="pin-inline" />}
                                    {entry.title}
                                  </span>
                                  {description.trim() && (
                                    <span className="color-tree-sub">{description.trim()}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="entry-list">
                {filteredEntries.map((entry) => {
                  const active = editorMode !== 'create' && entry.id === selectedId;
                  const parsedColor = isColorCategory ? parseColorContent(entry.content) : null;
                  const parsedPattern = isPatternCategory
                    ? parsePatternContent(entry.content)
                    : null;

                  const isBulkChecked = bulkSelectedSet.has(entry.id);

                  return (
                    <div
                      key={entry.id}
                      role="button"
                      tabIndex={0}
                      className={`entry-item ${
                        selectMode
                          ? isBulkChecked
                            ? 'is-bulk-checked'
                            : ''
                          : active
                            ? 'is-selected'
                            : ''
                      }`}
                      onClick={() =>
                        selectMode ? toggleBulkItem(entry.id) : handleSelectEntry(entry)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (selectMode) {
                            toggleBulkItem(entry.id);
                          } else {
                            handleSelectEntry(entry);
                          }
                        }
                      }}
                    >
                      <div className="entry-item-top">
                        <span className="entry-item-title">
                          {selectMode && (
                            <span className="bulk-checkbox-icon" aria-hidden="true">
                              {isBulkChecked ? (
                                <CheckSquare size={15} className="bulk-check-active" />
                              ) : (
                                <Square size={15} />
                              )}
                            </span>
                          )}
                          {parsedColor?.meta && (
                            <span
                              className="color-dot-sm"
                              style={{ backgroundColor: parsedColor.meta.hex }}
                              aria-hidden="true"
                            />
                          )}
                          {isManaStoneCategory &&
                            (() => {
                              const grade = extractManaStoneGrade(entry.title);
                              if (!grade) return null;
                              return (
                                <span
                                  className="manastone-grade-badge"
                                  style={{ backgroundColor: getManaStoneGradeColor(grade) }}
                                >
                                  {grade}
                                </span>
                              );
                            })()}
                          {entry.is_pinned && <Pin size={12} className="pin-inline" />}
                          {entry.title}
                        </span>
                        {isManaStoneCategory &&
                          (() => {
                            const grade = extractManaStoneGrade(entry.title);
                            const preset = grade ? getManaStonePresetByGrade(grade) : undefined;
                            if (!preset) return null;
                            return <span className="manastone-mp-chip">{preset.manaShort}</span>;
                          })()}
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
          )}

          {/* 오른쪽: 읽기 & 작성/편집 패널 */}
          <section className="entry-detail-pane">
            {editorMode === 'create' || editorMode === 'edit' ? (
              isColorCategory ? (
                <ColorEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedColorParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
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
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSavePatternDraft}
                />
              ) : isAbilityCategory ? (
                <AbilityEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedAbilityParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialDescription={
                    editorMode === 'edit' ? selectedAbilityParsed?.description ?? '' : ''
                  }
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveAbilityDraft}
                />
              ) : isRelationCategory ? (
                <RelationEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedRelationMeta : null}
                  initialName={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  availableWorlds={availableWorlds}
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveRelationDraft}
                />
              ) : isKnowledgeCategory ? (
                <KnowledgeEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedKnowledgeParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialSummary={
                    editorMode === 'edit' ? selectedKnowledgeParsed?.summary ?? '' : ''
                  }
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveKnowledgeDraft}
                />
              ) : isTitleCategory ? (
                <TitleEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedTitleParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialDescription={
                    editorMode === 'edit' ? selectedTitleParsed?.description ?? '' : ''
                  }
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveTitleDraft}
                />
              ) : isCreationCategory ? (
                <CreationEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedCreationParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialDescription={
                    editorMode === 'edit' ? selectedCreationParsed?.description ?? '' : ''
                  }
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveCreationDraft}
                />
              ) : isCreatureCategory ? (
                <CreatureEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedCreatureParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialDescription={
                    editorMode === 'edit' ? selectedCreatureParsed?.description ?? '' : ''
                  }
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveCreatureDraft}
                />
              ) : isItemCategory ? (
                <ItemEntryEditor
                  mode={editorMode}
                  initialMeta={editorMode === 'edit' ? selectedItemParsed?.meta ?? null : null}
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialDescription={
                    editorMode === 'edit' ? selectedItemParsed?.description ?? '' : ''
                  }
                  suggestions={itemCategorySuggestions}
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveItemDraft}
                />
              ) : isPlaceCategory && editorMode === 'edit' && selectedMapCreature ? (
                <CreatureEntryEditor
                  mode="edit"
                  initialMeta={selectedMapCreature.meta}
                  initialTitle={selectedMapCreature.entry.title}
                  initialDescription={selectedMapCreature.description}
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setError(null);
                  }}
                  onSave={handleSaveCreatureDraft}
                />
              ) : isPlaceCategory ? (
                <PlaceEntryEditor
                  mode={editorMode}
                  initialMeta={
                    editorMode === 'edit'
                      ? selectedPlaceNode?.meta ?? null
                      : placeDraftSeed
                        ? {
                            ...DEFAULT_PLACE_META,
                            x: placeDraftSeed.x,
                            y: placeDraftSeed.y,
                            hasPlaced: placeDraftSeed.hasPlaced,
                          }
                        : null
                  }
                  initialTitle={editorMode === 'edit' ? selectedEntry?.title ?? '' : ''}
                  initialDescription={
                    editorMode === 'edit' ? selectedPlaceNode?.description ?? '' : ''
                  }
                  saving={saving}
                  onCancel={() => {
                    setEditorMode('view');
                    setPlaceDraftSeed(null);
                    setError(null);
                  }}
                  onSave={handleSavePlaceDraft}
                />
              ) : (
                <form className="entry-editor" onSubmit={handleSaveStandardDraft}>
                  <div className="entry-editor-head">
                    <h2>
                      {editorMode === 'create'
                        ? `새 ${categoryMeta.title} 항목 추가`
                        : `${categoryMeta.title} 항목 편집`}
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
                        {saving ? '저장 중...' : editorMode === 'create' ? '추가하기' : '저장하기'}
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
                        placeholder="설정, 특징, 메모 등을 자유롭게 적어 주세요. (Enter 저장 · Shift+Enter 줄바꿈)"
                        value={draftContent}
                        onChange={(e) => setDraftContent(e.target.value)}
                        onKeyDown={handleTextareaEnterToSubmit}
                        disabled={saving}
                      />
                    </div>
                  )}

                  <div className="entry-editor-footer">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setEditorMode('view');
                        setError(null);
                      }}
                      disabled={saving}
                    >
                      취소
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving
                        ? '저장 중...'
                        : editorMode === 'create'
                          ? '항목 추가하기'
                          : '변경사항 저장'}
                    </button>
                  </div>
                </form>
              )
            ) : selectedEntry ? (
              isColorCategory && selectedColorParsed?.meta ? (
                <ColorEntryReader
                  entry={selectedEntry}
                  meta={selectedColorParsed.meta}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isPatternCategory && selectedPatternParsed?.meta ? (
                <PatternEntryReader
                  entry={selectedEntry}
                  meta={selectedPatternParsed.meta}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isAbilityCategory && selectedAbilityParsed?.meta ? (
                <AbilityEntryReader
                  entry={selectedEntry}
                  meta={selectedAbilityParsed.meta}
                  description={selectedAbilityParsed.description}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isRelationCategory && selectedRelationMeta ? (
                <RelationEntryReader
                  entry={selectedEntry}
                  meta={selectedRelationMeta}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isKnowledgeCategory && selectedKnowledgeParsed ? (
                <KnowledgeEntryReader
                  entry={selectedEntry}
                  meta={selectedKnowledgeParsed.meta ?? { major: '기타', minor: '일반' }}
                  summary={selectedKnowledgeParsed.summary}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isTitleCategory && selectedTitleParsed ? (
                <TitleEntryReader
                  entry={selectedEntry}
                  meta={selectedTitleParsed.meta}
                  description={selectedTitleParsed.description}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isCreationCategory && selectedCreationParsed ? (
                <CreationEntryReader
                  entry={selectedEntry}
                  meta={selectedCreationParsed.meta}
                  description={selectedCreationParsed.description}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isCreatureCategory && selectedCreatureParsed ? (
                <CreatureEntryReader
                  entry={selectedEntry}
                  meta={selectedCreatureParsed.meta}
                  description={selectedCreatureParsed.description}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isItemCategory && selectedItemParsed ? (
                <ItemEntryReader
                  entry={selectedEntry}
                  meta={selectedItemParsed.meta}
                  description={selectedItemParsed.description}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isPlaceCategory && selectedMapCreature ? (
                <CreatureEntryReader
                  entry={selectedMapCreature.entry}
                  meta={selectedMapCreature.meta}
                  description={selectedMapCreature.description}
                  formattedDate={formatDate(selectedMapCreature.entry.updated_at)}
                  onTogglePin={handleTogglePin}
                  onEdit={startEdit}
                  onDelete={setDeletingEntry}
                />
              ) : isPlaceCategory && selectedPlaceNode ? (
                <PlaceEntryReader
                  entry={selectedEntry}
                  meta={selectedPlaceNode.meta}
                  description={selectedPlaceNode.description}
                  formattedDate={formatDate(selectedEntry.updated_at)}
                  connectedNodes={selectedPlaceConnections}
                  onSelectPlace={(targetEntry) => {
                    setSelectedId(targetEntry.id);
                    setEditorMode('view');
                  }}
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
                        title="편집 (Alt+E)"
                      >
                        <Pencil size={14} />
                        편집
                        <kbd className="btn-kbd-hint">Alt+E</kbd>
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
                  새 항목을 추가하거나 왼쪽 목록에서 항목을 선택하면 이곳에서 편하게 확인하고
                  관리할 수 있습니다.
                </p>
                {!needsSchemaSetup && (
                  <button type="button" className="btn btn-primary" onClick={startCreate}>
                    <Plus size={16} />새 {categoryMeta.title} 항목 추가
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
                항목 삭제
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
                <strong>「{deletingEntry.title}」</strong> 항목을 삭제할까요?
              </p>
              <p className="delete-sub">삭제한 항목은 되돌릴 수 없습니다.</p>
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

      {bulkDeleteOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !bulkDeleting) setBulkDeleteOpen(false);
          }}
        >
          <div className="modal-panel modal-panel-sm">
            <div className="modal-header">
              <h2 className="danger-title">
                <Trash2 size={18} />
                선택 항목 일괄 삭제
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setBulkDeleteOpen(false)}
                disabled={bulkDeleting}
                aria-label="닫기"
              >
                <X size={18} />
              </button>
            </div>
            <div className="delete-body">
              <p>
                선택한 <strong>{bulkSelectedIds.length}개</strong> 항목을 모두 삭제할까요?
              </p>
              <p className="delete-sub">삭제한 항목은 되돌릴 수 없습니다.</p>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setBulkDeleteOpen(false)}
                disabled={bulkDeleting}
              >
                취소
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmBulkDelete}
                disabled={bulkDeleting}
              >
                {bulkDeleting ? '삭제 중...' : `${bulkSelectedIds.length}개 삭제하기`}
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
