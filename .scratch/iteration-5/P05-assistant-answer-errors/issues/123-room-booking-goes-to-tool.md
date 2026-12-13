# 123: A room asked for with no time goes to a tool, not a question

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Native files: none. Releases: the main server only.

## What happens now

On the user's phone, 2026-12-01, on Production after `snunow/all/26.12.01-25`, "관정스터디룸 예약해줘" was answered in words only. The reply listed the six 그룹스터디룸s and then asked how many people and when. No answer was drawn: no 관정 mark was chosen and no room ticket appeared.

The 관정도서관 rules of an app that draws answers asked for exactly that. Words that fit several bookable rooms were to be asked "which one, listing their names, and call no tool". A room with no time was to be asked for it, again with no tool. "스터디룸" is an alias of every group study room. planStudyGroup took only studying together (같이, 친구랑, 스터디, 조모임, 팀플), so a bare room booking fell to those two rules. No change of the last two days (#933, #934, #942) touched them.

The server logs one HTTP line for such a turn: `POST /assistant/messages`, with `req_body` (the words and the capabilities) and `res_body` (the text, `answer: null`, no cards). No tool call is logged.

## What changes

- **Group study rooms:** for an app that says `study-group`, a group study room asked for with no time, with Friends named or not ("관정스터디룸 예약해줘", "그룹스터디룸 잡아 줘"), is planStudyGroup's. With nobody named, the plan is the User's alone, with how many more people it needs. The model never lists the rooms or asks how many or when. The rule on several rooms leaves these to it.
- **Other rooms:** a room other than a group study room, asked for today with no time ("스튜디오 A 예약해 줘", "미디어캐럴 잡아 줘"), goes to proposeLibraryBooking without a start. The server fills its time as it does a seat's: from when the User can be at 관정관, for the longest the room may be booked. The User changes the time on the card.
- **A room on a later day with no time** is still asked for its time.
- **Several media rooms:** words that fit several of them ("스튜디오": 창의미디어스페이스 and Creative Media Studio) are still asked which one. These are different spaces, and the card cannot switch between them.
- **Text chat:** its rules stay as they were.
- **One answer, not two (PR 963's review):** for an app that says `study-group`, the question for a room with no time covers only another room on a later day, so it no longer takes the group study rooms back. The study plan's rules, in the same prompt for an app that says `study-plan` too, no longer keep 관정 스터디룸 with the library tools there. The 새내기 가이드 rules send a 관정도서관 booking to the tool the library rules name for it, not always a library tool. The main server's README says a room other than a group study room is filled too, and that a bare group study room goes to planStudyGroup.

## The whole class

| Asked bare                                             | Was                                                              | Now                                                            |
| ------------------------------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------- |
| 관정스터디룸 / 그룹스터디룸 예약해줘 (study-group app) | Room list and a question; no tool                                | planStudyGroup: the plan on the map                            |
| 관정스터디룸 예약해줘 (answer app without study-group) | Room list and a question                                         | Unchanged (proposeStudyRoom is for studying with Friends)      |
| 스튜디오 A / 미디어캐럴 / XR 예약해줘, today           | "몇 시부터 몇 시까지?"; no tool                                  | The book card, filled from the next time the User can be there |
| The same room on a later day                           | Question                                                         | Question (unchanged)                                           |
| 스튜디오 (two media spaces fit)                        | Asks which one                                                   | Asks which one (unchanged, different spaces)                   |
| 자리 / 7층 열람실 예약해줘                             | Filled seat card (P05 ticket 61, 70)                             | Unchanged                                                      |
| 세미나실 예약해줘                                      | Not in the 관정 catalogue: answered from findLibrarySpace's none | Unchanged                                                      |

## Acceptance

- [x] `assistant-room-booking-bare.unit` checks the rules and the built prompt. 8 of its 9 tests fail on the code before.
- [x] `assistant-library-room-fill.integration` checks that a studio and the media carrel are filled, and that a group study room and a non-answer app are not. Its 2 fill tests fail on the code before.
- [x] The same test checks that, for a `study-group` app, the library rules ask the time only of a room on a later day, and that the study plan's rules leave the group study room to planStudyGroup. It also checks that the 새내기 가이드 rules do not send every booking to the library tools. These 4 tests failed before the review's fixes.
- [ ] Not checked with a model.

## Comments
