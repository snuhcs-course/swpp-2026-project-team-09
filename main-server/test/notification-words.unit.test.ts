/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Fable 5.2  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 ******************************************************************************/

import { cardAddress } from '../src/notifications/card-address.js';
import { identityOf } from '../src/notifications/notification.js';
import { wordsOf } from '../src/notifications/notification-words.js';

const QUEST_ID = '0b9f7c5e-2a4d-4e8b-9c1a-3f6e5d7a8b90';
const FRIEND_ID = 'c1d2e3f4-5a6b-4c7d-8e9f-0a1b2c3d4e5f';
// 12:18 in Korea.
const AT = new Date('2026-11-17T03:18:00Z');

describe('The words of an answer to an invitation', () => {
  it.each([
    ['accepted', '민수', '민수가 수락했어요'],
    ['accepted', '지은', '지은이 수락했어요'],
    ['declined', '민수', '민수가 못 온대요'],
    ['declined', '지은', '지은이 못 온대요'],
  ] as const)(
    '%s by %s reads "%s", under the Quest’s title, on the party’s card, ringing no phone',
    (kind, friendName, title) => {
      expect(
        wordsOf({ kind, questId: QUEST_ID, questTitle: '저녁 같이', friendId: FRIEND_ID, friendName }, AT),
      ).toEqual({
        title,
        ahead: null,
        line: '저녁 같이',
        card: { kind: 'party', id: QUEST_ID },
        about: FRIEND_ID,
        rings: false,
        body: null,
      });
    },
  );
});

describe('The words of the time to leave', () => {
  const leaveBy = { kind: 'leave-by', questId: QUEST_ID, placeLabel: '학생회관식당', walkMinutes: 15 } as const;

  it('reads "지금 나서요" once the time has come and the time in Korea before it, with the walk under it, and rings', () => {
    expect(wordsOf(leaveBy, AT)).toEqual({
      title: '지금 나서요',
      ahead: '12:18 나설 시각',
      line: '학생회관식당까지 걸어서 15분',
      card: { kind: 'party', id: QUEST_ID },
      about: null,
      rings: true,
      body: '학생회관식당까지 걸어서 15분이에요.',
    });
  });

  it('writes the hour and the minutes with a leading zero', () => {
    expect(wordsOf(leaveBy, new Date('2026-11-17T00:05:00Z')).ahead).toBe('09:05 나설 시각');
  });
});

describe('The words of a new match of a watched interest', () => {
  const news = { kind: 'interest-new', id: QUEST_ID, startsAt: AT, placeLabel: '학생회관' } as const;

  it('names an event with the subject particle, with its start in Korea and its Place, on its card, and rings', () => {
    expect(wordsOf({ ...news, subject: 'event', title: '2026 하반기 채용박람회' }, AT)).toEqual({
      title: '2026 하반기 채용박람회가 떴어요',
      ahead: null,
      line: '11/17(화) 12:18 학생회관',
      card: { kind: 'event', id: QUEST_ID },
      about: null,
      rings: true,
      body: '11/17(화) 12:18 학생회관이에요.',
    });
  });

  it('names a Quest as recruiting, on its party card', () => {
    expect(wordsOf({ ...news, subject: 'quest', title: '배드민턴 칠 사람' }, AT)).toMatchObject({
      title: '배드민턴 칠 사람 모집이 떴어요',
      card: { kind: 'party', id: QUEST_ID },
    });
  });

  it.each([
    [null, '학생회관', '학생회관', '학생회관이에요.'],
    [null, '아크로', '아크로', '아크로예요.'],
    [AT, null, '11/17(화) 12:18', '11/17(화) 12:18에 시작해요.'],
    [null, null, '', '맡겨 둔 관심에 맞아요.'],
  ])('leaves out what is unknown: %s and %s give "%s" and "%s"', (startsAt, placeLabel, line, body) => {
    expect(wordsOf({ ...news, subject: 'event', title: '전시', startsAt, placeLabel }, AT)).toMatchObject({
      line,
      body,
    });
  });
});

