/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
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
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-20  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type {
  AnswerReply,
  AssistantReply,
  ChatMessage,
  LeftOutClass,
  PlanInput,
  RequestContext,
} from './assistant-types';
import type { InvitationCard, OwnWay } from './invitation-card-types';
import type { Lookup, Tapped } from './lookup-types';
import type { LocationMissing } from './refusal-types';
import type { ServerTimetableReading } from './timetable-reading-types';
import { mockClient } from './mock/client';
import { practiceClient, startPractice } from './practice';
import { type QuestChange as QuestChangeWord, trackQuestChange } from '@/telemetry';
import { tellAskLevels } from './plan-asks';
import { serverClient } from './server/client';
import type { ShownClient } from './quest-parts-types';
import { withQuestParts } from './quest-parts/with-parts';
import { asksMainServer } from './servers';
import type { InterestMatches, WatchedInterest } from './interest-types';
import { type KeptNotificationsClient, keptNotificationsOf } from './kept-notifications-client';
import type { PrivateZone } from './private-zone-types';
import type {
  AskedMoment,
  Board,
  ClassSave,
  Friend,
  FriendLevel,
  ListedGlobalEvent,
  InviteLink,
  LatLng,
  Lobby,
  MyParty,
  OnboardingAnswers,
  OpenedInviteLink,
  Party,
  Place,
  Position,
  PositionKept,
  PositionUpload,
  Profile,
  ProfileChange,
  Quest,
  SentFriendRequest,
  SubQuest,
  TimetableClass,
  UserSummary,
} from './types';
import type { RestaurantMenus } from './menu-types';
import type { ShuttleRoute, ShuttleVehicle } from './shuttle-types';
import type { StudyBuilding } from './study-types';
import type { PartyOpening, PlaceAt, SubQuestContent } from './room-types';
import type { FriendRequests, JoinRequest, MyJoinRequest, QuestInvitation, QuestRemoval } from './waiting-types';
import type { QuestChange, QuestMaking, RecruitingQuest } from './party-types';
import type { BetterPlan, MakePlanQuest, PlanQuest } from './plan-quest-types';
import type { SeatStay, SeatStayMade } from './seat-stay-types';
import type { Tutorial } from './tutorial-types';
import type { WalkingRoute } from './walking-route-types';

