/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import type { Plan } from '@/api/assistant-types';
import { apiClient } from '@/api/client';
import { QUESTS_ANSWER } from '@/api/mock/data/quests-answer';
import type { ShownRecruitingQuest } from '@/api/quest-parts-types';
import { Button, ToastProvider } from '@/design-system';
import type { PlanInvitation } from '@/features/assistant/use-plan-invitation';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import type { Chat } from '@/features/assistant/use-chat';
import type { ProposalActions } from '@/screens/main/chat-cards';
import type { CardView } from '@/features/map/adapter';
import type { PostView } from '@/features/party/posts';
import { JoinInPlace } from '@/screens/main/answer/join-in-place';
import { RowFourButtons } from '@/screens/main/answer/row-four-buttons';
import { WithToldRow } from './support/told-row';
import { useCardActions } from '@/screens/main/chat-card-actions';
import { ChatQuestCards } from '@/screens/main/chat-quest-cards';
import { Card } from '@/screens/main/card';
import { useMapJoin } from '@/screens/main/map-join';
import { FindTab } from '@/screens/party/find-tab';
import { PostScreen } from '@/screens/party/post-screen';
import type { PartyActions } from '@/screens/party/use-party-actions';
import { NO_ANSWER } from './support/no-answer';
import { freshWrapper, settle } from './support/queries';

// Joining a 파티 from each of its buttons (2026-11-30): a press opens the join confirmation at once, and confirming
// joins in place with `join(post, true)`, the button then saying what was done; no screen opens. The main server and
// the joining itself are stand-ins. Partitions: the answer's Plan, the party scene, 찾기's 모집글, the map's card of a
// recruiting 파티, the 모집글 screen, and the chat's Quest card. Expected values: the decision's words.

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    navigate: jest.fn(),
    dismissTo: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canDismiss: (): boolean => false,
    canGoBack: (): boolean => true,
  },
  useIsFocused: (): boolean => true,
}));

// The map card's Friend lines are not drawn: no card here is a Friend's.
jest.mock('@/features/assistant/use-tap-answer', () => ({
  ...jest.requireActual<object>('@/features/assistant/use-tap-answer'),
  useFriendFacts: (): null => null,
}));

const mockJoin = jest.fn<Promise<boolean>, [PostView, boolean?]>();
jest.mock('@/screens/party/use-party-actions', () => ({
  ...jest.requireActual<object>('@/screens/party/use-party-actions'),
  usePartyActions: (): PartyActions => ({ join: mockJoin, withdraw: jest.fn(), accept: jest.fn(), decline: jest.fn() }),
}));

const PARTY: ShownRecruitingQuest = {
  id: '9a7e0c1d-0000-4f00-8000-0000000c0001',
  title: '버들골 저녁 러닝 크루',
  globalEvent: null,
  leader: { id: '6d1c3f5e-5555-4a5b-8c9d-000000000005', name: '최유나', department: '디자인학부' },
  holderCount: 3,
  capacity: 8,
  joinPolicy: 'open',
  board: 'hobby',
  description: '수업 끝나고 버들골 한 바퀴 가볍게 뛰어요!',
  createdAt: '2026-10-06T03:30:00.000Z',
  nextSubQuest: {
    id: '9a7e0c1d-0000-4f00-8000-0000000c0011',
    title: '러닝',
    startsAt: '2026-10-06T10:30:00.000Z',
    endsAt: null,
    place: { placeId: null, label: '버들골 (100동) 입구', latitude: 37.4598, longitude: 126.9521 },
  },
  faces: [],
};

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-10-06T03:00:00.000Z') });
  jest.clearAllMocks();
  mockJoin.mockReset().mockResolvedValue(true);
  jest.spyOn(apiClient, 'listQuests').mockResolvedValue([]);
  jest.spyOn(apiClient, 'listFriends').mockResolvedValue([]);
  jest.spyOn(apiClient, 'listMyJoinRequests').mockResolvedValue([]);
  jest.spyOn(apiClient, 'listQuestRemovals').mockResolvedValue([]);
  jest.spyOn(apiClient, 'listRecruitingQuests').mockResolvedValue([PARTY]);
  jest.spyOn(apiClient, 'listClasses').mockResolvedValue([]);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function shown(element: ReactElement): Promise<void> {
  const Wrapper = freshWrapper();
  await render(
    <Wrapper>
      <ToastProvider>{element}</ToastProvider>
    </Wrapper>,
  );
  await settle();
}

// Presses the 파티's join button, then the confirmation's, and checks that it joined in place.
async function joinsInPlace(press: () => ReturnType<typeof screen.getByRole>): Promise<void> {
  await fireEvent.press(press());
  await settle();
  const sheet = within(screen.getByLabelText('참여 확인'));
  expect(sheet.getByText(`‘${PARTY.title}’에 참여할까요?`)).toBeVisible();
  expect(mockJoin).not.toHaveBeenCalled();

  await fireEvent.press(sheet.getByRole('button', { name: '참여하기' }));
  await settle();

  expect(mockJoin).toHaveBeenCalledWith(expect.objectContaining({ questId: PARTY.id }), true);
  for (const go of [router.push, router.navigate, router.dismissTo, router.replace, router.back]) {
    expect(go).not.toHaveBeenCalled();
  }
}

function joinButton(): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('button', { name: '참여하기' });
}

