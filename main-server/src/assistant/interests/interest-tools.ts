/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { ConflictException } from '@nestjs/common';
import { z } from 'zod';
import { WORDS_MAX } from '../../interests/dto/interest.dto.js';
import { type InterestMatches, INTERESTS_MAX, type InterestsService } from '../../interests/interests.service.js';
import {
  type AnswerReply,
  EVENT_IDS_MAX,
  type LeftOutClass,
  type PlanInput,
  QUEST_IDS_MAX,
} from '../dto/answer.dto.js';
import { defineTool, noneFound, type Tool, type ToolContext } from '../feature.js';
import { leftOutNow } from '../free-time/left-out-classes.js';
import { outOfReach } from '../free-time/tool-parts.js';
import { koreaDate } from '../korea-time.js';
import { presentAnswer } from '../presented.js';

// Watched interests, for an app that draws answers (ADR 0009): the server reads the topics and tells the User when an
// event or a recruiting party that matches comes up.

const words = z
  .string()
  .trim()
  .min(1)
  .max(WORDS_MAX)
  .describe('The kind of event or party, in the User’s words, such as 채용 관련 행사 or 배드민턴.');

export function watchInterest(interests: InterestsService): Tool {
  return defineTool({
    description:
      "Keeps an interest the User wants to be told about: from now on, a campus event or a recruiting party that matches it is marked on the map, and the User is told when one comes up. Answers result 'watching' with the words kept and the topics they were read as, or result 'none' with the reason.",
    input: z.object({ words }),
    run: async ({ words: said }, { userId }) => {
      try {
        const kept = await interests.watch(userId, said);
        return { result: 'watching', words: kept.words, topics: kept.topics };
      } catch (error) {
        if (error instanceof ConflictException) {
          return noneFound(
            `The User already watches ${String(INTERESTS_MAX)} interests, the most kept. One must be removed first.`,
          );
        }
        throw error;
      }
    },
  });
}

export function unwatchInterest(interests: InterestsService): Tool {
  return defineTool({
    description:
      "Stops watching the User's interest of these words, or whose topic they are. Answers result 'removed' with the words of what was removed, or result 'none' with the reason.",
    input: z.object({ words }),
    run: async ({ words: said }, { userId }) => {
      const removed = await interests.unwatch(userId, said);
      if (removed.length === 0) {
        return noneFound('The User watches no interest of these words.');
      }
      return { result: 'removed', words: removed.join(', ') };
    },
  });
}

// What the tool reads: the matches, and the plans of an answer by ids, by the one path a press on an interest mark
// takes too (`POST /assistant/answers`, `PlanAnswersService.plan`), with the Classes the conversation leaves out.
type Matches = Pick<InterestsService, 'interestMatches'>;
type Plans = {
  plan: (
    askerId: string,
    input: PlanInput,
    at: { now: Date; location: ToolContext['context']['location']; skipped: LeftOutClass[] },
  ) => Promise<AnswerReply>;
};

const DAY_MS = 24 * 60 * 60 * 1000;
// Today and the week after it: the days a plan is made for.
const DAYS_LOOKED_AT = 8;

// The days an event is asked on within the week: from its start's day, today for one under way, as the app's mark asks
// it (`askOf`), to its end's day, so that an event over several days is asked again on the next day (PR 835's review).
function daysOf({ startsAt, endsAt }: InterestMatches['events'][number], now: Date): string[] {
  const first = Math.max(startsAt?.getTime() ?? 0, now.getTime());
  const lastDay = koreaDate(new Date(endsAt === null ? first : Math.max(endsAt.getTime() - 1, first)));
  const days: string[] = [];
  for (let at = first; days.length < DAYS_LOOKED_AT && koreaDate(new Date(at)) <= lastDay; at += DAY_MS) {
    days.push(koreaDate(new Date(at)));
  }
  return days;
}

