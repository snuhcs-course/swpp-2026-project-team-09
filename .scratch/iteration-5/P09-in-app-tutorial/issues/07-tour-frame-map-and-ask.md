# 07: The Tour's frame with its first two chapters, 지도 and AI에게 묻기, from the design page

Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

Spec: [../spec.md](../spec.md). Decision: ADR 0016. Words: `GLOSSARY.md`, "The Tour". The design page's script and motion replace ticket 01's chapter list and ticket 03's steps: the chapters are 지도 → AI에게 묻기 → 퀘스트 → 파티, and 샤샤 speaks 반말 while the app's own words stay 해요체.

## What to build

The path of ticket 01, with the design page's first two chapters in place of its 내 정보 chapter.

- **The Tour's state** as a pure module (`src/features/tour/rules.ts`): the offer, the start of a cut-off Tour, the chapter and step, 다음, 그만하기 and the end. The phone keeps it per signed-in User (`snunow.tour:{userId}`), on the phone only.
- **The start sheet** after Onboarding: 샤샤, "1분만 같이 둘러볼래?", the chapters' chips, "1분 둘러보기" / "건너뛰기", and "서울대학교의 공식 서비스가 아니에요". The first run's cards and the once-only hints wait behind it.
- **Practice** (ADR 0016): the Practice client on the mock client, re-dated from the mock's day to the phone's as far as these chapters need, with its own query cache. `uploadPosition`, `registerPushToken` and `enterLobby` pass on to the main server. The real cache is fetched again when Practice ends.
- **The band**, "연습 중 · 실제로 저장되지 않아요" with 그만하기, which asks first; Android's back asks too.
- **Anchors** registered by the screens, and a dimmed screen whose rounded hole opens on the first step's thing and slides from one step's thing to the next.
- **샤샤's bubble**: the face with its nod, the line typed out, the progress dots, and 다음 or "밝은 곳을 눌러 봐" for a step that waits for a press. A step whose thing is not on screen shows its bubble alone in the middle.
- **The chapter label**, which drops in as a chapter starts.
- **The end sheet**: the cheering 샤샤, confetti, "끝. 잘했어." and "진짜로 시작하기".
- **Chapter 지도**: the map, the friend list, the Quest list.
- **Chapter AI에게 묻기**: the AI input, where the Tour types "배고파" for the User; the answer's words, "같이", and the answer's main button, which makes the Quest in Practice.
- **What goes.** The tour of the tabs, its stored flag and its tests. Its 내 정보 row becomes "앱 둘러보기", which replays the Tour.
- **샤샤's pictures**, cut out and bundled with the JavaScript.
- Reduced motion is honoured.

## Acceptance criteria

- [x] After Onboarding the start sheet shows before any first-run card; 건너뛰기 brings the first run's cards at once, and the sheet does not come back.
- [x] 1분 둘러보기 opens Practice: the band shows, and the map shows the mock's people, not the User's real data.
- [x] Each step lights its thing with 샤샤's line; presses outside the lit thing and the bubble do nothing.
- [x] 그만하기 asks, then ends Practice; the real screens come back with the real data.
- [x] The end sheet leads to the first run's cards.
- [x] The fake main server receives no request from Practice other than the three passed on.
- [x] After the Tour nothing Practice answered shows, the first-invite question included.
- [x] The tour of the tabs is gone, and 내 정보 has "앱 둘러보기".
- [x] Unit tests of the Tour's state; the app-level integration test replaces the tab tour's and fails when a step's thing is not found.

## Comments

### Built (2026-12-05)

- Changes from the design page: the last line reads "마음에 들면 눌러서 퀘스트로 만들어 봐." because the answer's button reads "퀘스트에 넣기", or "만들고 초대 보내기" with a Friend in the Plan. The sheets rise with the app's 280 ms slide (`useSlide`) where the page draws 420 ms and 300 ms.
- The hole is lit only once the map has rested after Practice draws the screens anew, so that a map still starting is never lit.
- The hole and the bubble move a frame at a time in their own state. Reanimated styles in the Tour's layer went back to their first values when the screens under it committed again, which hid the dim and the bubble on the emulator.
- A Quest made in Practice no longer opens the real "처음 초대한 친구예요" question.
- `enterLobby` passes on to the main server: the Lobby holds the Master Switch that position sending reads.
- Starting and ending Practice draws the screens anew, so an open conversation with the Assistant is left.
- The steps live in an overlay drawn at the overlay host, outside the screens' providers, so the Tour's layer reads the anchors above it and passes them in.
- Practice's "on" is kept apart from its client (`src/api/practice-on.ts`): the Library's room requests ask it, and importing the Practice client there made an import cycle through the mock client.

### Agent usage (2026-12-05)

- Agent time: about 1.6 hours in one session, including the waits for Jest and the emulator (an estimate).
- Tokens: 824 input not cached, 97,421,844 cache reads, 793,157 cache writes; 267,325 output. No subagents.
