# 218: A timetable reading's call dropped with no HTTP status is tried once more, and the metric measured again

Parent: [P06 spec](../spec.md)
Status: in-progress (declared before the run; the fix and its unit tests are committed with this declaration)

Built on ticket [217](217-timetable-metric.md) (PR 1018, merged into `5.0/Main`): its metric, its runner and its first pass.

Native files: none. Releases: none. The change is in the main server's timetable reading and its evaluation runner.

## Why

Ticket 217's first pass read the frozen set of 40 pictures 3 times each. 8 of its 120 readings were stopped by a call through OpenRouter that got no HTTP status and no tokens. The server fails such a reading (the route's 503, "cannot read now"), because it sends a failed call once more only on 429 or 529 (`retriedOnce` in `src/assistant/adapter.ts`), and the reading's calls are made with `maxRetries: 0` (`reading-model.ts`). Read again once by the runner, all 8 completed. So a User whose call is dropped that way is told the timetable cannot be read, although a second call would very likely have answered.

## The rule under test

A model call of the timetable reading that fails with no HTTP status is sent once more, by the same rule that sends a 429 or 529 once more:

- **What counts as dropped.** What the provider's SDK throws when the fetch fails before any answer: an `APICallError` with no `statusCode` (`handleFetchError` in `@openrouter/ai-sdk-provider` 3.1.0 and `@ai-sdk/provider-utils`: "Cannot connect to API: …", `isRetryable` true, for Node's `TypeError: fetch failed` with a cause, or a network error code such as `UND_ERR_SOCKET` or `ECONNRESET`). The first pass's 8 saved failures are exactly this: `APICallError: HTTP none from OpenRouter`.
- **Where.** `retriedOnce` and `isRetried` in `adapter.ts`, the one place the 429/529 retry lives. The reading's calls opt in through their `providerOptions` (`DROPPED_CALL_RETRIED`, a name no provider reads, so nothing of it is sent); other callers' calls (the Assistant, the Judgement, the same-event choice) are unchanged.
- **Within the deadline.** The same wait of 1 s, and the same checks: no second try once the reading's signal has aborted (the one 24 s deadline over the finding and every call, unchanged), and the wait itself ends when it aborts.
- **Once.** A second failure, of any kind, fails the call as before. A call that failed with 429 and then got no status is not sent a third time.
- **Nothing else.** Not the prompts, the thinking settings, the deadline, the 7 calls a reading may make (a retry is part of its call, as the 429/529 retry is), what happens on 429 or 529, or a response the model actually gave: an answer that fails the schema, an answer cut at its tokens, a status such as 500 or 503, and an answer whose body could not be read (it has a status) are never sent again.

Unit tests (`test/timetable-reading-dropped-call.unit.test.ts`), which failed before the fix where they test it: a dropped call is tried once more and its answer used; a second drop fails it; a call the deadline overtook, before or during the wait, is not tried again; an answer the model gave is never asked twice; other statuses are not tried again; 429 and 529 are tried once more as before; another caller's dropped call is not tried again; and, through the server's own OpenRouter model with a fetch that fails as Node's does when the socket closes, the SDK's real error is tried once more and the retry rule's option is not in the request body.

## The measurement, declared before any model call

Everything in this section is committed and pushed before the run, and is not changed after it.

- **What is measured.** The product with this fix, on ticket 217's metric. The rule under test is the one above.
- **Scoring.** Ticket 217's rule **as first declared**, before its amendment: every block of a failed reading counts as missed, whatever failed it, and the runner reads nothing again (no `REREAD`). The assertion per block, the pairing, the weekend rule, the measures and the intervals (picture bootstrap, 10,000 draws, seed 20261204; Wilson for pass@3 and pass^3) are ticket 217's, unchanged.
- **Set.** The same frozen set, `eval/timetable-reading/test-2026-12/`, 40 pictures, the ten tuned ones as ticket 217 lists them.
- **Model and route.** Claude Haiku 5.5 through OpenRouter, `anthropic/claude-haiku-5.5`, as the server calls it with its `default` key, with ticket 217's settings (no effort sent, `require_parameters` and `data_collection: deny`, the model's default thinking, `READ_MODE=picture`, `DEFAULT_GRID_OPTIONS`, at most 7 calls, one 24,000 ms deadline, 16,000 output tokens a call).
- **Prompt version.** `8d49a9bd2ea5`, unchanged (this ticket changes no `*_INSTRUCTIONS` text). The run prints the hash it ran with; another hash would be reported.
- **k = 3** readings per picture, one after another, 120 readings.
- **Pass mark.** 90% of blocks all right, unchanged.
- **Command**, in `main-server/` at this branch's commit with a clean tree:

  ```sh
  ENV_FILE=<.env with OPENROUTER_API_KEY> pnpm eval:timetable-metric
  ```

  The key is read from the file and never printed. Budget: USD 3 (ticket 217's run cost about USD 0.28).

- **One run.** It is made once. If a burst of dropped calls hits it, it is not restarted for a better one; what came is reported.
- **The runner's one change.** It passes a recording fetch to the server's model (`modelThrough`'s `fetch`, which exists for the evaluations), and saves, per model call, what each HTTP request came to (`HTTP 200`, `no HTTP status (…)`, `aborted (…)`) and how the call ended (`callLog` in each saved answer). The results file then counts the calls sent more than once. It changes nothing the server does or what is scored. The results file of such a run is named `<date>-<commit>-dropped-call-retried.md` and says what it is.

### What will be reported

In the results file, here and in the PR:

- Blocks all right on all 40 pictures and on the 30 untuned pictures, each with its 95% interval and whether it is at or above the 90% pass mark.
- Ticket 217's other measures: blocks found, times, names and rooms right, invented and set aside, whole timetables all right, pass@3 and pass^3, by app.
- Readings failed, by kind (the deadline, no HTTP status, other).
- The calls the new rule tried again, and how each ended.
- Beside them, ticket 217's two figures of 2026-12-04, each said for what it is: 86.2% (its first pass as it came, under the rule first declared), and 92.9% (the same answers with the 8 provider-failed readings read again once by the runner, a rule changed after the first pass was seen).

### What this run is, and is not

- **A set already read.** The pictures are the same frozen set ticket 217's check run and metric run read on 2026-12-03 and 2026-12-04. This is a new measurement of a changed product on that set, not a figure on pictures the reading has never met.
- **Which figures are test figures,** as ticket 217 states them: on the 30 untuned pictures, blocks found, times right, invented blocks, the readings that lost their grid, and the failed readings are figures on pictures the reading was not tuned on; rooms right and names right, and blocks all right and whole timetables through them, are not, since ticket 216's room check and ticket 217's cut-mark rule were chosen after the check run's results on these same pictures.
- **Not a comparison of runs.** One run each, of a provider whose dropped calls come in bursts (ticket 217's 8 came in two bursts), so a difference between this run and ticket 217's first pass is not attributed to the fix alone. The run's own count of calls tried again, and how they ended, is what shows the rule at work.

## Acceptance

- [ ] A reading's call that fails with no HTTP status is sent once more within the deadline, by `retriedOnce`; nothing else changes.
- [ ] Unit tests of the rule, failing first.
- [ ] `main-server/README.md` says the reading's retries.
- [ ] The declaration above committed and pushed before the run.
- [ ] One metric run at this branch's commit; its answers and results committed; the figures reported here beside ticket 217's two.

## Comments
