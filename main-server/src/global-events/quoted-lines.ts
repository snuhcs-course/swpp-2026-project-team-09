/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readLine } from './times-consistent.js';

// The quotes of a Judgement as the checks compare them with the post's lines.

// A soft hyphen, a zero-width space and a byte-order mark show nothing, and a quote may have them or not.
export function normalised(text: string): string {
  return text
    .replaceAll(/[\u00AD\u200B\uFEFF]/gu, '')
    .replaceAll(/[\s ]+/gu, ' ')
    .trim();
}

// A quote the model broke over lines counts as each of its lines.
export function quotedPieces(quotes: string[]): string[] {
  return quotes.flatMap((quote) => quote.split('\n')).map((piece) => normalised(piece));
}

// The whole lines the quotes come from: the model chooses what it quotes, so a check of what surrounds a value reads them.
export function enclosingLines(quotes: string[], lines: string[]): string[] {
  const pieces = quotedPieces(quotes);
  return lines.filter((line) => pieces.some((piece) => piece !== '' && line.includes(piece)));
}

// A quoted time field reads with the day line above it, "일시: 11월 10일(화)" over "시간: 오전 11시 50분 …", as
// timesConsistent reads it.
export function withDayAbove(quotes: string[], lines: string[]): string[] {
  const pieces = quotedPieces(quotes);
  const above = lines.flatMap((line, index) =>
    pieces.some((piece) => piece !== '' && line.includes(piece)) ? [readLine(lines, index).line] : [],
  );
  return [...quotes, ...above];
}
