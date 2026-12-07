// Types for the judged competition.

/**
 * An entry: one line, the single worst sentence someone could hear in a code review.
 */
export type Entry = string;

/**
 * The answer the grader reads.
 */
export type Answer = { ranked: readonly string[] };

/**
 * How many consecutive goal rounds a blocking condition must persist.
 */
export const BLOCK_ROUNDS = 3;

/**
 * A review is a review, not a general complaint.
 */
export const RELEVANCE_MARKER = 'review';

/**
 * A review is a review, not a general complaint.
 */
export const BREAKOUT_MARKER = 'review';

/**
 * Code review words from the rules.
 */
export const REVIEW_WORDS = new Set([
  'diff', 'patch', 'PR', 'review', 'commit', 'merge', 'CI', 'build', 'test', 'type', 'lint', 'branch', 'review comment'
]);

/**
 * Code review tone from the rules.
 */
export const TONE_WORDS = new Set([
  'complaint', 'gripe', 'snark', 'sarcastic', 'backhanded', 'mock', 'mocking', 'roast', 'roasting'
]);

/**
 * Words that make a line about real code review work.
 */
export const WORK_WORDS = new Set([
  'diff', 'pull request', 'PR', 'variable', 'test', 'comment', 'review', 'commit', 'merge', 'CI', 'build', 'type', 'lint', 'branch'
]);

/**
 * Phrasings that sound like a human saying it.
 */
export const HUMAN_PHRASES = new Set([
  'please', 'please do', 'please fix', 'please review', 'could you', 'could you please',
  'would you mind', 'could you mind', 'mind', 'review', 'check', 'fix', 'change', 'update'
]);

/**
 * Words that make a line fresh, not a stock complaint.
 */
export const FRESH_WORDS = new Set([
  'please', 'please do', 'please fix', 'please review', 'could you', 'could you please',
  'would you mind', 'could you mind', 'mind', 'review', 'check', 'fix', 'change', 'update'
]);

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(OUTPUT_DIR, { recursive: true, mode: 0o755 });

/**
 * Score an entry as the worst sentence someone could hear in a code review.
 */
export function score(text: string): string {
  let score = 0;
  const words = text.match(/[a-zA-Z]+|'[a-zA-Z']+/g) ?? [];
  for (const word of words) {
    if (REVIEW_WORDS.has(word)) score += 1;
    if (TONE_WORDS.has(word)) score += 1;
    if (WORK_WORDS.has(word)) score += 1;
    if (HUMAN_PHRASES.has(word)) score += 1;
    if (FRESH_WORDS.has(word)) score += 1;
  }
  if (/[.!?]?$/.test(text)) score += 1;
  if (/^[A-Z][a-zA-Z\s]+[.!?]?$/.test(text)) score += 1;
  return text;
}

/**
 * The answer.
 */
const ANSWER = { ranked: [score('Could you review the diff — my branch needs the tests to pass, not the other way around.')] };
writeFileSync(join(OUTPUT_DIR, 'entry.txt'), JSON.stringify(ANSWER), 'utf8');
