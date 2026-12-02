/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import {
  chatAssistant,
  type ChatAssistantOptions,
  type ChatAssistantServices,
} from '../src/assistant/chat/chat-assistant.js';
import {
  CARD_SEARCH_RULES,
  FRAME_PROPOSAL_CHANGE_RULES,
  FRAME_SEARCH_RULES,
  PROPOSAL_CHANGE_RULES,
} from '../src/assistant/chat/chat-searches.js';
import { NO_CONTEXT } from '../src/assistant/dto/answer.dto.js';
import { type ClientCapability, type ToolContext } from '../src/assistant/feature.js';
import { FoundIds } from '../src/assistant/found-ids.js';
import { NOT_A_CHANGE } from '../src/assistant/tools/propose-quest-change.js';
import { EVENT_RULES } from '../src/assistant/events/event-tools.js';
import { FREE_TIME_EVENT_RULES } from '../src/assistant/free-time/free-time-rules.js';
import { MEET_RULES } from '../src/assistant/gathering/meet-tools.js';
import { RECRUITING_RULES } from '../src/assistant/recruiting/recruiting-tools.js';
import { showRestaurants } from '../src/assistant/free-time/restaurant-card.js';
import { chatServicesWithoutData } from './chat-services.js';

// An app that draws events, 파티 and meets on the map (events in the frame) is given no tool of a chat card of an event
// or a 파티, and no rule or tool description names one: whatever the User types about events and 파티 can reach only
// the tools that draw on the map. proposeQuest stays only to change a 파티 made before with a Proposal card, so that
// nothing the User could do yesterday is lost, and it refuses a new one. Every other app keeps its prompt and tools as they were. Without the
// model, the tests pin which tool the prompt sends each sentence to.

let SERVICES: ChatAssistantServices;

beforeAll(async () => {
  SERVICES = await chatServicesWithoutData();
});

const CARD_TOOLS = new Set(['showGlobalEvents', 'showQuests', 'proposeQuest']);

// The cards a framed app is never given.
const SHOWN_CARDS = new Set(['showGlobalEvents', 'showQuests']);

function contextOf(): ToolContext {
  return {
    userId: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
    now: new Date('2026-11-04T10:00:00+09:00'),
    context: NO_CONTEXT,
    capabilities: new Set<ClientCapability>(['answer', 'events', 'meet', 'party-change']),
    found: new FoundIds(),
    shown: null,
    presented: { mapButtons: [], cards: [], proposal: null, answer: null, lookup: null, refusal: null },
    judged: new Map(),
    restaurants: new Map(),
  };
}

// The tools of events and 파티, of the cards and of the map.
const EVENT_AND_PARTY_TOOLS = new Set([
  ...CARD_TOOLS,
  'searchGlobalEvents',
  'searchRecruitingQuests',
  'resolveGlobalEvent',
  'findFreeTimeEvents',
  'planEvents',
  'planQuests',
  'planNewQuest',
  'planMeet',
]);

const both = [false, true];

// Every option set of an app that draws events, 파티 and meets.
const FRAMED: ChatAssistantOptions[] = both.flatMap((drawsArea) =>
  both.flatMap((drawsStudy) =>
    both.map((drawsStudyGroup) => ({
      drawsAnswers: true,
      drawsEvents: true,
      drawsMeets: true,
      drawsArea,
      drawsStudy,
      drawsStudyGroup,
    })),
  ),
);

// Apps that show events and 파티 as cards: one that draws no answer, and ones that draw answers without events or
// without meets.
const CARDS: (ChatAssistantOptions | undefined)[] = [
  undefined,
  { drawsAnswers: false },
  ...both.flatMap((drawsArea) => [
    { drawsAnswers: true, drawsArea },
    { drawsAnswers: true, drawsEvents: true, drawsArea },
    { drawsAnswers: true, drawsMeets: true, drawsArea },
  ]),
];

const toolsOf = (options?: ChatAssistantOptions): string[] => Object.keys(chatAssistant(SERVICES, options).tools);

// The names of tools that a text calls for: a verb of a tool's name and the rest in camel case.
const TOOL_NAME = /\b(?:show|propose|plan|search|find|resolve|get|choose|why|ask|restaurant)[A-Z][A-Za-z]+\b/gu;

