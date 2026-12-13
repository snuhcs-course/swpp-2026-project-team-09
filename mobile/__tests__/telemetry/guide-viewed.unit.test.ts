/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { GUIDE_KEYS } from '@/telemetry/events';
import { noteGuide } from '@/telemetry/opened';
import { track } from '@/telemetry/usage';

// `guide_viewed` (P08 ticket 18) carries only the list or one of the 12 guides' keys. Partitions: the list, a key of
// the 12, a key outside them. The 12 are the main server's content's own.

jest.mock('@/telemetry/usage', () => ({ track: jest.fn() }));

// oxlint-disable-next-line no-underscore-dangle -- Jest gives each test file its own folder by this name
declare const __dirname: string;
const { readFileSync } = jest.requireActual<{ readFileSync: (file: string, encoding: 'utf8') => string }>('node:fs');
const { join } = jest.requireActual<{ join: (...parts: string[]) => string }>('node:path');

describe('guide_viewed', () => {
  beforeEach(() => {
    jest.mocked(track).mockClear();
  });

  it('sends the list and a known guide by its key', () => {
    noteGuide('list');
    noteGuide('kwanjeong');

    expect(jest.mocked(track).mock.calls).toEqual([
      ['guide_viewed', { guide: 'list' }],
      ['guide_viewed', { guide: 'kwanjeong' }],
    ]);
  });

  it('sends nothing for a key outside the 12', () => {
    noteGuide('a-new-guide');

    expect(track).not.toHaveBeenCalled();
  });

  it("lists exactly the quests of the main server's 새내기 가이드 content", () => {
    const content = readFileSync(join(__dirname, '../../../main-server/content/tutorial.yaml'), 'utf8');
    const quests = content.slice(content.indexOf('\nquests:'));
    const keys = [...quests.matchAll(/^ {2}- key: ([a-z\d-]+)$/gmu)].map(([, key]) => key);

    expect(keys).toEqual([...GUIDE_KEYS]);
  });
});
