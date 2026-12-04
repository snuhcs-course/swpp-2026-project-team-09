/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-01  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { QuestBoard } from '../../generated/prisma/client.js';
import { defineTool, noneFound, type Tool, type ToolContext } from '../feature.js';
import { originOf } from '../gathering/gathering.js';
import { offerPicks, PICK_NOTE, PICK_PLACE } from '../tools/pick-offers.js';
import { koreaTime } from '../korea-time.js';
import { othersText } from '../others-text.js';
import { type AskedInterval, fittingCandidates } from './candidates.js';
import {
  byStart,
  clockOf,
  type DayItem,
  endOfDay,
  freeTimeOf,
  type FreeInterval,
  onDay,
  startOfDay,
} from './free-time.js';
import { type FreeTimeServices } from './free-time-services.js';
import { type FreeFriendsCard, withFreeFriendsCard } from '../gathering/free-friends-card.js';
import { findFreeFriends, findMealRestaurants } from './meal-tools.js';
import { showRestaurants } from './restaurant-card.js';
import {
  CLOCK_TIME,
  clockTime,
  dateInput,
  departurePlaceInput,
  departureTimeInput,
  itemKind,
  itemName,
  leaveByInput,
  neededOf,
  noDay,
  outOfReach,
  asksBefore,
  unseenDeparture,
} from './tool-parts.js';
import { cardKey, type JudgedCandidate } from './travel-boxes.js';
import { UserDayService } from './user-day.service.js';

// The 공강 tools, apart from the chat's own (ADR 0009): the server computes Free Time, fit and Travel Time and decides
// which candidates appear, and the model passes the User's words or ids it was given. Rooms, Places, coordinates and
// the reason anyone is busy stay here.

// The items of a day as getMyDay gives them, each with what it is.
export function dayItemsAnswer(items: readonly DayItem[]): object[] {
  return items.toSorted(byStart).map((item) => ({
    id: item.id,
    name: itemName(item),
    kind: itemKind(item),
    start: clockOf(item.start),
    end: clockOf(item.end),
  }));
}

function getMyDay(days: UserDayService): Tool {
  return defineTool({
    description:
      "Answers the User's items of a day from today to a week ahead, their Classes and the timed Sub Quests of the Quests they hold: each with its id, name, kind (class, or quest for a Quest, which is never a 수업), start and end in Korean time. Give the ids to findFreeTimeEvents. Use it to find the Classes the User named, or to learn that they have none that day. When findDay is among your tools, never use getMyDay to tell the User their day or their Free Time: findDay draws it.",
    input: z.object({ date: dateInput }),
    run: async ({ date }, { userId, now }) => {
      if (outOfReach(date, now)) {
        return noDay(date);
      }
      const items = await days.itemsOn(userId, date);
      return {
        result: 'found',
        items: dayItemsAnswer(items),
      };
    },
  });
}

const edge = z
  .union([z.uuid(), clockTime, z.enum(['now', 'end'])])
  .describe('An item id getMyDay returned, a clock time as HH:MM, now, or end for the end of the day.');

const input = z.object({
  date: dateInput,
  from: edge,
  to: edge,
  board: z
    .enum(QuestBoard)
    .optional()
    .describe(
      'Only the 파티 of one Board: meal (식사), career (커리어), hobby (취미) or show (공연·전시). Global Events have no Board and stay.',
    ),
  departurePlace: departurePlaceInput,
  departureTime: departureTimeInput,
  leaveBy: leaveByInput,
});

// Where a stretch of the day asked for starts or ends, or null for an id that is no item of that day.
function timeOf(
  bound: string,
  { date, items, now }: { date: string; items: readonly DayItem[]; now: Date },
  ofItem: (item: DayItem) => Date,
): Date | null {
  if (bound === 'now') {
    return now > startOfDay(date) ? now : startOfDay(date);
  }
  if (bound === 'end') {
    return endOfDay(date);
  }
  if (CLOCK_TIME.test(bound)) {
    return onDay(date, bound);
  }
  const item = items.find(({ id }) => id === bound);
  return item === undefined ? null : ofItem(item);
}

function askedParts(free: readonly FreeInterval[], from: Date, to: Date): AskedInterval[] {
  return free.flatMap((interval) => {
    const askedStart = interval.start > from ? interval.start : from;
    const askedEnd = interval.end < to ? interval.end : to;
    return askedStart < askedEnd ? [{ ...interval, askedStart, askedEnd }] : [];
  });
}

function candidateAnswer({ kind, id, title, start, end, box }: JudgedCandidate): object {
  const { travel = null, ...after } = box;
  return {
    kind,
    id,
    title: othersText(`${kind}.title`, title),
    start: koreaTime(start),
    end: end === null ? null : koreaTime(end),
    travel,
    ...after,
  };
}

export function gapAnswer({ askedStart, askedEnd, previous, next }: AskedInterval, date: string): object {
  return {
    start: clockOf(askedStart),
    end: askedEnd >= endOfDay(date) ? '24:00' : clockOf(askedEnd),
    before: previous === null ? null : itemName(previous),
    beforeKind: previous === null ? null : itemKind(previous),
    after: next === null ? null : itemName(next),
    afterKind: next === null ? null : itemKind(next),
  };
}

