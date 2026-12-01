/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { NO_CONTEXT } from '../src/assistant/dto/answer.dto.js';
import { type ClientCapability, type Feature, type Presented, type ToolContext } from '../src/assistant/feature.js';
import { FoundIds } from '../src/assistant/found-ids.js';
import { replyBody } from '../src/assistant/reply-body.js';
import { replyOf } from '../src/assistant/run-reply.js';
import { getTutorial } from '../src/assistant/tutorial/get-tutorial.js';
import { TUTORIAL_RULES } from '../src/assistant/tutorial/tutorial-rules.js';
import { type TutorialQuest } from '../src/tutorial/tutorial-content.js';
import { type TutorialService } from '../src/tutorial/tutorial.service.js';

// Asked for the 새내기 가이드 or what one of its quests answers, the Assistant answers in a sentence and the app opens
// that very quest's guide, or the list, as the map's pill would (the user's choice of 2026-11-30, P06
// ticket 94).

const ME = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';

const QUEST: Omit<TutorialQuest, 'key' | 'order' | 'title' | 'places'> = {
  brief: '',
  body: [],
  condition: '',
  completion: { kind: 'button' },
  completionMessage: '',
  links: [],
  facts: [],
};

const QUESTS: TutorialQuest[] = [
  { ...QUEST, key: 's-card', order: 1, title: '학생증(S-CARD) 발급받기', places: [] },
  { ...QUEST, key: 'kwanjeong', order: 2, title: '관정도서관 예약하기', places: [{ place: '62-1' }] },
];

const tutorial: Pick<TutorialService, 'quests' | 'categories'> = { quests: () => QUESTS, categories: () => [] };
const places = { numbered: (): null => null };

const emptyPresented = (): Presented => ({
  mapButtons: [],
  cards: [],
  proposal: null,
  answer: null,
  lookup: null,
  refusal: null,
});

function contextOf(capabilities: ClientCapability[]): ToolContext {
  return {
    userId: ME,
    now: new Date('2026-11-30T10:00:00+09:00'),
    context: NO_CONTEXT,
    capabilities: new Set(capabilities),
    found: new FoundIds(),
    shown: null,
    presented: emptyPresented(),
    judged: new Map(),
    restaurants: new Map(),
  };
}

describe('getTutorial', () => {
  it('names the quest it read, which the app opens', async () => {
    const context = contextOf(['answer']);

    await getTutorial(tutorial, places).run({ questKey: 'kwanjeong' }, context);

    expect(context.presented.guide).toEqual({ questKey: 'kwanjeong' });
  });

  it('names no quest when it read the whole guide: the app opens the list', async () => {
    const context = contextOf(['answer']);

    await getTutorial(tutorial, places).run({}, context);

    expect(context.presented.guide).toEqual({ questKey: null });
  });

  it('still offers 가는 길 보기 for a quest at a place, which an app before the guide shows', async () => {
    const context = contextOf(['answer']);

    await getTutorial(tutorial, places).run({ questKey: 'kwanjeong' }, context);

    expect(context.presented.offers).toHaveLength(1);
  });
});

describe('the reply', () => {
  it('carries the guide to open', () => {
    const body = replyBody({
      ...emptyPresented(),
      text: '관정도서관 예약은 이렇게 해요.',
      noTextFinishReason: null,
      guide: { questKey: 'kwanjeong' },
    });

    expect(body.guide).toEqual({ questKey: 'kwanjeong' });
  });
});

const FEATURE: Feature = { instructions: '', tools: {} };

// What a run with the guide set replies, with `more` in it besides.
async function guideAfter(more: Partial<Presented>): Promise<unknown> {
  const context = contextOf(['answer']);
  Object.assign(context.presented, { guide: { questKey: 'kwanjeong' }, ...more });
  const reply = await replyOf('관정도서관은 키오스크나 AI로 예약해요.', 'stop', FEATURE, context);
  return reply?.guide;
}

describe('the guide of a reply', () => {
  it("is kept for a reply of words alone, and with the quest's 가는 길 보기", async () => {
    expect(await guideAfter({})).toEqual({ questKey: 'kwanjeong' });
    expect(
      await guideAfter({ offers: [{ kind: 'ask', label: '가는 길 보기', text: '관정도서관 예약하기 가는 길' }] }),
    ).toEqual({ questKey: 'kwanjeong' });
  });

  it('is left out of a reply that shows something else, so that the app keeps it on screen', async () => {
    expect(await guideAfter({ mapButtons: ['shuttle'] })).toBeUndefined();
    expect(
      await guideAfter({ offers: [{ kind: 'pick-time', label: '시간 고르기', date: '2026-11-30', free: [] }] }),
    ).toBeUndefined();
  });
});

describe('the rules', () => {
  it('say the app also opens the guide, and keep the answer in words, for an app before it too', () => {
    expect(TUTORIAL_RULES).toContain('also opens');
    expect(TUTORIAL_RULES).toContain('never leave out what was asked');
    expect(TUTORIAL_RULES).not.toMatch(/one sentence/u);
  });
});
