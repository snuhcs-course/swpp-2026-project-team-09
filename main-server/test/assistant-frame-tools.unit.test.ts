/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import {
  chatAssistant,
  type ChatAssistantOptions,
  type ChatAssistantServices,
} from '../src/assistant/chat/chat-assistant.js';
import { CARD_SEARCH_RULES, FRAME_SEARCH_RULES, PROPOSAL_CHANGE_RULES } from '../src/assistant/chat/chat-searches.js';
import { EVENT_RULES } from '../src/assistant/events/event-tools.js';
import { FREE_TIME_EVENT_RULES } from '../src/assistant/free-time/free-time-rules.js';
import { MEET_RULES } from '../src/assistant/gathering/meet-tools.js';
import { RECRUITING_RULES } from '../src/assistant/recruiting/recruiting-tools.js';
import { chatServicesWithoutData } from './chat-services.js';

// An app that draws events, 파티 and meets on the map (events in the frame) is given no tool of a chat card of an event
// or a 파티 and no Proposal, and no rule or tool description names one: whatever the User types about events and 파티
// can reach only the tools that draw on the map. Every other app keeps its prompt and tools as they were. Without the
// model, the tests pin which tool the prompt sends each sentence to.

let SERVICES: ChatAssistantServices;

beforeAll(async () => {
  SERVICES = await chatServicesWithoutData();
});

const CARD_TOOLS = new Set(['showGlobalEvents', 'showQuests', 'proposeQuest']);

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
  it('is given no tool of an event card, a 파티 card or a Proposal', () => {
    for (const options of FRAMED) {
      const tools = toolsOf(options);

      expect(tools.filter((name) => CARD_TOOLS.has(name))).toEqual([]);
      expect(tools).toEqual(expect.arrayContaining(['planEvents', 'planQuests', 'planNewQuest', 'planMeet']));
    }
  });

  it('reads no name of an event or 파티 tool it is not given, in the prompt or in any tool', () => {
    for (const options of FRAMED) {
      const tools = new Set(toolsOf(options));
      const named = new Set(everythingRead(options).match(TOOL_NAME) ?? []);

      expect([...named].filter((name) => EVENT_AND_PARTY_TOOLS.has(name) && !tools.has(name))).toEqual([]);
    }
  });

  it('reads no Proposal of the old card', () => {
    for (const options of FRAMED) {
      const { instructions } = chatAssistant(SERVICES, options);

      expect(instructions).not.toContain('[Proposal');
      expect(instructions).not.toContain('만들기');
      expect(instructions).toContain(FRAME_SEARCH_RULES);
      expect(instructions).not.toContain(CARD_SEARCH_RULES);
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
