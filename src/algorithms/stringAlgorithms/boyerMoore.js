/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ALGORITHM_STEPS,
  getAlgorithmDescription,
} from '../../utils/algorithmTranslations.js';

/**
 * Bad-character table: the last index of each character in the pattern.
 * A character missing from the pattern reads as −1 (see `lastOf`).
 * @param {string} pattern
 * @returns {Record<string, number>}
 */
export function lastOccurrencePure(pattern) {
  const last = {};
  [...pattern].forEach((char, index) => {
    last[char] = index;
  });
  return last;
}

const lastOf = (last, char) => last[char] ?? -1;

/** How far the pattern moves after a mismatch of text char `char` at pattern index `j`. */
export const badCharacterShift = (last, char, j) =>
  Math.max(1, j - lastOf(last, char));

/**
 * After a full match at `s`: line the next text character up with its last
 * occurrence in the pattern (or move one place at the end of the text).
 */
const shiftAfterMatch = (last, T, s, m) =>
  s + m < T.length ? m - lastOf(last, T[s + m]) : 1;

/**
 * Start index of every occurrence of `pattern` in `text` (overlaps included),
 * Boyer-Moore with the bad-character rule only.
 * @param {string} text
 * @param {string} pattern
 * @returns {number[]}
 */
export function boyerMoorePure(text, pattern) {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  if (!m || m > n) return [];
  const last = lastOccurrencePure(pattern);
  const matches = [];
  let s = 0;
  while (s <= n - m) {
    let j = m - 1;
    while (j >= 0 && P[j] === T[s + j]) j -= 1;
    if (j < 0) {
      matches.push(s);
      s += shiftAfterMatch(last, T, s, m);
    } else {
      s += badCharacterShift(last, T[s + j], j);
    }
  }
  return matches;
}

const fill = (length, state = 'default') => Array(length).fill(state);
const listText = values => `[${values.join(', ')}]`;

/** "A=2 B=3 C=−1" over every letter of the text and the pattern. */
const tableText = (last, letters) =>
  letters.map(char => `${char}=${lastOf(last, char)}`).join(' ');

/**
 * Boyer-Moore (bad character rule) on the character strip. The window is
 * compared right to left; on a mismatch the text character is looked up in
 * the last-occurrence table, and the value read shows in the helper row under
 * that character, the entry that decides the jump.
 *
 * @param {{ text: string, pattern: string }} input
 * @returns {Array} steps
 */
