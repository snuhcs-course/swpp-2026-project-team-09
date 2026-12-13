/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-20  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ApiClient } from '@/api/client';
import { ApiError } from '@/api/errors';
import { now } from '@/clock';
import type { OnboardingAnswers, Profile } from '@/api/types';
import { CAMPUS_BOUNDS, isInside } from '@/map/campus';
import { keep, readKept } from '@/storage/kept';
import { answer } from './answer';
import { mockAssistantReply, mockRecalculation, mockTap } from './assistant';
import { replyWithOtherFriends, withOtherFriends } from './other-friends';
import { MY_FRIEND_ID } from './data/friends';
import { LATE_WAY } from './data/late-way';
import { MENUS } from './data/menus';
import { PLACES } from './data/places';
import { GLOBAL_EVENT_ANNOUNCERS, MY_PARTY, PARTIES, QUESTS } from './data/quests';
import type { KeptNotification } from '../waiting-types';
import { isWaitingCopy } from '../kept-notifications-client';
import { KEPT_NOTIFICATIONS, questInvitationsAt } from './data/waiting';
import { mockGlobalEvents } from './global-events';
import { forgetFriendsMade, friendsMadeRecords } from './friends-made';
import { mockFriendships as friendships } from './friendships';
import { mockInvitationCard } from './invitation-card';
import { mockInterests } from './interests';
import { mockParty } from './party';
import { mockBetterPlan, mockChangedPlanQuest, mockMadeQuests, mockPlanQuest, withMockDone } from './plan-quest';
import { mockSeatStays } from './seat-stays';
import { insidePrivateZone, mockPrivateZones } from './private-zones';
import { mockTimetable as timetable } from './timetable';
import { SHUTTLE, SHUTTLE_VEHICLES } from './data/shuttle';
import { STUDY_BUILDINGS } from './data/study-spaces';
import { mockRoom } from './room';
import { mockTutorial } from './tutorial';
import { mockWalkingRoute } from './walking-route';

// The Master Switch, which the main server keeps on the User, and whether the app asked before it was turned off. The
// mock keeps them in memory: off and not asked at each start.
let masterSwitchOn = false;
let masterOffAsked = false;

// The 학번, the 학적상 이름 and the 소속, which Onboarding does not ask. The mock keeps them in memory, as the switch.
type LibraryDetails = Pick<Profile, 'studentNumber' | 'registeredName' | 'affiliation'>;
const NO_LIBRARY_DETAILS: LibraryDetails = { studentNumber: null, registeredName: null, affiliation: null };
let libraryDetails = NO_LIBRARY_DETAILS;

// The kept Notifications the User has read in 알림, which the main server keeps on each row. Kept in memory, like the
// Master Switch.
const readNotifications = new Set<string>();
// And those the User deleted by a swipe or by 모두 지우기.
const deletedNotifications = new Set<string>();

// The kept Notifications as the main server lists them: those deleted left out, those read marked.
function keptListed(): KeptNotification[] {
  const listed: KeptNotification[] = [];
  for (const kept of [...KEPT_NOTIFICATIONS, ...friendsMadeRecords(friendships.listFriends(), masterSwitchOn)]) {
    if (!deletedNotifications.has(kept.id)) {
      listed.push(readNotifications.has(kept.id) ? Object.assign({}, kept, { read: true }) : kept);
    }
  }
  return listed;
}

// For the tests: a new start of the app.
export function forgetMockSwitch(): void {
  masterSwitchOn = false;
  masterOffAsked = false;
  libraryDetails = NO_LIBRARY_DETAILS;
  readNotifications.clear();
  deletedNotifications.clear();
  forgetFriendsMade();
}

// As the main server: a 학번 such as 2026-12345, with the hyphen or not, is kept as its nine digits, and an empty
// text as none. Another is refused with the message that names the field.
function studentNumberOf(sent: string | null): string | null {
  const studentNumber = sent?.trim() ?? '';
  if (studentNumber === '') {
    return null;
  }
  if (!/^\d{4}-?\d{5}$/u.test(studentNumber)) {
    throw new ApiError(400, null, {
      statusCode: 400,
      error: 'Bad Request',
      message: ['studentNumber: Invalid string: must be a 학번 such as 2026-12345'],
    });
  }
  return studentNumber.replace('-', '');
}

// An empty registered name is none, as an empty 학번 is.
function registeredNameOf(sent: string | null): string | null {
  const registeredName = sent?.trim() ?? '';
  return registeredName === '' ? null : registeredName;
}

