/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-20  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import request from 'supertest';
import { inject } from 'vitest';
import { INTEREST_RULES } from '../src/assistant/interests/interest-tools.js';
import { ask, postAssistantMessages } from './assistant.js';
import { signInUser, type TestUser } from './friends.js';
import { ScriptedModel, type Step } from './scripted-model.js';
import { withAccessToken } from './sign-in.js';
import { startApp } from './start-app.js';

// watchInterest and unwatchInterest at the Assistant's endpoint with the scripted model, which also answers the topics
// call the tool makes, and the chat of an app that does not draw answers.

const model = new ScriptedModel();
let app: INestApplication<Server>;

beforeAll(async () => {
  app = await startApp(inject('settings'), [], undefined, model.model);
});

afterAll(() => app.close());

const DRAWS_ANSWERS = { clientCapabilities: ['library', 'answer'] };

const topics = (...words: string[]): Step => ({ text: JSON.stringify({ topics: words }) });

function send(user: TestUser, text: string, steps: Step[], more: object = DRAWS_ANSWERS): request.Test {
  model.script(...steps);
  return postAssistantMessages(app, user.accessToken, ask(text), more);
}

function interestsOf(user: TestUser): request.Test {
  return withAccessToken(request(app.getHttpServer()).get('/interests'), user.accessToken);
}

const toolNames = (): string[] => (model.received()[0]?.tools ?? []).map(({ name }) => name);

describe('watchInterest', () => {
  it('keeps the interest and answers its words and topics', async () => {
    const user = await signInUser(app);

    const response = await send(user, '채용 관련 행사 뜨면 알려 줘', [
      { tool: 'watchInterest', input: { words: '채용 관련 행사' } },
      topics('진로·취업'),
      { text: '채용 관련 행사를 지켜볼게요.' },
    ]);

    expect(response.status).toBe(200);
    expect(model.toolResults()).toEqual([{ result: 'watching', words: '채용 관련 행사', topics: ['진로·취업'] }]);
    expect((await interestsOf(user)).body).toMatchObject([{ words: '채용 관련 행사', topics: ['진로·취업'] }]);
  });
});

// Keeps the words as an interest, the topics call answering this list topic.
async function watchAs(user: TestUser, words: string, topic: string): Promise<void> {
  model.script(topics(topic));
  await withAccessToken(request(app.getHttpServer()).post('/interests'), user.accessToken).send({ words });
}

describe('unwatchInterest', () => {
  it('removes the interest whose words hold the kind said', async () => {
    const user = await signInUser(app);
    await watchAs(user, '배드민턴 모임', '운동');

    const response = await send(user, '배드민턴 이제 그만 알려 줘', [
      { tool: 'unwatchInterest', input: { words: '배드민턴' } },
      { text: '이제 배드민턴은 알려 드리지 않아요.' },
    ]);

    expect(response.status).toBe(200);
    expect(model.toolResults()).toEqual([{ result: 'removed', words: '배드민턴 모임' }]);
    expect((await interestsOf(user)).body).toEqual([]);
  });

  it.each(['운동', 'AI·코딩'])(
    'removes the interest whose list topic is %s, written as the list writes it',
    async (name) => {
      const user = await signInUser(app);
      await watchAs(user, '관심 있는 것', name);

      await send(user, `${name} 이제 그만 알려 줘`, [
        { tool: 'unwatchInterest', input: { words: name } },
        { text: '이제 알려 드리지 않아요.' },
      ]);

      expect(model.toolResults()).toEqual([{ result: 'removed', words: '관심 있는 것' }]);
      expect((await interestsOf(user)).body).toEqual([]);
    },
  );
});

describe('unwatchInterest finding nothing', () => {
  it('leaves an interest whose words hold the words said only inside a word', async () => {
    const user = await signInUser(app);
    await watchAs(user, '미술 전시', '미술·사진');

    await send(user, '술 그만 알려 줘', [
      { tool: 'unwatchInterest', input: { words: '술' } },
      { text: '지켜보던 게 없어요.' },
    ]);

    expect(model.toolResults()).toMatchObject([{ result: 'none' }]);
    expect((await interestsOf(user)).body).toMatchObject([{ words: '미술 전시' }]);
  });

  it('answers none when nothing is watched by the words', async () => {
    const user = await signInUser(app);

    await send(user, '등산 그만 알려 줘', [
      { tool: 'unwatchInterest', input: { words: '등산' } },
      { text: '지켜보던 게 없어요.' },
    ]);

    expect(model.toolResults()).toMatchObject([{ result: 'none' }]);
  });
});

describe('The chat', () => {
  it.each([
    ['answers', DRAWS_ANSWERS],
    ['answers and events', { clientCapabilities: ['library', 'answer', 'events'] }],
  ])('of an app that draws %s has the interest rules and tools', async (_drawn, more) => {
    await send(await signInUser(app), '네', [{ text: '네' }], more);

    expect(model.system()).toContain(INTEREST_RULES);
    expect(toolNames()).toEqual(expect.arrayContaining(['watchInterest', 'unwatchInterest', 'showInterestMatches']));
  });

  it('of an app that does not draw answers has neither', async () => {
    await send(await signInUser(app), '네', [{ text: '네' }], { clientCapabilities: ['library'] });

    expect(model.system()).not.toContain(INTEREST_RULES);
    expect(toolNames()).not.toContain('watchInterest');
    expect(toolNames()).not.toContain('unwatchInterest');
    expect(toolNames()).not.toContain('showInterestMatches');
  });
});

// P05 ticket 94: what matches the User's interests, read from the database at the Assistant's endpoint.
describe('showInterestMatches', () => {
  it('answers none, to offer to watch one, for a User with no hashtag who watches nothing, and draws nothing', async () => {
    const response = await send(await signInUser(app), '내 관심 행사 뭐 있어?', [
      { tool: 'showInterestMatches', input: { what: 'events' } },
      { text: '관심사를 알려 주시면 지켜볼게요.' },
    ]);

    expect(response.status).toBe(200);
    expect(model.toolResults()).toEqual([
      { result: 'none', reason: expect.stringContaining('watches no interest') as unknown },
    ]);
    expect(response.body).toMatchObject({ answer: null });
  });
});
