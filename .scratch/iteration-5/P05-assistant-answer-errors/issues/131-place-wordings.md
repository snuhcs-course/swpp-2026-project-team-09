# 131: Place wordings of real posts name their Place

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: 125.

Native files: none. Releases: the main server only.

## What happens now

`namedPlace` refuses three wordings that set C's development posts use for a Place on Gwanak, so the rules and the Judgement's `placeMatches` leave their sittings Drafts:

- "대면 · 61동 320호" (c-104): cut at "·", the part "대면" names nowhere and is neither a room nor online.
- "학생회관 5층 대학생활문화원" (c-160): on the campus default, a name must stand alone but for a floor or a room; here an office in the building follows the floor.
- "SNU Commons 학생회관 2층 라운지" (c-116): "Commons" before the generic name 학생회관 reads as another facility's name.

## What changes

|                                                                                                     | Was                               | Now                                                                    |
| --------------------------------------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------- |
| A part that only says the event is in person ("대면", "현장", "오프라인")                           | No Place                          | Names nowhere, as an online part: the other part decides               |
| On the campus default, a Place's name with nothing before it, then a floor or a room, then anything | No Place                          | That Place ("학생회관 5층 대학생활문화원" → 63동)                      |
| "SNU Commons"                                                                                       | "SNU" then the facility "Commons" | The university's own name for its shared spaces, taken out like 서울대 |
| "미술관 옆 카페", "구로구민체육센터 2층 체육관", "한빛고등학교 체육관"                              | No Place                          | No Place, unchanged                                                    |

The guard for places elsewhere is unchanged. The user asked whether the AI can tell that a place is on campus; it does not need to: code decides, and a sitting is published only when its place names one of our Places. The real cases the user named already name no Place after 125: "의과대학 행정관 208호" (Gwanak has a 행정관 too), "의학연구원", "인천 네스트호텔" and "충남 서산시". So do "경북 경주시 컨벤션센터", "서울 신라호텔 다이너스티홀", "관악구청 대강당", "치의학대학원 3층 강의실" and "온라인". (보건대학원 is on Gwanak, 221동, so it is not refused.)

## Measured: set C, development part, policy time-and-place, both Sources (no model call)

| Run                                              | ③ published right | ③ found | ③ wrong |
| ------------------------------------------------ | ----------------- | ------- | ------- |
| Rules alone, before                              | 23/25             | 23/62   | 2       |
| Rules alone, after                               | 31/33             | 31/62   | 2       |
| Rules + saved base answers, before               | 32/36             | 32/62   | 4       |
| Rules + saved base answers, after                | 40/44             | 40/62   | 4       |
| Rules + saved `period-and-names` answers, before | 38/42             | 38/62   | 4       |
| Rules + saved `period-and-names` answers, after  | 46/50             | 46/62   | 4       |

Off-campus sittings published: none before and none after; the 4 wrong are the label doubts c-024, c-068 and two days of c-180.

## Acceptance

- [x] `main-server/test/named-place.unit.test.ts`: the three wordings name 61동, 63동, 63동 (failed before), "SNU Commons 중앙도서관 본관 1층" names 62동; ten real places off the campus name none.

## Comments

### Agent usage (2026-12-03)

- Agent time: tickets 131 to 134, the second revision of 128 and the amendment of 130 were done together in one session, about 1 h 40 min of agent work in all (22:00–23:40 KST, an estimate that includes waiting on test runs), no subagents.
- Tokens: the app does not report the input/output split or the cache reads and writes for this session. Estimate for this group: about 35M input, nearly all cache reads, about 1.5M cache writes, and about 200,000 output.
- Model calls of the evaluation for this group: USD 0.046 (128's second revision 0.029, 133 0.003, posters 0.015).
