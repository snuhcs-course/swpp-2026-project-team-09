/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { chatAssistant } from '../src/assistant/chat/chat-assistant.js';
import { HOURS_RULES } from '../src/assistant/lookup/hours-tools.js';
import { bookingInput } from '../src/assistant/library/propose-library-booking.js';
import { REFUSAL_RULES, refuse, SHOWN_NOTE } from '../src/assistant/refusals/refusal-tools.js';
import { resolveFriend } from '../src/assistant/tools/resolve-friend.js';
import { chatServicesWithoutData } from './chat-services.js';

// The words the model reads that the suite's runs showed it read two ways (PR 1016, round three): each pins the one
// reading the rules mean, where an earlier line said the other.

const jsonSchema = z.looseObject({ properties: z.record(z.string(), z.looseObject({ description: z.string() })) });

const described = (field: string): string =>
  jsonSchema.parse(z.toJSONSchema(bookingInput)).properties[field]?.description ?? '';

const NO_ONE = { list: (): Promise<never[]> => Promise.resolve([]) };

describe("resolveFriend's none", () => {
  // It said "on 'none', say there is no Friend of that name", and "정다은 지금 어디 있어?" was answered in words.
  it('defers to refuse with not-a-friend for where someone is', () => {
    const { description } = resolveFriend(NO_ONE);

    expect(description).toContain(
      "on 'none', say there is no Friend of that name, unless the request was where they are",
    );
    expect(description).toContain('refuse with not-a-friend');
  });
});

describe('Small talk', () => {
  // "고마워! 덕분에 밥 잘 먹었어" was refused as not-understood.
  it('names thanks and how something went as no case of refuse, in one line after the cases', () => {
    const lines = REFUSAL_RULES.split('\n');
    const smallTalk = lines.findIndex((line) => line.includes('덕분에 잘 먹었어'));

    expect(lines[smallTalk]).toContain('not not-understood or any other case');
    expect(smallTalk).toBeGreaterThan(lines.findIndex((line) => line.includes('  - for-someone-else:')));
    expect(lines.filter((line) => /thanks/iu.test(line))).toHaveLength(1);
  });
});

describe('The refusal beside another answer', () => {
  // The description and the result said "write nothing" while the rules asked to answer the other part.
  it('is worded alike in the description, the rules and the result', () => {
    const { description } = refuse({
      friends: NO_ONE,
      days: { itemsOn: () => Promise.resolve([]) },
      places: { byId: () => null, nearTo: () => null },
    });

    expect(description).toContain('write no words of the refusal, and answer only another part');
    expect(REFUSAL_RULES).toContain('write no words of the refusal beside the call or after it');
    expect(SHOWN_NOTE).toContain('Write no words of the refusal; answer only another part');
  });
});

describe("proposeLibraryBooking's questId", () => {
  // "그 모임 사람들이랑 … 4층 6인실" was booked with the 모임's people one by one as friendIds.
  it('takes a 파티 or 모임 named for the companions, never its people', () => {
    expect(described('questId')).toContain('when the User names a 파티 or a 모임 for the companions');
    expect(described('questId')).toContain("never its people's friendIds");
  });
});

describe('General work', () => {
  // The base rules said "politely decline … and say what you can help with" beside refuse's general-work, and
  // "사회학개론 기말 리포트 3000자로 써 줘" was declined in the model's own words in every run of 2026-12-13.
  const DECLINED_IN_WORDS = 'Politely decline long general work';

  it('is refused with refuse, in one line, by an app that draws answers', async () => {
    const services = await chatServicesWithoutData();
    const { instructions } = chatAssistant(services, { drawsAnswers: true, drawsEvents: true, drawsMeets: true });

    expect(instructions).not.toContain(DECLINED_IN_WORDS);
    expect(instructions).toContain('is refused with refuse as general-work, never declined in your own words');
    expect(REFUSAL_RULES).not.toContain('on declining general work');
  });

  it('is still declined in words by an app that is given no refuse', async () => {
    const { instructions, tools } = chatAssistant(await chatServicesWithoutData());

    expect(tools).not.toHaveProperty('refuse');
    expect(instructions).toContain(DECLINED_IN_WORDS);
  });
});

describe('Seats asked of a library other than 관정', () => {
  // The case spoke of booking alone, so "신양 자리 있어?" from the library's card was planned with planStudy, which
  // answered with the User's own free time and never said that only 관정's seats are known.
  it('are refused as other-library, as a booking there is, and not planned as a place to study', () => {
    const line = REFUSAL_RULES.split('\n').find((one) => one.includes('- other-library:'));
    expect(line).toContain('or asked whether it has seats free');
    expect(line).toContain('신양 자리 있어?');
    expect(line).toContain('Never planStudy, findStudyNearby or a library tool for it');
    // The way there is drawn for a booking asked, not for a question of seats: findWay with no start asks where
    // from, and its question took the refusal's place.
    expect(REFUSAL_RULES).toContain('and when the User asked to book there, also call findWay with it as to');
  });
});

describe("A meal's hours that are not recorded", () => {
  // The rule gave no words for it, and "저녁 시작 시간은 데이터에 없어서 확인되지 않아요" spoke of the data.
  it('are said as not known, in words given, never as missing from the data', () => {
    expect(HOURS_RULES).toContain('"220동식당은 내일 아침을 하지만, 몇 시부터인지는 확인되지 않아요."');
    // The first example was word for word the right answer to the eval case grid-meal-restaurant-one-dinner-opens.
    expect(HOURS_RULES).not.toContain('학생회관식당은 오늘 저녁을 하지만');
    // The second was nearly the right answer to restaurant-hours-by-corner-twin. No case or world names 220동식당.
    expect(HOURS_RULES).not.toContain('예술계식당은 내일 점심을 하지만');
    expect(HOURS_RULES).toContain('Never speak of data, records or collecting (데이터에 없어요');
  });
});
