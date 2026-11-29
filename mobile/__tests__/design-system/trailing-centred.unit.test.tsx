/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { Avatar } from '@/design-system/avatar';
import { Button } from '@/design-system/button';
import { ListRow } from '@/design-system/list-row';
import { PersonRow } from '@/screens/room/person-row';

// A row's control at its end stands on the row's middle (P06 ticket 73). The user (2026-11-29): the room's "초대 취소"
// stood higher than its face and name. A word button hugs its words with `alignSelf: 'flex-start'`, which in a row
// puts it at the row's top, 12 points high in a row of 64; the rows' own `alignItems: 'center'` cannot undo it. So the
// part of a row that holds the control, right under the row, is never set to its top. Partitions: the room's person row
// with one button and with two; a list row with a button; a long name that wraps.

type Host = ReturnType<typeof screen.getByRole>;

// The part right under `row` that holds `button`.
function heldBy(row: Host, button: Host): Host {
  let held = button;
  for (let at: Host | null = button.parent; at !== null && at !== row; at = at.parent) {
    held = at;
  }
  return held;
}

const TOP = { alignSelf: 'flex-start' } as const;

describe("A room person row's control", () => {
  it('stands on the row’s middle', async () => {
    await render(
      <PersonRow department="경영학과" dimmed line={null} name="이서연">
        <Button variant="secondary">초대 취소</Button>
      </PersonRow>,
    );
    const row = screen.getByTestId('person-row');

    expect(heldBy(row, screen.getByRole('button', { name: '초대 취소' }))).not.toHaveStyle(TOP);
  });

  it('stands on the middle of a row a long name wraps, two buttons together', async () => {
    await render(
      <PersonRow department="경영학과" line="참여 신청 · 3분 전" name="아주아주긴이름을가진사람의이름입니다">
        <Button variant="secondary">거절</Button>
        <Button>수락</Button>
      </PersonRow>,
    );
    const row = screen.getByTestId('person-row');

    expect(heldBy(row, screen.getByRole('button', { name: '거절' }))).not.toHaveStyle(TOP);
    expect(heldBy(row, screen.getByRole('button', { name: '수락' }))).not.toHaveStyle(TOP);
  });
});

describe("A list row's control", () => {
  it('stands on the row’s middle', async () => {
    await render(
      <ListRow
        leading={<Avatar name="김민준" />}
        lines={['컴퓨터공학부']}
        title="김민준"
        trailing={<Button>친구 추가</Button>}
      />,
    );

    expect(heldBy(screen.getByTestId('list-row'), screen.getByRole('button', { name: '친구 추가' }))).not.toHaveStyle(
      TOP,
    );
  });
});
