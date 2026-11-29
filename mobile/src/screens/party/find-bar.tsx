/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { ChipRow, color } from '@/design-system';
import { BOARDS } from '@/features/party/boards';
import type { BoardFilter } from '@/features/party/finding';

const FILTERS: readonly { key: BoardFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  ...BOARDS.map(({ key, name }) => ({ key, label: name })),
];

interface FindBarProps {
  board: BoardFilter;
  onBoard: (board: BoardFilter) => void;
}

// 찾기's row under the tabs, which stays put while the cards scroll: the board filters, drawn as 내 파티's without
// counts, fading into the tab's grey ground at their end while more lie past it. The search is the app bar's (P06 ticket
// 52).
export function FindBar({ board, onBoard }: FindBarProps): ReactElement {
  return <ChipRow chips={FILTERS} ground={color.surfaceSubtle} onSelect={onBoard} selected={board} />;
}
