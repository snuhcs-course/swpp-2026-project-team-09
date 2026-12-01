/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { chatAssistant } from '../src/assistant/chat/chat-assistant.js';
import {
  LIBRARY_ANSWER_RULES,
  LIBRARY_GROUP_RULES,
  LIBRARY_RULES,
  LIBRARY_STUDY_GROUP_RULES,
  LIBRARY_STUDY_RULES,
} from '../src/assistant/library/library-rules.js';
import { STUDY_GROUP_RULES } from '../src/assistant/lookup/study-group-tools.js';
import { chatServicesWithoutData } from './chat-services.js';

// On the user's phone (2026-12-01, Production), "관정스터디룸 예약해줘" was answered in words alone: the six group
// study rooms as a list, then how many people and when. The rules said so: words fitting several rooms were asked
// which one, and a room with no time was asked for it, both with no tool (P05 ticket 123). A room asked for bare now
// goes to a tool: a group study room to planStudyGroup, any other room for today to proposeLibraryBooking without a
// start. Not checked with a model: these read the built prompt only.

const GROUP_APPS = { group: LIBRARY_GROUP_RULES, 'study and group': LIBRARY_STUDY_GROUP_RULES };
const ANSWER_APPS = { answer: LIBRARY_ANSWER_RULES, study: LIBRARY_STUDY_RULES, ...GROUP_APPS };

describe('A group study room asked for with no time', () => {
  it("is planStudyGroup's, named Friends or not, with nothing asked back", () => {
    expect(STUDY_GROUP_RULES).toContain(
      'A 관정 group study room asked for with no time is studying together too, with or without Friends named, such as "관정스터디룸 예약해줘"',
    );
    expect(STUDY_GROUP_RULES).toContain('Never list the rooms or ask how many people or when');
  });

  it.each(Object.entries(GROUP_APPS))(
    'is left to planStudyGroup by the 관정도서관 rules of the %s app',
    (_app, rules) => {
      expect(rules).toContain('So is a group study room asked for with no time, with or without Friends');
      expect(rules).toContain(
        'When the words fit several bookable rooms, other than group study rooms asked with no time, which the rule on studying together takes, ask which one',
      );
    },
  );

  it('reaches the prompt of an app that says study-group', async () => {
    const { instructions, tools } = chatAssistant(await chatServicesWithoutData(), {
      drawsAnswers: true,
      drawsStudyGroup: true,
    });

    expect(instructions).toContain('"관정스터디룸 예약해줘", "그룹스터디룸 잡아 줘"');
    expect(Object.keys(tools)).toContain('planStudyGroup');
  });
});

describe('Another room asked for today with no time', () => {
  it.each(Object.entries(ANSWER_APPS))('is filled by proposeLibraryBooking for the %s app', (_app, rules) => {
    expect(rules).toContain(
      'asked for today with no time, such as "스튜디오 A 예약해 줘" or "미디어캐럴 잡아 줘", do not ask for the time either: call proposeLibraryBooking without start',
    );
    expect(rules).toContain('For any other room with no time, ask for it');
  });

  it('is still asked for its time in the text chat, whose rules stay as they were', () => {
    expect(LIBRARY_RULES).not.toContain('do not ask for the time either');
    expect(LIBRARY_RULES).toContain('When the User gave no time, ask for it');
  });
});
