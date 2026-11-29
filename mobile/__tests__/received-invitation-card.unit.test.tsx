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
describe('the card of a received invitation', () => {
  it('says whose invitation it is, when and where everyone is together, and who is in so far', async () => {
    await show();

    expect(screen.getByText('유상의 파티 초대')).toBeVisible();
    expect(screen.getByTestId('invitation-title')).toHaveTextContent('12:33 학생회관식당에서 식사');
    const together = within(screen.getByTestId('invitation-together'));
    expect(together.getByText('유상')).toBeVisible();
    expect(together.getByText('1 / 4명')).toBeVisible();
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
    const steps = within(screen.getByTestId('quest-steps'));
    expect(steps.getByText('1')).toBeVisible();
    expect(steps.getByText('12:18')).toBeVisible();
    expect(steps.getByText('유상, 민수: 301동 앞에서 만나기')).toBeVisible();
    expect(steps.getByText('2')).toBeVisible();
    expect(steps.getByText('12:33')).toBeVisible();
    expect(steps.getByText('학생회관식당에서 식사')).toBeVisible();
    expect(steps.getByText('제1공학관')).toBeVisible();
    expect(steps.getByText('학생회관')).toBeVisible();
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

  it("says the gathering's start with the Quest's title when no step starts there then", async () => {
    const { gathering } = INVITATION_CARD;
    if (gathering === null) {
      throw new Error('The stored card has a gathering');
    }
    // Changed for the boundary: the gathering at a Place where no step is.
    await show({
      card: { ...INVITATION_CARD, gathering: { ...gathering, place: { ...gathering.place, placeId: 'p' } } },
    });

    expect(screen.getByTestId('invitation-title')).toHaveTextContent('12:33 점심', { exact: true });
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

    const steps = within(screen.getByTestId('quest-steps'));
    expect(steps.getByText('시간 미정')).toHaveStyle({ color: color.inkMuted });
    expect(steps.getByText('장소 미정')).toHaveStyle({ color: color.inkMuted });
    expect(steps.getByText('제1공학관')).toBeVisible();
  });
});

// The scene's heights (2026-11-30): the panel opens low. Partitions: low, and the buttons drawn apart. Expected values:
// the decided line for the stored card's first step, ahead of now.
describe('the card at the low step', () => {
  // The morning of the stored card's day, before its steps.
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-11-17T00:00:00.000Z') });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('names the next step in one line, and leaves out who comes and the steps', async () => {
    await show({ level: 'low' });

    expect(screen.getByTestId('invitation-next')).toHaveTextContent(
      '다음 · 1 유상, 민수: 301동 앞에서 만나기 12:18 · 제1공학관',
      { exact: true },
    );
    expect(screen.queryByTestId('invitation-together')).toBeNull();
    expect(screen.queryByTestId('quest-steps')).toBeNull();
  });

  it('names the last step with no 다음 once every step is over', async () => {
    jest.setSystemTime(new Date('2026-11-18T00:00:00.000Z'));
    await show({ level: 'low' });

    expect(screen.getByTestId('invitation-next')).toHaveTextContent('2 학생회관식당에서 식사 12:33 · 학생회관', {
      exact: true,
    });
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

// The user's phone on 2026-11-28: a step row that says the title again stood under it. Partitions: the destination step
// alone (changed from the stored card, which has two); two steps.
describe('the steps of a received invitation', () => {
  it('stand under the title when there are two, the way there first', async () => {
    await show();

    expect(within(screen.getByTestId('quest-steps')).getByText('유상, 민수: 301동 앞에서 만나기')).toBeVisible();
  });

  // The user's phone on 2026-11-30: "19:00 파초" listed under the title "파초", with no gathering.
  it('are left out when the one step has the title’s name, with no gathering', async () => {
    const [first] = INVITATION_CARD.steps;
    if (first === undefined) {
      throw new Error('The stored card has a step');
    }

    await show({ card: { ...INVITATION_CARD, gathering: null, steps: [{ ...first, title: '점심' }] } });

    expect(screen.getByTestId('invitation-title')).toHaveTextContent('점심', { exact: true });
    expect(screen.queryByTestId('quest-steps')).toBeNull();
  });

  it('are left out when the one step only says the title again', async () => {
    const [, destination] = INVITATION_CARD.steps;
    if (destination === undefined) {
      throw new Error('The stored card has no destination step');
    }

    await show({ card: { ...INVITATION_CARD, steps: [destination] } });

    expect(screen.getByTestId('invitation-title')).toHaveTextContent('12:33 학생회관식당에서 식사');
    expect(screen.queryByTestId('quest-steps')).toBeNull();
  });
});
