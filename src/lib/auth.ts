import type { User } from '@supabase/supabase-js';

const SYNTHETIC_EMAIL_DOMAIN = 'novel-archive.app';
const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,23}$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateUsername(raw: string): string | null {
  const normalized = normalizeUsername(raw);
  if (!normalized) {
    return '아이디를 입력해 주세요.';
  }
  if (normalized.length < 3 || normalized.length > 24) {
    return '아이디는 3~24자 사이로 입력해 주세요.';
  }
  if (!USERNAME_PATTERN.test(normalized)) {
    return '아이디는 영문, 숫자, 밑줄(_), 하이픈(-), 마침표(.)만 사용할 수 있으며 영문 또는 숫자로 시작해야 합니다.';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return '비밀번호를 입력해 주세요.';
  }
  if (password.length < 6) {
    return '비밀번호는 최소 6자 이상 입력해 주세요.';
  }
  return null;
}

export function usernameToEmail(raw: string): string {
  return `${normalizeUsername(raw)}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

export function extractUsername(user: User | null): string {
  if (!user) return '';
  const metaUsername = user.user_metadata?.username;
  if (typeof metaUsername === 'string' && metaUsername.trim()) {
    return metaUsername.trim();
  }
  if (user.email) {
    return user.email.split('@')[0] ?? '';
  }
  return '작가';
}

export function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return '아이디 또는 비밀번호가 올바르지 않습니다.';
  }
  if (lower.includes('user already registered')) {
    return '이미 사용 중인 아이디입니다. 다른 아이디를 입력해 주세요.';
  }
  if (lower.includes('email not confirmed')) {
    return '이메일 인증이 켜져 있어 로그인할 수 없습니다. Supabase 대시보드(Authentication → Providers → Email)에서 "Confirm email"을 꺼 주세요.';
  }
  if (lower.includes('password should be at least')) {
    return '비밀번호는 최소 6자 이상이어야 합니다.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return '네트워크 연결을 확인해 주세요.';
  }
  return message;
}
