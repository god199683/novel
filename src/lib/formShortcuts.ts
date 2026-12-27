import type { KeyboardEvent } from 'react';

/**
 * 자료 공간 내 카테고리 탭 바로가기 단축키 매핑 (Alt + 1 ~ 9, 0, -, =)
 * - 크롬/엣지 브라우저 기본 탭 단축키(Ctrl+1~9)와 충돌하지 않는 Alt 조합 사용
 * - 물리 키 코드(e.code) 기준이라 한글 입력(IME) 상태에서도 동일하게 동작
 */
export const CATEGORY_TAB_SHORTCUTS = [
  { code: 'Digit1', label: '1' },
  { code: 'Digit2', label: '2' },
  { code: 'Digit3', label: '3' },
  { code: 'Digit4', label: '4' },
  { code: 'Digit5', label: '5' },
  { code: 'Digit6', label: '6' },
  { code: 'Digit7', label: '7' },
  { code: 'Digit8', label: '8' },
  { code: 'Digit9', label: '9' },
  { code: 'Digit0', label: '0' },
  { code: 'Minus', label: '-' },
  { code: 'Equal', label: '=' },
] as const;

export function getCategoryTabShortcutIndex(code: string): number {
  return CATEGORY_TAB_SHORTCUTS.findIndex((item) => item.code === code);
}

export function getCategoryTabShortcutLabel(index: number): string | null {
  return CATEGORY_TAB_SHORTCUTS[index]?.label ?? null;
}

/**
 * 설명 입력란(<textarea>) 공통 단축키 핸들러:
 * - Enter: 즉시 폼 저장(submit)
 * - Shift + Enter: 줄바꿈
 * - 한글 IME 조합 중(isComposing)일 때는 조합을 방해하지 않음
 */
export function handleTextareaEnterToSubmit(e: KeyboardEvent<HTMLTextAreaElement>): void {
  if (e.key !== 'Enter' || e.shiftKey) return;
  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  const form = e.currentTarget.form;
  if (form) {
    form.requestSubmit();
  }
}
