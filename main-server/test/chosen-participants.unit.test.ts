/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { choosesParticipants } from '../src/global-events/chosen-participants.js';

// Partitions by the labelling guide's own definition (eval/collection/labels/GUIDE.md): participants picked by a review,
// an interview, a screening or a stated number to select are chosen; first come, a capacity or a draw is open; the
// words used for a contest's prizes or a seminar's subject are no choice of participants.

describe('choosesParticipants', () => {
  it.each([
    ['a phone screening', 'A brief phone screening will be conducted with those who apply.'],
    ['a pre-screening', 'We will call you for a brief pre-screening to confirm your availability.'],
    ['participants selected after an interview', 'Participants will be selected after a short interview.'],
    ['a review of papers', '서류 심사 후 최종 합격자 발표'],
    ['an interview', '면접 후 최종 참여자를 선정합니다.'],
    ['a number to select', '38명 내외 선발 예정'],
    ['a selection method', '선발방법: 신청자 중 선발'],
    ['a selection announced', '▶ 선발 발표: 2026. 10. 5.(월)'],
    ['a counselling interview', '전화 면담 후 참여 여부를 안내합니다.'],
    ['a draw, then an interview', '선발방법: 추첨 후 면접'],
    ['first come and an interview', '선발 방법: 선착순 및 면접'],
    ['first come, then a review', '선착순 30명 선발 후 서류 검토'],
    ['a draw, then a talk', '추첨으로 선정 후 면담 진행'],
    ['a lottery, then an interview', 'Participants will be selected by lottery after an interview.'],
    ['an interview, then a lottery', 'After a short interview, participants will be selected by lottery.'],
    ['interviews, then a lottery', 'After interviews, participants will be selected by lottery.'],
    ['an interview and a draw', '면접 및 추첨으로 30명 선발'],
  ])('is true for %s', (_, text) => {
    expect(choosesParticipants(text)).toBe(true);
  });

  it.each([
    ['first come', '선발 방법: 선착순 선발'],
    ['first come by number', '선착순으로 선발하며 정원은 30명입니다.'],
    ['a capacity', '정원 30명, 넘치면 추첨'],
    ['a contest final', '심사를 통해 선정된 7팀이 최종 발표를 진행합니다.'],
    ['a seminar on screening', 'AI-based screening and management of chronic disease'],
    ['an interview skills class', '발표, 면접, 일상 대화에서도 나를 표현하는 법'],
    ['a recruiting talk', '✅ 선발혜택 : 인턴십 우대'],
    ['a link sent to those who signed up', '운영방식: ZOOM을 활용한 비대면(대상자 선정 후 ZOOM링크 발송 예정)'],
    ['a draw', '신청자 중 추첨으로 30명 선발'],
    ['a numbered first come', '선착순 30명 선발'],
    ['a draw as the method', '선발방법: 추첨'],
    ['first come in English', 'Participants will be selected based on application order.'],
    ['first come with papers to send', '선착순 30명 선발 (신청 서류 제출 필요)'],
    ['first come, then prize judging', '참가팀 선착순 20팀 선정 후 본선 심사'],
    ['a draw, then a film screening', 'Seats are selected by lottery. Screening at 7 pm.'],
  ])('is false for %s', (_, text) => {
    expect(choosesParticipants(text)).toBe(false);
  });
});
