/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Fable 5.2  prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';
import { fireEvent, within } from '@testing-library/react-native';
import { pass, screen, shownAddress } from './support/app';
import { openFriendScreen } from './support/friends';
import { FRIEND_PILL } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { EVEN_FONT } from '@/design-system';

// 친구 추가 against the mocks: the User's Friend ID, the lookup of another's and the Invite Link. 유지안 is no Friend,
// 한도경 sent the User a Friend Request, 김민준 is a Friend and the User sent one to 백승호.

jest.mock('expo-location');
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

type User = Awaited<ReturnType<typeof openMain>>;

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function find(user: User, friendId: string): Promise<void> {
  await user.type(screen.getByLabelText('친구 ID'), friendId);
  await user.press(screen.getByRole('button', { name: '찾기' }));
  await pass(500);
}

describe('내 친구 ID and the field', () => {
  it("shows the User's Friend ID and copies it", async () => {
    const user = await openFriendScreen('/me/friends/add');

    expect(screen.getByText('7KX2M9QD')).toBeVisible();
    await user.press(screen.getByRole('button', { name: '친구 ID 복사' }));
    await pass(0);

    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('7KX2M9QD');
    expect(screen.getByText('친구 ID를 복사했어요')).toBeOnTheScreen();
  });

  // P06 ticket 222: a tester looked for their Friend ID on 내 정보, where 친구 추가's own line now stands, compact.
  it("shows the User's Friend ID on 내 정보's profile card too, named, and copies it there", async () => {
    const user = await openMain();
    await user.press(screen.getByRole('tab', { name: '내 정보' }));
    await pass(500);

    const line = within(screen.getByTestId('my-friend-id'));
    expect(line.getByText('내 친구 ID')).toBeVisible();
    expect(line.getByText('7KX2M9QD')).toHaveStyle({ fontFamily: EVEN_FONT });
    await user.press(line.getByRole('button', { name: '친구 ID 복사' }));
    await pass(0);

    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('7KX2M9QD');
    expect(screen.getByText('친구 ID를 복사했어요')).toBeOnTheScreen();
  });

  // P06-205: the owner's ID stood in another font than the one typed, its copy button right beside it.
  it("is drawn in the field's even font, its copy button at the row's right end", async () => {
    await openFriendScreen('/me/friends/add');

    const id = screen.getByText('7KX2M9QD');
    expect(id).toHaveStyle({ fontFamily: EVEN_FONT });
    expect(screen.getByTestId('my-friend-id')).toHaveStyle({ justifyContent: 'space-between' });
  });

  // The section heads say what each part is: the field has no label of its own and no hint repeats them.
  it('names the field only to a screen reader, under its section head', async () => {
    await openFriendScreen('/me/friends/add');

    expect(screen.getByRole('header', { name: '친구 ID로 추가' })).toBeVisible();
    expect(screen.getByLabelText('친구 ID')).toBeVisible();
    expect(screen.queryByText('친구 ID')).toBeNull();
    expect(screen.queryByText('친구 ID를 알려 주면 친구 요청을 받을 수 있어요')).toBeNull();
    expect(screen.queryByRole('button', { name: '복사' })).toBeNull();
  });
});

