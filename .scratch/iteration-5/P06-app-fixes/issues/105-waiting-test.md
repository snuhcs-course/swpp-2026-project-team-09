# 105: The waiting test expects no height of the reply before

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: [102](102-sent-answer-height.md) (#876), after which it merges.

Native files: none. Releases: none (a test only).

## What happens now

#876 (ticket 102) takes away the hold of the reply before's height while the next reply is on its way. `answer-failure-and-waiting.integration`'s case "keeps the card as high as the reply before while the next one is on its way" still expects that hold (`minHeight: 408`), so it fails once #876 is in (TaeHyun79's review of #876). #876 was approved, so the test comes in its own PR.

## What changes

| Case                                    | Was                                       | Now                                            |
| --------------------------------------- | ----------------------------------------- | ---------------------------------------------- |
| The card while the next reply is coming | expects `minHeight: 408`, the old reply's | expects no `minHeight: 408`; renamed to say so |
| Its scroll to the top                   | unchanged                                 | unchanged                                      |

## Acceptance

- [x] `answer-failure-and-waiting.integration` passes on #876's code (12/12, run locally).

## Comments
