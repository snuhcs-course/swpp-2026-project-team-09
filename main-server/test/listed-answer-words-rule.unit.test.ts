/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { chatAssistant, type ChatAssistantOptions } from '../src/assistant/chat/chat-assistant.js';
import { eventRules } from '../src/assistant/events/event-tools.js';
import { LISTED_ANSWER_RULE, listedAnswerRules } from '../src/assistant/listed-answer-rules.js';
import { recruitingRules } from '../src/assistant/recruiting/recruiting-tools.js';
import { chatServicesWithoutData } from './chat-services.js';

// "내일 저녁 배드민턴 파티 있어?" got four paragraphs that retold both 파티 and ended with "참여하고 싶은 파티가 있으면
// 말씀해 주세요" (the user's phone, 2026-11-30). The meal answer's words are one sentence over its list; the events and
// 파티 answers of an app that lists them now take one rule for the words over a list, said once in the prompt.

describe('The words over a pager of plans', () => {
  // Alpha S4 (2026-11-30): the testers' app shows the 파티 with a pager, not a list, so the words still tell that a
  // second one exists and where the first is; and the bulleted retelling on Production goes.
  it('names the first with its time and place after the count, in plain words with no markdown', () => {
    expect(LISTED_ANSWER_RULE).toContain('"내일 저녁 배드민턴 파티가 2개 있어요. 18:00 포스코스포츠센터가 가장 일러요');
    expect(LISTED_ANSWER_RULE).toContain('Never use markdown bullets, numbered lines, or bold');
  });
});

// Partitions: an app that lists the events and the 파티 (framed); one that shows cards.
describe('The rule of the words over a list', () => {
  it('keeps the words to one or two short sentences, the count and why the first comes first', () => {
    expect(LISTED_ANSWER_RULE).toContain('one or two short sentences');
    expect(LISTED_ANSWER_RULE).toContain('how many plans there are');
    expect(LISTED_ANSWER_RULE).toContain('the first one with its time and place and why it comes first');
  });

  it('forbids retelling the plans and a closing invitation to speak', () => {
    expect(LISTED_ANSWER_RULE).toContain('Never retell the plans one by one');
    expect(LISTED_ANSWER_RULE).toContain('"참여하고 싶은 파티가 있으면 말씀해 주세요"');
  });

  it('is given once, with the events and the 파티 rules, to an app that lists them', () => {
    const rules = listedAnswerRules(true);

    expect(rules).toEqual([eventRules(true), recruitingRules(true), LISTED_ANSWER_RULE]);
    expect(rules.join('\n').split(LISTED_ANSWER_RULE)).toHaveLength(2);
    for (const kind of [eventRules(true), recruitingRules(true)]) {
      expect(kind).toContain('Your words are as the rule of the words over a list says');
      expect(kind).not.toContain('Your reply is one sentence about the first plan only');
    }
  });

  it('leaves the rules of an app that shows cards as they were', () => {
    const rules = listedAnswerRules(false);

    expect(rules).toEqual([eventRules(false), recruitingRules(false)]);
    for (const kind of rules) {
      expect(kind).toContain('Your reply is one sentence about the first plan only');
      expect(kind).not.toContain('the words over a list');
    }
  });

  it('is in the whole prompt of an app that lists them once, and in no prompt of an app that shows cards', async () => {
    const services = await chatServicesWithoutData();
    const promptOf = (options: ChatAssistantOptions): string => chatAssistant(services, options).instructions;

    const framed = promptOf({ drawsAnswers: true, drawsEvents: true, drawsMeets: true });
    expect(framed.split(LISTED_ANSWER_RULE)).toHaveLength(2);
    for (const options of [
      { drawsAnswers: false },
      { drawsAnswers: true },
      { drawsAnswers: true, drawsEvents: true },
    ]) {
      expect(promptOf(options)).not.toContain(LISTED_ANSWER_RULE);
    }
  });
});
