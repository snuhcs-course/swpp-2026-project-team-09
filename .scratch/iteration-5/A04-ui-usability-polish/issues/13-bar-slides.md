# 13: The lowered AI slides down out of sight, and back up

Parent: [A04 spec](../spec.md)
Status: done
Blocked by: none. It follows [09](09-bottom-bar-ai-in-the-middle.md), whose middle lowers and raises the AI, and [12](12-two-counts.md), which lowers the lines at the left with it.

Native files: none. Releases: an app OTA update only.

## What happens now

Asked by the user on 2026-11-29, from their iPhone. Positions are as of `origin/5.0/Main` 342ecd0c.

- A press on the bar's middle on the map lowers the AI. Its input, "이어서 · …", the made Quest's line, 활성 파티, the tutorial's start and the interests line vanish at once, and come back at once on the next press (`screens/main/map-bottom.tsx`: the input by `display: 'none'`, the rest by not drawing them).

## What to build

- Lowered, they slide down together behind the bottom bar, fading as they go, in about a fifth of a second; raised, they slide back up into their places.
- Once they have slid away they are gone as now: the input stays mounted, so a draft is kept.
- The 편의기능 button, the zoom control and the first run's card stay where they are.
- With the phone's "reduce motion" on, they go and come back at once, as now.
- Decided at the screen review (2026-11-29): the bottom bar itself does not slide; it gives way to the answer frame at once, as now.

## Must not break

- Lowered, no line can be found or pressed once it has slid away (`main-controls`, `answer-map-continues`, `answer-made-quest-line`, `tutorial-list`, `main-first-run-answers`).
- The middle's count reads as now (ticket 12).

## Acceptance criteria

- [ ] Lowered, the lines stay while they slide and are gone once the slide ends; raised, they are back at once and slide up; with reduce motion they go at once. (Unit test, which fails before the change.)
- [ ] The slide on a phone with the mock build; the screens go to the user before the PR. (Emulator.)
- [ ] No native file changes; lint, format, and types pass on the app.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 35 minutes in one session (`iter5-a04-09~12`), an estimate, the bottom bar's slide that was built first and then dropped at the screen review included. It leaves out the waits for the shared heavy-job lock and for the user's answers.
- Tokens (Opus 5.5, no subagents): input 300 and output 85,000; of the input, cache reads 41,000,000 and cache writes 150,000, rounded, with the PR's opening counted ahead.

### Agent usage (2026-11-29, review fixes)

- Agent time: about 8 minutes in the same session (`iter5-a04-09~12`), an estimate, for the three review fixes (the chip's layer, the order under the 편의기능 stack's scrim, the layers kept while a card is shown). It leaves out the waits for reviews.
- Tokens (Opus 5.5): input about 60 and output about 15,000; of the input, cache reads about 9,000,000 and cache writes about 40,000, an estimate.
