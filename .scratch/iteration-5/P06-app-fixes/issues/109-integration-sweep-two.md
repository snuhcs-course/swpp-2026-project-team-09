# 109: The app's integration tests that today's merges outdated, from the nightly-level run on 5.0/Main

Status: ready-for-human

Native files: none. Migrations: none. Releases: none; only the app's tests change.

## What was wrong

A nightly-level CI run (46333029087) on ticket 103's branch, with `5.0/Main` merged in, failed five app integration files. Its first shard stopped at its 75-minute limit, so twenty files did not run there; they were run locally, one at a time, and all pass.

- `party-mine` and `party-mine-cards` expect "20:10 · 7시간 후" on a card of 내 파티. A04 ticket 24 (PR 844) made it a range, on the user's word ("깔끔하게 범위로 해"): "오늘 20:10–21:30".
- `answer-steps-study-lunch` browses lunch's Plans with the pager (`plan-stepper`, "다음 후보"). P03 ticket 25 (PR 739) gave a step a list with no pager; the candidate is chosen in the meal's list, as PR 739's own tests do.
- `answer-frame-cards` expects the selected card back once the answer frame is closed after a question asked over it. P06 ticket 85 (PR 836) closes the card when the input takes the focus, and it never stands with the keyboard; it opens again from its chip or its mark.
- `invitation-card` expects a short invitation's sheet to have one height, but never lays out the stage or the sheet's column. With the stage unknown, the sheet offers every step, so the test failed from the PR that added it (PR 840).

## What changes

- 내 파티's two tests expect "오늘 20:10–21:30".
- The study-and-lunch test presses `meal-row-2`, comes back from its menu, and expects the row chosen again after the steps switch.
- The toast test opens the card again from its mark after the frame is closed, and checks the toast over it as before.
- The invitation sheet's test lays out the stage (390 × 760) and a 200-high column, so its one height is what it checks.
- Ticket 103's heading says 103 (its rename left the heading unstaged).

No product code changes.

## Waiting on PR 873

PR 873 (P01 ticket 51, the time card passing the User's own items) outdates ten more files, listed by its session: `answer-band-move`, `answer-band-let-go`, `answer-band-a6`, `answer-band-after-midnight`, `answer-correct-band`, `answer-no-plan-frame`, `answer-raise`, `answer-study-group-request`, `answer-time-bar` and `answer-time-bar-ends`. They follow once it merges.

## Acceptance criteria

- [x] The five files pass locally, one at a time.
- [x] The twenty files the run did not reach pass locally, one at a time.
- [ ] The next nightly run on `5.0/Main` passes `mobile-tests`.

## Comments
