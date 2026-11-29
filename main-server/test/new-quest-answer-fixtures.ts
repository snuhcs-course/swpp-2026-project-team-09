/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerLine, type NewQuestInput } from '../src/assistant/dto/answer.dto.js';
import { type DayItem, onDay } from '../src/assistant/free-time/free-time.js';
import { type AnswerPerson } from '../src/assistant/gathering/answer-words.js';
import { newQuestAnswer } from '../src/assistant/recruiting/new-quest-answer.js';
import { fitNewQuest } from '../src/assistant/recruiting/new-quest-fit.js';
import { DATE, id, myDay, placeOf, travel } from './events-example.js';

// The people, days and asks of `new-quest-answer.unit`, apart so that its cases fit one file.

export const THURSDAY = '2026-11-19';

export const time = (date: string, clock: string): string => `${date}T${clock}:00+09:00`;

export const point = (building: string, label = building): object => {
  const { latitude, longitude } = placeOf(id(building));
  return { placeId: id(building), label, latitude, longitude };
};

export const plain = (text: string): AnswerLine => [{ text, strong: false }];

export const classOn = (date: string, [start, end]: [string, string], building: string): DayItem => ({
  id: `${building} ${start}`,
  name: 'Class',
  start: onDay(date, start),
  end: onDay(date, end),
  placeId: id(building),
  isClass: true,
});

export const person = (userId: string, name: string, items: DayItem[]): AnswerPerson => ({
  userId,
  name,
  me: userId === 'me',
  items,
  position: null,
});

export const fridayAsker = (): AnswerPerson => person('me', '유상', myDay());
export const fridayJieun = (): AnswerPerson => person('jieun', '지은', [classOn(DATE, ['13:00', '13:50'], '38동')]);

export interface Asked {
  date: string;
  now: Date;
  // The building, and the words it is called by.
  at: [string, string];
  title: string;
  event: { start: Date; end: Date | null } | null;
  time: string | null;
  people: AnswerPerson[];
  others: AnswerPerson[];
}

export function answerOf({
  date,
  now,
  at: [building, words],
  title,
  event,
  time: said,
  people,
  others,
}: Asked): ReturnType<typeof newQuestAnswer> {
  const input: NewQuestInput = {
    kind: 'new-quest',
    date,
    globalEventId: event === null ? null : 'job-fair',
    title: event === null ? title : null,
    placeId: event === null ? id(building) : null,
    time: said,
    people: people.map(({ userId }) => ({ userId, constraints: [] })),
  };
  const planning = fitNewQuest(
    {
      date,
      now,
      placeId: id(building),
      event,
      time: said === null ? null : onDay(date, said),
      people: people.map(({ userId, items }) => ({ userId, items, locationPlaceId: null })),
      others,
    },
    travel,
  );
  const [asker = fridayAsker()] = people;
  const placeId = id(building);
  return newQuestAnswer({
    input,
    now,
    asker,
    people,
    others,
    planning,
    title,
    placeId,
    placeWords: words,
    placeOf,
    event,
  });
}
