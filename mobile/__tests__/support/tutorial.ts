/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { pass, screen } from './app';
import { button } from './lists';
import { openMain } from './main';
import { TUTORIAL_CATEGORIES, TUTORIAL_CONTENT } from '@/api/mock/data/tutorial';
import { MOCK_TUTORIAL_SWITCHES } from '@/api/mock/tutorial';

// The 새내기 가이드 on the main screen: its buttons and rows by their names, and a 26학번 User, who is offered it.

export const PILL = '새내기 가이드 열기';
export const HIDE_PILL = '새내기 가이드 숨기기';
export const SHEET = '새내기 가이드 안내';
export const LIST = '새내기 가이드';
export const TO_LIST = '새내기 가이드 목록으로';
// The 편의기능 stack's tile that opens the list (P06 ticket 124).
// The 편의기능 stack's 가이드 tile, a layer's toggle (P06 ticket 164): what it does, off and on.
export const GUIDE_TILE_OFF = '가이드 켜기';
export const GUIDE_TILE_ON = '가이드 끄기';
// The needle of the design system's compass, the guide's icon.
export const COMPASS_NEEDLE = 'M15.5 8.5l-1.9 5.1-5.1 1.9 1.9-5.1z';
export const FLAG_CLOTH = 'M5 4h12l-2.5 4L17 12H5';

export type User = Awaited<ReturnType<typeof openMain>>;

export function openAsFreshman(): Promise<User> {
  return openMain({
    answers: {
      name: '홍길동',
      department: '컴퓨터공학부',
      admissionYear: 2026,
      hashtags: [],
      gender: null,
    },
  });
}

// Presses a button and lets the mock answer.
export async function pressAndWait(user: User, name: string): Promise<void> {
  await user.press(button(name));
  await pass(500);
}

// A quest's title, as a screen reader reads its row.
export function rowName(key: string): string {
  return TUTORIAL_CONTENT.find((one) => one.key === key)?.title ?? key;
}

// The pill, then the quest's category's tab: the list on the quest's row.
export async function openListAt(user: User, key: string): Promise<void> {
  await pressAndWait(user, PILL);
  const category = TUTORIAL_CONTENT.find((one) => one.key === key)?.category;
  const label = TUTORIAL_CATEGORIES.find((one) => one.key === category)?.label ?? '';
  await user.press(within(screen.getByLabelText(LIST)).getByRole('button', { name: label }));
}

// A quest's window, as a main server without guides serves the content: opened from its row in the list.
export async function openSheet(key: string): Promise<User> {
  MOCK_TUTORIAL_SWITCHES.guides = false;
  const user = await openAsFreshman();
  await openListAt(user, key);
  await pressAndWait(user, rowName(key));
  return user;
}

// An item's scene from its row in the list: the row opens the item's card on the map where the item has a place (P06
// ticket 171), whose 자세히 보기 opens the scene; else the row opens the scene itself.
export async function openRow(user: User, key: string): Promise<void> {
  await pressAndWait(user, rowName(key));
  if (screen.queryByRole('button', { name: '자세히 보기' }) !== null) {
    await pressAndWait(user, '자세히 보기');
  }
}

// A quest's guide, opened from its row in the list.
export async function openGuide(key: string): Promise<User> {
  const user = await openAsFreshman();
  await openListAt(user, key);
  await openRow(user, key);
  return user;
}
