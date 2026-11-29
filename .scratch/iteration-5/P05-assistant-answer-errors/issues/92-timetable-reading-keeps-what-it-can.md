# 92: A timetable reading keeps every class a real timetable shows

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server first, then an app OTA update. The app sends the new `side` field, which the route's strict schema refuses until the server takes it.

## What happens now

The user's words on 2026-11-29: a timetable should be read in nearly every case, and when something still fails, the import says so simply, as now ("…N개는 넣지 못했어요"). Ticket 90 fixed one way his Friday class was lost. Several other limits drop a block or a class that a real timetable can show.

## Every reason a block or class is left out, was and now

Found by drawing each case for the phone's grid finder and writing each for the server's checks.

| Where      | Reason                                                                                                          | Was                                                      | Now                                                                                      | What a real timetable must look like to hit it now                               |
| ---------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Phone      | Two classes side by side (`too-narrow`)                                                                         | Both kept back                                           | Both sent, each with its `side`; the model reads each half                               | Never                                                                            |
| Phone      | Cut at the picture's top, under a bar, or fading at its top (`start-uncertain`)                                 | Kept back                                                | Kept back: its start is not on the picture                                               | A scrolled screenshot that cuts a class at its top                               |
| Phone      | Not a block: under 85 % of its column wide, or shorter than 15 minutes                                          | Not found                                                | Unchanged: it is not a class block                                                       | A class drawn shorter than 15 minutes                                            |
| Phone      | Cut or fading at its bottom                                                                                     | Sent with `fades`                                        | Unchanged; the server reads its end                                                      | –                                                                                |
| Server     | More than 48 blocks                                                                                             | 400; the phone read the picture itself                   | Up to 80, as many as the checks read                                                     | 81 or more blocks                                                                |
| Server     | A time whose hour is not among the hour labels (`time-unreadable`)                                              | Left out: 08:00 before a 9 label, 20:00 past an 18 label | Kept when it can be one clock time only: two-digit hours, 13 or later, or a 24-hour axis | A time that is no clock, or one such as 8:00 on a 12-hour axis                   |
| Server     | A name that is not its lines joined (`name-unchecked`)                                                          | Left out                                                 | The model's name when only spaces differ, else its lines joined with spaces              | Never; the reason is gone                                                        |
| Server     | A time of a class crossing or repeating another of the same class (`too-many-times`)                            | Left out and counted                                     | Merged into one time, from the earlier start to the later end                            | Never                                                                            |
| Server     | An eleventh time of one class                                                                                   | Left out                                                 | Left out: the server refuses an eleventh                                                 | One name meeting 11 or more times a week                                         |
| Server     | The second look at near-miss names failed                                                                       | Those blocks left out                                    | Kept as first read                                                                       | Never                                                                            |
| Server     | `cut`: a fading end the model and the pixels do not agree on within 5 minutes, or a failed or fourth end re-ask | Left out                                                 | Left out: keeping it would store a guessed end                                           | A class under a tab bar whose end is hidden                                      |
| Server     | `no-day`, `outside-day` (start not before end, or under 15 minutes), `no-name` (no letter or digit)             | Left out                                                 | Left out: there is nothing right to store                                                | A column without a weekday label, a class under 15 minutes, a block with no text |
| Server     | `too-long`: 13 or more name lines, or a line or field over 60 characters                                        | Left out                                                 | Left out: a bound on a crafted answer                                                    | A block printed with 13 or more lines                                            |
| Server     | The 81st block on                                                                                               | Left out                                                 | Left out                                                                                 | 81 or more blocks                                                                |
| Server     | The text re-read failed                                                                                         | Left out                                                 | Left out: no text was read                                                               | The model's call failing                                                         |
| App import | A room over 20 characters                                                                                       | That time left out                                       | The time kept without the room                                                           | Never                                                                            |
| App import | A name over 30 characters                                                                                       | Class left out                                           | Cut to 30, as both readers do                                                            | Never                                                                            |
| App import | Crossing times of one class                                                                                     | The later one left out                                   | Merged                                                                                   | Never                                                                            |
| App import | An 11th time, a 16th class                                                                                      | Left out, counted in the toast                           | Unchanged: the server's limits                                                           | One name meeting 11 times a week; more than 15 classes                           |

The phone's own reader, used when the server cannot read, is unchanged.

## What to build

- **App, `grid-geometry.ts`:** a narrow block, one of two classes side by side, is sent with `side` (`left` or `right`, by its middle against its column's) rather than kept back.
- **App, `version-checks.ts`:** a time whose room is past 20 characters keeps its time without the room; a name past 30 is cut to 30; a time crossing an earlier one of its class is merged with it, and not counted as left out.
- **Main server, the route:** up to 80 blocks; each may have `side`.
- **Main server, `reading-model.ts`:** a block with a side is listed with it ("column 4, block 1, left"; "목 15:00–16:30, left"), and the layout, text and block-text instructions each say one sentence about it. This is the only prompt change.
- **Main server, `labels.ts` `minutesOf`:** off the axis, a time that can be one clock time only is that time.
- **Main server, `reading-checks.ts`:** `checkedName` keeps the model's name when only spaces differ, else the lines joined with spaces; crossing times of one class are merged; `name-unchecked` is gone.
- **Main server, the reading:** a failed second look keeps the first reading's names.
- No log line holds a class's words or a room, as in ticket 90.

## Acceptance criteria

- [x] Drawn timetables for each case send every block, and keep back only one cut at the picture's top: first and last columns in light and dark, blocks right under the day header, a class cut at the picture's bottom (sent fading), classes of 15 minutes, 30 minutes and 4 hours, a 10:10 start, two classes side by side (sent with sides), two back to back, a Saturday column, and 20 and 70 pixels an hour. (Unit test, `timetable-ocr-drawn-cases`.)
- [x] The nine saved screenshots' grids are as saved. (Unit test, `timetable-ocr-grid-geometry`.)
- [x] A time off the labels: 08:00 and 20:00 are kept, 8:00 on a 12-hour axis is not. A name differing in spaces, or changed by the model, is kept. One class read twice at one time is one time, and an eleventh time is still left out. Side-by-side blocks are listed with their sides. (Unit test, `timetable-reading-kept`.)
- [x] A failed second look keeps the near misses as read. (Unit test, `timetable-reading-call-bounds`.)
- [x] The route takes 80 blocks and a block with a side. (Integration test, `timetable-reading`.)
- [x] The import keeps a time with a long room without it, cuts a long name, and merges crossing times without counting them. (Unit test, `timetable-import-plan`; integration test, `timetable-versions-refused`.)
- [x] The real model's saved answers still meet their bar. (Unit test, `timetable-reading-answers`.)
- [x] The user's 에브리타임 timetable, a fixture by its owner's agreement of 2026-11-29: the phone sends all eleven blocks, none kept back, Friday's whole at the right edge and Thursday's in one piece (unit test, `timetable-ocr-everytime-dark-2`); the server's checks read all six classes from the model's saved answer, leaving nothing out (unit test, `timetable-reading-everytime-dark-2`).
- [x] ADR 0015's consequences say what is now true: up to 80 blocks, side-by-side blocks sent with their side, a failed second look keeping the names.

## Comments
