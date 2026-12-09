/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ALGORITHM_STEPS,
  getAlgorithmDescription,
} from '../../utils/algorithmTranslations.js';

// Base 10 with A = 1, B = 2, C = 3 makes a window's hash its letters read as
// digits ("ABC" → 123) before the mod; 13 keeps values small and collisions rare.
export const RABIN_KARP_BASE = 10;
export const RABIN_KARP_MOD = 13;

const charValue = char => char.charCodeAt(0) - 64;
const mod = value =>
  ((value % RABIN_KARP_MOD) + RABIN_KARP_MOD) % RABIN_KARP_MOD;
const digitsOf = chars => [...chars].map(charValue).join('');

/** Hash of a whole string (Horner's rule). */
export function hashPure(chars) {
  let hash = 0;
  for (const char of chars)
    hash = mod(hash * RABIN_KARP_BASE + charValue(char));
  return hash;
}

/**
 * Hash of every window of length `m`, each rolled from the previous one in O(1).
 * @param {string} text
 * @param {number} m
 * @returns {number[]}
 */
export function windowHashesPure(text, m) {
  const T = [...text];
  if (m <= 0 || m > T.length) return [];
  let high = 1;
  for (let k = 1; k < m; k += 1) high = mod(high * RABIN_KARP_BASE);
  const hashes = [hashPure(T.slice(0, m))];
  for (let s = 1; s + m <= T.length; s += 1) {
    const previous = hashes[s - 1] - charValue(T[s - 1]) * high;
    hashes.push(mod(previous * RABIN_KARP_BASE + charValue(T[s + m - 1])));
  }
  return hashes;
}

/**
 * Start index of every occurrence of `pattern` in `text` (overlaps included).
 * @param {string} text
 * @param {string} pattern
 * @returns {number[]}
 */
export function rabinKarpPure(text, pattern) {
  const m = pattern.length;
  if (!m || m > text.length) return [];
  const target = hashPure(pattern);
  return windowHashesPure(text, m).flatMap((hash, s) =>
    hash === target && text.slice(s, s + m) === pattern ? [s] : []
  );
}

/** Windows whose hash equals the pattern's but whose text differs. */
export function countFalseHashMatches(text, pattern) {
  const m = pattern.length;
  const target = hashPure(pattern);
  return windowHashesPure(text, m).filter(
    (hash, s) => hash === target && text.slice(s, s + m) !== pattern
  ).length;
}

const fill = (length, state = 'default') => Array(length).fill(state);
const listText = values => `[${values.join(', ')}]`;

/**
 * Rabin-Karp on the character strip. The helper row holds each window's hash
 * under the window's first character; only windows whose hash equals the
 * pattern's are checked character by character, which is where false hash
 * matches show up.
 *
 * @param {{ text: string, pattern: string }} input
 * @returns {Array} steps
 */
