import type { KeyboardEvent } from 'react';

/**
 * 자료 공간 내 카테고리 탭 바로가기 단축키 매핑
 * - 상단 숫자열: Alt + 1 ~ 9, 0, -, =
 * - 숫자 키패드: Alt + 1 ~ 9, 0, -, + (입력창 바깥에서 동작하여 Windows Alt 특수문자 오입력 방지)
 * - 물리 키 코드(e.code) 기준이라 한글 입력(IME) 상태에서도 동일하게 동작
 */
export const CATEGORY_TAB_SHORTCUTS: readonly {
  code: string;
  numpadCodes: readonly string[];
  label: string;
}[] = [
  { code: 'Digit1', numpadCodes: ['Numpad1'], label: '1' },
  { code: 'Digit2', numpadCodes: ['Numpad2'], label: '2' },
  { code: 'Digit3', numpadCodes: ['Numpad3'], label: '3' },
  { code: 'Digit4', numpadCodes: ['Numpad4'], label: '4' },
  { code: 'Digit5', numpadCodes: ['Numpad5'], label: '5' },
  { code: 'Digit6', numpadCodes: ['Numpad6'], label: '6' },
  { code: 'Digit7', numpadCodes: ['Numpad7'], label: '7' },
  { code: 'Digit8', numpadCodes: ['Numpad8'], label: '8' },
  { code: 'Digit9', numpadCodes: ['Numpad9'], label: '9' },
  { code: 'Digit0', numpadCodes: ['Numpad0'], label: '0' },
  { code: 'Minus', numpadCodes: ['NumpadSubtract'], label: '-' },
  { code: 'Equal', numpadCodes: ['NumpadAdd', 'NumpadEqual'], label: '=' },
];

export function getCategoryTabShortcutIndex(code: string): number {
  return CATEGORY_TAB_SHORTCUTS.findIndex(
    (item) => item.code === code || item.numpadCodes.includes(code)
  );
}

export function isNumpadCategoryTabCode(code: string): boolean {
  return CATEGORY_TAB_SHORTCUTS.some((item) => item.numpadCodes.includes(code));
}

export function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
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