describe('The day of a time in a Notification', () => {
  const news = { kind: 'interest-new', id: QUEST_ID, subject: 'event', title: '전시', placeLabel: null } as const;
  // AT is Tuesday 17 November 2026 at 12:18 in Korea. A Notification is read on later days too, so even today's and
  // tomorrow's times say their date.
  it.each([
    ['later today', '2026-11-17T14:00:00Z', '11/17(화) 23:00'],
    ['tomorrow just after midnight in Korea', '2026-11-17T15:10:00Z', '11/18(수) 00:10'],
    ['any later day, without a year', '2026-11-27T05:00:00Z', '11/27(금) 14:00'],
    ['a day of another year', '2027-01-04T00:30:00Z', '1/4(월) 09:30'],
  ])('says the date %s', (_case, startsAt, line) => {
    expect(wordsOf({ ...news, startsAt: new Date(startsAt) }, AT).line).toBe(line);
  });
});

describe('The words of a changed step', () => {
  const changed = {
    kind: 'step-changed',
    questId: QUEST_ID,
    questTitle: '저녁 같이',
    byId: FRIEND_ID,
    byName: '민수',
    stepTitle: '정문 앞에서 만나기',
    startsAt: new Date('2026-11-18T05:10:00Z'),
    cancelled: false,
  } as const;

  it('name the 파티 and who changed it, and the date, the time and the step it became; it rings', () => {
    expect(wordsOf(changed, AT)).toEqual({
      title: '민수가 일정을 바꿨어요',
      ahead: null,
      line: '저녁 같이 · 11/18(수) 14:10 정문 앞에서 만나기로 바뀌었어요',
      card: { kind: 'party', id: QUEST_ID },
      about: FRIEND_ID,
      rings: true,
      body: '저녁 같이 · 11/18(수) 14:10 정문 앞에서 만나기로 바뀌었어요.',
    });
  });

  it.each([
    ['a step without a start', { startsAt: null }, '저녁 같이 · 정문 앞에서 만나기로 바뀌었어요'],
    [
      'a step whose title ends in a consonant',
      { stepTitle: '점심' },
      '저녁 같이 · 11/18(수) 14:10 점심으로 바뀌었어요',
    ],
    ['a step whose title ends in ㄹ', { stepTitle: '산책길' }, '저녁 같이 · 11/18(수) 14:10 산책길로 바뀌었어요'],
    ['a cancelled step, as before', { cancelled: true }, "저녁 같이 · '정문 앞에서 만나기' 취소"],
  ])('word %s', (_case, change, line) => {
    expect(wordsOf({ ...changed, ...change }, AT).line).toBe(line);
  });
});

describe('The words of a Holder Note', () => {
  it('name its writer, and are the words alone in the line and the push, about the writer; it rings', () => {
    const words = '5분 늦어요. 파란 에코백 들고 갈게요';
    expect(wordsOf({ kind: 'holder-note', questId: QUEST_ID, userId: FRIEND_ID, name: '이서연', words }, AT)).toEqual({
      title: '이서연님의 한마디',
      ahead: null,
      line: words,
      card: { kind: 'party', id: QUEST_ID },
      about: FRIEND_ID,
      rings: true,
      body: words,
    });
  });
});

describe('The identity of a Notification', () => {
  it('is its kind and its card', () => {
    expect(identityOf('accepted', { kind: 'party', id: QUEST_ID })).toBe(
      'accepted:party:0b9f7c5e-2a4d-4e8b-9c1a-3f6e5d7a8b90',
    );
  });

  it('ends with the person it is about, when it is about one', () => {
    expect(identityOf('declined', { kind: 'party', id: QUEST_ID }, FRIEND_ID)).toBe(
      'declined:party:0b9f7c5e-2a4d-4e8b-9c1a-3f6e5d7a8b90:c1d2e3f4-5a6b-4c7d-8e9f-0a1b2c3d4e5f',
    );
  });
});

describe('The address of a card', () => {
  it('opens the card on the main screen', () => {
    expect(cardAddress({ kind: 'party', id: QUEST_ID })).toBe('/main?card=party:0b9f7c5e-2a4d-4e8b-9c1a-3f6e5d7a8b90');
  });

  it('takes a kind with a hyphen and an id with dots and commas', () => {
    expect(cardAddress({ kind: 'study-space', id: '7F-7A.zone2,3' })).toBe('/main?card=study-space:7F-7A.zone2,3');
  });

  it.each([
    ['an uppercase kind', { kind: 'Party', id: QUEST_ID }],
    ['an empty kind', { kind: '', id: QUEST_ID }],
    ['an empty id', { kind: 'party', id: '' }],
    ['an id with a slash', { kind: 'party', id: 'a/b' }],
    ['an id with a space', { kind: 'party', id: 'a b' }],
  ])('refuses %s', (_case, card) => {
    expect(() => cardAddress(card)).toThrow();
  });
});
