---
status: accepted
---

# The Tour's Practice runs on the phone, with the real screens and made-up data

The Tour (P09, Iteration 5) lets a new User try asking the Assistant, making a 파티, turning it on and accepting a request to join, before they have any Friend. That needs someone to answer them, a Practice Person, and a 파티 nobody else may see. We chose to keep all of it on the phone: while the Tour is in Practice, the app's one client (`apiClient`, `mobile/src/api/client.ts`) answers from an in-memory Practice client built on the mock client, and the screens are the app's real ones. Nothing reaches the main server, so no other User can see a Practice 파티 or Practice Person, and the Tour ships as an app OTA update with no server Release.

The tabs' own tours (파티, 행사, 오늘, 내 정보) run in Practice too, since Iteration 5's ticket 11. Each starts Practice as its tab comes to the front and ends it with its last step, 건너뛰기, a press of the lit thing or leaving the tab. The Tour's Practice draws every screen anew over Practice's own query cache; a tab's tour draws only its own tab anew over it, and the map and the other tabs stay as they are, with what they hold. They first ran on the User's own data, where a new User's tabs are empty: a step whose thing was missing had nothing to light, so most Users saw one or two steps of a tab and the tours taught nothing.

## Considered Options

- **Ghost data on the server.** Practice Persons as User rows and Practice 파티 marked as such, filtered out of Boards, Friend lists, Notifications, pushes and metrics. Every query would need the filter, and one missed shows a made-up 파티 to real Users.
- **Screens made for the Tour.** Copies of the map, answer and 파티 screens with fixed content. The real screens are still being rebuilt (P04), so the copies would soon teach a screen the app no longer has.

- **The tabs' tours on the User's own data.** Built first (ticket 09), with a step whose thing was missing left out, then shown on a later visit (ticket 10). The Users who need the tours most are those whose tabs hold nothing yet.

## Consequences

- The Assistant's answers in Practice are a script, not the model. They come from the mock Assistant (`mobile/src/api/mock/`), which is kept up to date as features change, re-dated to the phone's day: the mock is built for one fixed moment.
- The Practice client implements the same interface as the real one, so a change to what the Assistant or a 파티 sends fails the build until the script follows. A change in meaning that keeps the shape is caught only by the test that runs the Tour on the real screens.
- Practice data must not stay in the real query cache, and it is gone when the Tour or a tab's tour ends or is stopped. During a tab's tour the screens that are not drawn anew still read the real cache, and what they fetch then is answered by Practice, as is a list the tab itself asked for as its tour started. Every real key fetched while Practice lasts is emptied when Practice ends, and fetched again. The Lobby is left, since it passes through to the main server.
- A tab's tour must not remount the signed-in screens: the map holds the Assistant's conversations and an answer on its way as state, not in a cache.
- A change that takes several calls must not start outside Practice and finish in it. A tab's tour waits for a change of timetable versions that is queued or running. Other such changes are not held back.
- With examples every step of a tab has its thing, so a tab's tour is one pass and counts as seen when it ends, however it ends. A press of the lit thing opens nothing, since the thing is an example.
- Practice's boards list only the 모집글 of the story's own people, the mock's Friends. The mock's other posts name people and departments the story does not have.
- The User's own position and push registration are not Practice's: they keep going to the main server during the Tour.
- Practice is marked on screen the whole time, because the screens look real.
