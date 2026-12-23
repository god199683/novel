import { supabase } from './supabase';
import type { NovelSpace, NovelSpaceInput } from '../types/novel';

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

export async function fetchNovelSpaces(): Promise<NovelSpace[]> {
  const { data, error } = await supabase
    .from('novel_spaces')
    .select('id, user_id, title, is_favorite, created_at, updated_at')
    .order('is_favorite', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as NovelSpace[];
}

export async function fetchNovelSpaceById(id: string): Promise<NovelSpace | null> {
  const { data, error } = await supabase
    .from('novel_spaces')
    .select('id, user_id, title, is_favorite, created_at, updated_at')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return (data as NovelSpace | null) ?? null;
}

export async function createNovelSpace(input: NovelSpaceInput): Promise<NovelSpace> {
  const payload = {
    title: input.title.trim(),
    is_favorite: input.is_favorite ?? false,
  };

  const { data, error } = await supabase
    .from('novel_spaces')
    .insert(payload)
    .select('id, user_id, title, is_favorite, created_at, updated_at')
    .single();

  if (error) throw error;
  return data as NovelSpace;
}

export async function updateNovelSpace(
  id: string,
  input: Partial<NovelSpaceInput>
): Promise<NovelSpace> {
  const payload: Record<string, unknown> = {};
  if (input.title !== undefined) payload.title = input.title.trim();
  if (input.is_favorite !== undefined) payload.is_favorite = input.is_favorite;

  const { data, error } = await supabase
    .from('novel_spaces')
    .update(payload)
    .eq('id', id)
    .select('id, user_id, title, is_favorite, created_at, updated_at')
    .single();

  if (error) throw error;
  return data as NovelSpace;
}

export async function deleteNovelSpace(id: string): Promise<void> {
  const { error } = await supabase.from('novel_spaces').delete().eq('id', id);
  if (error) throw error;
}
