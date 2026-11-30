/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { eventAnswer } from '../src/assistant/events/event-answer.js';
import { type DayEvent, fitEvents } from '../src/assistant/events/event-fit.js';
import { onDay } from '../src/assistant/free-time/free-time.js';
import { questAnswer } from '../src/assistant/recruiting/quest-answer.js';
import { fitQuests } from '../src/assistant/recruiting/quest-fit.js';
import { type RecruitingQuestDto } from '../src/quests/dto/quest.dto.js';
import { DATE, id, NOW, placeOf, readExample, travel } from './events-example.js';

// The pick's mark shows the title on its first line, from its tag, and the flag's text on the second. The flag said the
// title again ("17:00 [Alpha] 수업 전에 잠깐 커피 마실 …"); it says the time and the place, "17:00 · 문화관".

beforeAll(() => readExample());

const asker = { userId: 'me', name: '유상', me: true, items: [], position: null };

describe('The flag at the pick of an event', () => {
  it('says its time and place, not its title', () => {
    const talk: DayEvent = {
      id: 'talk',
      title: '긴 제목의 특강',
      start: onDay(DATE, '17:00'),
      end: onDay(DATE, '18:00'),
      placeId: id('문화관'),
      place: '문화관',
    };
    const planning = fitEvents({ items: [], date: DATE, now: NOW, locationPlaceId: null, events: [talk] }, travel);
    const [plan] = eventAnswer({
      input: { kind: 'events', date: DATE, eventIds: null },
      now: NOW,
      asker,
      planning,
      placeOf,
    }).plans;

    expect(plan?.scene.flags.map(({ text }) => text)).toEqual(['17:00 · 문화관']);
  });
});

describe('The flag at the pick of a 파티', () => {
  it('to join says its time and place, not its title', () => {
    const coffee = {
      id: 'coffee',
      title: '[Alpha] 수업 전에 잠깐 커피 마실 사람',
      steps: [
        {
          start: onDay(DATE, '17:00'),
          end: onDay(DATE, '18:00'),
          placeId: id('문화관'),
          place: '문화관',
          cancelled: false,
        },
      ],
      eventEnd: null,
      friendNames: [],
    };
    const planning = fitQuests({ quests: [coffee], itemsOn: () => [], now: NOW, locationPlaceId: null }, travel);
    const [plan] = questAnswer({
      input: { kind: 'quests', globalEventId: null, questIds: ['coffee'] },
      now: NOW,
      asker,
      planning,
      placeOf,
      listed: new Map([['coffee', listed]]),
    }).plans;

    expect(plan?.scene.flags.map(({ text }) => text)).toEqual(['17:00 · 문화관']);
  });
});

// A Quest as the recruiting list gives it.
const listed: RecruitingQuestDto = {
  id: 'coffee',
  title: '[Alpha] 수업 전에 잠깐 커피 마실 사람',
  globalEvent: null,
  leader: { id: 'leader', name: '하나', department: '컴퓨터공학부' },
  holderCount: 1,
  capacity: 4,
  joinPolicy: 'open',
  board: 'meal',
  description: '',
  createdAt: `${DATE}T09:00:00+09:00`,
  nextSubQuest: { id: 'coffee step', attending: false, title: 'coffee', startsAt: null, endsAt: null, place: null },
  steps: [],
};
