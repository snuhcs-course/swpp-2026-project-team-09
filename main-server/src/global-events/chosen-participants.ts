/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Whether a post says its participants are picked from those who apply: a review of papers, an interview, a screening
// call, those who passed, or a number to be selected. Such a programme's sittings are only for those chosen, which is no
// event anyone may go to, so the rules leave its sessions to the Judgement, which decides with the whole post.
// First come (선착순), a capacity or a draw (추첨) still leaves a programme open, so "선착순 30명 선발" or "선발방법: 추첨"
// alone says nothing, and nor does "대상자 선정 후 ZOOM 링크 발송", which only says who gets the link.

// First come or a draw, however the notice words it, taken out before the signs below are looked for.
const FIRST_COME = new RegExp(
  [
    String.raw`(?:선발|선정)\s*(?:방법|방식)?\s*[:：]?\s*(?:선착순|추첨)`,
    String.raw`(?:선착순|추첨)\s*(?:으로|을\s*통해)?\s*(?:\d+\s*(?:명|팀)\s*(?:내외|이내)?\s*)?(?:선발|선정)`,
    String.raw`selected\s+(?:based\s+on|by|in)\s+(?:the\s+)?(?:application\s+order|order\s+of\s+application|first[-\s]come|lottery|a\s+draw)`,
  ].join('|'),
  'giu',
);

const SIGNS: RegExp[] = [
  /합격자|합격\s*(?:발표|통보|여부)/u,
  /(?:서류|면접)\s*(?:심사|전형|평가)|면접\s*(?:을|후|진행|일정|대상|예정)/u,
  /면담\s*(?:후|을\s*통해|을\s*거쳐)/u,
  /(?:참여자|참가자|대상자|수강생|교육생|연수생|단원|팀원|멘티|멘토|인원|학생)\s*(?:을|를|은|는)?\s*(?:최종\s*)?(?:선발|선정)(?!\s*후)/u,
  /\d+\s*(?:명|팀)\s*(?:내외|이내)?\s*(?:선발|선정)/u,
  /(?:선발|선정)\s*(?:발표|공지|결과|예정|기준|절차|인원)|선발\s*(?:방법|방식)/u,
  /pre-?screening|phone\s+screening|screening\s+(?:call|interview)/iu,
  /\b(?:participants|applicants|members)\b[^.\n]{0,40}\bselected\b|\bselected\s+(?:participants|applicants)\b/iu,
];

// A draw or first come that a review of papers, an interview or a screening call follows on its line, or that follows
// an interview, still picks: "선발방법: 추첨 후 면접", "선발 방법: 선착순 및 면접", "selected by lottery after an interview",
// "After a short interview, participants will be selected by lottery", "면접 및 추첨으로 30명 선발". A contest's judging
// (본선 심사) or a film screening after a draw picks nobody.
const PICKING = String.raw`면접|면담|서류\s*(?:심사|검토|평가|전형)|interview|pre-?screening|phone\s+screening|screening\s+(?:call|interview)`;
const THEN_PICKED = new RegExp(String.raw`(?:${FIRST_COME.source})[^\n]{0,20}?(?:${PICKING})`, 'iu');
const PICKED_THEN = new RegExp(String.raw`(?:\binterviews?\b|면접|면담)[^\n]{0,40}?(?:${FIRST_COME.source})`, 'iu');

export function choosesParticipants(text: string): boolean {
  if (THEN_PICKED.test(text) || PICKED_THEN.test(text)) return true;
  const withoutFirstCome = text.replaceAll(FIRST_COME, ' ');
  return SIGNS.some((sign) => sign.test(withoutFirstCome));
}
