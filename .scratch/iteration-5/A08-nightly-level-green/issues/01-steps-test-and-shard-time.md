# 01: The nightly level passes on `main`: answer-steps-new-conversation's time limit and the app shards' 75 minutes

Status: ready-for-human
Blocked by: None

Native files: none. Releases: none; only CI and one test file change.

## What happens now

The nightly-level run 47494281967 on `main` (e31a4bc90) ended `cancelled`: 14 of 15 jobs passed, and `mobile-tests (3/4)` hit its 75-minute `timeout-minutes` with 33 of its 110 files not yet run.

- `mobile/__tests__/answer-steps-new-conversation.integration.test.tsx`: the case "in an earlier conversation picked from the list tells no steps of the other one" passed Jest's 60 seconds in runs 47343906702, 47360058134 and 47494281967. The timed-out case went on in the background, so the two cases after it found no `over-map`. Alone on a Mac its five cases pass in 21 to 48 seconds. The cause is the harness's time limit, not the app and not an outdated test.
- Shard times: shards 1, 2 and 4 took 61 to 64 minutes. Shard 3's runner ran a fifth slower than `app-test-times.json`, the others 7% faster. The table, from 2026-11-26, lacked 126 of the 440 integration files, which the sequencer counted at the median.

## What changes

- The test file gets `jest.setTimeout(150000)`, as 25 other integration files have. What it checks is unchanged.
- `.github/ci/app-test-times.json` is rebuilt from run 47494281967: 408 files measured (three whole shards' `app-test-time` lines and shard 3's PASS/FAIL lines), and the 32 that shard 3 never reached keep their old seconds. Packed by it, each shard holds about 11,900 s, about 66 minutes on three workers.
- `mobile-tests`' `timeout-minutes` goes from 75 to 120: balancing alone cannot help, since a runner a fifth slower needs about 80 minutes. The job does work at the nightly level only, so no push, PR or merge-queue run waits longer. The shard count and the required check names stay.

## Acceptance criteria

- [x] The test file passes alone (5/5).
- [ ] A nightly-level run on the branch's head has every job green.

## Comments