// Everything the screens ask of the main server. A refusal or no answer is thrown as an `ApiError`.
export interface ApiClient extends KeptNotificationsClient {
  completeOnboarding: (answers: OnboardingAnswers) => Promise<void>;
  // Refused with 403 ONBOARDING_REQUIRED until Onboarding is finished.
  enterLobby: () => Promise<Lobby>;
  updateProfile: (change: ProfileChange) => Promise<Profile>;
  getProfile: () => Promise<Profile>;
  setMasterSwitch: (on: boolean) => Promise<void>;
  // "동의하고 시작": the account agrees to that version of the legal documents, with the choice on usage data.
  agreeToConsent: (version: number, usage: boolean) => Promise<void>;
  // "사용 기록 보내기" in 내 정보: the choice alone, the version as it is. Refused with 409 CONSENT_REQUIRED before any
  // consent.
  setUsageConsent: (usage: boolean) => Promise<void>;
  // The phone's Expo push token, for the signed-in Session.
  registerPushToken: (token: string) => Promise<void>;
  // Refused with 409 MASTER_SWITCH_OFF while the Master Switch is off.
  uploadPosition: (position: PositionUpload) => Promise<PositionKept>;
  listFriends: () => Promise<Friend[]>;
  // The User's own end of the friendship. Refused with 404 FRIEND_NOT_FOUND for a User who is no Friend.
  setFriendLevel: (userId: string, level: FriendLevel) => Promise<void>;
  endFriendship: (userId: string) => Promise<void>;
  // That the app asked the User about these Friends at that moment, whatever the answer. Refused with 404
  // FRIEND_NOT_FOUND when one is no Friend.
  recordFriendsAsked: (userIds: string[], moment: AskedMoment) => Promise<void>;
  // That the app asked the User before they turned the Master Switch off.
  recordMasterOffAsked: () => Promise<void>;
  // Lowers every Friend above the level to it, at the User's own end.
  lowerFriendLevels: (level: FriendLevel) => Promise<void>;
  // Refused with 404 FRIEND_ID_NOT_FOUND.
  findFriendId: (friendId: string) => Promise<UserSummary>;
  // Also refused with 400 OWN_FRIEND_ID, 409 ALREADY_FRIENDS and 409 FRIEND_REQUEST_ALREADY_SENT.
  sendFriendRequest: (friendId: string) => Promise<SentFriendRequest>;
  // By user id, from a 파티's member row: also refused with 403 NOT_FELLOW_HOLDER unless the two hold one Quest.
  sendFriendRequestToUser: (userId: string) => Promise<SentFriendRequest>;
  listFriendRequests: () => Promise<FriendRequests>;
  // Each refused with 404 FRIEND_REQUEST_NOT_FOUND for a request that waits no more.
  acceptFriendRequest: (requestId: string) => Promise<void>;
  declineFriendRequest: (requestId: string) => Promise<void>;
  cancelFriendRequest: (requestId: string) => Promise<void>;
  createInviteLink: () => Promise<InviteLink>;
  // Refused with 404 INVITE_LINK_NOT_FOUND.
  getInviteLink: (token: string) => Promise<OpenedInviteLink>;
  // Also refused with 400 OWN_INVITE_LINK, 409 INVITE_LINK_USED, 410 INVITE_LINK_EXPIRED and 409 ALREADY_FRIENDS.
  acceptInviteLink: (token: string) => Promise<void>;
  listPositions: () => Promise<Position[]>;
  listQuests: () => Promise<Quest[]>;
  listQuestInvitations: () => Promise<QuestInvitation[]>;
  // Only for a Quest the User leads.
  listJoinRequests: (questId: string) => Promise<JoinRequest[]>;
  listClasses: () => Promise<TimetableClass[]>;
  // A class without its identifiers and overlaps. Each refused with 404 PLACE_NOT_FOUND for a Place not in the list; an add also with 409 TIMETABLE_FULL at 15
  // classes, and a replacement with 404 CLASS_NOT_FOUND.
  // `idempotencyKey` is new for each call unless given: a class sent again with the same key is added once.
  addClass: (save: ClassSave, idempotencyKey?: string) => Promise<TimetableClass>;
  replaceClass: (classId: string, save: ClassSave) => Promise<TimetableClass>;
  // Refused with 404 CLASS_NOT_FOUND.
  deleteClass: (classId: string) => Promise<void>;
  // Deletes every class of the User, also when there are none.
  resetTimetable: () => Promise<void>;
  // A screenshot of a timetable, in base64, read by the main server's AI (P15-52), with the grid the phone found on it
  // from its pixels, or null. Refused with 422 UNREADABLE_IMAGE, 429 for the day's readings used up, 503 when it cannot read now,
  // and 404 by a main server without the route.
  readTimetableImage: (image: string) => Promise<ServerTimetableReading>;
  listPlaces: () => Promise<Place[]>;
  // The Places whose name holds the words, or whose number they are, with or without 동.
  listGlobalEvents: () => Promise<ListedGlobalEvent[]>;
  // Stars a published Global Event, or clears its star; a repeat changes nothing. Refused with 404
  // GLOBAL_EVENT_NOT_FOUND for an event that is not published.
  setFavoriteEvent: (globalEventId: string, favorite: boolean) => Promise<void>;
  // Who announced each Global Event. The app's own: the stored event does not hold it.
  listGlobalEventAnnouncers: () => Promise<{ eventId: string; announcer: string }[]>;
  listParties: () => Promise<Party[]>;
  // Null for a User who is in no Party. The main server says so with a refusal, 404 NOT_IN_PARTY: the operation turns
  // exactly that one into null, with `isRefusal`, and throws any other.
  getMyParty: () => Promise<MyParty | null>;
  // `signal` gives the request up when it aborts.
  findWalkingRoute: (from: LatLng, to: LatLng, signal?: AbortSignal) => Promise<WalkingRoute>;
  // One day's menus, a calendar day in Korea as "2026-10-06", by restaurant.
  listMenus: (date: string) => Promise<RestaurantMenus[]>;
  getShuttle: () => Promise<ShuttleRoute>;
  // The vehicles in service, [] when none runs.
  listShuttleVehicles: () => Promise<ShuttleVehicle[]>;
  // The 공부공간 layer's buildings, each Study Space marked usable or not for the User by 내 정보.
  listStudySpaces: () => Promise<StudyBuilding[]>;
  // One of the User's Quests, ended or not; 404 QUEST_NOT_FOUND for one the User does not hold.
  getQuest: (questId: string) => Promise<Quest>;
  dropQuest: (questId: string) => Promise<void>;
  // The key is kept for the retries of one add.
  addSubQuest: (questId: string, content: SubQuestContent, idempotencyKey: string) => Promise<SubQuest>;
  editSubQuest: (questId: string, subQuestId: string, content: SubQuestContent) => Promise<SubQuest>;
  cancelSubQuest: (questId: string, subQuestId: string) => Promise<void>;
  // Marks the whole Quest done for the User alone (P06 ticket 190); again does nothing.
  markQuestDone: (questId: string) => Promise<void>;
  // Takes the User's mark of done away; nothing happens without one.
  unmarkQuestDone: (questId: string) => Promise<void>;
  handOverQuest: (questId: string, userId: string) => Promise<void>;
  removeHolder: (questId: string, userId: string) => Promise<void>;
  // Writes the User's 한마디 in the Quest, in place of the one before; the empty text clears it.
  writeHolderNote: (questId: string, words: string) => Promise<void>;
  // Ends the Quest for every Holder.
  endQuest: (questId: string) => Promise<void>;
  acceptJoinRequest: (questId: string, requestId: string) => Promise<void>;
  declineJoinRequest: (questId: string, requestId: string) => Promise<void>;
  // The Leader's invitations into the Quest that wait, in the shape of the requests to join.
  listSentInvitations: (questId: string) => Promise<JoinRequest[]>;
  cancelInvitation: (questId: string, invitationId: string) => Promise<void>;
  openParty: (opening: PartyOpening) => Promise<MyParty>;
  joinParty: (partyId: string) => Promise<MyParty>;
  leaveParty: () => Promise<void>;
  setPartySharing: (on: boolean) => Promise<void>;
  removePartyMember: (userId: string) => Promise<void>;
  // Ends the User's Party for every member.
  endParty: () => Promise<void>;
  findPlaceAt: (position: LatLng) => Promise<PlaceAt>;
  // The newest first; every board and Global Event without a filter.
  listRecruitingQuests: (filter?: { board?: Board; globalEventId?: string }) => Promise<RecruitingQuest[]>;
  // An Open Quest, at once.
  joinQuest: (questId: string) => Promise<Quest>;
  // An Approval Quest, or an Open one the Leader removed the User from: a request that the Leader answers.
  askToJoinQuest: (questId: string) => Promise<void>;
  listMyJoinRequests: () => Promise<MyJoinRequest[]>;
  listQuestRemovals: () => Promise<QuestRemoval[]>;
  withdrawJoinRequest: (requestId: string) => Promise<void>;
  makeQuest: (making: QuestMaking, idempotencyKey: string) => Promise<Quest>;
  // The User's Quest for the Global Event, Closed, made the first time with the title given or else the event's. A
  // Quest the User already holds for it keeps its title.
  // `alone`: a Quest taken alone, for one, which no other joins (P06 ticket 190).
  attendGlobalEvent: (globalEventId: string, title?: string, alone?: boolean) => Promise<Quest>;
  changeQuest: (questId: string, change: QuestChange) => Promise<Quest>;
  inviteToQuest: (questId: string, userId: string) => Promise<void>;
  acceptInvitation: (invitationId: string) => Promise<Quest>;
  declineInvitation: (invitationId: string) => Promise<void>;
  // A received invitation with the User's own way to it, worked out from where the User is now when the app knows.
  getInvitationCard: (invitationId: string, location: LatLng | null) => Promise<InvitationCard>;
  // A Holder reports being late by a whole number of minutes from 1 to 120, and gets their own way as it now is.
  reportLate: (questId: string, minutes: number, location: LatLng | null) => Promise<OwnWay>;
  // The chat Assistant's reply to the conversation, the User's new message last, with what the app knew as the User
  // asked.
  askAssistant: (messages: ChatMessage[], context: RequestContext) => Promise<AssistantReply>;
  // An answer drawn on the map, recalculated from its changed input, the conversation's Classes left out (P01 ticket
  // 40), and where the User is now or why that is not known, without the model.
  recalculateAnswer: (
    input: PlanInput,
    location: LatLng | null,
    missing?: LocationMissing,
    skipped?: readonly LeftOutClass[],
  ) => Promise<AnswerReply>;
  // The card of a building or a Friend's face pressed on the everyday map, without the model and without counting the
  // User's messages. Refused with 400 for an id that is no Place and with 404 FRIEND_NOT_FOUND for someone who is not
  // the User's Friend.
  // `missing` says why there is no location; off campus the main server measures from the main gate.
  answerTap: (tapped: Tapped, location: LatLng | null, missing?: LocationMissing) => Promise<Lookup>;
  // A Plan of the answer on screen made into a Quest the User leads, with an invitation of each Friend of it; a Plan
  // taken alone, a Quest the User holds alone with the card's lines. Refused with 409 PLAN_CHANGED when the Plan is no
  // longer the one shown.
  makePlanQuest: (making: MakePlanQuest, idempotencyKey: string) => Promise<PlanQuest>;
  // A seat booked on the library's site, held as a Quest the User holds alone, with its leave-by for the next item.
  // Refused with 400 NOT_A_SEAT for a space that is not a seat.
  makeSeatStay: (stay: SeatStay, idempotencyKey: string) => Promise<SeatStayMade>;
  // For the Leader after a decline: whether the people left have a better Plan than the Quest as it stands, worked
  // out from where the Leader is now when the app knows, or else from why that is not known, as the Quest was made.
  getBetterPlan: (questId: string, location: LatLng | null, missing?: LocationMissing) => Promise<BetterPlan>;
  // The Quest changed to the Plan named, its Holders and waiting invitations kept. Refused with 409 PLAN_CHANGED as
  // the making is, and with 400 PLAN_PEOPLE_CHANGED when the input is not for the Quest's people.
  changePlanQuest: (questId: string, making: MakePlanQuest) => Promise<Quest>;
  // The 새내기 가이드 (`tutorial` in code): its content, and whether its layer is on. Turning it off (`stopTutorial`) or
  // on (`enableTutorial`, P06 ticket 164) is kept on the account, from any state, answers with the new tutorial, and
  // is idempotent.
  getTutorial: () => Promise<Tutorial>;
  stopTutorial: () => Promise<Tutorial>;
  enableTutorial: () => Promise<Tutorial>;
  // The User's watched interests, the newest first. Null from a main server that does not keep them yet.
  listInterests: () => Promise<WatchedInterest[] | null>;
  // The names of the main server's 22 interest topics, in its order. Null from a main server that does not answer it.
  listInterestTopics: () => Promise<string[] | null>;
  // Keeps the words, 1 to 60 characters once trimmed, or answers the interest of the same words the User has. Words
  // that are a topic's name are kept as that topic. Refused with 400 for other words and with 409 INTERESTS_FULL for a
  // 41st.
  watchInterest: (words: string) => Promise<WatchedInterest>;
  // Refused with 404 INTEREST_NOT_FOUND.
  removeInterest: (interestId: string) => Promise<void>;
  // What matches the User's watched interests. Null from a main server that does not answer it yet.
  listInterestMatches: () => Promise<InterestMatches | null>;
  // The User's Private Zones, the oldest first.
  privateZones: () => Promise<PrivateZone[]>;
  // Refused with 400 PRIVATE_ZONE_INVALID, PRIVATE_ZONE_OFF_CAMPUS or PRIVATE_ZONE_TOO_SMALL, and with 409
  // PRIVATE_ZONES_FULL for a sixth.
  addPrivateZone: (outline: LatLng[]) => Promise<PrivateZone>;
  // Refused with 404 PRIVATE_ZONE_NOT_FOUND.
  removePrivateZone: (zoneId: string) => Promise<void>;
}

