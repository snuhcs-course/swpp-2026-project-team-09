/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { bookingInput } from '../src/assistant/library/propose-library-booking.js';
import { REFUSAL_RULES, refuse, SHOWN_NOTE } from '../src/assistant/refusals/refusal-tools.js';
import { resolveFriend } from '../src/assistant/tools/resolve-friend.js';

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