export function boyerMoore({ text, pattern }) {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  const last = lastOccurrencePure(pattern);
  const letters = [...new Set([...T, ...P])].sort();
  const table = tableText(last, letters);
  // Table values read so far, under the text character they were read for.
  const reads = fill(n, null);
  const matches = [];
  let comparisons = 0;
  const steps = [];

  const badges = () => [
    { id: 'last', text: `last: ${table}` },
    { id: 'matches', text: `matches = ${listText(matches)}` },
  ];
  const foundCells = () => {
    const states = fill(n);
    for (const start of matches) {
      for (let k = start; k < start + m; k += 1) states[k] = 'found';
    }
    return states;
  };
  const push = ({
    offset,
    textStates,
    patternStates,
    helperStates = fill(n),
    pointers = [],
    description,
  }) =>
    steps.push({
      strip: {
        phase: 'search',
        text: T,
        textStates,
        pattern: P,
        patternStates,
        offset,
        helper: {
          label: 'last',
          align: 'text',
          values: [...reads],
          states: helperStates,
        },
        pointers,
      },
      description,
      graphArtifacts: { badges: badges() },
    });

  /** The pattern after a jump: the text character read is lined up with its last copy in P. */
  const pushShift = (s, at, key, params) => {
    const textStates = foundCells();
    const patternStates = fill(m);
    const helperStates = fill(n);
    helperStates[at] = 'dependency';
    textStates[at] = 'dependency';
    const under = at - s;
    if (under >= 0 && under < m && P[under] === T[at]) {
      patternStates[under] = 'dependency';
    }
    push({
      offset: s,
      textStates,
      patternStates,
      helperStates,
      description: getAlgorithmDescription(key, params),
    });
  };

  push({
    offset: 0,
    textStates: fill(n),
    patternStates: fill(m),
    description: getAlgorithmDescription(ALGORITHM_STEPS.BOYER_MOORE_START, {
      pattern,
      table,
    }),
  });

  let s = 0;
  while (m > 0 && s <= n - m) {
    let j = m - 1;
    for (; j >= 0; j -= 1) {
      comparisons += 1;
      const i = s + j;
      const textStates = foundCells();
      const patternStates = fill(m);
      for (let k = s; k < s + m; k += 1) {
        if (textStates[k] !== 'found') textStates[k] = 'comparing';
      }
      // Characters to the right of j already matched.
      for (let k = j + 1; k < m; k += 1) {
        textStates[s + k] = 'match';
        patternStates[k] = 'match';
      }
      const same = T[i] === P[j];
      textStates[i] = same ? 'match' : 'mismatch';
      patternStates[j] = same ? 'match' : 'mismatch';
      push({
        offset: s,
        textStates,
        patternStates,
        pointers: [
          { id: 'i', row: 'text', index: i },
          { id: 'j', row: 'pattern', index: j },
        ],
        description: getAlgorithmDescription(
          same
            ? ALGORITHM_STEPS.BOYER_MOORE_MATCH
            : ALGORITHM_STEPS.BOYER_MOORE_MISMATCH,
          { i, j, a: T[i], b: P[j] }
        ),
      });
      if (!same) break;
    }

    if (j < 0) {
      matches.push(s);
      push({
        offset: s,
        textStates: foundCells(),
        patternStates: fill(m, 'found'),
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.BOYER_MOORE_FOUND,
          { index: s, end: s + m - 1 }
        ),
      });
      const shift = shiftAfterMatch(last, T, s, m);
      const next = s + shift;
      if (s + m < n && next <= n - m) {
        const c = T[s + m];
        reads[s + m] = lastOf(last, c);
        pushShift(next, s + m, ALGORITHM_STEPS.BOYER_MOORE_SHIFT_AFTER_FOUND, {
          c,
          k: lastOf(last, c),
          m,
          shift,
        });
      }
      s = next;
      continue;
    }

    const i = s + j;
    const c = T[i];
    const k = lastOf(last, c);
    const shift = badCharacterShift(last, c, j);
    reads[i] = k;
    const next = s + shift;
    if (next <= n - m) {
      const key =
        k < 0
          ? ALGORITHM_STEPS.BOYER_MOORE_SHIFT_ABSENT
          : k > j
            ? ALGORITHM_STEPS.BOYER_MOORE_SHIFT_ONE
            : ALGORITHM_STEPS.BOYER_MOORE_SHIFT;
      pushShift(next, i, key, { c, k, j, shift });
    } else {
      // The mismatch step promised a table look-up: show it, then stop in place.
      pushShift(s, i, ALGORITHM_STEPS.BOYER_MOORE_SHIFT_PAST_END, {
        c,
        k,
        shift,
      });
      // Nothing slides, so no pattern-shift cue.
      steps[steps.length - 1].soundEvents = [];
    }
    s = next;
  }

  const finalOffset = Math.max(0, Math.min(s, n - m));
  steps.push({
    strip: {
      phase: 'search',
      text: T,
      textStates: matches.length ? foundCells() : fill(n, 'dim'),
      pattern: P,
      patternStates: fill(m, matches.length ? 'found' : 'dim'),
      offset: matches.length ? matches[matches.length - 1] : finalOffset,
      helper: {
        label: 'last',
        align: 'text',
        values: [...reads],
        states: fill(n),
      },
      pointers: [],
    },
    description: matches.length
      ? getAlgorithmDescription(ALGORITHM_STEPS.BOYER_MOORE_DONE, {
          count: matches.length,
          matches: listText(matches),
          comparisons,
          n,
        })
      : getAlgorithmDescription(ALGORITHM_STEPS.BOYER_MOORE_NOT_FOUND, {
          pattern,
          comparisons,
          n,
        }),
    graphArtifacts: { badges: badges() },
  });

  return steps;
}
