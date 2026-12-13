/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ClassSession, classmatesOf, type FriendSession } from '../src/quests/classmates.js';

const PLACE = 'place-1';

const mine: ClassSession = { weekday: 'tuesday', startTime: '09:30', endTime: '10:45', placeId: PLACE, room: '101호' };

function friend(id: string, name: string, fields: Partial<ClassSession> = {}): FriendSession {
  return { ...mine, ...fields, user: { id, name, department: '경영학과' } };
}

describe('classmatesOf', () => {
  it('lists a Friend at the same Place and room at the same times', () => {
    expect(classmatesOf([mine], [friend('a', '김철수')])).toEqual([
      { id: 'a', name: '김철수', department: '경영학과' },
    ]);
  });

  it('leaves out the same times in another room', () => {
    expect(classmatesOf([mine], [friend('a', '김철수', { room: '102호' })])).toEqual([]);
  });

  it('leaves out the same room at another time', () => {
    expect(classmatesOf([mine], [friend('a', '김철수', { startTime: '11:00', endTime: '12:15' })])).toEqual([]);
    expect(classmatesOf([mine], [friend('a', '김철수', { endTime: '11:00' })])).toEqual([]);
  });

  it('leaves out another Place and another weekday', () => {
    expect(classmatesOf([mine], [friend('a', '김철수', { placeId: 'place-2' })])).toEqual([]);
    expect(classmatesOf([mine], [friend('a', '김철수', { weekday: 'thursday' })])).toEqual([]);
  });

  it('matches nobody for a time without a room or a Place, even one equally without', () => {
    expect(classmatesOf([{ ...mine, room: null }], [friend('a', '김철수', { room: null })])).toEqual([]);
    expect(classmatesOf([{ ...mine, placeId: null }], [friend('a', '김철수', { placeId: null })])).toEqual([]);
  });

  it('lists each Friend once, by name, whichever of the times they share', () => {
    const later: ClassSession = { ...mine, startTime: '13:00', endTime: '14:15' };
    expect(
      classmatesOf(
        [mine, later],
        [friend('b', '홍길동'), friend('a', '김철수'), friend('b', '홍길동', later), friend('c', '박영희', later)],
      ).map(({ name }) => name),
    ).toEqual(['김철수', '박영희', '홍길동']);
  });
});
