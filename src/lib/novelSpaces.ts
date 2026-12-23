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
    .select('*')
    .order('is_favorite', { ascending: false })
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as NovelSpace[];
}

export async function fetchNovelSpaceById(id: string): Promise<NovelSpace | null> {
  const { data, error } = await supabase
    .from('novel_spaces')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return (data as NovelSpace | null) ?? null;
}

export async function createNovelSpace(input: NovelSpaceInput): Promise<NovelSpace> {
  const payload = {
    title: input.title.trim(),
    description: input.description.trim(),
    genre: input.genre.trim(),
    status: input.status,
    tags: input.tags,
    cover_color: input.cover_color,
    is_favorite: input.is_favorite ?? false,
  };

  const { data, error } = await supabase
    .from('novel_spaces')
    .insert(payload)
    .select('*')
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
  if (input.description !== undefined) payload.description = input.description.trim();
  if (input.genre !== undefined) payload.genre = input.genre.trim();
  if (input.status !== undefined) payload.status = input.status;
  if (input.tags !== undefined) payload.tags = input.tags;
  if (input.cover_color !== undefined) payload.cover_color = input.cover_color;
  if (input.is_favorite !== undefined) payload.is_favorite = input.is_favorite;

  const { data, error } = await supabase
    .from('novel_spaces')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as NovelSpace;
}

export async function deleteNovelSpace(id: string): Promise<void> {
  const { error } = await supabase.from('novel_spaces').delete().eq('id', id);
  if (error) throw error;
}