export function rabinKarp({ text, pattern }) {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  const windows = m > 0 && m <= n ? n - m + 1 : 0;
  const allHashes = windowHashesPure(text, m);
  const patternHash = hashPure(P);
  const hashes = fill(windows, null);
  // Lasting helper marks: a verified match or a false hash match.
  const marks = fill(windows);
  const matches = [];
  let falseHits = 0;
  const steps = [];

  const badges = () => [
    { id: 'patternHash', text: `hash(P) = ${patternHash}` },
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
    helperStates,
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
          label: 'hash',
          align: 'text',
          values: [...hashes],
          states: helperStates ?? [...marks],
        },
        pointers,
      },
      description,
      graphArtifacts: { badges: badges() },
    });

  push({
    offset: 0,
    textStates: fill(n),
    patternStates: fill(m),
    description: getAlgorithmDescription(ALGORITHM_STEPS.RABIN_KARP_START, {
      pattern,
      digits: digitsOf(P),
      mod: RABIN_KARP_MOD,
      hash: patternHash,
    }),
  });

  for (let s = 0; s < windows; s += 1) {
    hashes[s] = allHashes[s];
    const equal = hashes[s] === patternHash;
    const windowText = T.slice(s, s + m).join('');
    const textStates = foundCells();
    for (let k = s; k < s + m; k += 1) {
      if (textStates[k] !== 'found') textStates[k] = 'comparing';
    }
    const helperStates = [...marks];
    helperStates[s] = equal ? 'match' : 'current';
    const params = {
      s,
      window: windowText,
      digits: digitsOf(windowText),
      mod: RABIN_KARP_MOD,
      hash: hashes[s],
      patternHash,
      out: s > 0 ? T[s - 1] : '',
      in: T[s + m - 1],
    };
    const key =
      s === 0
        ? equal
          ? ALGORITHM_STEPS.RABIN_KARP_FIRST_HIT
          : ALGORITHM_STEPS.RABIN_KARP_FIRST_SKIP
        : equal
          ? ALGORITHM_STEPS.RABIN_KARP_ROLL_HIT
          : ALGORITHM_STEPS.RABIN_KARP_ROLL_SKIP;
    push({
      offset: s,
      textStates,
      patternStates: fill(m),
      helperStates,
      description: getAlgorithmDescription(key, params),
    });
    if (!equal) continue;

    // Equal hashes: verify the characters left to right.
    let j = 0;
    for (; j < m; j += 1) {
      const rowsText = foundCells();
      const rowsPattern = fill(m);
      for (let k = 0; k < j; k += 1) {
        rowsText[s + k] = 'match';
        rowsPattern[k] = 'match';
      }
      const same = T[s + j] === P[j];
      const verifyParams = { i: s + j, j, a: T[s + j], b: P[j] };
      const pointers = [
        { id: 'i', row: 'text', index: s + j },
        { id: 'j', row: 'pattern', index: j },
      ];
      if (same) {
        rowsText[s + j] = 'match';
        rowsPattern[j] = 'match';
        push({
          offset: s,
          textStates: rowsText,
          patternStates: rowsPattern,
          helperStates,
          pointers,
          description: getAlgorithmDescription(
            ALGORITHM_STEPS.RABIN_KARP_VERIFY_MATCH,
            verifyParams
          ),
        });
        continue;
      }
      // A false hash match: the window is marked, the culprit cell stays red.
      falseHits += 1;
      marks[s] = 'collision';
      for (let k = 0; k < m; k += 1) {
        if (rowsText[s + k] !== 'found') rowsText[s + k] = 'collision';
        rowsPattern[k] = 'collision';
      }
      rowsText[s + j] = 'mismatch';
      rowsPattern[j] = 'mismatch';
      push({
        offset: s,
        textStates: rowsText,
        patternStates: rowsPattern,
        pointers,
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.RABIN_KARP_FALSE_MATCH,
          { ...verifyParams, s, hash: hashes[s] }
        ),
      });
      break;
    }
    if (j < m) continue;

    matches.push(s);
    marks[s] = 'found';
    push({
      offset: s,
      textStates: foundCells(),
      patternStates: fill(m, 'found'),
      description: getAlgorithmDescription(ALGORITHM_STEPS.RABIN_KARP_FOUND, {
        index: s,
        end: s + m - 1,
      }),
    });
  }

  steps.push({
    strip: {
      phase: 'search',
      text: T,
      textStates: matches.length ? foundCells() : fill(n, 'dim'),
      pattern: P,
      patternStates: fill(m, matches.length ? 'found' : 'dim'),
      offset: matches.length
        ? matches[matches.length - 1]
        : Math.max(0, windows - 1),
      helper: {
        label: 'hash',
        align: 'text',
        values: [...hashes],
        states: [...marks],
      },
      pointers: [],
    },
    description: matches.length
      ? getAlgorithmDescription(ALGORITHM_STEPS.RABIN_KARP_DONE, {
          count: matches.length,
          matches: listText(matches),
          falseHits,
        })
      : getAlgorithmDescription(ALGORITHM_STEPS.RABIN_KARP_NOT_FOUND, {
          pattern,
          falseHits,
        }),
    graphArtifacts: { badges: badges() },
  });

  return steps;
}
