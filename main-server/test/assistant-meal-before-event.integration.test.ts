/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerReply } from '../src/assistant/dto/answer.dto.js';
import { askerConstraints, DATE, eventPlanned, meal, StepsStage } from './steps-stage.js';

// "점심 먹고 설명회 갈래": the lunch, a step that can move, comes right before the event, a step at a fixed time, so it
// leaves in time to walk there, as before a Class (steps/step-ahead.ts). When no lunch fits before the event, the lunch
// answers none, and the event stays a step done, not one "out of reach" behind a lunch that was never planned.

const steps = new StepsStage();
const { stage } = steps;

beforeAll(() => steps.start());

afterAll(() => steps.stop());

const SAID = { text: '점심 먹고 설명회 가요.' };

const lunchOf = (answers: AnswerReply[] | undefined): AnswerReply | undefined =>
  answers?.find(({ input }) => input.kind === 'meal');

describe('"점심 먹고 설명회 갈래", the event at 13:00 in 문화관', () => {
  it('plans the lunch to leave in time to walk to the event, and both steps are done', async () => {
    await steps.morning();
    const hall = (await stage.numbered('73')).id;
    const event = await steps.eventAt('AI 커리어 설명회', '13:00', '15:00');

    const reply = await steps.asked([meal('lunch'), ...eventPlanned(event), SAID], '점심 먹고 설명회 갈래');

    const lunch = lunchOf(reply.answers);
    const [plan] = lunch?.plans ?? [];
    expect(askerConstraints(lunch?.input)).toContainEqual({
      kind: 'leaveBy',
      time: '13:00',
      placeId: hall,
      source: 'step',
    });
    const [part] = plan?.parts ?? [];
    expect(part?.next?.place?.placeId).toBe(hall);
    const walk = (Date.parse(`${DATE}T13:00:00+09:00`) - Date.parse(plan?.endAt ?? '')) / 60_000;
    expect(walk).toBeGreaterThan(0);
    expect(reply.steps?.map(({ kind, status }) => ({ kind, status }))).toEqual([
      { kind: 'meal', status: 'shown' },
      { kind: 'events', status: 'shown' },
    ]);
  });

  it('with no lunch that fits before it, has the lunch say so, and the event stays done', async () => {
    await steps.morning();
    await stage.asking(DATE, '12:40');
    const event = await steps.eventAt('AI 커리어 설명회', '12:50', '15:00');

    const reply = await steps.asked([meal('lunch'), ...eventPlanned(event), SAID], '점심 먹고 설명회 갈래');

    const lunch = lunchOf(reply.answers);
    expect(lunch?.plans).toEqual([]);
    expect(lunch?.noPlan).not.toBeNull();
    expect(reply.steps?.find(({ kind }) => kind === 'events')).toMatchObject({ status: 'shown', reason: null });
    expect(reply.steps?.find(({ kind }) => kind === 'meal')).toMatchObject({
      status: 'not-done',
      reason: '시간 안에 다녀올 수 있는 식당이 없어요',
    });
    expect(reply.text).toContain('점심은 뒤 일정에 맞춰 다시 짜 보니 시간 안에 다녀올 수 있는 식당이 없어요.');
  });
});
