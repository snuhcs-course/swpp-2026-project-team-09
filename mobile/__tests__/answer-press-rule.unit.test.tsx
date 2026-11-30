/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, userEvent, within } from '@testing-library/react-native';
import { type ReactElement, type ReactNode, useState } from 'react';
import type { AnswerReply } from '@/api/assistant-types';
import { EVENTS_ANSWER } from '@/api/mock/data/events-answer';
import { MEAL_ANSWER_MENUS } from '@/api/mock/data/meal-answer-menus';
import { MEET_ANSWER } from '@/api/mock/data/meet-answer';
import { QUESTS_ANSWER } from '@/api/mock/data/quests-answer';
import { ToastProvider } from '@/design-system';
import { MealList } from '@/screens/main/answer/meal-list';
import { withMealMenu } from '@/screens/main/answer-presses';
import { openCardDetail } from '@/screens/main/card-detail';

jest.mock('@/screens/main/card-detail', () => ({ openCardDetail: jest.fn() }));

// One press rule for an answer's Plans (P05 ticket 117): a row and its mark are the same press. The first press on a
// Plan chooses it; a press on the chosen one, or on its "›", opens its details: a meal's menu, an event's detail sheet,
// a 파티's scene, the chosen place's small card; with nothing to show, the answer's sheet rises. The recommended first
// Plan is chosen from the start.

const AT = { latitude: 37.46, longitude: 126.95 };

interface Spies {
  show: jest.Mock<undefined, [string]>;
  openMenu: jest.Mock<undefined, [string]>;
  openScene: jest.Mock<undefined, [unknown]>;
  onMark: jest.Mock<undefined, [string, unknown, unknown]>;
  raise: jest.Mock<undefined, [boolean]>;
}

function spies(): Spies {
  return {
    show: jest.fn<undefined, [string]>(),
    openMenu: jest.fn<undefined, [string]>(),
    openScene: jest.fn<undefined, [unknown]>(),
    onMark: jest.fn<undefined, [string, unknown, unknown]>(),
    raise: jest.fn<undefined, [boolean]>(),
  };
}

function Providers({ children }: { children: ReactNode }): ReactElement {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}

async function pressRow(answer: AnswerReply, number: number, s: Spies, index = 0): Promise<void> {
  const shown = {
    index,
    show: s.show,
    openMenu: s.openMenu,
    openScene: s.openScene,
    chooseKind: jest.fn(),
    change: jest.fn(),
  };
  await render(<MealList answer={answer} busy={false} shown={shown} />, { wrapper: Providers });
  await userEvent.setup().press(screen.getByTestId(`meal-row-${String(number)}`));
}

function pressPick(answer: AnswerReply, s: Spies, index = 0): void {
  const control = {
    answer: {
      answer,
      plan: answer.plans[index] ?? null,
      index,
      show: s.show,
      openMenu: s.openMenu,
      openScene: s.openScene,
    },
    card: { raise: s.raise },
  };
  withMealMenu(control, s.onMark)('answer:pick', AT);
}

beforeEach(() => {
  jest.mocked(openCardDetail).mockClear();
});

// Partitions: the row of a Plan not chosen; the row of the chosen one; the first, recommended row.
describe("a meal answer's rows", () => {
  it('choose a Plan not chosen at the first press, opening no menu', async () => {
    const s = spies();
    await pressRow(MEAL_ANSWER_MENUS, 2, s);

    expect(s.show).toHaveBeenCalledWith(MEAL_ANSWER_MENUS.plans[1]?.id);
    expect(s.openMenu).not.toHaveBeenCalled();
  });

  it('open the chosen Plan’s menu, its row ending with "›"', async () => {
    const s = spies();
    await pressRow(MEAL_ANSWER_MENUS, 2, s, 1);

    expect(within(screen.getByTestId('meal-row-2')).getByText('›')).toBeVisible();
    expect(s.openMenu).toHaveBeenCalledWith(MEAL_ANSWER_MENUS.plans[1]?.id);
    expect(s.show).not.toHaveBeenCalled();
  });

  it('open the recommended first Plan’s menu at the first press, for it is chosen from the start', async () => {
    const s = spies();
    await pressRow(MEAL_ANSWER_MENUS, 1, s);

    expect(s.openMenu).toHaveBeenCalledWith(MEAL_ANSWER_MENUS.plans[0]?.id);
  });
});

// Partitions: the row of a Plan not chosen; the chosen row; the chosen mark.
describe("an events answer's Plans", () => {
  it('choose the event of a row not chosen', async () => {
    const s = spies();
    await pressRow(EVENTS_ANSWER, 2, s);

    expect(s.show).toHaveBeenCalledWith(EVENTS_ANSWER.plans[1]?.id);
    expect(openCardDetail).not.toHaveBeenCalled();
  });

  it('open the chosen event’s detail sheet from its row, which ends with "›"', async () => {
    const s = spies();
    await pressRow(EVENTS_ANSWER, 1, s);

    expect(within(screen.getByTestId('meal-row-1')).getByText('›')).toBeVisible();
    expect(openCardDetail).toHaveBeenCalledWith({ action: 'event', eventId: EVENTS_ANSWER.plans[0]?.id });
  });

  it('open the chosen event’s detail sheet from its mark, as from its row', () => {
    const s = spies();
    pressPick(EVENTS_ANSWER, s);

    expect(openCardDetail).toHaveBeenCalledWith({ action: 'event', eventId: EVENTS_ANSWER.plans[0]?.id });
    expect(s.onMark).not.toHaveBeenCalled();
  });
});

// Partitions: a 파티 with its Quest; one from a main server that sends none; a meal's chosen mark; a meet's.
describe('the chosen mark', () => {
  it('opens a 파티’s scene', () => {
    const s = spies();
    pressPick(QUESTS_ANSWER, s);

    expect(s.openScene).toHaveBeenCalledWith(expect.objectContaining({ id: QUESTS_ANSWER.plans[0]?.quest?.id }));
  });

  it('raises the sheet for a 파티 with nothing to show', () => {
    const s = spies();
    const bare = { ...QUESTS_ANSWER, plans: QUESTS_ANSWER.plans.map(({ quest: _quest, ...plan }) => plan) };
    pressPick(bare, s);

    expect(s.raise).toHaveBeenCalled();
    expect(s.openScene).not.toHaveBeenCalled();
    expect(s.onMark).not.toHaveBeenCalled();
  });

  it('opens a meal’s menu', () => {
    const s = spies();
    pressPick(MEAL_ANSWER_MENUS, s);

    expect(s.openMenu).toHaveBeenCalledWith(MEAL_ANSWER_MENUS.plans[0]?.id);
  });

  it('opens a meet’s small card over the map', () => {
    const s = spies();
    pressPick(MEET_ANSWER, s);

    expect(s.onMark).toHaveBeenCalledWith('answer:pick', AT, undefined);
  });
});
