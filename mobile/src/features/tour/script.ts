/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { TourShape } from './rules';

// The Tour's script (P09): its chapters in their order, and for each step what it points at, the guide's line, and whether
// it waits for 다음 or for a press of what it points at. All of the guide's lines live here, in plain, unhurried 반말; the
// app's own words stay in 해요체.

// The guide's name, shown over its lines and read out with its picture.
export const GUIDE_NAME = '샤샤';

// What the Tour points at, each registered by the screen that draws it (`useTourAnchor`).
export type AnchorName =
  | 'map.area'
  | 'map.friends'
  | 'map.quests'
  | 'map.ask'
  | 'answer.words'
  | 'answer.together'
  | 'answer.history'
  | 'answer.main'
  | 'quests.made'
  | 'quests.done'
  | 'post.body'
  | 'post.join'
  | 'room.activate'
  | 'map.member'
  // The tabs' own tours (tickets 09 and 11).
  | 'party.tabs'
  | 'party.post'
  | 'party.write'
  | 'events.filters'
  | 'events.star'
  | 'events.party'
  | 'today.waiting'
  | 'today.quests'
  | 'today.library'
  | 'me.week'
  | 'me.week.add'
  | 'me.sharing'
  | 'me.friends';

// The screen a step opens as it starts, when its thing is on another: the Quest list, the story's 모집글, the room of
// the Quest joined there, or the map.
export type TourScreen = 'quests' | 'post' | 'room' | 'map';

export interface TourStep {
  anchor: AnchorName;
  says: string;
  // A step that waits for a press of what it lights, with the words it types there first.
  press?: { types?: string };
  opens?: TourScreen;
}

export interface TourChapter {
  name: string;
  steps: readonly TourStep[];
}

export const CHAPTERS: readonly TourChapter[] = [
  {
    name: '지도',
    steps: [
      { anchor: 'map.area', says: '여기가 캠퍼스 지도야. 나, 친구, 파티가 전부 여기 보여.' },
      { anchor: 'map.friends', says: '친구가 지금 어느 건물에 있는지는 여기서 봐.' },
      { anchor: 'map.quests', says: '오늘 할 일은 전부 퀘스트에 모여. 이따 같이 열어 보자.' },
    ],
  },
  {
    name: 'AI에게 묻기',
    steps: [
      { anchor: 'map.ask', says: '궁금한 건 여기에 물어봐. 한번 눌러 볼래?', press: { types: '배고파' } },
      { anchor: 'answer.words', says: 'AI는 제안만 해. 실행은 네가 눌러야 돼.' },
      { anchor: 'answer.together', says: '친구랑 먹고 싶으면 + 같이. 둘 다 비는 시간을 찾아 줘.' },
      {
        anchor: 'answer.history',
        says: '답을 닫아도 대화는 남아. 여기나 입력창 위 ‘이어서’를 누르면 다시 볼 수 있어.',
      },
      { anchor: 'answer.main', says: '마음에 들면 눌러서 퀘스트로 만들어 봐.', press: {} },
    ],
  },
  {
    name: '퀘스트',
    steps: [
      {
        anchor: 'quests.made',
        says: '방금 넣은 게 퀘스트가 됐어. 강의도 약속도 파티도 다 퀘스트야.',
        opens: 'quests',
      },
      { anchor: 'quests.done', says: '끝낸 건 동그라미를 눌러.', press: {} },
    ],
  },
  {
    name: '파티',
    steps: [
      {
        anchor: 'post.body',
        says: '파티는 여럿이 하는 퀘스트야. 언제, 어디서, 누가 오는지 모집글에 있어.',
        opens: 'post',
      },
      { anchor: 'post.join', says: '같이 하고 싶으면 참여하기.', press: {} },
      {
        anchor: 'room.activate',
        says: '만날 때가 되면 켜. 켠 동안만 멤버끼리 위치가 보여.',
        press: {},
        opens: 'room',
      },
      { anchor: 'map.member', says: '유나가 지도에 떴지? 끄면 다시 안 보여.', opens: 'map' },
    ],
  },
];

export const SHAPE: TourShape = CHAPTERS.map(({ steps }) => steps.length);

// The start sheet's words under its title: what the Tour does, and that what shows during it is made up and is not
// kept, which "예시 화면" recalls while Practice lasts.
export const START_WORDS =
  '지도, AI, 퀘스트, 파티를 직접 눌러 보면서 익혀. 둘러보는 동안 보이는 건 예시고, 아무것도 저장되지 않아.';

// The chapters' names, for the start sheet and the chapter label.
export const CHAPTER_NAMES: readonly string[] = CHAPTERS.map(({ name }) => name);
