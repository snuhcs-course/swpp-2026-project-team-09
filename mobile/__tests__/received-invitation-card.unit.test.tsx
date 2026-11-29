/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent, within } from '@testing-library/react-native';
import type { ComponentProps } from 'react';

import { INVITATION_CARD } from '@/api/mock/data/invitation-card';
import { color } from '@/design-system';
import { ReceivedInvitationCard } from '@/screens/main/answer/received-invitation-card';

type Props = ComponentProps<typeof ReceivedInvitationCard>;

const noop = (): void => undefined;

async function show(props: Partial<Props> = {}): Promise<void> {
  await render(
    <ReceivedInvitationCard
      busy={false}
      card={INVITATION_CARD}
      failed={false}
      onAccept={noop}
      onClose={noop}
      onDecline={noop}
      onRetry={noop}
      {...props}
    />,
  );
}

const WAY = '12:15에 수업이 끝나면 바로 나서면 돼요. 걸어서 18분.';

// Partitions of the stored card of 민수: whose invitation, the destination step's start and title, who is in, the
// steps, and the buttons. Expected values: the stored copy, and the party scene of the 파티 decisions of 2026-11-29.
// The title is the name alone (the user's phone on 2026-11-30: "17:00 …" over "1 17:00–18:00 · …" said the time
// twice); the time stays in the step's row.
describe('the card of a received invitation', () => {
  it('says whose invitation it is, its name alone with no time, and who is in so far', async () => {
    await show();

    expect(screen.getByText('유상의 파티 초대')).toBeVisible();
    expect(screen.getByTestId('invitation-title')).toHaveTextContent('학생회관식당에서 식사', { exact: true });
    expect(screen.getByTestId('party-step-2')).toHaveTextContent('12:33–12:55', { exact: false });
    const together = within(screen.getByTestId('invitation-together'));
    expect(together.getByText('같이')).toBeVisible();
    expect(together.getByText('유상')).toBeVisible();
    expect(together.getByText('1 / 4명')).toBeVisible();
    expect(together.queryByText('＋ 같이')).toBeNull();
    expect(together.queryByRole('button')).toBeNull();
  });

  it('names the Leader who sent it, who may no longer lead the 파티', async () => {
    await show({
      card: { ...INVITATION_CARD, invitedBy: { id: 'inviter', name: '한도경', department: '산업공학과' } },
    });

    expect(screen.getByText('한도경의 파티 초대')).toBeVisible();
  });

  it('shows the steps in order, numbered from 1, each with its place, and no way of my own', async () => {
    await show();

    expect(screen.queryByTestId('answer-lines')).toBeNull();
    expect(screen.queryByText(WAY)).toBeNull();
    expect(screen.getByTestId('party-step-1')).toHaveTextContent(
      '1유상, 민수: 301동 앞에서 만나기 · 12:18–12:33 · 제1공학관',
      {
        exact: true,
      },
    );
    // The destination step says the title again: its row has no name of its own.
    expect(screen.getByTestId('party-step-2')).toHaveTextContent('212:33–12:55 · 학생회관', { exact: true });
  });

  it('has ✕, then 거절 on the left and 수락 on the right, and no line about whose way is shown', async () => {
    await show();

    const decline = screen.getByRole('button', { name: '거절' });
    const accept = screen.getByRole('button', { name: '수락' });
    expect(screen.getAllByRole('button', { name: /^(수락|거절)$/u })).toEqual([decline, accept]);
    expect(screen.getByRole('button', { name: '수락' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '거절' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '초대 닫기' })).toBeEnabled();
    expect(screen.queryByText(/초대장에는 내 길만 보여요/u)).toBeNull();
  });
});

// Partitions of who is in: one holder (above), and two; of the gathering: none, and one at a Place where no step is.
// Expected values: the party decisions' "2 / 4명", and the stored card's gathering time and Quest title.
describe('the lines of a card that differs from the stored one', () => {
  it('shows each holder as a chip, and how many of how many', async () => {
    // Changed for the boundary: a second holder.
    await show({ card: { ...INVITATION_CARD, holders: [...INVITATION_CARD.holders, { id: 'h2', name: '지은' }] } });

    const together = within(screen.getByTestId('invitation-together'));
    expect(together.getByText('유상')).toBeVisible();
    expect(together.getByText('지은')).toBeVisible();
    expect(together.getByText('2 / 4명')).toBeVisible();
  });

  it("says the Quest's title alone without a gathering", async () => {
    // Changed for the boundary: no gathering, so no way either, as the contract has it.
    await show({ card: { ...INVITATION_CARD, gathering: null, way: null } });

    expect(screen.getByTestId('invitation-title')).toHaveTextContent('점심', { exact: true });
  });

  it("says the Quest's title when no step starts at the gathering", async () => {
    const { gathering } = INVITATION_CARD;
    if (gathering === null) {
      throw new Error('The stored card has a gathering');
    }
    // Changed for the boundary: the gathering at a Place where no step is.
    await show({
      card: { ...INVITATION_CARD, gathering: { ...gathering, place: { ...gathering.place, placeId: 'p' } } },
    });

    expect(screen.getByTestId('invitation-title')).toHaveTextContent('점심', { exact: true });
  });
});

