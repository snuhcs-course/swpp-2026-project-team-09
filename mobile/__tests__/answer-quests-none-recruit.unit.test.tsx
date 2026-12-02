/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import { type ReactElement, type ReactNode, useState } from 'react';
import { ToastProvider } from '@/design-system';

import type { AnswerReply } from '@/api/assistant-types';
import { QUESTS_ANSWER } from '@/api/mock/data/quests-answer';
import { NEW_QUEST_ANSWER } from '@/api/mock/data/new-quest-answer';
import { isAnswerReply } from '@/api/server/plan-answers';
import type { PlanInvitation } from '@/features/assistant/use-plan-invitation';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import { RowFourButtons } from '@/screens/main/answer/row-four-buttons';
import { toldRow } from './support/told-row';
import { ignoreMark } from '@/screens/main/answer-presses';
import { NO_ANSWER } from './support/no-answer';

// "내일 저녁 배드민턴 파티 있어?" with none that fits answered "갈 수 있는 배드민턴 파티가 없어요" and nothing to press (alpha
// S4, 2026-11-30): the main server sends what 파티 모집하기 would recruit for as `noPlan.recruit`, which the app dropped,
// and the buttons drew nothing without a Plan. A 파티 answer with no Plan now offers the one 파티 모집하기 cell.

const mockAsk = jest.fn<undefined, [string]>();

jest.mock('@/screens/main/answer/row-four-actions', () => ({
  useRowFourActions: (): object => ({ ask: mockAsk, guide: (): undefined => undefined, cannotGuide: null }),
}));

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

const LINES = [[{ text: '갈 수 있는 배드민턴 파티가 없어요', strong: false }]];

function noneWith(recruit?: unknown): unknown {
  const noPlan = { reason: 'no-fit', lines: LINES, ...(recruit === undefined ? {} : { recruit }) };
  return { ...QUESTS_ANSWER, input: { kind: 'quests', globalEventId: null, questIds: [] }, plans: [], noPlan };
}

function checked(copy: unknown): AnswerReply {
  if (!isAnswerReply(copy)) {
    throw new Error('The answer with no 파티 fails the check of a reply');
  }
  return copy;
}

function shownOf(answer: AnswerReply, change: ShownAnswer['change'] = ignoreMark): ShownAnswer {
  return { ...NO_ANSWER, source: answer, answer, plan: null, index: 0, change };
}

beforeEach(() => {
  mockAsk.mockClear();
});

// Partitions of `noPlan.recruit`: absent, an activity's title, a Global Event's with its new 파티's input, malformed.
// The join flow under the 파티 buttons reads the User's Quests and requests (#859).
function Providers({ children }: { children: ReactNode }): ReactElement {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}

describe('The check of a 파티 answer with no Plan', () => {
  it.each([
    ['no recruit', undefined],
    ["an activity's", { title: '배드민턴' }],
    ["a Global Event's", { title: '채용박람회', input: NEW_QUEST_ANSWER.input }],
  ])('keeps an answer with %s', (_kind, recruit) => {
    expect(isAnswerReply(noneWith(recruit))).toBe(true);
  });

  it.each([
    ['no title', { input: NEW_QUEST_ANSWER.input }],
    ['an input of another kind', { title: '배드민턴', input: QUESTS_ANSWER.input }],
  ])('refuses a recruit with %s', (_kind, recruit) => {
    expect(isAnswerReply(noneWith(recruit))).toBe(false);
  });
});

// Partitions: an activity's offer, a Global Event's, none. Expected values: the one cell's word, and what its press
// asks: the activity's words to the Assistant, or the new 파티's input recalculated as the main server gave it.
describe('The actions of a 파티 answer with no Plan', () => {
  it("tell the row its one 파티 모집하기, the main one, whose press asks the Assistant for the activity's new 파티", async () => {
    const row = toldRow();
    await render(
      <RowFourButtons
        act={row.act}
        busy={false}
        invitation={INVITATION}
        shown={shownOf(checked(noneWith({ title: '배드민턴' })))}
      />,
      { wrapper: Providers },
    );

    expect(row.told()).toMatchObject({ words: '파티 모집하기', disabled: false });
    expect(row.told()?.secondary).toBeUndefined();
    row.told()?.onPress();

    expect(mockAsk).toHaveBeenCalledWith('배드민턴 파티 모집하기');
  });

  it("recalculates a Global Event's new 파티 from the input the main server gave", async () => {
    const change = jest.fn<undefined, Parameters<ShownAnswer['change']>>();
    const input = NEW_QUEST_ANSWER.input;
    const answer = checked(noneWith({ title: '채용박람회', input }));
    const row = toldRow();
    await render(
      <RowFourButtons act={row.act} busy={false} invitation={INVITATION} shown={shownOf(answer, change)} />,
      {
        wrapper: Providers,
      },
    );

    row.told()?.onPress();

    const [alter] = change.mock.calls[0] ?? [];
    expect(alter?.(answer.input)).toEqual(input);
    expect(mockAsk).not.toHaveBeenCalled();
  });

  it('tell nothing when the main server offers nothing to recruit for', async () => {
    const row = toldRow();
    await render(
      <RowFourButtons act={row.act} busy={false} invitation={INVITATION} shown={shownOf(checked(noneWith()))} />,
      { wrapper: Providers },
    );

    expect(row.told()).toBeNull();
  });
});
