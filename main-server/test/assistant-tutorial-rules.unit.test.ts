/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { chatAssistant } from '../src/assistant/chat/chat-assistant.js';
import { TUTORIAL_ORDER_RULES } from '../src/assistant/lookup/tutorial-order-tools.js';
import { TUTORIAL_RULES } from '../src/assistant/tutorial/tutorial-rules.js';
import { chatServicesWithoutData } from './chat-services.js';

// What the model reads of the 새내기 가이드 (P06 ticket 75): information only, under its new name, with where its list
// opens, and nothing of an earlier app's buttons or of a User's progress.

// The prompt and the tools' descriptions, for an app that draws answers and for one that does not.
async function readByModel(): Promise<string[]> {
  const services = await chatServicesWithoutData();
  const read: string[] = [];
  for (const options of [undefined, { drawsAnswers: true }]) {
    const { instructions, tools } = chatAssistant(services, options);
    read.push(instructions, ...Object.values(tools).map(({ description }) => description));
  }
  return read;
}

describe('What the model reads of the 새내기 가이드', () => {
  it('names no button of an earlier app, no status and no 완료 조건', async () => {
    const words = (await readByModel()).join('\n');

    for (const gone of ['새내기 튜토리얼', '✓ 완료', '튜토리얼 그만하기', '완료 조건', 'notStarted', 'not completed']) {
      expect(words).not.toContain(gone);
    }
  });

  it('says where the list opens, that nothing in it is completed, and that 튜토리얼 means it', () => {
    // P06 ticket 124: the list opens from the 편의기능 stack's 가이드 tile, and 내 정보 has no row for it.
    expect(TUTORIAL_RULES).toContain('from 편의기능 › 가이드 on the map');
    expect(TUTORIAL_RULES).not.toContain('내 정보');
    expect(TUTORIAL_RULES).toContain('nothing in it is started, completed or stopped, and it has no progress');
    expect(TUTORIAL_RULES).toContain('Users may still call it the 튜토리얼');
  });

  it('orders every quest with a place', () => {
    expect(TUTORIAL_ORDER_RULES).toContain('the server orders the quests that have a place');
    expect(TUTORIAL_ORDER_RULES).toContain('never say that a quest is done or left to do');
  });
});
