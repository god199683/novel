import type { NovelEntry } from '../types/novel';
import { parseColorContent, type ColorMeta } from './colorUtils';

export interface ColorEntryNode {
  entry: NovelEntry;
  meta: ColorMeta | null;
  enName: string;
}

export interface ColorFamilyGroup {
  familyKey: string;
  familyLabel: string;
  letter: string;
  parent: ColorEntryNode | null;
  children: ColorEntryNode[];
}

export interface ColorLetterSection {
  letter: string;
  count: number;
  families: ColorFamilyGroup[];
}

const TONE_PREFIXES = new Set([
  'light',
  'dark',
  'deep',
  'pale',
  'pastel',
  'soft',
  'bright',
  'vivid',
  'neon',
  'muted',
  'dusty',
  'medium',
  'warm',
  'cool',
  'dim',
  'hot',
  'blackish',
  'whitish',
]);

const CORE_COLOR_FAMILIES = new Set([
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
  'violet',
  'pink',
  'brown',
  'gray',
  'grey',
  'black',
  'white',
  'cyan',
  'gold',
  'silver',
  'rose',
  'coral',
  'salmon',
  'turquoise',
  'aquamarine',
  'orchid',
  'magenta',
  'khaki',
  'mint',
  'olive',
  'lavender',
  'amber',
]);

function normalizeEn(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

function getLetter(enName: string): string {
  const match = enName.trim().match(/[A-Za-z]/);
  return match ? match[0].toUpperCase() : '#';
}

function stripTonePrefixes(enName: string): { base: string; hadTone: boolean } {
  const words = normalizeEn(enName).split(' ').filter(Boolean);
  let idx = 0;
  while (idx < words.length - 1 && TONE_PREFIXES.has(words[idx].toLowerCase())) {
    idx += 1;
  }
  return {
    base: words.slice(idx).join(' '),
    hadTone: idx > 0,
  };
}

/**
 * 색 목록을 영문 앞글자(A~Z)로 분류하고,
 * 예: Brown 아래에 Light Brown / Dark Brown / Sandy Brown 등이 하위로 들어가도록 트리화합니다.
 */
export function groupColorEntries(entries: NovelEntry[]): ColorLetterSection[] {
  const nodes: ColorEntryNode[] = entries.map((entry) => {
    const parsed = parseColorContent(entry.content);
    const enName = normalizeEn(parsed.meta?.en ?? '');
    return { entry, meta: parsed.meta, enName };
  });

  // 1) 저장된 영문명 맵 (동일 영문명이 여러 개면 첫 번째를 대표로)
  const exactByLower = new Map<string, ColorEntryNode>();
  for (const node of nodes) {
    const key = node.enName.toLowerCase();
    if (key && !exactByLower.has(key)) {
      exactByLower.set(key, node);
    }
  }

  // 마지막 단어(핵심 색 계열)가 몇 번 등장하는지 집계 (예: Sandy Brown + Rosy Brown -> Brown 묶음)
  const lastWordCounts = new Map<string, number>();
  for (const node of nodes) {
    const words = node.enName.split(' ').filter(Boolean);
    if (words.length >= 2) {
      const last = words[words.length - 1].toLowerCase();
      if (CORE_COLOR_FAMILIES.has(last)) {
        lastWordCounts.set(last, (lastWordCounts.get(last) ?? 0) + 1);
      }
    }
  }

  // 각 노드의 최상위 부모(또는 베이스 패밀리) 결정
  const resolveFamily = (node: ColorEntryNode): { key: string; label: string; isChild: boolean } => {
    if (!node.enName) {
      return { key: `ko:${node.entry.id}`, label: node.entry.title, isChild: false };
    }

    const words = node.enName.split(' ').filter(Boolean);
    const selfLower = node.enName.toLowerCase();

    // (A) 저장된 항목 중 단어 경계 접미사로 일치하는 부모 찾기 (가장 짧은 최상위 루트 우선: Blue -> Sky Blue -> Light Sky Blue)
    for (let i = words.length - 1; i >= 1; i -= 1) {
      const suffix = words.slice(i).join(' ');
      const suffixLower = suffix.toLowerCase();
      if (suffixLower !== selfLower && exactByLower.has(suffixLower)) {
        const rootNode = exactByLower.get(suffixLower)!;
        return { key: suffixLower, label: rootNode.enName, isChild: true };
      }
    }

    // (B) 저장된 부모가 없더라도 Light/Dark/Deep/Pale/Pastel 등 톤 수식어가 붙은 경우 베이스 색 하위로 배치
    const { base, hadTone } = stripTonePrefixes(node.enName);
    if (hadTone && base) {
      const baseLower = base.toLowerCase();
      const matchedBase = exactByLower.get(baseLower);
      return {
        key: baseLower,
        label: matchedBase ? matchedBase.enName : base,
        isChild: true,
      };
    }

    // (C) 동일 핵심 계열(예: Brown, Red)의 파생색이 2개 이상이면 공통 베이스 패밀리로 묶기
    if (words.length >= 2) {
      const last = words[words.length - 1];
      const lastLower = last.toLowerCase();
      if (CORE_COLOR_FAMILIES.has(lastLower) && (lastWordCounts.get(lastLower) ?? 0) >= 2) {
        const capitalized = last.charAt(0).toUpperCase() + last.slice(1).toLowerCase();
        return { key: lastLower, label: capitalized, isChild: true };
      }
    }

    // (D) 독립 루트 색
    return { key: selfLower, label: node.enName, isChild: false };
  };

  const familyMap = new Map<string, ColorFamilyGroup>();

  for (const node of nodes) {
    const resolved = resolveFamily(node);
    let group = familyMap.get(resolved.key);
    if (!group) {
      group = {
        familyKey: resolved.key,
        familyLabel: resolved.label,
        letter: getLetter(resolved.label),
        parent: null,
        children: [],
      };
      familyMap.set(resolved.key, group);
    }

    if (!resolved.isChild && !group.parent) {
      group.parent = node;
      group.familyLabel = node.enName || resolved.label;
      group.letter = getLetter(group.familyLabel);
    } else {
      group.children.push(node);
    }
  }

  // 각 패밀리 내 하위 색 정렬 (고정 우선 -> 영문명 알파벳순)
  for (const group of familyMap.values()) {
    group.children.sort((a, b) => {
      if (a.entry.is_pinned !== b.entry.is_pinned) return a.entry.is_pinned ? -1 : 1;
      return (a.enName || a.entry.title).localeCompare(b.enName || b.entry.title, 'en', {
        sensitivity: 'base',
      });
    });
  }

  // 영문 앞글자(A~Z, #)별로 묶기
  const letterMap = new Map<string, ColorFamilyGroup[]>();
  for (const group of familyMap.values()) {
    const list = letterMap.get(group.letter) ?? [];
    list.push(group);
    letterMap.set(group.letter, list);
  }

  const sections: ColorLetterSection[] = [];
  for (const [letter, families] of letterMap.entries()) {
    families.sort((a, b) =>
      a.familyLabel.localeCompare(b.familyLabel, 'en', { sensitivity: 'base' })
    );
    const count = families.reduce(
      (sum, f) => sum + (f.parent ? 1 : 0) + f.children.length,
      0
    );
    sections.push({ letter, count, families });
  }

  sections.sort((a, b) => {
    if (a.letter === '#') return 1;
    if (b.letter === '#') return -1;
    return a.letter.localeCompare(b.letter, 'en');
  });

  return sections;
}