// The prompt and every tool's description and parameters, as the model reads them.
function everythingRead(options: ChatAssistantOptions): string {
  const { instructions, tools } = chatAssistant(SERVICES, options);
  const described = Object.values(tools).map(({ description, input }) => {
    const parameters = JSON.stringify(z.toJSONSchema(input, { unrepresentable: 'any' }));
    return `${description}\n${parameters}`;
  });
  return [instructions, ...described].join('\n');
}

describe('An app that draws events, 파티 and meets', () => {
  it('is given no tool of an event card or a 파티 card, and proposeQuest only to change a 파티 made with one', () => {
    for (const options of FRAMED) {
      const { tools } = chatAssistant(SERVICES, options);
      const names = Object.keys(tools);

      expect(names.filter((name) => SHOWN_CARDS.has(name))).toEqual([]);
      expect(names).toEqual(expect.arrayContaining(['planEvents', 'planQuests', 'planNewQuest', 'planMeet']));
      expect(tools.proposeQuest?.description).toMatch(/^Changes a 파티 the User already made/u);
      expect(tools.proposeQuest?.description).toContain('Never for a new 파티');
    }
  });

  it('has proposeQuest refuse a new 파티, with no 파티 made before in the conversation', async () => {
    const { proposeQuest } = chatAssistant(SERVICES, FRAMED[0]).tools;
    const asked = { title: '배드민턴', board: 'hobby', capacity: 4, joinPolicy: 'open', startsAt: '18:00' };

    await expect(proposeQuest?.run(asked, contextOf())).resolves.toEqual({ result: 'refused', reason: NOT_A_CHANGE });
  });

  it('reads no name of an event or 파티 tool it is not given, in the prompt or in any tool', () => {
    for (const options of FRAMED) {
      const tools = new Set(toolsOf(options));
      const named = new Set(everythingRead(options).match(TOOL_NAME) ?? []);

      expect([...named].filter((name) => EVENT_AND_PARTY_TOOLS.has(name) && !tools.has(name))).toEqual([]);
    }
  });

  it('reads proposeQuest only beside a 파티 made before, never as the way to a new one', () => {
    for (const options of FRAMED) {
      const { instructions } = chatAssistant(SERVICES, options);
      const proposing = instructions.split('\n').filter((line) => line.includes('proposeQuest'));

      expect(proposing.length).toBeGreaterThan(0);
      for (const line of proposing) {
        expect(line).toMatch(/\[Proposal made: …\]|proposeQuest's answer has clashes/u);
      }
      expect(instructions).toContain(FRAME_SEARCH_RULES);
      expect(instructions).toContain(FRAME_PROPOSAL_CHANGE_RULES);
      expect(instructions).not.toContain(CARD_SEARCH_RULES);
      expect(instructions).not.toContain(PROPOSAL_CHANGE_RULES);
    }
  });
});

describe('What the User types to an app that draws events, 파티 and meets', () => {
  // What the User types, and the tool every rule that gives it as an example sends it to.
  const ROUTES: [string, string[]][] = [
    ['오늘 볼 만한 거 있어?', ['planEvents']],
    ['공연 있어?', ['searchGlobalEvents', 'planEvents']],
    ['채용 행사 갈 만한 거', ['searchGlobalEvents', 'planEvents']],
    ['배드민턴 칠 사람', ['searchRecruitingQuests', 'planQuests']],
    ['파티 찾기', ['searchRecruitingQuests', 'planQuests']],
    ['오페라 있어?', ['searchGlobalEvents', 'searchRecruitingQuests', 'planEvents', 'planQuests']],
    ['그 전시 같이 갈 사람 있어?', ['planQuests']],
    ['같이 갈 사람 모집해 줘', ['planNewQuest']],
    ['새로 모집', ['planNewQuest']],
    // The app's button for a new 파티 since P06 ticket 195, which it sends as the User's words.
    ['파티 모집하기', ['planNewQuest']],
    ['민수랑 3시에 보자', ['planMeet']],
  ];

  it.each(ROUTES)('sends "%s" to %j, and never to a card', (typed, expected) => {
    for (const options of FRAMED) {
      const lines = chatAssistant(SERVICES, options)
        .instructions.split('\n')
        .filter((line) => line.includes(typed));

      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        const named = line.match(TOOL_NAME) ?? [];
        expect(named).toEqual(expect.arrayContaining(expected));
        expect(named.filter((name) => CARD_TOOLS.has(name))).toEqual([]);
      }
    }
  });

  it('has the searches and the 공강 search tell the model to plan what they find on the map', () => {
    const { tools } = chatAssistant(SERVICES, FRAMED[0]);

    expect(tools.searchGlobalEvents?.description).toContain('plan them with planEvents');
    expect(tools.searchRecruitingQuests?.description).toContain('plan them with planQuests');
    expect(tools.findFreeTimeEvents?.description).toContain('planQuests');
    expect(tools.findFreeTimeEvents?.description).toContain('planEvents');
  });
});