function MapCard({ card }: { card: Pick<CardView, 'primary'> }): ReactElement {
  const join = useMapJoin();
  const { primary } = join.cardOf(card);
  return (
    <>
      <Button
        disabled={primary?.action === 'join' && primary.done === true}
        onPress={() => {
          if (primary?.action === 'join') {
            join.ask(primary.questId);
          }
        }}
      >
        {primary?.label ?? ''}
      </Button>
      {join.sheet}
    </>
  );
}

// The map's card itself, as the map draws a recruiting 파티's.
function WholeMapCard(): ReactElement {
  const join = useMapJoin();
  const card: CardView = {
    id: `party:${PARTY.id}`,
    kind: 'party',
    mark: { type: 'place', place: 'party' },
    marker: { name: PARTY.title, short: PARTY.title, count: 3, minutesOld: null },
    subLabel: '파티 · 3/8명',
    title: PARTY.title,
    lines: [],
    primary: { label: '참여하기', action: 'join', questId: PARTY.id },
    secondary: null,
    position: { latitude: 37.4598, longitude: 126.9521 },
  };
  return (
    <>
      <Card
        card={join.cardOf(card)}
        onClose={nothing}
        onPrimary={() => {
          join.ask(PARTY.id);
        }}
      />
      {join.sheet}
    </>
  );
}

function nothing(): void {
  // A stub's action does nothing.
}

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the Quest cards read none of the chat
const CHAT = { outcomes: new Map(), rooms: new Map(), bubbles: [] } as unknown as Chat;
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the Quest cards read no Proposal
const PROPOSALS = {} as ProposalActions;

function ChatCards(): ReactElement {
  const { actions, sheets } = useCardActions(CHAT, {
    openEvent: nothing,
    openQuestPost: nothing,
    openPartyForm: nothing,
    proposals: PROPOSALS,
  });
  return (
    <>
      <ChatQuestCards actions={actions.quests} cards={[{ kind: 'quest', quest: PARTY }]} />
      {sheets}
    </>
  );
}

function answerWith(plan: Plan): ShownAnswer {
  const answer = { ...QUESTS_ANSWER, plans: [plan], dropped: [] };
  return { ...NO_ANSWER, source: answer, answer, plan };
}

const INVITATION: PlanInvitation = {
  sending: false,
  made: null,
  standings: new Map(),
  invite: nothing,
  again: nothing,
  dropping: false,
  change: nothing,
  changing: false,
  changed: null,
  refused: null,
  leave: nothing,
  left: null,
};

describe('joining a 파티 from the answer', () => {
  it("from the answer's Plan asks and joins in place, not opening its post", async () => {
    const [plan] = QUESTS_ANSWER.plans;
    if (plan === undefined) {
      throw new Error('The stored answer has no Plan');
    }
    // Its 참여하기 stands in the row over the input (P05 ticket 116).
    await shown(
      <WithToldRow
        card={(act) => (
          <RowFourButtons
            act={act}
            busy={false}
            invitation={INVITATION}
            shown={answerWith({ ...plan, quest: PARTY })}
          />
        )}
      />,
    );

    await joinsInPlace(joinButton);

    expect(screen.getByRole('button', { name: '참여했어요' })).toBeDisabled();
  });

  it('from the party scene asks and joins in place', async () => {
    await shown(<JoinInPlace quest={PARTY} />);

    await joinsInPlace(joinButton);

    expect(screen.getByRole('button', { name: '참여했어요' })).toBeDisabled();
  });

  it("from the chat's Quest card asks and joins in place", async () => {
    await shown(<ChatCards />);

    await joinsInPlace(joinButton);

    expect(screen.getByRole('button', { name: '참여했어요' })).toBeDisabled();
  });
});

describe('joining a 파티 from 찾기, the map and the 모집글', () => {
  it("from 찾기's 모집글 asks and joins in place, leaving the User on 찾기", async () => {
    jest.spyOn(apiClient, 'listHiddenPosts').mockResolvedValue([]);
    await shown(<FindTab search={null} />);
    await fireEvent.press(screen.getByTestId(`post-${PARTY.id}`));
    await settle();

    await joinsInPlace(() => within(screen.getByLabelText('파티 모집글')).getByRole('button', { name: '참여하기' }));

    expect(screen.getByTestId('find-list')).toBeVisible();
  });

  it("from the map's card of a recruiting 파티 asks and joins in place, not opening its post", async () => {
    await shown(<MapCard card={{ primary: { label: '참여하기', action: 'join', questId: PARTY.id } }} />);

    await joinsInPlace(joinButton);

    expect(screen.getByRole('button', { name: '참여했어요' })).toBeDisabled();
  });

  // The card button survey of 2026-12-01: the map card's 참여하기 showed nothing while the join was on its way.
  it("shows the map's card's 참여하기 as busy while the join is on its way", async () => {
    mockJoin.mockReturnValue(
      new Promise<boolean>(() => {
        // The join stays on its way.
      }),
    );
    await shown(<WholeMapCard />);

    await fireEvent.press(joinButton());
    await settle();
    await fireEvent.press(within(screen.getByLabelText('참여 확인')).getByRole('button', { name: '참여하기' }));
    await settle();

    expect(screen.getByRole('button', { busy: true })).toBeDisabled();
  });

  it('from the 모집글 screen asks and joins in place, staying on it', async () => {
    await shown(<PostScreen questId={PARTY.id} />);

    await joinsInPlace(joinButton);

    expect(screen.getByRole('button', { name: '참여했어요' })).toBeDisabled();
  });
});
