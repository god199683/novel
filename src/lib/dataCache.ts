import type { NovelEntry, NovelSpace } from '../types/novel';

const STORAGE_PREFIX = 'novel_archive_cache_v1';

const memorySpaces = new Map<string, NovelSpace[]>();
const memoryEntries = new Map<string, NovelEntry[]>();

function spacesKey(userId: string): string {
  return `${STORAGE_PREFIX}:spaces:${userId}`;
}

function entriesKey(userId: string, spaceId: string): string {
  return `${STORAGE_PREFIX}:entries:${userId}:${spaceId}`;
}

function readLocal<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 스토리지 용량 초과 등 무시
  }
}

export function getCachedSpaces(userId: string | undefined): NovelSpace[] | null {
  if (!userId) return null;
  const mem = memorySpaces.get(userId);
  if (mem) return mem;
  const stored = readLocal<NovelSpace[]>(spacesKey(userId));
  if (stored) {
    memorySpaces.set(userId, stored);
    return stored;
  }
  return null;
}

export function setCachedSpaces(userId: string | undefined, spaces: NovelSpace[]): void {
  if (!userId) return;
  memorySpaces.set(userId, spaces);
  writeLocal(spacesKey(userId), spaces);
}

export function getCachedSpaceById(
  userId: string | undefined,
  spaceId: string | undefined
): NovelSpace | null {
  if (!userId || !spaceId) return null;
  const list = getCachedSpaces(userId);
  return list?.find((s) => s.id === spaceId) ?? null;
}

export function upsertCachedSpace(userId: string | undefined, space: NovelSpace): void {
  if (!userId) return;
  const existing = getCachedSpaces(userId) ?? [];
  const idx = existing.findIndex((s) => s.id === space.id);
  const next =
    idx >= 0
      ? existing.map((s) => (s.id === space.id ? space : s))
      : [space, ...existing];
  setCachedSpaces(userId, next);
}

export function removeCachedSpace(userId: string | undefined, spaceId: string): void {
  if (!userId) return;
  const existing = getCachedSpaces(userId);
  if (existing) {
    setCachedSpaces(
      userId,
      existing.filter((s) => s.id !== spaceId)
    );
  }
  const key = `${userId}:${spaceId}`;
  memoryEntries.delete(key);
  try {
    localStorage.removeItem(entriesKey(userId, spaceId));
  } catch {
    // 무시
  }
}

export function getCachedSpaceEntries(
  userId: string | undefined,
  spaceId: string | undefined
): NovelEntry[] | null {
  if (!userId || !spaceId) return null;
  const memKey = `${userId}:${spaceId}`;
  const mem = memoryEntries.get(memKey);
  if (mem) return mem;
  const stored = readLocal<NovelEntry[]>(entriesKey(userId, spaceId));
  if (stored) {
    memoryEntries.set(memKey, stored);
    return stored;
  }
  return null;
}

export function setCachedSpaceEntries(
  userId: string | undefined,
  spaceId: string | undefined,
  entries: NovelEntry[]
): void {
  if (!userId || !spaceId) return;
  const memKey = `${userId}:${spaceId}`;
  memoryEntries.set(memKey, entries);
  writeLocal(entriesKey(userId, spaceId), entries);
}

export function upsertCachedEntry(
  userId: string | undefined,
  spaceId: string,
  entry: NovelEntry
): void {
  if (!userId) return;
  const existing = getCachedSpaceEntries(userId, spaceId) ?? [];
  const idx = existing.findIndex((e) => e.id === entry.id);
  const next =
    idx >= 0
      ? existing.map((e) => (e.id === entry.id ? entry : e))
      : [entry, ...existing];
  setCachedSpaceEntries(userId, spaceId, next);
}

export function removeCachedEntry(
  userId: string | undefined,
  spaceId: string,
  entryId: string
): void {
  if (!userId) return;
  const existing = getCachedSpaceEntries(userId, spaceId);
  if (!existing) return;
  setCachedSpaceEntries(
    userId,
    spaceId,
    existing.filter((e) => e.id !== entryId)
  );
}

export function removeCachedEntries(
  userId: string | undefined,
  spaceId: string,
  entryIds: string[]
): void {
  if (!userId || entryIds.length === 0) return;
  const existing = getCachedSpaceEntries(userId, spaceId);
  if (!existing) return;
  const idSet = new Set(entryIds);
  setCachedSpaceEntries(
    userId,
    spaceId,
    existing.filter((e) => !idSet.has(e.id))
  );
}

export function removeCachedEntriesByCategory(
  userId: string | undefined,
  spaceId: string,
  category: string
): void {
  if (!userId) return;
  const existing = getCachedSpaceEntries(userId, spaceId);
  if (!existing) return;
  setCachedSpaceEntries(
    userId,
    spaceId,
    existing.filter((e) => e.category !== category)
  );
}

export function computeCountsFromEntries(entries: NovelEntry[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of entries) {
    counts[entry.category] = (counts[entry.category] ?? 0) + 1;
  }
  return counts;
}

export function clearAllCache(): void {
  memorySpaces.clear();
  memoryEntries.clear();
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // 무시
  }
}