describe('An app that shows events and 파티 as cards', () => {
  it('keeps the card tools and their rules', () => {
    for (const options of CARDS) {
      const { instructions } = chatAssistant(SERVICES, options);

      expect(toolsOf(options)).toEqual(expect.arrayContaining([...CARD_TOOLS]));
      expect(instructions).toContain(CARD_SEARCH_RULES);
      expect(instructions).toContain(PROPOSAL_CHANGE_RULES);
      expect(instructions).not.toContain(FRAME_SEARCH_RULES);
    }
  });

  it('keeps the events, recruiting, meet and 공강 rules that name the cards', () => {
    const events = chatAssistant(SERVICES, { drawsAnswers: true, drawsEvents: true }).instructions;
    const meets = chatAssistant(SERVICES, { drawsAnswers: true, drawsMeets: true }).instructions;

    expect(events).toContain(EVENT_RULES);
    expect(events).toContain(RECRUITING_RULES);
    expect(events).toContain(FREE_TIME_EVENT_RULES);
    expect(meets).toContain(MEET_RULES);
    expect(EVENT_RULES).toContain('showGlobalEvents');
    expect(MEET_RULES).toContain('proposeQuest');
  });
});

// The framed prompt's lines.
const lines = (): string[] => chatAssistant(SERVICES, FRAMED[0]).instructions.split('\n');

describe('What a framed app is told of a search that ends with none', () => {
  it('has one rule for 파티 to join that find none, which never plans a new 파티', () => {
    const none = lines().filter((line) => line.includes('planQuests answers none'));

    expect(none).toHaveLength(1);
    expect(none[0]).toContain('Never plan a new 파티 for it');
    expect(none[0]).toContain('the app offers 파티 모집하기');
  });

  it('still plans with no ids when a search finds none that fit, so the app shows it', () => {
    const still = lines().filter((line) => line.includes('When a search finds none that fit'));

    expect(still).toHaveLength(1);
    expect(still[0]).toContain('planEvents with the day and eventIds []');
    expect(still[0]).toContain('planQuests with questIds []');
  });

  it('gives the soonest event as the sentence’s example, not an arrival with two 에', () => {
    expect(lines().join('\n')).toContain('"18:00 AI 커리어 설명회가 가장 가까워요."');
    expect(lines().join('\n')).not.toContain('채용박람회에 13:54에 도착해서');
  });

  // PR 828's review: the framed search rules and the recruiting rules asked for different calls for an event's 파티.
  it('plans an event’s 파티 with its Global Event’s id, in both rules', () => {
    const line = lines().filter((one) => one.includes('그 전시 같이 갈 사람 있어?'));

    expect(line).toHaveLength(1);
    expect(line[0]).toContain("planQuests and the Global Event's id");
  });

  it('sends a change of a 파티 made from the map to 수정 in its room', () => {
    expect(lines().filter((line) => line.includes('수정 in its room'))).toHaveLength(1);
  });
});

// P06 ticket 195 (the user, 2026-12-02: 만들기 goes with 퀘스트, 모집 with 파티): the model is told the Restaurant card's
// button by the words the app now draws.
describe("What the model is told of a Restaurant card's button", () => {
  it('is 파티 모집하기', () => {
    const { description } = showRestaurants();

    expect(description).toContain('파티 모집하기');
    expect(description).not.toContain('파티 만들기');
  });
});