// Partitions of a step's values: no start, and no place. Expected values: the party decisions' "시간 미정" and "장소 미정",
// in the muted ink, with nothing hinted on the map.
describe('a step the 파티 has not settled', () => {
  const [first, second] = INVITATION_CARD.steps;
  if (first === undefined || second === undefined) {
    throw new Error('The stored card has two steps');
  }

  it('says 시간 미정 for a step with no start, and 장소 미정 for one with no place', async () => {
    // Changed for the boundary: the second step has neither a start nor a place.
    await show({
      card: { ...INVITATION_CARD, steps: [first, { ...second, startsAt: null, endsAt: null, place: null }] },
    });

    expect(screen.getByTestId('party-step-2')).toHaveTextContent('2학생회관식당에서 식사 · 시간 미정 · 장소 미정', {
      exact: true,
    });
  });
});

// The test ids under a node, in the order they are drawn.
const ids = (node: ReturnType<typeof screen.getByTestId>): string[] => [
  ...(typeof node.props.testID === 'string' ? [node.props.testID] : []),
  ...node.children.flatMap((child) => (typeof child === 'string' ? [] : ids(child))),
];

// The user's phone on 2026-11-30: one column, the same at every height of the sheet. Partitions: the column's order,
// and the card in the scene's frame.
describe('the column of the scene', () => {
  it('reads the title, the steps, then the 같이 row, then 거절 · 수락', async () => {
    await show();

    const column = ['invitation-title', 'party-steps', 'invitation-together', 'invitation-buttons'];
    const found = ids(screen.getByTestId('invitation-card')).filter((id) => column.includes(id));
    expect([...new Set(found)]).toEqual(column);
  });

  it('has no head, ✕, 수락 or 거절 of its own in the scene, whose sheet and footer have them', async () => {
    await show({ framed: true });

    expect(screen.queryByText('유상의 파티 초대')).toBeNull();
    expect(screen.queryByRole('button', { name: '초대 닫기' })).toBeNull();
    expect(screen.queryByRole('button', { name: '수락' })).toBeNull();
    expect(screen.queryByRole('button', { name: '거절' })).toBeNull();
  });
});

// Partitions of the read: on its way, and failed.
describe('the card while it is read', () => {
  it('says the invitation is being read', async () => {
    await show({ card: null });

    expect(screen.getByText('초대를 불러오는 중이에요')).toBeVisible();
    expect(screen.queryByRole('button', { name: '수락' })).toBeNull();
  });

  it('says it could not be read, and 다시 시도 reads it again', async () => {
    const onRetry = jest.fn<undefined, []>();
    await show({ card: null, failed: true, onRetry });

    expect(screen.getByText('초대를 불러오지 못했어요')).toBeVisible();
    // In red, as every failure line is (P01 ticket 19).
    expect(screen.getByText('초대를 불러오지 못했어요')).toHaveStyle({ color: color.danger });
    await userEvent.press(screen.getByRole('button', { name: '다시 시도' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

// Partitions of the buttons: a press of each, and 수락 and 거절 while one is on its way.
describe("the card's buttons", () => {
  it('accepts with 수락', async () => {
    const onAccept = jest.fn<undefined, []>();
    await show({ onAccept });

    await userEvent.press(screen.getByRole('button', { name: '수락' }));

    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it('declines with 거절', async () => {
    const onDecline = jest.fn<undefined, []>();
    await show({ onDecline });

    await userEvent.press(screen.getByRole('button', { name: '거절' }));

    expect(onDecline).toHaveBeenCalledTimes(1);
  });

  it('closes with ✕', async () => {
    const onClose = jest.fn<undefined, []>();
    await show({ onClose });

    await userEvent.press(screen.getByRole('button', { name: '초대 닫기' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('takes no press of 수락 or 거절 while one is on its way', async () => {
    await show({ busy: true });

    expect(screen.getByRole('button', { name: '수락' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '거절' })).toBeDisabled();
  });
});

// The user's phone on 2026-11-30: a lone step that says the title again ("19:00 파초" under "파초") reads its time and
// place alone. Partitions: two steps (above), one named as the title with no gathering, and the destination step alone.
describe('a lone step of a received invitation', () => {
  const [first, destination] = INVITATION_CARD.steps;
  if (first === undefined || destination === undefined) {
    throw new Error('The stored card has two steps');
  }

  it('reads its time and place alone when it has the title’s name, with no gathering', async () => {
    await show({ card: { ...INVITATION_CARD, gathering: null, steps: [{ ...first, title: '점심' }] } });

    expect(screen.getByTestId('party-step-1')).toHaveTextContent('112:18–12:33 · 제1공학관', { exact: true });
  });

  it('reads its time and place alone when it is the destination step', async () => {
    await show({ card: { ...INVITATION_CARD, steps: [destination] } });

    expect(screen.getByTestId('invitation-title')).toHaveTextContent('학생회관식당에서 식사', { exact: true });
    expect(screen.getByTestId('party-step-1')).toHaveTextContent('112:33–12:55 · 학생회관', { exact: true });
  });
});
