import type { KeyboardEvent } from 'react';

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
