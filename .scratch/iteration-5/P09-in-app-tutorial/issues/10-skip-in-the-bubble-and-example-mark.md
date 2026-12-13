# 10: 건너뛰기 in the bubble, "예시 화면", less mock data in Practice, and the tabs' tours' scroll and missing steps

Status: ready-for-human (built; waits for review)
Blocked by: 09.

Native files: none. Releases: an app OTA update only.

Spec: [../spec.md](../spec.md). Decision: ADR 0016. Words: `GLOSSARY.md`, "The Tour".

## Why

A trial of the Tour on a phone found five things:

- The full-width band "연습 중 · 실제로 저장되지 않아요 · 그만하기" is not how apps mark a tutorial.
- While a step shows, the bubble has only 다음. 건너뛰기 is on the start sheet alone; the way out in the middle was the band's 그만하기 and a question. The tabs' tours had 다음 and Android's back button.
- Practice turned on all of the mock's data, also what the Tour points at nowhere: the mocked 공식 모집, which names real organisations and has placeholders such as `[일시]`, and the people looking for company.
- In 내 정보's tour, the step that lights the Timetable's two buttons scrolled them to the top of the screen, and the Timetable itself went out of view.
- A step of a tab's tour whose thing was missing, as a 모집글 on an empty board, was left out and never shown: the whole tab counted as seen.

## What to build

- **건너뛰기 in 샤샤's bubble**, small and muted, across from 샤샤's name, on every step, also one that waits for a press of the lit thing.
  - In the Tour it ends the Tour and Practice at once, with no question. The phone keeps the Tour declined, as 그만하기 did, and the set-up step `tab_tour` is sent as skipped. Android's back button does the same.
  - In a tab's tour it ends that tour, and the tab counts as seen.
  - While the bubble is away for longer than a moment (400 ms), as a step waits for its thing or words are typed into the lit thing, 건너뛰기 stands alone at the top's right, level with "예시 화면". The dim takes every other press then, and a phone with no back button has no other way out.
- **The chooser replays a tab's tour also when that tab is in front.** Each press of a tab in "앱 둘러보기" counts as a new ask, so the tour of 내 정보 starts from 내 정보 itself, and a second replay of the same tab starts again.
- **"예시 화면"** in place of the band: a small mark in the middle of the top, the whole time Practice lasts. It takes no press. The question before 그만하기 is gone with the band.
- **The words.** The start sheet says "둘러보는 동안 보이는 건 예시고, 아무것도 저장되지 않아." The row "처음부터 둘러보기" in 내 정보, which starts the Tour with no start sheet, says "예시 화면" in its line.
- **Practice's data.** Official recruiting and the people looking for company answer empty in Practice, as in the build that asks the main server. Where the mock names its own User, as among a room's members, Practice puts the signed-in User's name and department, read from the Lobby the app holds.
- **A tab's tour scrolls as little as shows the lit thing.** A thing that stands whole between the screen's title and the tab bar is not scrolled. One under that room comes up until its foot is at the room's foot; one over it, or taller than it, comes to the room's top. The rule is a pure function (`scrollToShow`). The Tour itself scrolls nothing.
- **The phone keeps the steps seen, not the tabs.** A step counts as seen when it is shown. A step left out for its missing thing stays unseen, and a later visit of the tab that finds its thing shows that step alone. A tab the phone kept as seen before reads as all of its steps. 건너뛰기 and Android's back button count every step of the tab as seen. "앱 둘러보기" in 내 정보 still shows a tab's whole tour.

## Acceptance criteria

- [x] 건너뛰기 shows in the bubble on a step with 다음 and on a step that waits for a press.
- [x] 건너뛰기 ends the Tour and Practice with no question; the real screens come back, and the Tour is not offered again after a restart.
- [x] Android's back button during a step does what 건너뛰기 does.
- [x] 건너뛰기 ends a tab's tour, which is not shown again on the next visit.
- [x] "예시 화면" shows while Practice lasts and not in a tab's tour; no band and no 그만하기 remain.
- [x] Practice lists no official recruiting and nobody looking for company, and still lists the 모집글 chapter 파티 opens.
- [x] The room of chapter 파티 names the User as the main server does.
- [x] The whole Tour still passes its integration test, 13 steps.
- [x] Unit tests of the scroll rule: no scroll for a thing in the room, the least scroll for one under or over it, the top for one taller than it.
- [x] A step whose thing was missing shows alone on a later visit, and not again after that.
- [x] What the phone kept before, a list of tabs, reads as those tabs' steps.
- [x] 건너뛰기 can be pressed while the bubble is away, in the Tour and in a tab's tour.
- [x] A replay of the tab in front starts its tour, and so does a second replay of it.

## Comments

### Built (2026-12-06)

- 건너뛰기 stands at the bubble's top, across from 샤샤's name, not beside 다음: the foot holds 13 progress dots and 다음 or "밝은 곳을 눌러 봐", and has no room for a third thing on a narrow phone.
- The Tour's event `stop` is now `skip`; what it does to the phase and to what the phone keeps is unchanged.
- Leaving a tab or pressing its lit thing ends the tab's tour as before, but the steps not shown yet now come on the next visit; before, the whole tab counted as seen. Android's back button counts the tab as seen, as 건너뛰기 does.
- The scroll was seen on an emulator at 1080×1800: before, the two buttons stood at the top with the Timetable out of view; after, they stand at the foot with the Timetable over them. At 1080×2400 the old rule did not scroll that far.
- ADR 0016 names neither the band nor 그만하기, so it stays as it is.
- What Practice still shows of the mock on the Tour's 13 steps, seen on an emulator with the mock build: the mock's twelve Friends (invented names), the Quests 자료구조, "AI 커리어 설명회" and "저녁 약속", the dining halls of the answer, and 최유나's 모집글. No real organisation and no team member's name showed on those steps.
- Left as it is, outside the 13 steps: the mock's own profile (`getProfile`) still answers with the mock's name in Practice, the mock's Assistant answers name their asker "유상" in data the screens draw as "나", and other 모집글 of the mock name "국악과" and "엄태현". The Tour lets no press reach those screens. The mock's data files are unchanged, since tests and the Assistant's stored answers depend on them.

### After review (2026-12-06)

- A replay of the tab in front did nothing: the tab's screen starts its tour when what is asked of it changes, and a replay of the same tab asked the same thing twice. The tours now count their asks (`asks`), and the screen starts on each new count.
- 건너뛰기 was in the bubble alone, so a step with its bubble away had no way out but Android's back button. `SkipAlone` shows it at the top's right after 400 ms without the bubble; the moment between two steps is shorter and shows nothing.
- Seen on an emulator at 1080×2400, in the step after "배고파" is sent: the pill stands at the right, on the line of "예시 화면", under the status bar, as high and as tall as that mark, so it ends over the row where the map's top buttons and the answer's time card start, and covers neither. The picture was taken with the mock's answer held back for 6 s on the emulator only; with the mock's usual 300 ms the answer came before the pill was due.

### Agent usage (2026-12-06)

- Agent time: about 3.5 hours in one subagent session, including the waits for Jest and the emulator (an estimate).
- Tokens: not readable from inside the subagent session; the session that started it holds the counts.
