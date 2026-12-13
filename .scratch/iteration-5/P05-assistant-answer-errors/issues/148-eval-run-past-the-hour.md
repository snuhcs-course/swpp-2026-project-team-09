# 148: A run of the chat suite longer than an hour loses its last cases to a 401

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

A world's Users sign in once, when the world is seeded, and an access token lasts an hour. The P4 world's run of 2026-12-13 on `5762b160d` took 78 minutes: its last 18 case runs (six cases) were answered 401 Unauthorized. A turn with no step is run again as a database error, got 401 again, and was counted as failed. The scorecard read booking 74.5% and way 0.0%, where the runs of 2026-12-04 read 90.2% and 50.0%.

## What changes

- The run's app reads an access token past its hour (`main-server/eval/token-hour.ts`, called by `startEvalApp`). The product's own lifetime is unchanged.
- `main-server/eval/i5/README.md` records the run of 2026-12-13 on the released commits, the fault, and the figures with the reruns in place. The two combined scorecards are in `main-server/eval/results/`.

## Acceptance criteria

- [x] A case sent two hours after its world was seeded is answered 200 (`test/eval-token-hour.integration.test.ts`; it fails with 401 without the change).
- [x] The six cases answered 401 were run again and are in the combined scorecard of `9704604ef`.

## Comments

### Agent usage (2026-12-13)

- Agent time: about 1 h (an estimate), one session: finding the 401, the fix and its test, the rerun, the record, and the review fixes. The three runs of the suite themselves took about 2.4 h of waiting, not counted.
- Tokens: the session did other work in the same hours and does not report a split. Estimate: about 12M input, nearly all of it cache reads, about 0.5M cache writes, and about 40,000 output. The runs' model calls cost USD 22.86 by their own count.
