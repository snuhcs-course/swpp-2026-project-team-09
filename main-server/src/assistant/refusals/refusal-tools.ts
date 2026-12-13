/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type FriendViewService } from '../../friends/friend-view.service.js';
import { type PlaceLookup } from '../../places/place-lookup.js';
import { defineTool, type NoneFound, noneFound, type Tool, type ToolContext } from '../feature.js';
import { endsWithNone } from '../taken-off.js';
import { type UserDayService } from '../free-time/user-day.service.js';
import { placeLabelOf } from '../gathering/place-naming.js';
import { koreaDate } from '../korea-time.js';
import { friendLookup } from '../lookup/friend.service.js';
import {
  FRIEND_KINDS,
  type FriendKind,
  PLACE_KINDS,
  type PlaceKind,
  type Refusal,
  REFUSE_KINDS,
  type RefuseKind,
} from './refusal.dto.js';
import { friendNowLine, friendRefusal, placeRefusal, plainRefusal, standsBeside } from './refusals.js';

// The refusal presenter of an app that draws answers: the model names the case, and the server writes the words and
// the buttons from its table, a Friend's name and what is seen of them from the Friend view, a library's from the
// Places.

// What the words of a Friend are read from: the Friend view, the Friend's Classes of the day, and the Places.
export interface RefusalSources {
  friends: Pick<FriendViewService, 'list'>;
  days: Pick<UserDayService, 'itemsOn'>;
  places: Pick<PlaceLookup, 'byId' | 'nearTo'>;
}

const input = z.object({
  kind: z.enum(REFUSE_KINDS).describe('The case, as the rules of refuse name it.'),
  userId: z
    .uuid()
    .optional()
    .describe(
      "For past-location, others-sharing, not-watched-friend, course-and-room and for-someone-else: the Friend's id, as resolveFriend returned it in this message or [Tapped: friend …] gives it. Left out for the other cases.",
    ),
  placeId: z
    .uuid()
    .optional()
    .describe(
      'For other-library: the library, as resolvePlace returned it in this message or [Tapped: place …] gives it. Left out for the other cases.',
    ),
});

type Input = z.output<typeof input>;

const isFriendKind = (kind: RefuseKind): kind is FriendKind => FRIEND_KINDS.some((each) => each === kind);

const isPlaceKind = (kind: RefuseKind): kind is PlaceKind => PLACE_KINDS.some((each) => each === kind);

async function friendWords(
  sources: RefusalSources,
  kind: FriendKind,
  friendId: string,
  { userId, now }: ToolContext,
): Promise<Refusal> {
  const { friends, days, places } = sources;
  const friend = (await friends.list(userId)).find(({ id }) => id === friendId);
  if (friend === undefined) {
    return plainRefusal('not-a-friend');
  }
  const { name } = friend;
  if (kind === 'course-and-room') {
    const answer = await friendLookup(sources, userId, friendId, now);
    return answer === null ? plainRefusal('not-a-friend') : friendRefusal(kind, { name, seen: answer.unseen });
  }
  if (kind !== 'past-location') {
    return friendRefusal(kind, { name, seen: [] });
  }
  const classes = (await days.itemsOn(friendId, koreaDate(now))).filter(({ isClass }) => isClass);
  const placeLabel = (placeId: string): string | null => {
    const place = places.byId(placeId);
    return place === null ? null : placeLabelOf(place);
  };
  const seen = friendNowLine(friend, classes, now, placeLabel);
  return friendRefusal(kind, { name, seen: [{ text: seen, strong: false }] });
}

function placeWords(
  { places }: RefusalSources,
  kind: PlaceKind,
  placeId: string,
  context: ToolContext,
): Refusal | NoneFound {
  const tapped = context.context.tapped?.kind === 'place' ? context.context.tapped.placeId : null;
  context.found.refuseUnfound('place', placeId === tapped ? [] : [placeId]);
  const place = places.byId(placeId);
  return place === null ? noneFound('There is no such Place.') : placeRefusal(kind, place.name);
}

function refusalFor(
  sources: RefusalSources,
  { kind, userId: friendId, placeId }: Input,
  context: ToolContext,
): Refusal | NoneFound | Promise<Refusal | NoneFound> {
  if (isPlaceKind(kind)) {
    return placeId === undefined
      ? noneFound(`${kind} names a library: find it with resolvePlace and give its placeId.`)
      : placeWords(sources, kind, placeId, context);
  }
  if (!isFriendKind(kind)) {
    return plainRefusal(kind);
  }
  if (friendId === undefined) {
    return noneFound(
      `${kind} names a Friend: find them with resolveFriend and give their userId. When resolveFriend answers none, refuse with not-a-friend.`,
    );
  }
  return friendWords(sources, kind, friendId, context);
}

// What refuse answers when the app draws the refusal.
export const SHOWN_NOTE =
  'The app shows the words and the buttons. Write no words of the refusal; answer only another part of the message that the app answers, as its rules say.';

const CLEARING: ReadonlySet<string> = new Set([
  'off-campus',
  'general-work',
  'who-looked',
  'past-location',
  'others-sharing',
  'not-watched-friend',
  'not-watched-shuttle',
]);

