/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { CARD_CONTEXT_RULE } from '../src/assistant/card-context-rules.js';
import { chatAssistant } from '../src/assistant/chat/chat-assistant.js';
import { cardLines } from '../src/assistant/context-lines.js';
import { NO_CONTEXT, requestContextSchema } from '../src/assistant/dto/answer.dto.js';
import { type Presented, type ToolContext } from '../src/assistant/feature.js';
import { FoundIds } from '../src/assistant/found-ids.js';
import { messagesFor } from '../src/assistant/run-messages.js';
import { BODY_MAX, readGlobalEvent } from '../src/assistant/tools/read-global-event.js';
import { type PublishedGlobalEventDto } from '../src/global-events/dto/global-event.dto.js';
import { chatServicesWithoutData } from './chat-services.js';

// A question asked from a Global Event's card reaches the Assistant with the event's id, and readGlobalEvent gives
// that one event with its whole description (P05 ticket 124). Not checked with a model: these read the line, the
// tool's output with a stand-in for the events, and the built prompt only. The database's side is in
// assistant-event-card.integration.test.ts.

const ME = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const EVENT_ID = '3f1c2b9e-8d4a-4f6b-9c1e-2a7d5e8f0b13';
const NOW = new Date('2026-12-03T10:00:00+09:00');

// The speaker and the way to apply come long after the first 150 characters, where a search cuts.
const BODY = `${'서울대학교 해외탐방 프로그램 설명회를 안내합니다. '.repeat(10)}\n연사: 김서연 국제협력본부 팀장\n신청: 12월 20일까지 mysnu에서`;

const EVENT: PublishedGlobalEventDto = {
  id: EVENT_ID,
  title: '해외탐방 설명회',
  description: BODY,
  startsAt: '2026-12-10T06:00:00.000Z',
  endsAt: '2026-12-10T08:00:00.000Z',
  timeOfDayKnown: true,
  place: '83동 301호',
  latitude: null,
  longitude: null,
  sourceUrl: 'https://www.snu.ac.kr/snunow/events?md=v&bbsidx=1',
};

function contextOf(): ToolContext {
  const presented: Presented = { mapButtons: [], cards: [], proposal: null, answer: null, lookup: null, refusal: null };
  return {
    userId: ME,
    now: NOW,
    context: NO_CONTEXT,
    capabilities: new Set(['answer']),
    found: new FoundIds(),
    shown: null,
    presented,
    judged: new Map(),
    restaurants: new Map(),
  };
}

// The events as the tool reads them: `event` if its id is asked, else none.
const eventsOf = (event: PublishedGlobalEventDto | null): Parameters<typeof readGlobalEvent>[0] => ({
  publishedNotEnded: (id) => Promise.resolve(event !== null && event.id === id ? event : null),
});

describe('The card of a Global Event', () => {
  it('reaches the model as one line naming the event by its id', () => {
    const context = requestContextSchema.parse({ card: { kind: 'event', key: EVENT_ID } });
    const [message] = messagesFor([{ role: 'user', text: '「해외탐방 설명회」(행사)에 대해: 연사가 누구야?' }], {
      userId: ME,
      now: NOW,
      capabilities: ['answer'],
      context,
    });

    expect(cardLines(context.card)).toEqual([`[Card: event ${EVENT_ID}]`]);
    expect(message?.content).toContain(`[Card: event ${EVENT_ID}]`);
  });

  it('is refused with a key that is not an event id', () => {
    expect(requestContextSchema.safeParse({ card: { kind: 'event', key: '해외탐방 설명회' } }).success).toBe(false);
  });

  it('sends the model to readGlobalEvent, which every app is given, to answer from the whole description', async () => {
    const services = await chatServicesWithoutData();
    for (const options of [undefined, { drawsAnswers: true }, { drawsAnswers: true, drawsEvents: true }]) {
      const { instructions, tools } = chatAssistant(services, options);

      expect(instructions).toContain(CARD_CONTEXT_RULE);
      expect(tools.readGlobalEvent).toBeDefined();
    }
    expect(CARD_CONTEXT_RULE).toContain('행사: readGlobalEvent with the id of a [Card: event id] line');
    expect(CARD_CONTEXT_RULE).toContain('when the description does not hold the answer, say so plainly');
  });
});

describe('readGlobalEvent', () => {
  it('gives the whole description, past the 150 characters of a search, as others’ text', async () => {
    const context = contextOf();
    const read = await readGlobalEvent(eventsOf(EVENT)).run({ id: EVENT_ID }, context);

    expect(read).toEqual({
      result: 'found',
      event: expect.objectContaining({
        id: EVENT_ID,
        title: '<data label="globalEvent.title">해외탐방 설명회</data>',
        description: `<data label="globalEvent.description">${BODY}</data>`,
        post: EVENT.sourceUrl,
      }) as unknown,
    });
    expect(BODY.indexOf('연사:')).toBeGreaterThan(150);
    expect(context.found.has('globalEvent', EVENT_ID)).toBe(true);
  });

  it(`cuts a description past ${BODY_MAX} characters and says it did`, async () => {
    const long = { ...EVENT, description: '가'.repeat(BODY_MAX + 1) };
    const read = await readGlobalEvent(eventsOf(long)).run({ id: EVENT_ID }, contextOf());

    expect(read).toEqual({
      result: 'found',
      event: expect.objectContaining({
        description: `<data label="globalEvent.description">${'가'.repeat(BODY_MAX)}</data>`,
        descriptionCut: true,
      }) as unknown,
    });
  });

  it('answers none for an id of no published event that has not ended', async () => {
    const read = await readGlobalEvent(eventsOf(null)).run({ id: EVENT_ID }, contextOf());

    expect(read).toEqual({
      result: 'none',
      reason: `No published Global Event that has not ended has the id ${EVENT_ID}.`,
    });
  });
});