const planned = (
  plans: Plans,
  input: PlanInput,
  { userId, now, context, presented }: ToolContext,
): Promise<AnswerReply> =>
  plans.plan(userId, input, { now, location: context.location, skipped: leftOutNow({ context, presented }) });

// An answer drawn, when it has a plan to draw.
function drawn(answer: AnswerReply, { presented }: ToolContext): boolean {
  if (answer.noPlan !== null || answer.plans.length === 0) {
    return false;
  }
  presentAnswer(presented, answer);
  return true;
}

// The events answer of the earliest day in reach with a matching event that can be drawn (PR 835's review: one the
// User cannot attend that day passes to the next day with matches), with how many matching events of later days within
// the week, and later than that, are not shown; only the count when none can be drawn.
async function eventsShown(
  plans: Plans,
  events: InterestMatches['events'],
  context: ToolContext,
): Promise<{ day: string; shown: number; onOtherDays: number; laterThanAWeek: number } | { laterThanAWeek: number }> {
  const daysByEvent = events.map((event) => daysOf(event, context.now).filter((day) => !outOfReach(day, context.now)));
  const laterThanAWeek = daysByEvent.filter((days) => days.length === 0).length;
  for (const day of [...new Set(daysByEvent.flat())].toSorted()) {
    const onDay = events.filter((_, index) => (daysByEvent[index] ?? []).includes(day)).map(({ id }) => id);
    const eventIds = onDay.slice(0, EVENT_IDS_MAX);
    // oxlint-disable-next-line no-await-in-loop -- the next day only when this one draws nothing
    const answer = await planned(plans, { kind: 'events', date: day, eventIds }, context);
    if (drawn(answer, context)) {
      const later = daysByEvent.filter((days, index) => {
        const one = events[index];
        return one !== undefined && !eventIds.includes(one.id) && days.some((other) => other > day);
      }).length;
      const rest = onDay.length - eventIds.length;
      return { day, shown: answer.plans.length, onOtherDays: later + rest, laterThanAWeek };
    }
  }
  return { laterThanAWeek };
}

// The Quests answer of the matching recruiting parties, the one "관심 파티 보여 줘" draws.
const partiesPlanned = (plans: Plans, questIds: readonly string[], context: ToolContext): Promise<AnswerReply> =>
  planned(plans, { kind: 'quests', globalEventId: null, questIds: questIds.slice(0, QUEST_IDS_MAX) }, context);

// The recruiting parties drawn, null when none can be.
async function partiesShown(
  plans: Plans,
  questIds: readonly string[],
  context: ToolContext,
): Promise<{ shown: number } | null> {
  const answer = await partiesPlanned(plans, questIds, context);
  return drawn(answer, context) ? { shown: answer.plans.length } : null;
}

// How many parties "관심 파티 보여 줘" would draw, planned and not drawn (PR 835's follow-up): those the User can reach
// in time, not every match.
async function partiesCounted(plans: Plans, questIds: readonly string[], context: ToolContext): Promise<number> {
  const answer = await partiesPlanned(plans, questIds, context);
  return answer.noPlan === null ? answer.plans.length : 0;
}

