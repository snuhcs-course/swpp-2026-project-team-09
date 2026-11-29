/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type INestApplication } from '@nestjs/common';
import { type Server } from 'node:http';
import { z } from 'zod';
import { postAssistantMessages } from './assistant.js';
import { type TestUser } from './friends.js';
import { LUNCH, MadePartyStage } from './made-party.js';

// The Assistant's change of a made 파티 keeps the step's end on its start's day (P06 ticket 86, PR 838 review): a
// moved end past midnight would be refused by 바꾸기, and a change shown before the rule, sent back with the messages,
// refuses no conversation.

const stage = new MadePartyStage();
const { made, ask, pressChange } = stage;
let app: INestApplication<Server>;
let leader: TestUser;

beforeAll(async () => {
  await stage.start();
  ({ app, leader } = stage);
});

afterAll(() => stage.stop());

const changeSchema = z.object({
  proposal: z.looseObject({ change: z.looseObject({ step: z.looseObject({ endsAt: z.string().nullable() }) }) }),
});

const DINNER = { ...LUNCH, startsAt: '2096-05-08T19:00:00+09:00' };

describe('A made 파티 moved late in the evening', () => {
  it('ends at 23:55 of its day, not past midnight, and 바꾸기 changes it', async () => {
    const questId = await made(DINNER);

    const response = await ask(DINNER, questId, { ...DINNER, startsAt: '2096-05-08T23:30:00+09:00' });

    expect(response.status).toBe(200);
    expect(new Date(changeSchema.parse(response.body).proposal.change.step.endsAt ?? '')).toEqual(
      new Date('2096-05-08T23:55:00+09:00'),
    );
    expect((await pressChange(response.body)).status).toBe(200);
  });
});

describe('A change shown before the rule, sent back', () => {
  it('with an end on a later day, refuses no message of the conversation', async () => {
    const questId = await made(DINNER);
    const shown = await ask(DINNER, questId, { ...DINNER, startsAt: '2096-05-08T22:00:00+09:00' });
    const { proposal } = changeSchema.parse(shown.body);
    const before = {
      ...proposal,
      change: { ...proposal.change, step: { ...proposal.change.step, endsAt: '2096-05-09T00:30:00+09:00' } },
    };
    stage.model.script({ text: '…' });

    const response = await postAssistantMessages(
      app,
      leader.accessToken,
      [
        { role: 'user', text: '파티 만들어줘' },
        { role: 'assistant', text: '바꾸기를 누르면 바뀌어요.', cards: [], proposal: before },
        { role: 'user', text: '고마워' },
      ],
      { clientCapabilities: ['party-change'] },
    );

    expect(response.status).toBe(200);
  });
});
