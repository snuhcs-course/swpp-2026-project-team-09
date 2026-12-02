/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: an edit's 일정 held in the form (P06 ticket 199): kept, added, changed and taken away, the event's and a
// cancelled step never touched; the order sent; the three kinds of place a step is stored with, as the place sheet
// sets them: a Place of the list, a point of the map with its name, and words alone.

import type { Quest, SubQuest } from '@/api/types';
import { quest as shownQuest } from '../support/room-sources';
import { formStepOf, stepChangesOf, storedStepsOf, withoutStep, withStep } from '@/features/party/form-steps';
import { emptyForm, formOf, missingOf } from '@/features/party/making';
import { placeToSend } from '@/features/places/typed-place';

function step(id: string, startsAt: string | null, more: Partial<SubQuest> = {}): SubQuest {
  return {
    id,
    attending: false,
    title: id,
    startsAt,
    endsAt: null,
    place: null,
    completion: 'by_time',
    cancelled: false,
    ended: false,
    ...more,
  };
}

const EVENT = step('event', '2026-12-07T10:30:00+09:00', { attending: true });
const MEET = step('meet', '2026-12-07T10:00:00+09:00', {
  endsAt: '2026-12-07T10:20:00+09:00',
  place: { placeId: null, label: '정문 앞 벤치', latitude: 37.46, longitude: 126.95 },
});
const LUNCH = step('lunch', '2026-12-07T12:00:00+09:00', {
  place: { placeId: 'p63', label: '학생회관', latitude: 37.4, longitude: 126.9 },
});
const GONE = step('gone', null, { cancelled: true });
const QUEST: Pick<Quest, 'subQuests'> = { subQuests: [EVENT, MEET, LUNCH, GONE] };

describe('stepChangesOf', () => {
  it('holds every step of an edit but the event’s and a cancelled one', () => {
    expect(storedStepsOf(QUEST).map(({ shown }) => shown.id)).toEqual(['meet', 'lunch']);
  });

  it('sends nothing for the steps as stored', () => {
    expect(stepChangesOf(QUEST, storedStepsOf(QUEST))).toEqual([]);
  });

  it('adds, then changes, then takes away last, so that the Quest is never without a step', () => {
    const [meet] = storedStepsOf(QUEST);
    const renamed = { ...meet, content: { ...meet.content, title: '모이기' } };
    const added = formStepOf('step-new', { title: '카페', startsAt: null, endsAt: null }, { words: '', picked: null });
    const steps = withStep(withoutStep(withStep(storedStepsOf(QUEST), renamed), 'lunch'), added);
    expect(stepChangesOf(QUEST, steps)).toEqual([
      { subQuestId: null, content: { title: '카페', startsAt: null, endsAt: null } },
      { subQuestId: 'meet', content: { ...meet.content, title: '모이기' } },
      { cancel: 'lunch' },
    ]);
  });
});

describe('the place a step is stored with', () => {
  const position = { latitude: 37.45016, longitude: 126.95259 };

  it('a building of the search keeps its Place while 장소 이름 stays its own', () => {
    expect(placeToSend('제1공학관 301동', { placeId: 'p301', position, words: '제1공학관 301동' }, [])).toEqual({
      placeId: 'p301',
    });
  });

  it('a point of the map, or a building renamed, is a point with the name typed', () => {
    expect(placeToSend('정문 앞 벤치', { placeId: null, position, words: '301동 근처' }, [])).toEqual({
      ...position,
      label: '정문 앞 벤치',
    });
    expect(placeToSend('301동 2층 라운지', { placeId: 'p301', position, words: '제1공학관 301동' }, [])).toEqual({
      ...position,
      label: '301동 2층 라운지',
    });
  });

  it('a name alone is words, or the Place it names', () => {
    const places = [{ id: 'p301', number: '301', name: '제1공학관', ...position }];
    expect(placeToSend('샤로수길 카페', null, places)).toEqual({ label: '샤로수길 카페' });
    expect(placeToSend('301동', null, places)).toEqual({ placeId: 'p301' });
  });
});

describe('missingOf in an edit', () => {
  it('asks for a time once 날짜 is set while no 일정 has one, as a new Quest does', () => {
    const quest = shownQuest({ subQuests: [step('only', null)] });
    const form = { ...formOf(quest, null), day: '2026-12-07T09:00:00+09:00' };
    expect(missingOf({ ...form, visibility: 'private' })).toEqual(['time']);
    expect(
      missingOf({ ...emptyForm(), visibility: 'private', title: 'x', day: form.day, steps: storedStepsOf(QUEST) }),
    ).toEqual([]);
  });
});
