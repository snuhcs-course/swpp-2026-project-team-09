/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type userEvent, within } from '@testing-library/react-native';
import type { ListedGlobalEvent } from '@/api/types';
import type { FakeServer } from './fake-server';
import { pass, screen } from './app';
import { BOOK_TALK, CAREER, MAJOR } from './events';
import { answerParty, MY_HIKE } from './party';

// 파티 만들기 against the fake main server. A test file that uses it mocks what `server.ts` and `live.ts` say.

type User = ReturnType<typeof userEvent.setup>;

// A festival on Friday.
export const FESTIVAL: ListedGlobalEvent = {
  id: 'e4',
  title: '가을 축제 개막 공연',
  description: '총학생회가 여는 축제의 첫 공연',
  startsAt: '2026-10-09T09:00:00.000Z',
  endsAt: null,
  place: '버들골 풍산마당',
  latitude: 37.4579,
  longitude: 126.9535,
  sourceUrl: null,
  publishedAt: null,
  favorite: false,
};

// The 파티 tab's answers, the four events and making MY_HIKE.
export function answerForm(server: FakeServer): void {
  answerParty(server);
  server.on('GET /global-events', { status: 200, body: [CAREER, MAJOR, BOOK_TALK, FESTIVAL] });
  server.on('POST /quests/own', { status: 201, body: MY_HIKE });
  server.on(`POST /quests/${MY_HIKE.id}/invitations`, { status: 204 });
}

export function submit(name: string): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('button', { name });
}

// A title, a description and a board: what 파티 모집하기 waits for.
export async function fillPublic(user: User): Promise<void> {
  await user.type(screen.getByLabelText('제목'), '보드게임 카페 가실 분');
  await user.type(screen.getByLabelText('본문'), '룰 몰라도 알려드려요');
  await user.press(screen.getByRole('radio', { name: '취미 게시판' }));
}

// 친구 초대's sheet: the Friends checked, then its button.
export async function invite(user: User, names: readonly string[]): Promise<void> {
  await user.press(screen.getByRole('button', { name: /^친구 초대 /u }));
  for (const name of names) {
    // oxlint-disable-next-line no-await-in-loop -- each press checks one more Friend
    await user.press(screen.getByRole('checkbox', { name }));
  }
  await user.press(
    screen.getByRole('button', { name: names.length === 0 ? '완료' : `${String(names.length)}명 초대` }),
  );
}

// The first row of the form's 일정 (P06 ticket 180), whose sheet holds the form's own 언제 and 어디서: opened by its row,
// the first numbered one without an event, and closed by 추가 (or 수정 once set), which applies both.
export async function openFirst(user: User): Promise<void> {
  const steps = within(screen.getByTestId('plan-steps'));
  await user.press(steps.getAllByRole('button', { name: /^1 /u })[0]);
}

export async function closeFirst(user: User): Promise<void> {
  const sheet = within(screen.getByTestId('step-sheet'));
  await user.press(sheet.getByRole('button', { name: /^(추가|수정)$/u }));
}

// The place sheet opened from a sheet's 어디서, with the words typed into its search, which opens on the place's words so far,
// once the search has answered.
export async function searchPlace(user: User, words: string): Promise<void> {
  await user.press(screen.getByRole('button', { name: /^어디서 /u }));
  await user.clear(screen.getByLabelText('장소 검색'));
  await user.type(screen.getByLabelText('장소 검색'), words);
  await pass(500);
  await pass(500);
}

// Sets the place (P06 ticket 199): a building found for the words, by its row, or else the words typed as 장소 이름
// with nothing chosen.
export async function setPlace(user: User, words: string, row?: string): Promise<void> {
  if (row === undefined) {
    await user.press(screen.getByRole('button', { name: /^어디서 /u }));
    const again = screen.queryByRole('button', { name: '다시 고르기' });
    if (again !== null) {
      await user.press(again);
    }
    await user.clear(screen.getByLabelText('장소 이름'));
    await user.type(screen.getByLabelText('장소 이름'), words);
  } else {
    await searchPlace(user, words);
    await user.press(screen.getByRole('button', { name: row }));
  }
  await user.press(screen.getByRole('button', { name: '이 장소로 정하기' }));
}

// The form's own place, set in its first row's sheet, which is then applied.
export async function setFirstPlace(user: User, words: string, row?: string): Promise<void> {
  await openFirst(user);
  await setPlace(user, words, row);
  await closeFirst(user);
}

// Presses a button again and again, each press after the one before.
export async function pressTimes(user: User, name: string, times: number): Promise<void> {
  for (let step = 0; step < times; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each press changes what the next one may do
    await user.press(screen.getByRole('button', { name }));
  }
}
