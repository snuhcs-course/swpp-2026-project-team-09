# 12: The Tour over the screens iOS presents above the app, and 다음 on a step whose thing is gone

Status: ready-for-human (built and checked on an iPhone; waits for merge)
Blocked by: none.

Native files: none. Releases: an app OTA update only.

Spec: [../spec.md](../spec.md). Decision: ADR 0016. Words: `GLOSSARY.md`, "The Tour".

## Why

On an iPhone the Tour stopped at its 9th step, "끝낸 건 동그라미를 눌러.", and could not go on:

- At the step before it ("방금 넣은 게 퀘스트가 됐어…") the Tour opens the Quest list. On iOS the list is a native stack's `transparentModal`, which UIKit presents above the app's own views.
- The Tour's layer is one of those views (`Overlay above` in the `OverlayHost` around the app). The Quest list covered it: 샤샤, the dim and the lit circle were behind the list, and the User saw the list alone.
- The User closed the list to find 샤샤 again. The circle left the screen with it, so after 6 s the step showed its bubble alone with nothing lit. That step waits for a press of its thing, so its bubble had no 다음 either. 건너뛰기 was the only way out.

Android's stack is the JS one that expo-router carries, so its screens are the app's own views and the Tour's layer is drawn over them. The integration test runs on the JS side and did not see it.

## What to build

- **On iOS the Tour's layer is drawn in `FullWindowOverlay`** (react-native-screens, already in the app's native build), above every screen iOS presents natively: the Quest list, the 모집글 and the room the Tour opens. Android is unchanged.
- **A step whose thing is not found in time shows 다음 in its bubble**, also a step that waits for a press. On iOS and Android. The Tour then goes on to its next step as 다음 does elsewhere.

## Acceptance criteria

- [x] On iOS the Tour's layer stands inside `FullWindowOverlay`; on Android it does not.
- [x] A step that waits for a press, whose thing leaves the screen, shows its bubble alone with 다음 after the wait, and 다음 goes on to the next step (integration test).
- [x] No native file is changed; `react-native-screens` is not added or bumped.
- [x] On an iPhone, the Quest list's step shows 샤샤 and the lit circle over the list, and the press of the circle goes on to chapter 파티.
- [x] On an iPhone, the 모집글 and room steps of chapter 파티 show 샤샤 over their screens.

## Comments

### Built (2026-12-07)

- The cause was read from the code and the iPhone's screenshot.
- 다음 on a step that waits for a press goes on without the press: the press's own effect, as the ✓ on the Quest or a typed question, does not happen, and a step after a question not sent may show alone too. It is a way through, not the step done (fyoon46's review of #1055).
- `FullWindowOverlay` hands a touch outside its children's views to the screens under it (`RNSFullWindowOverlayContainer` hit-test), so the layer's `box-none` keeps working.
- The layer is measured with `measureInWindow`, as the anchors are; inside `FullWindowOverlay` both are in the window's coordinates.
- On iOS a toast shown during the Tour now stands under the Tour's layer.

### Checked on an iPhone (2026-12-07)

- A Release build of the PR's commit cd7bbc6af on an iPhone 14 Pro: 샤샤 and the lit row and circle stood over the Quest list, the press of the circle went on to chapter 파티, and 샤샤 stood over the 모집글 and room screens.

### Agent usage (2026-12-07)

- Agent time: about 1 hour in one session, the diagnosis included (an estimate).
- Tokens: not readable from inside the session.
