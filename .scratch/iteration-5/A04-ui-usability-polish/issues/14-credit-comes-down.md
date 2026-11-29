# 14: The map's credit comes down with the lowered AI

Parent: [A04 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: none. It follows [13](13-bar-slides.md).

Native files: none. Releases: an app OTA update only.

## What happens now

Asked by the user on 2026-11-29. Positions are as of `origin/5.0/Main` b5de562b.

- The map's credit ("© OpenStreetMap · 국토지리정보원") and Kakao's logo stand over what is at the left above the AI input, or over the input (`mapInset`, `screens/main/layout.ts`).
- When the bar's middle lowers the AI, the input and those lines slide away (ticket 13), but the credit and the logo stay up where they were, over an empty place.

## What to build

- While the AI is lowered, the credit and the logo stand 8 above the bottom bar.
- Raised, they go back over the input and the lines.
- They move at the press: Kakao's logo is drawn by the native map from the inset, so it cannot slide with the lines.
- An open card or answer keeps them where they are now.

## Must not break

- The lists' windows end where they do now.
- The credit still opens the map's sources.

## Acceptance criteria

- [ ] Lowered, `mapInset` puts the credit at the navigation, whatever stood at the left; a card keeps it on the card. (Unit test, which fails before the change.)
- [ ] The credit on a phone with the mock build, lowered and raised; the screens go to the user before the PR. (Emulator.)
- [ ] No native file changes; lint, format, and types pass on the app.

## Comments

### Agent usage (2026-11-29)

- Agent time: about 10 minutes in one session (`iter5-a04-09~12`), an estimate, the PR's opening included. It leaves out the waits for the shared heavy-job lock and for the user's answers.
- Tokens (Opus 5.5, no subagents): input about 100 and output about 25,000; of the input, cache reads about 18,000,000 and cache writes about 50,000, an estimate with the PR's opening counted ahead.
