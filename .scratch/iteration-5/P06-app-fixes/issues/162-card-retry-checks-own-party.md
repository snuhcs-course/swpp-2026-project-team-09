# 162: A second 만들기 after a lost attend checks the own 파티 again

Status: ready-for-human

Native files: none. Migrations: none. Server: no change. Releases: an app OTA update only.

## What happens now

Since ticket 161, a second press after an attend whose answer was lost attends the event again without asking for the User's own 파티 for it, so that the Quest the lost attend made is filled in. The form goes away with its press, but the Proposal card's sending lives as long as the main screen. Between two presses of its 만들기, the User may make a 파티 for the event elsewhere, or a Friend may join the one the lost attend made. The second press then writes the Proposal's title, text, 인원 and 참여 방식 over that 파티, which ticket 133 closed. Found in the review of #954.

## What changes

- Every press asks for the User's own 파티 for the event again. The only one let through is the one a lost attend of the same form or card made: held alone, as attending makes it, and made (`createdAt`) while that attend was on its way, give or take 30 s for the main server's clock (`madeByLostAttend`, `form/use-retry.ts`). A 파티 a Friend joined since, or one made before or after, opens as held, as before #954.
- An attend counts as lost only when nothing answered or the main server failed (status 0 or 5xx, `answerLost`). A 4xx answer refused it, and nothing is kept for the next press.

## Acceptance

- [x] A second 만들기 changes nothing of a 파티 a Friend joined since its attend was lost, nor of one the User made ten minutes later, and shows the own 파티's toast (`answer-frame-proposal-retry.integration`, failing before).
- [x] The 파티 the lost attend made is still filled in by the second press (`party-form-lost-answer.integration`).
- [x] The window and the lost-answer rule (`party-retry.unit`).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 15 minutes in one session (an estimate).
- Tokens: input 7.23M (114 uncached, 6.96M cache reads, 0.27M cache writes); output 42K. No subagents.
