# 135: 좌석 현황 on 관정관's card shows the seats by the app itself, with no message to the Assistant

Status: ready-for-human

Native files: none. Migrations: none. Releases: an app OTA update only.

## What happens now

With the 공부공간 layer on, 관정관's card has "좌석 현황" as its main button. A press closed the card and sent "관정도서관 좌석 현황 보여줘" (`LIVE_SEATS_WORDS`) to the Assistant as the User's message (`thing-card.tsx`). At night the model answered with a sentence that the room is closed and to ask again tomorrow, and the map drew its label cut as "관정도서관 · 오늘 23:00 닫…". The owner on 2026-11-30: the button should be handled apart from the AI.

The places that ask the model on a press about 관정관's seats or rooms:

| Press | Was | Now |
| --- | --- | --- |
| 공부공간 layer, 관정관's card, "좌석 현황" | sends `LIVE_SEATS_WORDS` to the Assistant | the app's own turn with the seats card (this ticket) |
| A study Lookup's "관정 보기" (main server `study-lookup.ts`) | sends "관정 지금 자리 있어?", which the model answers with a seat booking card | unchanged: it asks for a seat to book, not the seats view, and its words come from the main server |
| The guide's 관정 steps "AI로 예약", "AI로 반납" (`content/tutorial.yaml`) | send their words to the Assistant | unchanged: labelled as AI acts, and they book or return |
| A study answer's rows, the group-study body | no press sends words | unchanged |

## What changes

- The press starts a new conversation with the app's own turn (`askOwn`, as 오늘's 내 예약 does): "관정관 좌석 현황" as the User's words, and the seats bubble (`seatsBubble`) as the reply. Nothing is sent to the main server's Assistant.
- The room: the first room of the seat card's room list order that the layer's sectors hold, and its largest seat space (`firstRoomSpace` in `seat-rooms.ts`), as a tap on a room cell fills it before counts are read: the 7층 열람실.
- A booking's done message "좌석 현황 보기" goes through the same `seatsBubble` (`seatsBubbleOf`); its bubble now names the room ("관정관 7층 … 좌석 현황이에요." instead of "좌석 현황이에요.").
- The seats card of a reading room, for now: closed by its hours → one line, "오늘 23:00에 닫았어요 · 내일 07:00에 열어요" (before opening "지금은 닫혀 있어요 · 오늘 07:00에 열어요"), with no seat map and no read; a failed read other than the session → "다시 시도", which reads again; logged out → the existing failure line and 로그인; read → the seat map as before.
- Nothing new is drawn on the map: an own turn has no answer, so no label.
- Several requests shown as steps: `askOwn` puts the conversation on screen aside and starts a new one, so a steps turn is not changed (the audit's fault D2 came from `addOwn` appending to the steps turn).
- `LIVE_SEATS_WORDS` and the screen's `askAssistant` helper are removed.

## Acceptance

- [x] The press sends no Assistant request, shows "관정관 좌석 현황" and the seats bubble of the 7층 열람실 (`study-seat-status.integration`).
- [x] Logged out: 로그인, and no library request (`study-seat-status.integration`).
- [x] Closed: the opening line, no seat map, no read (`study-seat-status.integration`, `seat-status-own-turn.unit`).
- [x] Failed read: 다시 시도 reads again (`study-seat-status.integration`).
- [x] The room rule and the done message through the same bubble (`seat-status-own-turn.unit`).
- [ ] Emulator pictures: not taken; the emulator stayed black with no bundle request for ten minutes. A phone check is needed.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1 hour 20 minutes in one session (2026-11-30 23:50 to 2026-12-01 01:15 KST), estimated, of which about 40 minutes were test runs on a machine with a load average of 25–50; no subagents.
- Tokens, estimated from the session's context (263k at the end, about 130 model turns): input about 20M, of which cache reads about 19.5M and cache writes about 0.35M; output about 50k.
