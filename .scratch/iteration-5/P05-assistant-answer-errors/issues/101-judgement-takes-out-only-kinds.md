# 101: The judgement suite takes out only the kinds, and compares the rest exactly

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: nothing; a test change only.

## What happens now

P05 ticket 100 (PR 861) made `test/free-time-judgement.integration.test.ts` compare each 공강 tool result on the fields its label writes, no others. That unblocked Main, but it lost a guard. The exact comparison was what failed the suite when a field was added by mistake, such as a `place`, coordinates or a Friend's `reason`, which the README says are never returned to the model. Found in review of PR 861.

## What changes

- The suite takes out only the kinds P05 ticket 97 added, which the labels don't write: a day item's (`items`) and a `needs`' `kind`, and every `beforeKind` and `afterKind`. It then compares the whole result to the label with `toEqual`.
- A candidate's `kind` (quest or globalEvent) is labelled and stays.

## Acceptance

- [x] `free-time-judgement.integration.test.ts` passes 34 of 34, and any field other than those kinds is compared exactly.

## Comments
