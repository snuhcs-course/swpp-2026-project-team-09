# 28: Beta: the dashboard's five new sections

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (the dashboard)
Status: needs-triage
Priority: must
Blocked by: 18 to 24 on Production (the must rows); 25 to 27 add their insights when they ship

Native files: none. Releases: none.

**The personal API key is a secret**, handled as in ticket 16: never in the repository, a ticket, a chat, a command
line, a log or a screenshot.

## What happens now

- The dashboard "Beta" (https://us.posthog.com/project/769149/dashboard/2419982) has ticket 16's six insights.
- There is no cohort for the plan's "집계 대상 테스터".

## What to build

- **Keep the six insights exactly** as they are: names, places, queries.
- **The cohort "집계 대상 테스터"**: Users whose first `app_opened` is from 2026-12-07 to 12-09 (Seoul), team and test
  accounts out by their ids, which are entered in PostHog and never written here. The project's time zone is checked
  to be Asia/Seoul first and written under Comments.
- **Below the six, five sections**, each a text card and its insights, Korean names, filtered on the cohort (section
  3 on every tester but the team's and test accounts, as the plan counts O3 over the whole beta); a
  metric over each tester's first three days is a HogQL insight:
  1. **처음 설정과 기능 접근 (O1)**: 탭 접근률 (5 tabs, the 행사 sheet, the 파티 form, a 파티's room, all within 3 days,
     over testers who finished set-up), 핵심 기능 접근률 (3 or more of AI, 파티, Friends, Location Sharing; each also
     alone), 처음 설정 단계별 이탈 (`onboarding_step`).
  2. **AI 답과 행동 (O2)**: AI 사용률 (days with a question over active days), 답 도착률 (1 − `_failed` ÷ (`_requested` −
     `_cancelled`)), 답 시간 p50 and p95 by `answer_kind`, 앱 안의 행동 (testers with an action whose `origin` is not
     `none` over testers who received an actionable kind), 행동 버튼 수락률 by kind (completions with that `origin` over
     answers with `has_action`), 눌렀지만 끝내지 않음 (`assistant_action_pressed` with no completion).
  3. **파티와 만남 (O3)**: 모르는 사이가 있는 파티 (`party_closed` with `pairs_not_friends` > 0, and joins with
     `strangers_in_party` > 0), 친구끼리만 만든 파티 비율, 파티로 생긴 친구 (`same_party`, halved), and when 26 ships,
     만남과 한마디. These count every tester, as the plan says for O3.
  4. **AI 품질 신호 (시간표)**: 불러오기 성공률, 읽은 경로와 시간, 빠진 수업 (by reason), 하루 안에 고치거나 지운 수업
     ÷ 불러온 수업, 하루 안에 직접 추가한 수업 ÷ (불러온 + 직접 추가).
  5. **피드백**: 설문 카드 (shown → opened → submitted), 버그 제보 화면, 알림 열기 by kind, 새내기 가이드 조회.
- No links section. Each query is kept as JSON under `../references/28-*.json` with no key; each insight's link is
  written under Comments. The API calls are ticket 16's.

## Must not break

- The six insights and their order; the project's settings, "Discard client IP data" among them.

## Acceptance criteria

- [ ] The cohort exists and the time zone is Asia/Seoul. (Under Comments.)
- [ ] The five text cards and their insights are below the six, in order, and the six are unchanged (their JSON equals
      `../references/16-*.json`).
- [ ] Each insight runs and shows the beta's data, or says which ticket it waits for.
- [ ] The queries are in `../references/`, none with a key or a User id.

## Comments