describe('the 친구 ID field and what is typed in it', () => {
  // A keyboard composing a word (suggestions on, or Hangul) typed every letter again when the field set capitals back
  // under it: "WUWUWUZW" (P06 ticket 194). The field keeps what was typed; the Friend ID is read from it.
  it('keeps what is typed as it is, and finds by its letters and digits in capitals', async () => {
    const user = await openFriendScreen('/me/friends/add');

    await user.type(screen.getByLabelText('친구 ID'), 'yj7a-4y6');
    expect(screen.getByLabelText('친구 ID')).toHaveDisplayValue('yj7a-4y6');
    expect(screen.getByRole('button', { name: '찾기' })).toBeDisabled();
    await user.type(screen.getByLabelText('친구 ID'), 'z');
    expect(screen.getByLabelText('친구 ID')).toHaveDisplayValue('yj7a-4y6z');
    await user.press(screen.getByRole('button', { name: '찾기' }));
    await pass(500);

    expect(screen.getByText('유지안')).toBeVisible();
  });

  it('finds a pasted Friend ID with a space, and leaves 찾기 off for more than 8 or a link', async () => {
    const user = await openFriendScreen('/me/friends/add');
    const field = screen.getByLabelText('친구 ID');

    await user.paste(field, 'https://snunow.example/invite/abc');
    expect(screen.getByRole('button', { name: '찾기' })).toBeDisabled();
    await user.clear(field);
    await user.paste(field, 'YJ7A4Y6ZQ');
    expect(screen.getByRole('button', { name: '찾기' })).toBeDisabled();
    await user.clear(field);
    await user.paste(field, ' yj7a 4y6z ');
    await user.press(screen.getByRole('button', { name: '찾기' }));
    await pass(500);

    expect(screen.getByText('유지안')).toBeVisible();
  });

  it("asks Android for a visible password's keyboard: no suggestions, no composing, no Hangul", async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await openFriendScreen('/me/friends/add');

    expect(screen.getByLabelText('친구 ID')).toHaveProp('keyboardType', 'visible-password');
  });
});

describe('the 친구 ID field as it looks', () => {
  // P06-205: the typed letters stayed small while the User's own ID above is in capitals.
  it('shows what is typed in capitals over the field, which keeps the small letters as typed', async () => {
    const user = await openFriendScreen('/me/friends/add');

    await user.type(screen.getByLabelText('친구 ID'), 'yj7a-4y6');

    expect(screen.getByLabelText('친구 ID')).toHaveDisplayValue('yj7a-4y6');
    expect(screen.getByLabelText('친구 ID')).toHaveStyle({ color: 'rgba(255, 255, 255, 0)' });
    expect(within(screen.getByTestId('input-capitals')).getByText('YJ7A-4Y6')).toBeVisible();
  });
});

// P06-205, the owner: Hangul and a ninth letter must feel natural. The field takes neither, and keeps what it had.
describe("the 친구 ID field's limits", () => {
  it('stops at eight letters and digits, and takes a pasted ID with its separators', async () => {
    const user = await openFriendScreen('/me/friends/add');
    const field = screen.getByLabelText('친구 ID');

    await user.type(field, 'yj7a4y6zq');
    expect(field).toHaveDisplayValue('yj7a4y6z');
    await user.clear(field);
    await user.paste(field, 'YJ7A-4Y6Z');
    expect(field).toHaveDisplayValue('YJ7A-4Y6Z');
    await user.clear(field);
    await user.paste(field, ' yj7a 4y6z ');

    expect(field).toHaveDisplayValue(' yj7a 4y6z ');
    expect(screen.getByRole('button', { name: '찾기' })).toBeEnabled();
  });

  // P06-205: past eight the field took the key and gave it back a round trip later, and the caret stepped out and back.
  it('takes no further key once the ID is whole, and lets a selection be replaced', async () => {
    const user = await openFriendScreen('/me/friends/add');
    const field = screen.getByLabelText('친구 ID');

    await user.type(field, 'yj7a4y6z');
    expect(field).toHaveProp('maxLength', 8);
    await fireEvent(field, 'selectionChange', { nativeEvent: { selection: { start: 0, end: 8 } } });

    expect(field).not.toHaveProp('maxLength', 8);
  });

  it('never shows Hangul, typed or pasted, alone or among letters', async () => {
    const user = await openFriendScreen('/me/friends/add');
    const field = screen.getByLabelText('친구 ID');

    await user.type(field, 'yj7');
    await user.paste(field, 'ㅛㅓ7ㅁ4ㅛ6ㅋ');
    expect(field).toHaveDisplayValue('yj7');
    await user.type(field, 'ㅁ');

    expect(field).toHaveDisplayValue('yj7');
  });
});

