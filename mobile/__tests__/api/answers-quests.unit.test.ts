/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-23  Opus 5.5   prompted by TaeHyun79
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions, for each check of an answer about Quests: the documented shape, each checked field left out, null and of
// another type, and null where it is allowed. Expected values: main-server's README (Quests) and GLOSSARY (Sub Quest).

import { omit, type Variant, wrongFields } from '../support/answer-variants';
import { type Guard, isBoard, isEventName, isHolder, isJoinPolicy, isPlace, isSubQuest } from '@/api/server/answers';
import { isQuest, isQuests } from '@/api/server/quest-answers';

function checks<Answer>(guard: Guard<Answer>, accepted: readonly Variant[], refused: readonly Variant[]): void {
  it.each(accepted)('%s → accepted', (_, answer) => {
    expect(guard(answer)).toBe(true);
  });
  it.each(refused)('%s → refused', (_, answer) => {
    expect(guard(answer)).toBe(false);
  });
}

const EVENT_NAME = { id: 'e1', title: '지능형통신 연합전공 설명회' };
const POINT = {
  placeId: null,
  label: '뉴미디어통신공동연구소 이충웅홀(132동 103호)',
  latitude: 37.45487,
  longitude: 126.95407,
};
const SUB_QUEST = {
  id: 's1',
  attending: true,
  title: '지능형통신 연합전공 설명회',
  startsAt: '2026-10-13T08:00:00.000Z',
  endsAt: null,
  place: POINT,
  completion: 'by_hand',
  cancelled: false,
  done: false,
  ended: false,
};
const { done: _done, ...WITHOUT_DONE } = SUB_QUEST;
const HOLDER = { id: 'u1', name: '홍길동', department: '컴퓨터공학부' };
const QUEST = {
  id: 'q1',
  title: '지능형통신 연합전공 설명회',
  globalEvent: EVENT_NAME,
  leader: HOLDER,
  capacity: 4,
  joinPolicy: 'closed',
  board: null,
  description: '',
  createdAt: '2026-10-06T08:00:00.000Z',
  holders: [HOLDER],
  subQuests: [SUB_QUEST],
  classQuest: false,
  waitingJoinRequests: 0,
};

describe('isEventName', () => {
  checks(
    isEventName,
    [
      ["a Quest's Global Event", EVENT_NAME],
      ['no Global Event, null', null],
    ],
    wrongFields(EVENT_NAME, { id: [1], title: [1] }),
  );
});

describe('isPlace', () => {
  checks(
    isPlace,
    [
      ['a point on the map with its label', POINT],
      ['a Place of the list', { ...POINT, placeId: 'pl1', label: '제1공학관' }],
      ['only the words the User wrote', { ...POINT, latitude: null, longitude: null }],
      ['no place, null', null],
    ],
    wrongFields(POINT, { placeId: [1], label: [1], latitude: ['37.45487'], longitude: ['126.95407'] }, ['placeId']),
  );
});

describe('isSubQuest', () => {
  checks(
    isSubQuest,
    [
      ['the attending Sub Quest', SUB_QUEST],
      [
        'one ended by time, without a start',
        { ...SUB_QUEST, startsAt: null, endsAt: '2026-10-13T09:00:00.000Z', completion: 'by_time' },
      ],
      ['one without a place', { ...SUB_QUEST, place: null }],
      // The per-step done is no longer read (P06 ticket 190): the main server still sends `done: false` for older apps.
      ['one without the old per-step done', WITHOUT_DONE],
    ],
    wrongFields(
      SUB_QUEST,
      {
        id: [1],
        title: [1],
        startsAt: [1],
        endsAt: [1],
        place: ['132동'],
        completion: ['by_place'],
        attending: ['true'],
        cancelled: ['false'],
        ended: ['false'],
      },
      ['startsAt', 'endsAt', 'place'],
    ),
  );
});

describe('isHolder', () => {
  checks(isHolder, [['a Holder', HOLDER]], wrongFields(HOLDER, { id: [1], name: [1], department: [1] }));
});

describe('isJoinPolicy', () => {
  checks(
    isJoinPolicy,
    ['open', 'approval', 'closed'].map((policy): Variant => [policy, policy]),
    [
      ['public', 'public'],
      ['null', null],
    ],
  );
});

describe('isBoard', () => {
  checks(
    isBoard,
    [...['meal', 'career', 'hobby', 'show'].map((board): Variant => [board, board]), ['no Board, null', null]],
    [
      ['study', 'study'],
      ['1', 1],
    ],
  );
});