const FOUND_SHOWN =
  'Show the candidates with showQuests and showGlobalEvents. Their cards show the way there and when to leave.';
// An app that draws events and 파티 (`framed`) plans them on the map.
const FOUND_PLANNED =
  'Plan the 파티 with planQuests and the Global Events with planEvents, by their ids. The app draws the way there and when to leave.';

// Where a gap whose item before has no Place is counted from, as the meal counts (`originOf`): the position's Place on
// campus for a gap from now, else the next item's Place (P05 ticket 110). Null when there is none, and then the User is
// asked where they leave from.
function countedFrom(
  parts: readonly AskedInterval[],
  { now, context }: Pick<ToolContext, 'now' | 'context'>,
  places: FreeTimeServices['places'],
): { placeId: string; from: 'location' | 'next' } | null {
  const part = parts.find(({ previous }) => previous !== null && previous.placeId === null);
  if (part === undefined) {
    return null;
  }
  const locationPlaceId = context.location === null ? null : (places.at(context.location)?.place.id ?? null);
  const origin = originOf({ locationPlaceId, ownQuests: true }, part, now);
  if (origin !== null) {
    return { placeId: origin.placeId, from: 'location' };
  }
  const nextPlaceId = part.next?.placeId ?? null;
  return nextPlaceId === null ? null : { placeId: nextPlaceId, from: 'next' };
}

function findFreeTimeEvents({ days, ...services }: FreeTimeServices, framed: boolean): Tool {
  return defineTool({
    description: `Finds the gap or gaps of the User's day between from and to, and every recruiting 파티 and published Global Event the User can reach in them and still leave in time, soonest first. Answers result 'found' with the gaps (start, end, and the names and kinds of the items before and after: class, or quest for a Quest, which is never a 수업) and the candidates with their total; or result 'needs' with the side (before or after) and the item without a Place, for which ask the User and call again with departurePlace or leaveBy; or result 'none' with the reason. When the item before a gap has no Place, it counts from where the User is on campus, else from the next item's Place, and gives countedFrom: say in a clause where it counted from, such as "302동(다음 수업)에서 출발한다고 보고". ${framed ? FOUND_PLANNED : FOUND_SHOWN}`,
    input,
    run: async (conditions, context) => {
      const { userId, now, found, judged } = context;
      const { date, from, to, board, departureTime, leaveBy } = conditions;
      if (outOfReach(date, now)) {
        return noDay(date);
      }
      found.refuseUnfound('place', unseenDeparture(conditions.departurePlace, context.context));
      const items = await days.itemsOn(userId, date);
      const start = timeOf(from, { date, items, now }, (item) => item.end);
      const end = timeOf(to, { date, items, now }, (item) => item.start);
      if (start === null || end === null) {
        return noneFound('No item of that day has this id. Call getMyDay for the ids of that day.');
      }
      const parts = askedParts(freeTimeOf(items, date, now), start, end);
      const counted = conditions.departurePlace === undefined ? countedFrom(parts, context, services.places) : null;
      const departurePlace = conditions.departurePlace ?? counted?.placeId;
      const needed = neededOf(parts, { departurePlace, leaveBy });
      if (needed !== null) {
        // Asked where they leave from: 지도에서 고르기 under the question, never a bare sentence.
        const picked = asksBefore(needed) && (await offerPicks(context, () => Promise.resolve([PICK_PLACE])));
        return picked ? { ...needed, note: PICK_NOTE } : needed;
      }
      const clockEnd = CLOCK_TIME.test(to) ? to : null;
      const search = { date, clockEnd, board, departurePlace, departureTime, leaveBy };
      const candidates = await fittingCandidates(services, { userId, now }, parts, search);
      for (const candidate of candidates) {
        found.add(candidate.kind, [candidate.id]);
        judged.set(cardKey(candidate.kind, candidate.id), candidate);
      }
      return {
        result: 'found',
        gaps: parts.map((part) => gapAnswer(part, date)),
        total: candidates.length,
        candidates: candidates.map((candidate) => candidateAnswer(candidate)),
        ...(counted === null
          ? {}
          : { countedFrom: { place: services.places.byId(counted.placeId)?.name ?? null, from: counted.from } }),
      };
    },
  });
}

interface FreeTimeTools {
  getMyDay: Tool;
  findFreeTimeEvents: Tool;
  findFreeFriends: Tool;
  findMealRestaurants: Tool;
  showRestaurants: Tool;
}

// `framed`: the app draws events and 파티 on the map, so findFreeTimeEvents's candidates are planned there.
// `card`: for an app that draws answers, the time card findFreeFriends shows beside its words (P05 ticket 113).
export function freeTimeTools(services: FreeTimeServices, framed = false, card?: FreeFriendsCard): FreeTimeTools {
  return {
    getMyDay: getMyDay(services.days),
    findFreeTimeEvents: findFreeTimeEvents(services, framed),
    findFreeFriends: withFreeFriendsCard(findFreeFriends(services), card),
    findMealRestaurants: findMealRestaurants(services),
    showRestaurants: showRestaurants(),
  };
}