describe('친구 ID로 추가', () => {
  it('looks the owner up and sends a Friend Request, which waits', async () => {
    const user = await openFriendScreen('/me/friends/add');

    await find(user, 'YJ7A4Y6Z');
    expect(screen.getByText('유지안')).toBeVisible();
    expect(screen.getByText('경제학부')).toBeVisible();
    await user.press(screen.getByRole('button', { name: '추가' }));
    await pass(1000);

    expect(screen.getByRole('button', { name: '요청됨' })).toBeDisabled();
    expect(screen.getByText('유지안님에게 친구 요청을 보냈어요')).toBeOnTheScreen();
  });

  it('links its toast to 친구 관리, where the Friend shows once they accept', async () => {
    const user = await openFriendScreen('/me/friends/add');

    await find(user, 'YJ7A4Y6Z');
    await user.press(screen.getByRole('button', { name: '추가' }));
    await pass(1000);
    await user.press(within(screen.getByTestId('toast-layer')).getByRole('button', { name: '친구 목록 보기' }));
    await pass(500);

    expect(shownAddress()).toBe('/me/friends');
  });

  it('makes two Friends at once when the owner asked first', async () => {
    const user = await openFriendScreen('/me/friends/add');

    await find(user, 'HD3K8P2R');
    await user.press(screen.getByRole('button', { name: '추가' }));
    await pass(1000);

    expect(screen.getByRole('header', { name: '한도경님과 친구가 됐어요' })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('the refusals of 친구 ID로 추가', () => {
  it.each([
    ['ZZZZZZZZ', false, '이 친구 ID를 가진 사람이 없어요'],
    ['7KX2M9QD', false, '내 친구 ID예요'],
    ['KM4J8QZA', true, '김민준님과는 이미 친구예요'],
    ['BS6H3W5X', true, '이미 친구 요청을 보냈어요'],
  ])('says why %s cannot be asked, until the field changes', async (friendId, found, words) => {
    const user = await openFriendScreen('/me/friends/add');

    await find(user, friendId);
    if (found) {
      await user.press(screen.getByRole('button', { name: '추가' }));
      await pass(1000);
    }

    expect(screen.getByText(words)).toBeVisible();
    await user.type(screen.getByLabelText('친구 ID'), '{Backspace}');
    expect(screen.queryByText(words)).toBeNull();
  });

  it('says so when the lookup gets no answer', async () => {
    process.env.EXPO_PUBLIC_MOCK_FAIL = 'findFriendId';
    const user = await openFriendScreen('/me/friends/add');

    await find(user, 'YJ7A4Y6Z');

    expect(screen.getByText('연결하지 못했어요. 다시 시도해 주세요')).toBeOnTheScreen();
  });
});

describe('초대 링크로 추가', () => {
  it("creates an Invite Link and opens the share sheet with the link's address", async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
    const user = await openFriendScreen('/me/friends/add');

    await user.press(screen.getByRole('button', { name: '초대 링크 보내기' }));
    await pass(500);

    expect(share).toHaveBeenCalledWith({ message: 'SNU Now에서 친구 해요! https://snunow.example/invite/invite-1' });
    expect(screen.getByText('링크는 한 사람만, 만든 뒤 24시간 동안 쓸 수 있어요')).toBeVisible();
  });

  it('says so when the Invite Link cannot be made', async () => {
    process.env.EXPO_PUBLIC_MOCK_FAIL = 'createInviteLink';
    const share = jest.spyOn(Share, 'share');
    const user = await openFriendScreen('/me/friends/add');

    await user.press(screen.getByRole('button', { name: '초대 링크 보내기' }));
    await pass(500);

    expect(share).not.toHaveBeenCalled();
    expect(screen.getByText('초대 링크를 만들지 못했어요')).toBeOnTheScreen();
  });

  it('opens from the friend panel and goes back to the map', async () => {
    const user = await openMain();
    await user.press(screen.getByRole('button', { name: FRIEND_PILL }));
    await user.press(screen.getByRole('button', { name: '친구 추가' }));
    await pass(500);

    expect(screen.getByRole('header', { name: '친구 추가' })).toBeVisible();
    await user.press(screen.getByRole('button', { name: '뒤로' }));
    expect(screen.queryByRole('header', { name: '친구 추가' })).toBeNull();
  });
});
