# 131: Answers' and scenes' marks on the one mark part

Status: ready-for-human
Blocked by: 143 (built on it).

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

An answer's numbered marks had their own sizes (the map-marks design of 2026-11-30, its photos `now-meal` and `now-party`): the chosen place a filled round of 30 with no halo, a meal candidate a pale round of 20, a 파티 or 행사 candidate a small filled round of 20, so a candidate not chosen looked chosen; the minutes capsule 26 high.

## What changes

| Mark                         | Was                           | Now                                        |
| ---------------------------- | ----------------------------- | ------------------------------------------ |
| Chosen numbered place        | filled 30, number 12, no halo | filled 40, Bold 15, halo in its kind's ink |
| Candidate not chosen (meal)  | pale 20, number 13            | pale 24, Bold 11                           |
| Candidate (파티, 행사, 공부) | filled 20 with a white number | pale 24 like the meal's                    |
| Dropped / kept / stop        | 14                            | 14 (the dot)                               |
| Minutes capsule, chips       | 26 / 20 high                  | 24 high, Bold 12                           |
| Symbol box                   | 36                            | 40, the chosen mark's side                 |
| Pick label's border          | in its kind's tone            | unchanged                                  |

Every kind of answer takes the meal answer's candidate, as the design asks: one pale round, no filled small round that reads as chosen. The minutes capsule's near end is now filled by the round, over the capsule's edge, since both are 24 high. The next Class's square of 18 is the design's open case; it stays as the meal answer leaves it.

`ANSWER_SYMBOL_BOX`, `CANDIDATE_ROUND` and `CAPSULE` are read from `mapMark`, so the label-placement maths (`answerLabelBox`, `faceBox`, the camera's room, `anchorShare`) follows the new sizes without numbers of its own. `LOOKS_AHEAD` keeps the meal candidates 1 to 12 and the stop dot; their pictures are now the pale 24.

## Acceptance

- [x] The chosen place is filled at 40 with the halo in its tone and a Bold number of 15, for a meal, a 파티 and a 행사 (`map-answer-marks.unit`, failing before).
- [x] A candidate not chosen is the pale 24 with a rim of 1.5 and a Bold number of 11 for every kind, and inside its capsule (`map-answer-marks.unit`, failing before).
- [x] A dropped place, a stop and a Quest already set are dots of 14; the minutes capsule and the chips are 24 high in Bold 12 (`map-answer-marks.unit`).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 h, an estimate. One session built 128, 129, 143 and 131 in about 4.5 hours, much of it waiting on tests slowed by the machine's load; this is this ticket's share.
- Tokens, for the four tickets together (one session, no subagents): input 70,936,151, of which 70,390,707 cache reads and 544,834 cache writes and 610 uncached; output 176,585.
