import { supabase } from './supabase';
import type { CustomCategory, NovelSpace, NovelSpaceInput } from '../types/novel';

export interface SupabaseErrorLike {
  code?: string;
  message?: string;
}

export function isMissingTableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as SupabaseErrorLike;
  const msg = (err.message ?? '').toLowerCase();
  return (
    err.code === 'PGRST205' ||
    err.code === '42P01' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

export function isMissingColumnError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as SupabaseErrorLike;
  const msg = (err.message ?? '').toLowerCase();
  return (
    err.code === '42703' ||
    err.code === 'PGRST204' ||
    msg.includes('custom_categories')
  );
}

function normalizeSpace(row: Record<string, unknown>): NovelSpace {
  const rawCats = row.custom_categories;
  const customCategories: CustomCategory[] = Array.isArray(rawCats)
    ? rawCats
        .filter(
          (item): item is CustomCategory =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as CustomCategory).key === 'string' &&
            typeof (item as CustomCategory).title === 'string'
        )
        .map((item) => ({
          key: item.key,
          title: item.title,
          desc: typeof item.desc === 'string' ? item.desc : '',
        }))
    : [];

  return {
    id: String(row.id),
    user_id: String(row.user_id),
    title: String(row.title),
    is_favorite: Boolean(row.is_favorite),
    custom_categories: customCategories,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function fetchNovelSpaces(): Promise<NovelSpace[]> {
  const { data, error } = await supabase
    .from('novel_spaces')
    .select('*')
    .order('is_favorite', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => normalizeSpace(row as Record<string, unknown>));
}

export async function fetchNovelSpaceById(id: string): Promise<NovelSpace | null> {
  const { data, error } = await supabase
    .from('novel_spaces')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return normalizeSpace(data as Record<string, unknown>);
}

export async function createNovelSpace(input: NovelSpaceInput): Promise<NovelSpace> {
  const payload = {
    title: input.title.trim(),
    is_favorite: input.is_favorite ?? false,
  };

  const { data, error } = await supabase
    .from('novel_spaces')
    .insert(payload)
    .select('*')
    .single();

  if (error) throw error;
  return normalizeSpace(data as Record<string, unknown>);
}

export async function updateNovelSpace(
  id: string,
  input: Partial<NovelSpaceInput>
): Promise<NovelSpace> {
  const payload: Record<string, unknown> = {};
  if (input.title !== undefined) payload.title = input.title.trim();
  if (input.is_favorite !== undefined) payload.is_favorite = input.is_favorite;
  if (input.custom_categories !== undefined) payload.custom_categories = input.custom_categories;

  const { data, error } = await supabase
    .from('novel_spaces')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return normalizeSpace(data as Record<string, unknown>);
}

export async function deleteNovelSpace(id: string): Promise<void> {
  const { error } = await supabase.from('novel_spaces').delete().eq('id', id);
  if (error) throw error;
}
