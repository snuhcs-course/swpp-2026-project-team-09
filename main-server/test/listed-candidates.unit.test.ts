/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerReply, type MapScene } from '../src/assistant/dto/answer.dto.js';
import { eventAnswer } from '../src/assistant/events/event-answer.js';
import { fitEvents } from '../src/assistant/events/event-fit.js';
import { onDay } from '../src/assistant/free-time/free-time.js';
import { questAnswer } from '../src/assistant/recruiting/quest-answer.js';
import { type DayQuest, fitQuests } from '../src/assistant/recruiting/quest-fit.js';
import { type RecruitingQuestDto } from '../src/quests/dto/quest.dto.js';
import { DATE, events, id, myDay, NOW, placeOf, readExample, travel } from './events-example.js';

// An answer of events or of 파티 sends its candidates in each Plan's scene as a study answer does: every other Plan's
// place, numbered as the list numbers it, with the Plan's id, so that two events at one building stay apart, and the
// pick numbered too. The app's numbered marks, a press on a mark and the recalculation then go through the shared path.

beforeAll(() => readExample());

type Place = MapScene['places'][number];

const listedOf = (plan: AnswerReply['plans'][number] | undefined): Place[] =>
  plan?.scene.places.filter(({ role }) => role === 'pick' || role === 'candidate') ?? [];

const brief = ({ role, tag, order, planId, place }: Place): object => ({
  role,
  tag,
  order,
  planId,
  placeId: place.placeId,
});

// The worked example's events; without the company session, no two are at one place.
const eventsAnswer = (apart = false): AnswerReply => {
  const items = myDay();
  const dayEvents = apart ? events().filter(({ id: eventId }) => eventId !== 'company-session') : events();
  return eventAnswer({
    input: { kind: 'events', date: DATE, eventIds: null },
    now: NOW,
    asker: { userId: 'me', name: '유상', me: true, items, position: null },
    planning: fitEvents({ items, date: DATE, now: NOW, locationPlaceId: null, events: dayEvents }, travel),
    placeOf,
  });
};

describe('An answer of events', () => {
  it('names in each Plan’s scene every Plan of the list, numbered, by its id, this one the pick', () => {
    const { plans } = eventsAnswer(true);
    const expected = plans.map((plan, index) => ({
      role: 'candidate',
      tag: plan.title,
      order: index + 1,
      planId: plan.id,
      placeId: plan.place.placeId,
    }));

    expect(plans.length).toBeGreaterThan(1);
    for (const [index, plan] of plans.entries()) {
      expect(listedOf(plan).map((place) => brief(place))).toEqual(
        expected.with(index, { ...expected[index], role: 'pick' }),
      );
    }
  });

  // PR 828's review: today's released app finds a candidate's Plan by its place and words, and hides its "‹ 1/3 ›" once a
  // scene has candidates, so two Plans at one place and words would leave one of them out of reach. Such an answer
  // sends no candidates; the app that reads planId lists them itself.
  it('names no candidate when two of its Plans are at one place, called by the same words', () => {
    const { plans } = eventsAnswer();
    const atOne = plans.filter(({ place }) => place.placeId === id('문화관'));

    expect(atOne.length).toBe(2);
    for (const plan of plans) {
      expect(listedOf(plan).map(({ role }) => role)).toEqual(['pick']);
    }
  });

  it('leaves the other places of a scene as they were', () => {
    const [first] = eventsAnswer().plans;

    expect(first?.scene.places.filter(({ role }) => role === 'next').map(({ tag }) => tag)).toEqual([
      '15:30 수업 · 301동',
    ]);
  });
});

const listed = (questId: string, title: string): RecruitingQuestDto => ({
  id: questId,
  title,
  globalEvent: null,
  leader: { id: 'leader', name: '하나', department: '컴퓨터공학부' },
  holderCount: 3,
  capacity: 4,
  joinPolicy: 'open',
  board: 'hobby',
  description: '',
  createdAt: `${DATE}T09:00:00+09:00`,
  nextSubQuest: { id: `${questId} step`, attending: false, title, startsAt: null, endsAt: null, place: null },
  steps: [{ id: `${questId} step`, attending: false, title, startsAt: null, endsAt: null, place: null }],
});

const partyAt = (questId: string, clock: string, building: string): DayQuest => ({
  id: questId,
  title: questId,
  steps: [{ start: onDay(DATE, clock), end: null, placeId: id(building), place: building, cancelled: false }],
  eventEnd: null,
  friendNames: [],
});

describe('An answer of 파티 to join', () => {
  it('names every 파티 of the list in each Plan’s scene, numbered, by its id', () => {
    const quests = [partyAt('18:00 배드민턴', '18:00', '301동'), partyAt('20:00 배드민턴', '20:00', '38동')];
    const { plans } = questAnswer({
      input: { kind: 'quests', globalEventId: null, questIds: quests.map(({ id: questId }) => questId) },
      now: NOW,
      asker: { userId: 'me', name: '유상', me: true, items: [], position: null },
      planning: fitQuests({ quests, itemsOn: () => [], now: NOW, locationPlaceId: null }, travel),
      placeOf,
      listed: new Map(quests.map((quest) => [quest.id, listed(quest.id, quest.title)])),
    });

    expect(plans.map(({ id: planId }) => planId)).toEqual(['18:00 배드민턴', '20:00 배드민턴']);
    expect(listedOf(plans[1]).map((place) => brief(place))).toEqual([
      { role: 'candidate', tag: '18:00 배드민턴', order: 1, planId: '18:00 배드민턴', placeId: id('301동') },
      { role: 'pick', tag: '20:00 배드민턴', order: 2, planId: '20:00 배드민턴', placeId: id('38동') },
    ]);
  });
});
