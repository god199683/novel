import { supabase } from './supabase';
import type { MaterialCategoryKey, NovelEntry, NovelEntryInput } from '../types/novel';

export async function fetchAllEntriesBySpace(spaceId: string): Promise<NovelEntry[]> {
  const { data, error } = await supabase
    .from('novel_entries')
    .select('*')
    .eq('space_id', spaceId)
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as NovelEntry[];
}

export async function fetchCategoryCounts(
  spaceId: string
): Promise<Record<string, number>> {
  const { data, error } = await supabase
    .from('novel_entries')
    .select('category')
    .eq('space_id', spaceId);

  if (error) throw error;

  const counts: Record<string, number> = {};
  (data ?? []).forEach((row: { category: string }) => {
    counts[row.category] = (counts[row.category] ?? 0) + 1;
  });
  return counts;
}

export async function fetchEntriesByCategory(
  spaceId: string,
  category: MaterialCategoryKey
): Promise<NovelEntry[]> {
  const { data, error } = await supabase
    .from('novel_entries')
    .select('*')
    .eq('space_id', spaceId)
    .eq('category', category)
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as NovelEntry[];
}

export async function createNovelEntry(input: NovelEntryInput): Promise<NovelEntry> {
  const { data, error } = await supabase
    .from('novel_entries')
    .insert({
      space_id: input.space_id,
      category: input.category,
      title: input.title.trim(),
      content: input.content,
      is_pinned: input.is_pinned ?? false,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as NovelEntry;
}

export async function updateNovelEntry(
  id: string,
  input: Partial<Pick<NovelEntryInput, 'title' | 'content' | 'is_pinned'>>
): Promise<NovelEntry> {
  const payload: Record<string, unknown> = {};
  if (input.title !== undefined) payload.title = input.title.trim();
  if (input.content !== undefined) payload.content = input.content;
  if (input.is_pinned !== undefined) payload.is_pinned = input.is_pinned;

  const { data, error } = await supabase
    .from('novel_entries')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as NovelEntry;
}

export async function deleteNovelEntry(id: string): Promise<void> {
  const { error } = await supabase.from('novel_entries').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteNovelEntries(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await supabase.from('novel_entries').delete().in('id', ids);
  if (error) throw error;
}

export async function deleteEntriesByCategory(
  spaceId: string,
  category: MaterialCategoryKey
): Promise<void> {
  const { error } = await supabase
    .from('novel_entries')
    .delete()
    .eq('space_id', spaceId)
    .eq('category', category);
  if (error) throw error;
}
