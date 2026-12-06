# 08: Chapters 퀘스트 and 파티, the resume of a cut-off Tour, and the offer to existing Users

Status: ready-for-human (built; waits for review)
Blocked by: 07.

Native files: none. Releases: an app OTA update only.

Spec: [../spec.md](../spec.md). Decision: ADR 0016. Words: `GLOSSARY.md`, "The Tour". The design page's chapters 퀘스트 and 파티 replace tickets 04, 05 and 06; the resume and the offer are ticket 02's.

## What to build

The last two chapters of the design page, and the edges of the Tour, on top of 07.

- **Chapter 퀘스트.** The Tour opens the Quest list. The Quest that chapter AI에게 묻기 made is lit ("방금 넣은 게 퀘스트가 됐어. …"), then its done circle, which the User presses.
- **Chapter 파티.**
  - The Tour opens 최유나's 모집글 "버들골 저녁 러닝 크루": its body, then 참여하기, which the User presses.
  - The joined Quest's room opens, with 파티 활성화 lit. Its step is dated an hour after now in Practice, so it can be turned on at any time of day. The press turns the Party on without the Master Switch question.
  - The map comes back with 유나 lit: she is in the Party and shows on the map only once it is on.
- **Practice's story** (`src/api/practice-story.ts`): the four mock operations the chapter needs (`joinQuest`, `getMyParty`, `openParty`, `listPositions`), kept in memory and forgotten when Practice ends.
- **Resume.** A Tour cut off is offered again from its chapter: "이어서 둘러볼래?", 이어서 or 그만두기. 그만두기 ends it for good and the first run's cards follow.
- **Existing Users.** A signed-in User past Onboarding whom the phone keeps nothing for is offered the start sheet once. The phone keeps the Tour per User id, and a sign-out forgets it.

## Acceptance criteria

- [x] Each step of the four chapters lights its thing; the integration test fails when one is not found.
- [x] The fake main server receives no request from Practice other than the three passed on, through chapter 파티 too.
- [x] After the Tour nothing Practice answered shows, the joined 모집글 included.
- [x] A restart in the middle offers "이어서 둘러볼래?"; 이어서 goes on from the chapter reached, 그만두기 ends the Tour for good.
- [x] A User past Onboarding with no record is offered the Tour once.
- [x] A sign-out forgets the record, so the Tour is offered again.
- [x] Unit tests of Practice's story.

## Comments

### Built (2026-12-05)

- Changes from the design page:
  - The 모집글 opens as the app's own full screen, not a sheet.
  - The room is the joined 모집글's, not 저녁 약속's: the chapter turns on the Party the User has just joined.
  - The resume sheet speaks 반말 like the start sheet: "이어서 둘러볼래?".
  - No ping around 유나's mark; the hole lights her.
- The done circle moves the Quest into the collapsed 완료 group at once, so its ✓ shows only briefly before the post opens.
- Practice's answers carry the signed-in User's id in place of the mock's own (`'me'`) in id fields. Without it, a real build's room never showed 파티 활성화, since the User was not among the joined Quest's Holders; the mock build, where the two ids are the same, hid it on the emulator, and the integration test found it.
- The Practice Party is turned on without the Master Switch question, which would otherwise ask about the User's real switch.
- The tests of other things start with the Tour declined (`tourDeclined()` in `__tests__/support/mocks.ts`), since a User with no record is now offered it.
- Android's back button already asks first since 07; no app-level test of it was added.
- On the emulator the mock build starts at sign-in on every launch, so the resume sheet was checked by the integration test only.

### Agent usage (2026-12-05)

- Agent time: about 1.2 hours in one session, after 07, including the waits for Jest and the emulator (an estimate).
- Tokens, up to the PR's opening: 372 input not cached, 46,023,822 cache reads, 266,496 cache writes; 96,980 output. No subagents.
