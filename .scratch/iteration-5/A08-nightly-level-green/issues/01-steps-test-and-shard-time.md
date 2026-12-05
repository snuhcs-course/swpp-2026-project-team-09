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
- `.github/ci/app-test-times.json` is rebuilt; the second round below says from which run and what each shard then holds.
- `mobile-tests`' `timeout-minutes` goes from 75 to 120: balancing alone cannot help, since a runner a fifth slower needs about 80 minutes. The job does work at the nightly level only, so no push, PR or merge-queue run waits longer. The shard count and the required check names stay.

## Second round, after run 47506651551

The first nightly-level run on the branch (60e4ddd26) finished every shard inside 120 minutes (the slowest, shard 1, took 85 minutes: its runners ran about 30% slower than the table), and `answer-steps-new-conversation` passed. Shard 3 failed in two other files the same way: `answer-question-list-rules` and `answer-clear-earlier` each had one case past 60 seconds, and the cases after it in the file then found no input. Both pass alone (14/14), and both have passed and failed in earlier nightly-level runs. Patching one file at a time moves the failure to the next slow file, so:

- `mobile-tests` runs Jest with `--testTimeout=150000`: each case of the CI shards gets 150 seconds, as 25 files already set for themselves. It is a command-line flag, so `mobile/package.json` and the app's fingerprint are untouched. A hung case still fails, at 150 seconds.
- `app-test-times.json` is rebuilt by `app-test-times.sh` from run 47506651551, whose four shards all finished. Packed by it, each shard holds about 76 minutes on that run's runners.

## Acceptance criteria

- [x] The test file passes alone (5/5).
- [x] A nightly-level run on the branch's code has every job green: run 47514513674 on 3eed0cd0f, 15/15 jobs. Shards 1 to 4 passed 798, 785, 791 and 806 tests in 78, 79, 62 and 52 minutes. The commit after it changes only this ticket.

## Comments

### Agent usage (2026-12-05)

- Agent time: about 30 minutes, an estimate. That is 18 minutes of active turns in one session, plus about 10 minutes of local Jest runs. The three nightly-level runs (about 4 hours of CI) are not counted.
- Tokens: 11.59M input, of which 11.18M were cache reads, 367k cache writes and 178 uncached; 33.6k output. No subagents.

### Review notes (2026-12-05)

PR 1037's review noted three stale or inexact points, fixed in a follow-up PR: `ci.yml`'s comment said sixty-five minutes a shard where the second round's table gives about seventy-five; the first-round table bullet above described a table the second round replaced; and `usage-reach-opened` and `usage-set-up-steps` set `jest.setTimeout(60000)`, which overrides the CI flag, so they kept 60 seconds in CI. Those two lines equalled Jest's default and are deleted, so the flag reaches every file that does not ask for more.