describe('isQuest', () => {
  checks(
    isQuest,
    [
      ['a Closed Quest for a Global Event', QUEST],
      [
        'an Open Quest on a Board',
        { ...QUEST, globalEvent: null, joinPolicy: 'open', board: 'meal', description: '학관' },
      ],
      ['a Class Quest', { ...QUEST, globalEvent: null, leader: null, createdAt: null, classQuest: true }],
    ],
    wrongFields(
      QUEST,
      {
        id: [1],
        title: [1],
        globalEvent: ['설명회'],
        leader: [{ id: 'u1' }],
        capacity: ['4'],
        joinPolicy: ['public'],
        board: ['study'],
        description: [1],
        createdAt: [1],
        holders: ['홍길동', [{ id: 'u1' }]],
        subQuests: [[omit(SUB_QUEST, 'completion')]],
        classQuest: ['false'],
        waitingJoinRequests: ['0'],
      },
      ['globalEvent', 'leader', 'board', 'createdAt'],
    ),
  );
});

const MEMBER = { user: HOLDER, state: 'accepted', lateMinutes: null };

describe('isQuest with its members', () => {
  checks(
    isQuest,
    [
      ['no members, from a main server before them', QUEST],
      ['no member, a Class Quest', { ...QUEST, members: [] }],
      [
        'a member in each state',
        {
          ...QUEST,
          members: [
            MEMBER,
            { ...MEMBER, state: 'invited' },
            { ...MEMBER, state: 'late', lateMinutes: 5 },
            { ...MEMBER, state: 'declined' },
          ],
        },
      ],
    ],
    [
      ['members null', { ...QUEST, members: null }],
      ['members not a list', { ...QUEST, members: MEMBER }],
      ...wrongFields(MEMBER, { user: [{ id: 'u1' }], state: ['maybe'], lateMinutes: ['5'] }, ['lateMinutes']).map(
        ([label, member]): Variant => [`a member with ${label}`, { ...QUEST, members: [MEMBER, member] }],
      ),
    ],
  );
});

// 한마디 (A05): main-server's README (Quests).
const HOLDER_NOTE = { text: '회색 코트, 정문 왼쪽이에요', notedAt: '2026-11-29T00:36:00.000Z' };

describe('isQuest with its members’ 한마디', () => {
  checks(
    isQuest,
    [
      ['none, null for a member who left none', { ...QUEST, members: [{ ...MEMBER, holderNote: null }] }],
      ['one', { ...QUEST, members: [MEMBER, { ...MEMBER, holderNote: HOLDER_NOTE }] }],
    ],
    [
      ['one not an object', { ...QUEST, members: [{ ...MEMBER, holderNote: '회색 코트' }] }],
      ...wrongFields(HOLDER_NOTE, { text: [1], notedAt: [1] }).map(([label, holderNote]): Variant => [
        `one with ${label}`,
        { ...QUEST, members: [{ ...MEMBER, holderNote }] },
      ]),
    ],
  );
});

// A booking party's room request (P10 ticket 13), for the map's Quest tag: main-server's README (Quests), ticket 08.
const ROOM_REQUEST = { id: 'r1', status: 'gathering', consented: 1, asked: 3 };

describe('isQuest with its room request', () => {
  checks(
    isQuest,
    [
      ['none, from a main server before it', QUEST],
      ['none, null for every Quest but a booking party', { ...QUEST, roomRequest: null }],
      ["a booking party's request gathering", { ...QUEST, roomRequest: ROOM_REQUEST }],
      ['one booked', { ...QUEST, roomRequest: { ...ROOM_REQUEST, status: 'booked', consented: 3 } }],
      // Read as no tag, so that a status a later main server adds keeps the Quest.
      ['one with a status this app does not know', { ...QUEST, roomRequest: { ...ROOM_REQUEST, status: 'waiting' } }],
    ],
    [
      ['a request not an object', { ...QUEST, roomRequest: 'r1' }],
      ...wrongFields(ROOM_REQUEST, { id: [1], status: [1], consented: ['1'], asked: ['3'] }).map(
        ([label, request]): Variant => [`a request with ${label}`, { ...QUEST, roomRequest: request }],
      ),
    ],
  );
});

// The room the library booked for the Quest's booking party (P05 ticket 68, P10 ticket 25): main-server's README.
describe('isQuest with its booked room', () => {
  checks(
    isQuest,
    [
      ['none, from a main server before it', QUEST],
      ['none, null while nothing is booked', { ...QUEST, bookedRoom: null }],
      ['the room the library booked', { ...QUEST, bookedRoom: 'G412' }],
    ],
    [
      ['a room not a text', { ...QUEST, bookedRoom: 412 }],
      ['an empty room', { ...QUEST, bookedRoom: '' }],
    ],
  );
});

describe('isQuests', () => {
  checks(
    isQuests,
    [
      ["the User's Quests", [QUEST]],
      ['no Quest', []],
    ],
    [
      ['one Quest outside a list', QUEST],
      ['an item with no waitingJoinRequests', [QUEST, omit(QUEST, 'waitingJoinRequests')]],
    ],
  );
});
