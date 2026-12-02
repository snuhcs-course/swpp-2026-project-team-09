/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, userEvent, within } from '@testing-library/react-native';
import { type ReactElement, type ReactNode, useState } from 'react';
import { ToastProvider } from '@/design-system';

import type { AnswerReply, Plan } from '@/api/assistant-types';
import { EVENTS_ANSWER } from '@/api/mock/data/events-answer';
import { QUESTS_ANSWER } from '@/api/mock/data/quests-answer';
import type { PlanInvitation } from '@/features/assistant/use-plan-invitation';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import { MealList, mealCard } from '@/screens/main/answer/meal-list';
import { RowFourButtons } from '@/screens/main/answer/row-four-buttons';
import { toldRow } from './support/told-row';
import { ignoreMark } from '@/screens/main/answer-presses';
import { NO_ANSWER } from './support/no-answer';

// An events or a 파티 answer lists its Plans as the meal and study answers list theirs (the user's phone, 2026-11-30:
// "밥이나 공부자리 처럼 목록으로"): the same rows, numbered as the map, each with its name and its time and place, a press
// choosing that Plan; and its buttons are one row of equal cells, each word on one line.

function flagOf(plan: Plan): string {
  const flag = plan.scene.flags.find(({ role }) => role === 'place');
  if (flag === undefined) {
    throw new Error(`The Plan ${plan.title} has no flag`);
  }
  return flag.text;
}

function shownWith(show: (planId: string) => void): Parameters<typeof MealList>[0]['shown'] {
  return { index: 0, openMenu: ignoreMark, show, chooseKind: ignoreMark, change: ignoreMark };
}

// Partitions: an events answer of three Plans, a 파티 answer of one. Expected values: the stored answers' titles and
// flags.
// The join flow under the 파티 buttons reads the User's Quests and requests (#859).
function Providers({ children }: { children: ReactNode }): ReactElement {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}

describe('the list of an events or a 파티 answer', () => {
  it.each([
    ['events', EVENTS_ANSWER],
    ['파티', QUESTS_ANSWER],
  ])('is the raised card of an %s answer, as a meal answer', (_kind, answer: AnswerReply) => {
    expect(mealCard(answer)).toBe(true);
  });

  it('lists every event, numbered as the map, with its title and its time and place', async () => {
    await render(<MealList answer={EVENTS_ANSWER} busy={false} shown={shownWith(ignoreMark)} />, {
      wrapper: Providers,
    });

    EVENTS_ANSWER.plans.forEach((plan, index) => {
      const row = screen.getByTestId(`meal-row-${String(index + 1)}`);
      expect(within(row).getByText(String(index + 1))).toBeVisible();
      expect(within(row).getByText(plan.title)).toBeVisible();
      expect(within(row).getByText(flagOf(plan))).toBeVisible();
    });
  });

  it('chooses the Plan of a row pressed, as a press on its mark', async () => {
    const show = jest.fn<undefined, [string]>();
    const openMenu = jest.fn<undefined, [string]>();
    await render(<MealList answer={EVENTS_ANSWER} busy={false} shown={{ ...shownWith(show), openMenu }} />, {
      wrapper: Providers,
    });

    await userEvent.setup().press(screen.getByTestId('meal-row-2'));

    expect(show).toHaveBeenCalledWith(EVENTS_ANSWER.plans[1]?.id);
    expect(openMenu).not.toHaveBeenCalled();
  });

  it('marks the chosen Plan', async () => {
    await render(<MealList answer={EVENTS_ANSWER} busy={false} shown={{ ...shownWith(ignoreMark), index: 2 }} />, {
      wrapper: Providers,
    });

    expect(screen.getByTestId('meal-row-3')).toBeSelected();
    expect(screen.getByTestId('meal-row-1')).not.toBeSelected();
  });
});

// Partitions: an event on another day; a 파티 answer. Expected values: the stored answers' flags and titles.
describe('the rows of an events or a 파티 answer', () => {
  it("writes the day of an event that is not today's before its time and place", async () => {
    const plans = EVENTS_ANSWER.plans.map((plan, index) =>
      index === 1 ? { ...plan, startAt: '2026-11-22T18:00:00+09:00' } : plan,
    );
    await render(<MealList answer={{ ...EVENTS_ANSWER, plans }} busy={false} shown={shownWith(ignoreMark)} />, {
      wrapper: Providers,
    });

    const second = EVENTS_ANSWER.plans[1];
    expect(
      within(screen.getByTestId('meal-row-2')).getByText(`모레(일) ${second === undefined ? '' : flagOf(second)}`),
    ).toBeVisible();
  });

  it('lists a 파티 answer by the 파티 title', async () => {
    await render(<MealList answer={QUESTS_ANSWER} busy={false} shown={shownWith(ignoreMark)} />, {
      wrapper: Providers,
    });

    expect(within(screen.getByTestId('meal-row-1')).getByText('배드민턴 한 게임')).toBeVisible();
  });
});

const INVITATION: PlanInvitation = {
  sending: false,
  made: null,
  standings: new Map(),
  invite: ignoreMark,
  again: ignoreMark,
  dropping: false,
  change: ignoreMark,
  changing: false,
  changed: null,
  refused: null,
  leave: ignoreMark,
  left: null,
};

function shownOf(answer: AnswerReply): ShownAnswer {
  return { ...NO_ANSWER, source: answer, answer, plan: answer.plans[0] ?? null, index: 0 };
}

// Partitions: an events Plan's actions, a 파티 Plan's. Expected values: the decision of 2026-12-01 ("AI 답변의 한 틀"
// 1): the main one and the one at its left stand in the row over the input, and "파티 모집하기" asks a new question, so it
// stands under the list as a row "… ›" (P05 ticket 116).
describe('the actions of an events or a 파티 Plan', () => {
  it.each([
    ['events', EVENTS_ANSWER, '여기로', '같이 갈 파티'],
    ['파티', QUESTS_ANSWER, '참여하기', undefined],
  ])(
    'tell the row %s main and its other, and keep 파티 모집하기 under the list',
    async (_kind, answer, main, other) => {
      const row = toldRow();
      await render(<RowFourButtons act={row.act} busy={false} invitation={INVITATION} shown={shownOf(answer)} />, {
        wrapper: Providers,
      });

      expect(row.told()?.words).toBe(main);
      expect(row.told()?.secondary?.words).toBe(other);
      expect(within(screen.getByTestId('action-row')).getByText('파티 모집하기')).toBeOnTheScreen();
      expect(screen.queryByRole('button', { name: main })).toBeNull();
    },
  );
});