// The details after a change, from those kept: a field left out stays.
function changedDetails({ studentNumber, registeredName, affiliation }: Partial<LibraryDetails>): LibraryDetails {
  return {
    studentNumber: studentNumber === undefined ? libraryDetails.studentNumber : studentNumberOf(studentNumber),
    registeredName: registeredName === undefined ? libraryDetails.registeredName : registeredNameOf(registeredName),
    affiliation: affiliation === undefined ? libraryDetails.affiliation : affiliation,
  };
}

async function onboardingAnswers(): Promise<OnboardingAnswers> {
  const { answers, onboardingCompleted } = await readKept();
  if (!onboardingCompleted || answers === null) {
    throw new ApiError(403, 'ONBOARDING_REQUIRED');
  }
  return answers;
}

function profileOf({ name, department, admissionYear, hashtags }: OnboardingAnswers): Profile {
  return { name, department, admissionYear, hashtags, friendId: MY_FRIEND_ID, ...libraryDetails };
}

// Answers every operation from inside the app, in the main server's shapes, with what the `Main` frame shows. The
// development settings name an operation by its name here.
export const mockClient: ApiClient = {
  completeOnboarding: async (answers) => {
    await answer('completeOnboarding', async () => {
      await keep({ onboardingCompleted: true, answers, suggestion: null });
    });
  },
  enterLobby: () =>
    answer('enterLobby', async () => ({
      profile: profileOf(await onboardingAnswers()),
      masterSwitch: masterSwitchOn,
      masterOffAsked,
    })),
  // The profile is the Onboarding's answers on the phone, so the next Lobby holds the change, and the library's
  // details in memory.
  updateProfile: (change) =>
    answer('updateProfile', async () => {
      const { studentNumber, registeredName, affiliation, ...onboarding } = change;
      const details = changedDetails({ studentNumber, registeredName, affiliation });
      const answers = { ...(await onboardingAnswers()), ...onboarding };
      await keep({ answers });
      libraryDetails = details;
      return profileOf(answers);
    }),
  getProfile: () => answer('getProfile', async () => profileOf(await onboardingAnswers())),
  setMasterSwitch: (on) =>
    answer('setMasterSwitch', () => {
      masterSwitchOn = on;
    }),
  // The phone keeps the account's consent in place of the main server (`mockAccountConsent`), which the mock's sign-in
  // copies. The mock's Lobby leaves the phone's copy as it is.
  agreeToConsent: (version, usage) =>
    answer('agreeToConsent', async () => {
      await keep({ mockAccountConsent: { version, usage } });
    }),
  setUsageConsent: (usage) =>
    answer('setUsageConsent', async () => {
      const { mockAccountConsent } = await readKept();
      if (mockAccountConsent.version === null) {
        throw new ApiError(409, 'CONSENT_REQUIRED');
      }
      await keep({ mockAccountConsent: { ...mockAccountConsent, usage } });
    }),
  // A mock build never registers for push.
  registerPushToken: () => Promise.resolve(),
  // As the main server: refused while the switch is off, and not kept off campus, here the camera's rectangle, nor
  // inside a Private Zone.
  uploadPosition: (position) =>
    answer('uploadPosition', () => {
      if (!masterSwitchOn) {
        throw new ApiError(409, 'MASTER_SWITCH_OFF');
      }
      const offCampus = !isInside(position, CAMPUS_BOUNDS);
      return { offCampus, privateZone: !offCampus && insidePrivateZone(position) };
    }),
  listFriends: () => answer('listFriends', friendships.listFriends, []),
  setFriendLevel: async (userId, level) => {
    await answer('setFriendLevel', () => {
      friendships.setFriendLevel(userId, level);
    });
  },
  endFriendship: async (userId) => {
    await answer('endFriendship', () => {
      friendships.endFriendship(userId);
    });
  },
  recordFriendsAsked: async (userIds, moment) => {
    await answer('recordFriendsAsked', () => {
      friendships.recordAsked(userIds, moment);
    });
  },
  recordMasterOffAsked: async () => {
    await answer('recordMasterOffAsked', () => {
      masterOffAsked = true;
    });
  },
  lowerFriendLevels: async (level) => {
    await answer('lowerFriendLevels', () => {
      friendships.lowerLevels(level);
    });
  },
  findFriendId: (friendId) => answer('findFriendId', () => friendships.findFriendId(friendId)),
  sendFriendRequest: (friendId) => answer('sendFriendRequest', () => friendships.sendFriendRequest(friendId)),
  sendFriendRequestToUser: (userId) =>
    answer('sendFriendRequestToUser', () => friendships.sendFriendRequestToUser(userId)),
  listFriendRequests: () => answer('listFriendRequests', friendships.listFriendRequests, { received: [], sent: [] }),
  acceptFriendRequest: async (requestId) => {
    await answer('acceptFriendRequest', () => {
      friendships.acceptFriendRequest(requestId);
    });
  },
  declineFriendRequest: async (requestId) => {
    await answer('declineFriendRequest', () => {
      friendships.declineFriendRequest(requestId);
    });
  },
  cancelFriendRequest: async (requestId) => {
    await answer('cancelFriendRequest', () => {
      friendships.cancelFriendRequest(requestId);
    });
  },
  createInviteLink: () => answer('createInviteLink', friendships.createInviteLink),
  getInviteLink: (token) => answer('getInviteLink', () => friendships.getInviteLink(token)),
  acceptInviteLink: async (token) => {
    await answer('acceptInviteLink', () => {
      friendships.acceptInviteLink(token);
    });
  },
  listPositions: () => answer('listPositions', friendships.listPositions, []),
  listQuests: () => answer('listQuests', () => withMockDone([...QUESTS, ...mockMadeQuests()]), []),
  listQuestInvitations: () => answer('listQuestInvitations', () => questInvitationsAt(now()), []),
  listNotifications: () => answer('listNotifications', () => keptListed(), []),
  deleteNotification: async (id) => {
    await answer('deleteNotification', () => {
      deletedNotifications.add(id);
    });
  },
  deleteNotifications: async () => {
    await answer('deleteNotifications', () => {
      for (const kept of [...KEPT_NOTIFICATIONS, ...friendsMadeRecords(friendships.listFriends(), masterSwitchOn)]) {
        if (Date.parse(kept.at) <= now().getTime() && !isWaitingCopy(kept)) {
          deletedNotifications.add(kept.id);
        }
      }
    });
  },
  markNotificationsRead: async () => {
    await answer('markNotificationsRead', () => {
      for (const { id, at } of KEPT_NOTIFICATIONS) {
        if (Date.parse(at) <= now().getTime()) {
          readNotifications.add(id);
        }
      }
    });
  },
  // The User leads no Quest of the mock's.
  listJoinRequests: () => answer('listJoinRequests', () => [], []),
  listClasses: () => answer('listClasses', timetable.listClasses, []),
  addClass: (save, key) => answer('addClass', () => timetable.addClass(save, key)),
  replaceClass: (classId, save) => answer('replaceClass', () => timetable.replaceClass(classId, save)),
  deleteClass: async (classId) => {
    await answer('deleteClass', () => {
      timetable.deleteClass(classId);
    });
  },
  resetTimetable: async () => {
    await answer('resetTimetable', () => {
      timetable.resetTimetable();
    });
  },
  listPlaces: () => answer('listPlaces', () => PLACES, []),
  // The mock build has no AI: refused as by a main server without the route, so the phone reads the picture.
  readTimetableImage: () => Promise.reject(new ApiError(404)),
  ...mockGlobalEvents,
  listGlobalEventAnnouncers: () => answer('listGlobalEventAnnouncers', () => GLOBAL_EVENT_ANNOUNCERS, []),
  listParties: () => answer('listParties', () => PARTIES, []),
  getMyParty: () => answer('getMyParty', () => MY_PARTY, null),
  findWalkingRoute: (from, to) =>
    answer('findWalkingRoute', () => mockWalkingRoute(from, to), {
      status: 'ROUTE_RESULT_NOT_FOUND',
      route: null,
    }),
  listMenus: (date) => answer('listMenus', () => MENUS[date] ?? [], []),
  getShuttle: () => answer('getShuttle', () => SHUTTLE),
  listShuttleVehicles: () => answer('listShuttleVehicles', () => SHUTTLE_VEHICLES, []),
  listStudySpaces: () => answer('listStudySpaces', () => STUDY_BUILDINGS, []),
  askAssistant: (messages, context) =>
    answer('askAssistant', () => replyWithOtherFriends(mockAssistantReply(messages, context))),
  recalculateAnswer: (input) => answer('recalculateAnswer', () => withOtherFriends(mockRecalculation(input))),
  answerTap: (tapped) => answer('answerTap', () => mockTap(tapped)),
  makePlanQuest: (making) => answer('makePlanQuest', () => mockPlanQuest(making)),
  getBetterPlan: () => answer('getBetterPlan', mockBetterPlan),
  changePlanQuest: () => answer('changePlanQuest', mockChangedPlanQuest),
  getInvitationCard: (invitationId) => answer('getInvitationCard', () => mockInvitationCard(invitationId)),
  // The mock does not calculate: the main server's real way for 민수 5 minutes late, whatever is reported.
  reportLate: () => answer('reportLate', () => LATE_WAY),
  ...mockRoom,
  ...mockParty,
  ...mockTutorial,
  ...mockInterests,
  ...mockPrivateZones,
  ...mockSeatStays,
};
