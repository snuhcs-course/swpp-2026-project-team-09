/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { EVENT_IDS_MAX, type EventsInput, type Plan } from '../dto/answer.dto.js';
import { defineTool, noneFound, type Tool } from '../feature.js';
import { presentAnswer } from '../presented.js';
import { clockOf, type DayItem } from '../free-time/free-time.js';
import { skipFor, skipParameters } from '../free-time/left-out-classes.js';
import { dateInput } from '../free-time/tool-parts.js';
import { dayOutOfReach } from '../recalculation-reach.js';
import { outOfReachDay } from '../taken-off.js';
import { overToday } from '../over-today.js';
import { askOffer, type PastAsk } from '../past-time.js';
import { othersText } from '../others-text.js';
import { type EventsPlanService } from './events-plan.service.js';

// The Global Events of a day planned on the map, for an app that draws them (ADR 0009): the server decides which the
// User can attend and how, the model passes the day and writes one sentence. Coordinates, ids of Places, course names,
// and rooms stay here.

// What the reply offers when every event of today has ended: tomorrow's events, as a meal over for today offers
// tomorrow's meal.
const EVENTS_ASK: PastAsk = {
  named: '행사',
  question: '내일로 볼까요?',
  offers: [askOffer('내일로', '내일 행사 보여 줘')],
};

const clock = (time: string | null): string | null => (time === null ? null : time.slice(11, 16));

// What the model is told of a plan, in words and minutes, with no coordinates, course names, or rooms: a clash by the
// time of the item and whether it is a Class.
function planWords({ title, place, startAt, togetherMinutes, parts }: Plan, clash: DayItem | null): object {
  return {
    title: othersText('globalEvent.title', title),
    place: othersText('globalEvent.place', place.label),
    arrive: clock(startAt),
    stayMinutes: togetherMinutes,
    leaveBy: clock(parts[0]?.leaveBy ?? null),
    clash: clash === null ? null : { at: clockOf(clash.start), with: clash.isClass ? 'Class' : 'Quest' },
  };
}

const input = z.object({
  date: dateInput,
  eventIds: z
    .array(z.uuid())
    .max(EVENT_IDS_MAX)
    .optional()
    .describe(
      'Only these Global Events, as searchGlobalEvents returned them in this message, when the User asked for a kind of event; none when the search found none that fit, so that the app shows that none does. Left out for every event of the day.',
    ),
  ...skipParameters,
});

export function planEvents(plans: EventsPlanService): Tool {
  return defineTool({
    description:
      "Plans the campus events (Global Events) of a day the User can attend between their Classes and Quests, from today to a week ahead. The server decides when they arrive, how long they can stay, and when they must leave, soonest first, those that run over several days, such as an exhibition, after the events of the day, and those that clash with a Class last, and the app draws the plans on the map. Answers result 'planned' with the plans in order, each with its title, place, arrive, stayMinutes, leaveBy, and clash, or result 'none' with the reason.",
    input,
    run: async (args, { userId, now, context, found, presented }) => {
      const { date, eventIds } = args;
      if (dayOutOfReach(date, eventIds !== undefined, now)) {
        return outOfReachDay(date, { presented, context }, { kind: 'events' });
      }
      found.refuseUnfound('globalEvent', eventIds ?? []);
      const skip = await skipFor(plans.classesOn, { userId, date, context, presented }, args);
      if ('result' in skip) {
        return skip;
      }
      const planInput: EventsInput = { kind: 'events', date, eventIds: eventIds ?? null };
      const at = { now, location: context.location, skipped: skip.skipped };
      const { answer, planning, overToday: over } = await plans.planned(userId, planInput, at);
      presentAnswer(presented, answer);
      if (answer.noPlan !== null && over) {
        return { ...overToday(presented, planInput, context, { ask: EVENTS_ASK, named: false }), ...skip.said };
      }
      if (answer.noPlan !== null) {
        return {
          ...noneFound('No event of that day can be attended between the User’s Classes and Quests.'),
          ...skip.said,
        };
      }
      return {
        result: 'planned',
        plans: answer.plans.map((plan, index) => planWords(plan, planning.plans[index]?.clash ?? null)),
        ...skip.said,
      };
    },
  });
}

// The rules of the events of a day planned on the map, a fragment of the chat's system prompt for an app that draws
// them. They state each rule by what it means. An app that also draws 파티 and meets (`framed`) shows no event as a
// card, so its rules name no card's tool, and an event of a kind is found by the search rules of the chat's prompt.
const KIND_SEARCHED =
  'first call searchGlobalEvents for that day with words of the kind, pick the candidates that fit, and call planEvents with the day and their ids as eventIds';
const KIND_FRAMED =
  'find them with searchGlobalEvents as the rules above say, and call planEvents with the day and their ids as eventIds';
const NOT_CARDS = 'Do not show the events with showGlobalEvents or showOnMap: the app already draws them.';
const NOT_FRAMED = 'Do not call showOnMap for them: the app already draws them.';
const ONE_SENTENCE = `Your reply is one sentence about the first plan only, such as "채용박람회에 13:54에 도착해서 78분 볼 수 있어요." ${NOT_CARDS}`;
// An app that lists them says their words by the rule of every listed answer (`LISTED_ANSWER_RULE`).
const LISTED = `Your words are as the rule of the words over a list says, such as "18:00 AI 커리어 설명회가 가장 가까워요." ${NOT_FRAMED}`;

export const eventRules = (
  framed: boolean,
): string => `The events of a day are planned on the map: the server decides which the User can attend between their Classes and Quests, when they arrive, how long they stay, and when they leave, and the app draws the plans.

- When the User asks what is on or worth seeing today or on a day (오늘 볼 만한 거 있어?, 내일 뭐 해?), call planEvents with the day (today when they name none).
- When they ask for a kind of event (공연 있어?, 채용 행사 갈 만한 거), ${framed ? KIND_FRAMED : KIND_SEARCHED}.
- The app draws the plans and writes their times, ways, and minutes itself, the first one first. ${framed ? LISTED : ONE_SENTENCE}
- When planEvents answers none, say plainly that there is no event the User can attend that day.`;

export const EVENT_RULES = eventRules(false);
