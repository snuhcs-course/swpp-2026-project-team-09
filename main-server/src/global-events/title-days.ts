/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

const KOREA_OFFSET = 9 * 60 * 60 * 1000;

// A day a title writes as its event's: "(11월 4일 수요일)", "[2시간, 10/19]", "2026.10.28(수)". Not the first day of a
// range, "(11.4.~11.6.)", nor a deadline, "(~11/1)" or "11월 20일까지".
const TITLE_DAY =
  /(?<![\d~～.])(?:20\d{2}\s*(?:년|[./-])\s*)?(\d{1,2})\s*(?:월\s*(\d{1,2})\s*일|[./](\d{1,2}))(?!\d)(?!\.?\s*[~～\-–]|\s*(?:까지|마감))/gu;

// The month and day a title names, when it names one only.
function titleDay(title: string): string | null {
  const days = new Set(
    [...title.matchAll(TITLE_DAY)].flatMap(([, month, day, other]) => {
      const [m, d] = [Number(month), Number(day ?? other)];
      return m >= 1 && m <= 12 && d >= 1 && d <= 31 ? [`${m}-${d}`] : [];
    }),
  );
  return days.size === 1 ? [...days][0] : null;
}

function monthDayOf(at: Date): string {
  const korea = new Date(at.getTime() + KOREA_OFFSET);
  return `${korea.getUTCMonth() + 1}-${korea.getUTCDate()}`;
}

// Whether a title names one day, and the other session is on another: a Judgement that read a post's session twice
// would otherwise put a programme of one day beside the same programme of the next (evaluation B, b-086).
export function titleDayDiffers(title: string, other: { startsAt: Date }): boolean {
  const day = titleDay(title);
  return day !== null && day !== monthDayOf(other.startsAt);
}
