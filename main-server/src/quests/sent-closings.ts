/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

// How long this pod remembers a deleted 파티 it already told closed, well past the 10 s a deletion
// looks for its Quest (DELETION_WAIT_MS in party-closings.ts).
export const SENT_KEPT_MS = 10 * 60_000;

// The Quests this pod already sent a deletion's party_closed for, each kept SENT_KEPT_MS. A deletion that rolled back
// keeps looking for its Quest to go; if another path deletes it meanwhile, both see it gone and only the first sends.
export class SentClosings {
  private readonly sent = new Map<string, number>();

  constructor(private readonly keptMs = SENT_KEPT_MS) {}

  // True the first time for a Quest within keptMs, false after; drops the entries older than that.
  claim(questId: string, now: number): boolean {
    for (const [id, at] of this.sent) {
      if (now - at >= this.keptMs) {
        this.sent.delete(id);
      }
    }
    if (this.sent.has(questId)) {
      return false;
    }
    this.sent.set(questId, now);
    return true;
  }
}
