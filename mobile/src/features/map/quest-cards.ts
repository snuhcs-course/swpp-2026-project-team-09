/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { Quest } from '@/api/types';
import { heldAlone, otherHolders, partyOf, positionOf, type QuestParty } from '@/features/quests/adapter';
import { shownWhileOn } from '@/features/quests/kept-step';
import { requestFlagOf, requestWords } from '@/features/quests/room-request-flag';
import { type CardView, cardId, line, type MapSources } from './adapter';
import { namedWords, type Shown, whenWhereWho } from './card-lines';
import { ROUTE_BUTTON } from './route-words';
import { shortTitle, withParticle } from './short-name';

// The map's cards of the User's Quests: a Party's, a Quest's and a class's (split from `adapter.ts`).

// A Party that others may join: its members and how to join, in the Quest's room. Its size is the 파티's, Holders over
// the Quest's capacity, as the room shows it (P06 ticket 30).
function openPartyCard(
  quest: Pick<Quest, 'id' | 'holders' | 'capacity' | 'takenAlone' | 'bookedRoom'>,
  party: QuestParty,
  shown: Shown,
): Omit<CardView, 'id' | 'position'> {
  return {
    kind: 'party',
    mark: { type: 'place', place: 'party' },
    marker: {
      name: `파티 · ${party.title}`,
      short: shortTitle(party.title),
      count: party.memberCount,
      minutesOld: null,
    },
    subLabel: `파티 · ${String(quest.holders.length)}/${String(quest.capacity)}명`,
    title: party.title,
    lines: whenWhereWho(quest, shown),
    primary: { label: '파티 열기', action: 'room', questId: quest.id },
    secondary: null,
    detail: { action: 'post', questId: quest.id },
  };
}

// A Party that others may join shows its members and how to join. A closed Party and a Shared Quest that is no
// Party's show when and where, and the way there; the frames word both as a "비공개 파티" and draw both as a Party. A
// Quest the User holds alone is worded and drawn as a Quest, and one taken alone with "여기로" is never called a 파티.
function partyCard(
  quest: Quest,
  party: QuestParty | null,
  others: string,
  { now, meId }: { now: Date; meId: string },
): Omit<CardView, 'id' | 'position'> {
  const subQuest = shownWhileOn(quest, party !== null);
  const shown = {
    start: subQuest?.startsAt ?? null,
    end: subQuest?.endsAt ?? null,
    label: subQuest?.place?.label ?? '',
    now,
    meId,
  };
  if (party !== null && quest.joinPolicy !== 'closed') {
    return openPartyCard(quest, party, shown);
  }
  const alone = party === null && others === '';
  // Worded as the Quest list words the same Quest, by its own Join Policy: "공개 파티 · 4명", or "비공개 파티" with
  // whom the User holds it.
  const kindWords =
    quest.joinPolicy === 'closed'
      ? `비공개 파티${others === '' ? '' : ` · ${withParticle(others)}`}`
      : `공개 파티 · ${quest.holders.length}명`;
  const title = party?.title ?? quest.title;
  return {
    kind: party === null ? 'shared-quest' : 'party',
    mark: { type: 'place', place: alone ? 'quest' : 'party' },
    marker: { name: `${alone ? '퀘스트' : '파티'} · ${title}`, short: shortTitle(title), count: 0, minutesOld: null },
    subLabel: heldAlone(quest) ? '퀘스트' : kindWords,
    title,
    lines: [
      ...whenWhereWho(quest, shown),
      ...(party === null && !alone ? [line('info', '활성화에 참여하면 서로 위치가 공유돼요')] : []),
    ],
    primary: { label: ROUTE_BUTTON, action: 'route' },
    secondary: null,
    ...(alone ? {} : { detail: { action: 'room', questId: quest.id } as const }),
  };
}

// The Place a Quest's shown part names, for the way there; none for words alone.
function placeOf(shown: ReturnType<typeof shownWhileOn>): { placeId?: string } {
  const placeId = shown?.place?.placeId ?? null;
  return placeId === null ? {} : { placeId };
}

// A Party is where and when its Quest is, and the User reads only the Quests the User holds. So what stands on the
// map is the User's own Quests with a place; a listed Party of others has no place to stand on.
export function questCards({ quests, myParty, parties, meId, now }: MapSources): CardView[] {
  return quests.flatMap((quest): CardView[] => {
    const party = partyOf(quest, myParty, parties);
    const shown = shownWhileOn(quest, party !== null);
    const position = positionOf(shown);
    if (quest.classQuest || position === null) {
      return [];
    }
    const card = partyCard(quest, party, otherHolders(quest, meId), { now, meId });
    const request = requestFlagOf(quest, shown?.startsAt ?? null, now);
    if (request !== null) {
      const marker = { ...card.marker, name: `${requestWords(request)} · ${request.state}` };
      return [{ id: cardId.quest(quest.id), ...card, marker, request, position, ...placeOf(shown) }];
    }
    return [{ id: cardId.quest(quest.id), ...card, position, ...placeOf(shown) }];
  });
}

// A class of the User's Timetable, as the Quest list has it (P06-177): its building marked by the list's round for a
// class, the grey clock; when and where, and the way there.
function classCard(
  quest: Quest,
  subQuest: ReturnType<typeof shownWhileOn>,
  { now, meId }: { now: Date; meId: string },
): Omit<CardView, 'id' | 'position'> {
  const shown = {
    start: subQuest?.startsAt ?? null,
    end: subQuest?.endsAt ?? null,
    label: subQuest?.place?.label ?? '',
    now,
    meId,
  };
  return {
    kind: 'class',
    mark: { type: 'place', place: 'class' },
    marker: { name: `강의 · ${quest.title}`, short: shortTitle(quest.title), count: 0, minutesOld: null },
    subLabel: '강의',
    title: quest.title,
    lines: [...whenWhereWho(quest, shown), ...classmatesLine(quest)],
    primary: { label: ROUTE_BUTTON, action: 'route' },
    secondary: null,
  };
}

// The User's Friends who take the same class, as the main server finds them; none from a main server before it.
function classmatesLine({ classmates = [] }: Quest): { icon: 'users'; text: string }[] {
  const names = classmates.map(({ name }) => name);
  return names.length === 0 ? [] : [{ icon: 'users', text: `${withParticle(namedWords(names))} 같이 들어요` }];
}

// The classes of the User's Timetable that have a place, each at its building.
export function classCards({ quests, meId, now }: MapSources): CardView[] {
  return quests.flatMap((quest): CardView[] => {
    const shown = shownWhileOn(quest, false);
    const position = positionOf(shown);
    if (!quest.classQuest || position === null) {
      return [];
    }
    return [{ id: cardId.class(quest.id), ...classCard(quest, shown, { now, meId }), position, ...placeOf(shown) }];
  });
}