export function showInterestMatches(interests: Matches, plans: Plans): Tool {
  return defineTool({
    description:
      "Shows on the map what matches the User's interests, their hashtags and the interests they watch: the campus events of the earliest day with such events the User can attend, or the recruiting 파티 they can reach, as the app draws them when the User presses a mark of their interests. With both, the events are drawn and the 파티 counted (partiesNotShown), or the 파티 drawn when no event can be. Answers result 'shown' with events (day, shown, onOtherDays, laterThanAWeek), parties (shown) and partiesNotShown, or result 'none' with the reason.",
    input: z.object({
      what: z
        .enum(['events', 'parties', 'both'])
        .describe('events for 행사, parties for 파티 or 모임, both for everything.'),
    }),
    run: async ({ what }, context) => {
      const matches = await interests.interestMatches(context.userId);
      if (!matches.interested) {
        return noneFound(
          'The User has no hashtag and watches no interest. Offer to watch one, such as "채용 관련 행사 뜨면 알려 줘".',
        );
      }
      const events = what === 'parties' ? [] : matches.events;
      const questIds = what === 'events' ? [] : matches.questIds;
      if (events.length === 0 && questIds.length === 0) {
        return noneFound('Nothing matches the User’s interests now.');
      }
      const shownEvents = events.length === 0 ? null : await eventsShown(plans, events, context);
      const eventsDrawn = shownEvents !== null && 'day' in shownEvents ? shownEvents : null;
      // "both" draws one answer (PR 835's review): the app opens a second one only through a step, and two steps of
      // this tool would be judged as one itinerary. The parties are drawn when no event can be, else counted.
      const partiesDrawn = eventsDrawn === null && questIds.length > 0;
      const parties = partiesDrawn ? await partiesShown(plans, questIds, context) : null;
      const partiesNotShown =
        eventsDrawn !== null && questIds.length > 0 ? await partiesCounted(plans, questIds, context) : 0;
      if (eventsDrawn === null && parties === null) {
        return {
          ...noneFound('Nothing that matches the User’s interests can be attended or reached within a week.'),
          laterThanAWeek: shownEvents?.laterThanAWeek ?? 0,
        };
      }
      return {
        result: 'shown',
        ...(eventsDrawn === null ? {} : { events: eventsDrawn }),
        ...(parties === null ? {} : { parties }),
        ...(partiesNotShown > 0 ? { partiesNotShown } : {}),
      };
    },
  });
}

export function interestTools(interests: InterestsService, plans: Plans): Record<string, Tool> {
  return {
    watchInterest: watchInterest(interests),
    unwatchInterest: unwatchInterest(interests),
    showInterestMatches: showInterestMatches(interests, plans),
  };
}

// The rules of watched interests, a fragment of the chat's system prompt for an app that draws answers.
export const INTEREST_RULES = `The User can ask to be told when campus events or recruiting parties of a kind come up. The server reads what each one is about, marks the matches on the map, and tells the User of a new one.

- When the User asks to be told when events or recruiting parties of a kind come up ("채용 관련 행사 뜨면 알려 줘"), call watchInterest with the kind as the words, such as 채용 관련 행사.
- When the User asks to stop being told of a kind ("배드민턴 이제 그만 알려 줘"), call unwatchInterest with the kind as the words, such as 배드민턴.
- Only events and recruiting parties are watched. To be told later about a Friend (meeting or passing them) or about the shuttle, call refuse with not-watched-friend or not-watched-shuttle. For anything else, such as a free seat, say "지켜봐 드리는 것은 행사와 모집뿐이에요" and call no tool.
- When the words are too vague to match anything ("재밌는 거 뜨면 알려 줘"), ask which interest the User means, and call no tool.
- After watchInterest or unwatchInterest answers, say in one sentence what is watched now, or its reason when it answers none.
- When the User asks what there is that matches their interests, call showInterestMatches: with what events for events ("내 관심 행사 뭐 있어?"), parties for 파티 or 모임 ("관심사에 맞는 파티 보여 줘"), and both for everything ("내 관심사에 맞는 거 다 보여 줘"). The app draws what it answers: with both, the events, or the 파티 when no event can be shown. Your reply is one sentence: how many are shown and, for events, on which day; when events.onOtherDays or events.laterThanAWeek is more than 0, that there are more on other days; when partiesNotShown is more than 0, that there are that many 파티 too, which "관심 파티 보여 줘" shows. Only what it answers was drawn: name nothing it left out. Do not call planEvents, planQuests, searchGlobalEvents or searchRecruitingQuests for it.
- When showInterestMatches answers none because the User has no interest, say so in one sentence and offer to watch one, such as "관심사를 알려 주시면 지켜볼게요. 예: 채용 관련 행사". When nothing matches, or nothing can be attended or reached within a week, say so in one sentence.`;