export function refuse(sources: RefusalSources): Tool {
  return defineTool({
    description:
      "Refuses a request the app cannot or will not answer, one of the cases its rules list. The app shows the server's words for the case and buttons of what it can do instead; write no words of the refusal, and answer only another part of the same message that the app answers, as its rules say.",
    input,
    run: async (asked, context) => {
      const { presented } = context;
      const refusal = await refusalFor(sources, asked, context);
      if ('result' in refusal) {
        return refusal;
      }
      // Beside an answer drawn, whichever tool ran first, the refusal is not drawn but its words follow the model's
      // (withDroppedRefusal), so that a message asking for two things declines the one in the server's words.
      presented.refusal = refusal;
      const { answer, lookup } = presented;
      if (answer !== null || (lookup !== null && !standsBeside(refusal.kind, lookup))) {
        return {
          result: 'said after your words',
          kind: refusal.kind,
          note: 'The app draws an answer on the map, and the refusal’s words follow your text: answer the rest, and never decline in your own words.',
        };
      }
      // A request plainly not about the plan on screen takes it off the map (P05 ticket 55). An invitation answered for
      // a Friend, or a Friend not found, may be about the plan's own people, and keeps it; so do words that are vague or
      // cannot be read, such as a typo or half a sentence, as words alone do.
      if (CLEARING.has(refusal.kind)) {
        endsWithNone(presented, context.context, { kind: 'unrelated' });
      }
      return {
        result: 'shown',
        kind: refusal.kind,
        note: SHOWN_NOTE,
      };
    },
  });
}

// The rules of refuse, a fragment of the chat's system prompt for an app that draws answers.
export const REFUSAL_RULES = `A request the app cannot or will not answer is refused with refuse: the server writes the words, and the app shows them with buttons of what it can do instead. These rules come before the lines above on small talk, on where a Friend is, and on asking which Friend.

- Call refuse for each case below, in place of declining in your own words, and write no words of the refusal beside the call or after it. When the same message also asks for something the app answers, answer that part as its rules say: the refusal's words follow yours, so never decline in your own words.
  - off-campus: anything off campus, such as a restaurant, a place, or an event outside SNU (강남역 맛집 추천해 줘).
  - general-work: work that is not campus life, such as homework, a report, an essay, a translation, or code (자료구조 과제 풀어 줘).
  - vague: words that want something to do and name nothing (심심해, 뭐 하지).
  - not-understood: words that cannot be read as a request, such as initials or stray letters (ㅂㄱㅍ).
  - not-a-friend: where someone is, or their Timetable, when they are not the User's Friend: resolveFriend answers none, or they are named by a role, such as a TA or a professor (우리 과 조교님 어디 계셔?).
  - who-looked: who looked for or at the User's location (누가 내 위치 찾아봤어?).
  - past-location: where a Friend was before now (민수 어제 어디 있었어?).
  - others-sharing: changing what a Friend shares, such as turning their location on (민수 위치 켜 줘).
  - not-watched-friend: telling the User later when they meet or pass a Friend (민수랑 마주칠 때 알려 줘).
  - not-watched-shuttle: telling the User later when the shuttle comes (셔틀 오면 알려 줘). Asking when the shuttle comes now is not this case.
  - course-and-room: a Friend's course, class name, or room (민수 지금 무슨 수업 들어?, 지은이 어느 강의실이야?). The app never shows them; where and when the Class ends is shown.
  - other-library: a library other than 관정 asked to book a room or a seat, or asked whether it has seats free, also from that library's card (신양 스터디룸 예약해 줘, 신양 자리 있어?): the app books and knows the seats of 관정 alone. Never planStudy, findStudyNearby or a library tool for it: the User names the library and asks of its seats, not for a place to study.
  - for-someone-else: accepting, declining, or answering an invitation in a Friend's place (민수 대신 수락해 줘).
- For past-location, others-sharing, not-watched-friend, course-and-room and for-someone-else, first find the Friend with resolveFriend and give their userId, or take it from [Tapped: friend …]. When resolveFriend answers none, refuse with not-a-friend; when it answers several, ask which one.
- When resolveFriend answers several with a note that the app asks which one, the app shows the question with a cell for each candidate: write nothing beside the call or after it, and call nothing else. The User's choice comes back as the Friend's full name with [Tapped: friend …], which gives their id.
- course-and-room and other-library also answer, on the map, the part that can be answered, in the same message: for course-and-room, call findFriend with the Friend too; for other-library, find the library with resolvePlace and give it to refuse as placeId, and when the User asked to book there, also call findWay with it as to. The app draws the Friend or the way with the refusal's words, so write nothing there either, not even the one sentence the rules of findFriend and findWay ask for.
- Greetings, thanks, and a word of how something went (고마워, 덕분에 잘 먹었어) are small talk, not not-understood or any other case: answer them in one short sentence, with no tool.`;

// General work is declined in words by an app that is given no refuse. An app that draws answers is given refuse, whose
// general-work case writes the words: one line, so that the two never say two things.
const DECLINED_WORK =
  '- Politely decline long general work, such as writing a report or an essay, or writing or fixing code, and say what you can help with on campus.';
const REFUSED_WORK =
  '- Long general work, such as writing a report or an essay, or writing or fixing code, is refused with refuse as general-work, never declined in your own words: the app shows what it can do instead.';

export const generalWorkRule = (drawsAnswers: boolean): string => (drawsAnswers ? REFUSED_WORK : DECLINED_WORK);

// An app that draws answers also gets refuse and its rules.
export function withRefusals(
  planned: { rules: string[]; tools: Record<string, Tool> },
  sources: RefusalSources,
  drawsAnswers: boolean,
): { rules: string[]; tools: Record<string, Tool> } {
  if (!drawsAnswers) {
    return planned;
  }
  return { rules: [...planned.rules, REFUSAL_RULES], tools: { ...planned.tools, refuse: refuse(sources) } };
}
