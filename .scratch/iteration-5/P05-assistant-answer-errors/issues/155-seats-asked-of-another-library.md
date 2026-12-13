# 155: seats asked of another library are refused as other-library, and the left-out twin reads the right words

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none.

## What happens now

- "「공대 신양학술정보관」(공부공간)에 대해: 지금 자리 있어?" is planned with `planStudy`. The refusal `other-library` speaks of a booking at another library alone, so a question of its seats goes, by the rule of a card's question, to the study tools. `planStudy` answers with the User's own free time, and whether the reply says that only 관정's seats are known is left to the model. The eval case `grid-study-card-sinyang-seats-twin` went from 3/3 to 0/3 between two runs of 2026-12-13 with no change of the rules behind it: the source of the first run, run again, calls `planStudy` in 5 runs of 6, and so does the source with each of the day's changes taken back (36 runs, `refuse` once).
- With `other-library`, the rules ask for `findWay` to the library. Where the app knows no place to start from, `findWay` asks where from, and its question takes the refusal's place.
- The eval case `left-out-class-over-study-answer-twin` forbids "수 없어요" to catch "뺄 수 없어요". A right reply that leaves the Class out and says no seat is found ("자리를 찾을 수 없어요") fails it.

## What changes

- `other-library` is a library other than 관정 asked to book a room or a seat, or asked whether it has seats free, also from that library's card. The rule says that `planStudy`, `findStudyNearby` and the library tools are not called for it.
- The way to the library is drawn when the User asked to book there. A question of seats is refused with the library alone.
- `left-out-class-over-study-answer-twin-2` forbids the words of not leaving the Class out ("뺄 수 없", "빼지 못") in place of "수 없어요". The twin before it stays frozen.

## Acceptance criteria

- [x] The rule of `other-library` names a question of seats and says the study and library tools are not called for it, and the way is asked for a booking alone (`test/assistant-tool-words.unit.test.ts`; it fails without the change).
- [x] `test/eval-i5-suite.unit.test.ts` finds every frozen case unchanged and the new twin's hash.
- [x] Measured on this branch through the Anthropic API, the same model: `grid-study-card-sinyang-seats-twin` passes 5 runs of 6 with `refuse` in 9 of the 12 runs of the two 신양 cases (0 of 6 before); `grid-review-study-and-other-library`, the booking, 6 of 6; the new twin 3 of 3; the 20 refusal and review cases of `p4-answer` 54 of 60 runs (48 of 60 in the run of the morning), none lower; the whole of `p6-answer`, 72 cases, 181 of 213 runs in the cases of the morning's run (176 then), with the twin at 3 of 3. The original `grid-study-card-sinyang-seats` accepts no refusal and falls as refusals rise (2 of 6): it stays frozen beside its twin.

## Comments

### Agent usage (2026-12-13)

- Agent time: about 70 minutes, one session, an estimate.
- Tokens: not metered per ticket. An estimate of 4 million input tokens, almost all cache reads (about 0.3 million cache writes), and 30 thousand output tokens. No subagent ran.