// The main server's client in a build that asks it, and the mocks everywhere else (`asksMainServer()`), each with the
// mocked parts of a Quest added (`./quest-parts/`): every part in the mock build, and no invented people in the build
// that asks the main server. Chosen at each call, so that a test can choose by its settings and replace an operation.
function chosenOutsidePractice(): ShownClient {
  return asksMainServer() ? withQuestParts(serverClient, 'server') : withQuestParts(mockClient, 'mock');
}

// While the Tour is in Practice (ADR 0016), the Practice client, which passes on to the client above only what is not
// Practice's.
function chosen(): ShownClient {
  return practiceClient() ?? chosenOutsidePractice();
}

// Practice from now on, until `endPractice` (`./practice.ts`).
export function startPracticeClient(me: string): void {
  startPractice(chosenOutsidePractice, me);
}

// A change to a Quest the User holds, between the usage data's stages (P08 ticket 21), wherever a screen asks for it.
// A change made in Practice is on Practice's own data and is no change of the User's.
function questChange<T>(change: QuestChangeWord, request: () => Promise<T>): Promise<T> {
  return practiceClient() === null ? trackQuestChange(change, request) : request();
}

// The one client of the app. The screens ask it and never know which of the two answers.
export const apiClient: ShownClient = {
  completeOnboarding: (answers) => chosen().completeOnboarding(answers),
  enterLobby: () => chosen().enterLobby(),
  updateProfile: (change) => chosen().updateProfile(change),
  getProfile: () => chosen().getProfile(),
  setMasterSwitch: (on) => chosen().setMasterSwitch(on),
  agreeToConsent: (version, usage) => chosen().agreeToConsent(version, usage),
  setUsageConsent: (usage) => chosen().setUsageConsent(usage),
  registerPushToken: (token) => chosen().registerPushToken(token),
  uploadPosition: (position) => chosen().uploadPosition(position),
  listFriends: () => chosen().listFriends(),
  setFriendLevel: (userId, level) => chosen().setFriendLevel(userId, level),
  endFriendship: (userId) => chosen().endFriendship(userId),
  recordFriendsAsked: (userIds, moment) => chosen().recordFriendsAsked(userIds, moment),
  recordMasterOffAsked: () => chosen().recordMasterOffAsked(),
  lowerFriendLevels: (level) => chosen().lowerFriendLevels(level),
  findFriendId: (friendId) => chosen().findFriendId(friendId),
  sendFriendRequest: (friendId) => chosen().sendFriendRequest(friendId),
  sendFriendRequestToUser: (userId) => chosen().sendFriendRequestToUser(userId),
  listFriendRequests: () => chosen().listFriendRequests(),
  acceptFriendRequest: (requestId) => chosen().acceptFriendRequest(requestId),
  declineFriendRequest: (requestId) => chosen().declineFriendRequest(requestId),
  cancelFriendRequest: (requestId) => chosen().cancelFriendRequest(requestId),
  createInviteLink: () => chosen().createInviteLink(),
  getInviteLink: (token) => chosen().getInviteLink(token),
  acceptInviteLink: (token) => chosen().acceptInviteLink(token),
  listPositions: () => chosen().listPositions(),
  listQuests: () => chosen().listQuests(),
  listQuestInvitations: () => chosen().listQuestInvitations(),
  ...keptNotificationsOf(chosen),
  listJoinRequests: (questId) => chosen().listJoinRequests(questId),
  listClasses: () => chosen().listClasses(),
  addClass: (save, key) => chosen().addClass(save, key),
  replaceClass: (classId, save) => chosen().replaceClass(classId, save),
  deleteClass: (classId) => chosen().deleteClass(classId),
  resetTimetable: () => chosen().resetTimetable(),
  readTimetableImage: (image) => chosen().readTimetableImage(image),
  listPlaces: () => chosen().listPlaces(),
  listGlobalEvents: () => chosen().listGlobalEvents(),
  setFavoriteEvent: (globalEventId, favorite) => chosen().setFavoriteEvent(globalEventId, favorite),
  listGlobalEventAnnouncers: () => chosen().listGlobalEventAnnouncers(),
  listParties: () => chosen().listParties(),
  getMyParty: () => chosen().getMyParty(),
  findWalkingRoute: (from, to, signal) => chosen().findWalkingRoute(from, to, signal),
  listMenus: (date) => chosen().listMenus(date),
  getShuttle: () => chosen().getShuttle(),
  listShuttleVehicles: () => chosen().listShuttleVehicles(),
  listStudySpaces: () => chosen().listStudySpaces(),
  getQuest: (questId) => chosen().getQuest(questId),
  dropQuest: (questId) => questChange('left', () => chosen().dropQuest(questId)),
  addSubQuest: (questId, content, key) => questChange('step_added', () => chosen().addSubQuest(questId, content, key)),
  editSubQuest: (questId, subQuestId, content) =>
    questChange('step_edited', () => chosen().editSubQuest(questId, subQuestId, content)),
  cancelSubQuest: (questId, subQuestId) =>
    questChange('step_cancelled', () => chosen().cancelSubQuest(questId, subQuestId)),
  markQuestDone: (questId) => questChange('done', () => chosen().markQuestDone(questId)),
  unmarkQuestDone: (questId) => questChange('undone', () => chosen().unmarkQuestDone(questId)),
  handOverQuest: (questId, userId) => questChange('handed_over', () => chosen().handOverQuest(questId, userId)),
  removeHolder: (questId, userId) => questChange('member_removed', () => chosen().removeHolder(questId, userId)),
  writeHolderNote: (questId, words) => chosen().writeHolderNote(questId, words),
  endQuest: (questId) => questChange('ended', () => chosen().endQuest(questId)),
  acceptJoinRequest: (questId, requestId) => chosen().acceptJoinRequest(questId, requestId),
  declineJoinRequest: (questId, requestId) => chosen().declineJoinRequest(questId, requestId),
  listSentInvitations: (questId) => chosen().listSentInvitations(questId),
  cancelInvitation: (questId, invitationId) => chosen().cancelInvitation(questId, invitationId),
  openParty: (opening) => chosen().openParty(opening),
  joinParty: (partyId) => chosen().joinParty(partyId),
  leaveParty: () => chosen().leaveParty(),
  setPartySharing: (on) => chosen().setPartySharing(on),
  removePartyMember: (userId) => chosen().removePartyMember(userId),
  endParty: () => chosen().endParty(),
  findPlaceAt: (position) => chosen().findPlaceAt(position),
  listRecruitingQuests: (filter) => chosen().listRecruitingQuests(filter),
  joinQuest: (questId) => chosen().joinQuest(questId),
  askToJoinQuest: (questId) => chosen().askToJoinQuest(questId),
  listMyJoinRequests: () => chosen().listMyJoinRequests(),
  listQuestRemovals: () => chosen().listQuestRemovals(),
  withdrawJoinRequest: (requestId) => chosen().withdrawJoinRequest(requestId),
  makeQuest: (making, key) => chosen().makeQuest(making, key),
  attendGlobalEvent: (globalEventId, title, alone) => chosen().attendGlobalEvent(globalEventId, title, alone),
  changeQuest: (questId, change) => questChange('settings', () => chosen().changeQuest(questId, change)),
  inviteToQuest: (questId, userId) => chosen().inviteToQuest(questId, userId),
  acceptInvitation: (invitationId) => chosen().acceptInvitation(invitationId),
  declineInvitation: (invitationId) => chosen().declineInvitation(invitationId),
  listPastQuests: (me) => chosen().listPastQuests(me),
  listOfficialRecruiting: () => chosen().listOfficialRecruiting(),
  joinOfficialRecruiting: (recruitingId) => chosen().joinOfficialRecruiting(recruitingId),
  listCompanionSeekers: () => chosen().listCompanionSeekers(),
  askCompanionSeeker: (seekerId) => chosen().askCompanionSeeker(seekerId),
  askAssistant: (messages, context) => chosen().askAssistant(messages, context),
  recalculateAnswer: (...asked) => chosen().recalculateAnswer(...asked),
  answerTap: (tapped, location, missing) => chosen().answerTap(tapped, location, missing),
  // Whatever screen made the Quest, the question about the Friends the reply names is asked by its own host; never for
  // a Quest Practice made, whose Friends are the mock's.
  makePlanQuest: async (making, key) => {
    const practising = practiceClient() !== null;
    const made = await chosen().makePlanQuest(making, key);
    if (!practising) {
      tellAskLevels(made.askLevels);
    }
    return made;
  },
  makeSeatStay: (stay, key) => chosen().makeSeatStay(stay, key),
  getBetterPlan: (questId, location, missing) => chosen().getBetterPlan(questId, location, missing),
  changePlanQuest: (questId, making) => questChange('replanned', () => chosen().changePlanQuest(questId, making)),
  getInvitationCard: (invitationId, location) => chosen().getInvitationCard(invitationId, location),
  reportLate: (questId, minutes, location) => chosen().reportLate(questId, minutes, location),
  getTutorial: () => chosen().getTutorial(),
  stopTutorial: () => chosen().stopTutorial(),
  enableTutorial: () => chosen().enableTutorial(),
  listInterests: () => chosen().listInterests(),
  listInterestTopics: () => chosen().listInterestTopics(),
  watchInterest: (words) => chosen().watchInterest(words),
  removeInterest: (interestId) => chosen().removeInterest(interestId),
  listInterestMatches: () => chosen().listInterestMatches(),
  privateZones: () => chosen().privateZones(),
  addPrivateZone: (outline) => chosen().addPrivateZone(outline),
  removePrivateZone: (zoneId) => chosen().removePrivateZone(zoneId),
};
