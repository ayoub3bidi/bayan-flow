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
 * LPS ("longest proper prefix that is also a suffix") table.
 * @param {string} pattern
 * @returns {number[]}
 */
export function computeLpsPure(pattern) {
  const lps = Array(pattern.length).fill(0);
  let len = 0;
  for (let i = 1; i < pattern.length; ) {
    if (pattern[i] === pattern[len]) {
      len += 1;
      lps[i] = len;
      i += 1;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      i += 1;
    }
  }
  return lps;
}

/**
 * Start index of every occurrence of `pattern` in `text` (overlaps included).
 * @param {string} text
 * @param {string} pattern
 * @returns {number[]}
 */
export function kmpPure(text, pattern) {
  if (!pattern.length || pattern.length > text.length) return [];
  const lps = computeLpsPure(pattern);
  const matches = [];
  let j = 0;
  for (let i = 0; i < text.length; i += 1) {
    while (j > 0 && text[i] !== pattern[j]) j = lps[j - 1];
    if (text[i] === pattern[j]) j += 1;
    if (j === pattern.length) {
      matches.push(i - j + 1);
      j = lps[j - 1];
    }
  }
  return matches;
}

const fill = (length, state = 'default') => Array(length).fill(state);
const listText = values => `[${values.join(', ')}]`;

/**
 * KMP in two phases on the character strip. Phase 1 builds LPS by sliding the
 * pattern's prefix under the pattern itself; phase 2 slides the pattern over
 * the text, and each mismatch jumps by the LPS value instead of restarting.
 *
 * @param {{ text: string, pattern: string }} input
 * @returns {Array} steps
 */
export function kmp({ text, pattern }) {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  const steps = [];
  const lps = fill(m, null);
  const matches = [];

  // ── Phase 1: LPS ───────────────────────────────────────────────────────
  const lpsBadge = {
    id: 'phase',
    text: getAlgorithmDescription(ALGORITHM_STEPS.KMP_PHASE_LPS),
  };
  const pushLps = ({ i, len, top, bottom, helperStates, description }) =>
    steps.push({
      strip: {
        phase: 'preprocess',
        labels: { text: 'P', pattern: 'P' },
        text: P,
        textStates: top,
        pattern: P,
        patternStates: bottom,
        offset: i - len,
        helper: {
          label: 'LPS',
          align: 'text',
          values: [...lps],
          states: helperStates ?? fill(m),
        },
        pointers: [
          { id: 'i', row: 'text', index: Math.min(i, m - 1) },
          { id: 'len', row: 'pattern', index: len },
        ],
      },
      description,
      graphArtifacts: { badges: [lpsBadge] },
    });
  // Matched prefix: top[i-len..i-1] over bottom[0..len-1].
  const matchedRows = (i, len) => {
    const top = fill(m);
    const bottom = fill(m);
    for (let k = 0; k < len; k += 1) {
      top[i - len + k] = 'match';
      bottom[k] = 'match';
    }
    return { top, bottom };
  };

  lps[0] = 0;
  if (m > 0) {
    const helperStates = fill(m);
    helperStates[0] = 'updated';
    pushLps({
      i: Math.min(1, m - 1),
      len: 0,
      ...matchedRows(0, 0),
      helperStates,
      description: getAlgorithmDescription(ALGORITHM_STEPS.KMP_LPS_START, {
        pattern,
      }),
    });
  }

  let len = 0;
  for (let i = 1; i < m; ) {
    const { top, bottom } = matchedRows(i, len);
    const equal = P[i] === P[len];
    top[i] = equal ? 'match' : 'mismatch';
    bottom[len] = equal ? 'match' : 'mismatch';
    const params = { i, len, a: P[i], b: P[len] };
    if (equal) {
      len += 1;
      lps[i] = len;
      const helperStates = fill(m);
      helperStates[i] = 'updated';
      pushLps({
        i,
        len: len - 1,
        top,
        bottom,
        helperStates,
        description: getAlgorithmDescription(ALGORITHM_STEPS.KMP_LPS_MATCH, {
          ...params,
          value: len,
        }),
      });
      i += 1;
    } else if (len > 0) {
      pushLps({
        i,
        len,
        top,
        bottom,
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.KMP_LPS_MISMATCH,
          params
        ),
      });
      const from = len;
      len = lps[len - 1];
      const helperStates = fill(m);
      helperStates[from - 1] = 'dependency';
      pushLps({
        i,
        len,
        ...matchedRows(i, len),
        helperStates,
        description: getAlgorithmDescription(ALGORITHM_STEPS.KMP_LPS_FALLBACK, {
          len: from,
          prev: from - 1,
          value: len,
        }),
      });
    } else {
      lps[i] = 0;
      const helperStates = fill(m);
      helperStates[i] = 'updated';
      pushLps({
        i,
        len: 0,
        top,
        bottom,
        helperStates,
        description: getAlgorithmDescription(ALGORITHM_STEPS.KMP_LPS_ZERO, {
          ...params,
        }),
      });
      i += 1;
    }
  }

  // ── Phase 2: search ────────────────────────────────────────────────────
  const searchBadges = () => [
    {
      id: 'phase',
      text: getAlgorithmDescription(ALGORITHM_STEPS.KMP_PHASE_SEARCH),
    },
    { id: 'matches', text: `matches = ${listText(matches)}` },
  ];
  const pushSearch = ({
    i,
    j,
    textStates,
    patternStates,
    helperStates,
    description,
    pointers = true,
  }) =>
    steps.push({
      strip: {
        phase: 'search',
        text: T,
        textStates,
        pattern: P,
        patternStates,
        offset: i - j,
        helper: {
          label: 'LPS',
          values: [...lps],
          states: helperStates ?? fill(m),
        },
        pointers: pointers
          ? [
              { id: 'i', row: 'text', index: Math.min(i, n - 1) },
              { id: 'j', row: 'pattern', index: Math.min(j, m - 1) },
            ]
          : [],
      },
      description,
      graphArtifacts: { badges: searchBadges() },
    });
  const foundCells = () => {
    const states = fill(n);
    for (const start of matches) {
      for (let k = start; k < start + m; k += 1) states[k] = 'found';
    }
    return states;
  };
  // Text cells already known to match sit under pattern[0..j-1].
  const searchRows = (i, j) => {
    const textStates = foundCells();
    const patternStates = fill(m);
    for (let k = 0; k < j; k += 1) {
      textStates[i - j + k] = 'match';
      patternStates[k] = 'match';
    }
    return { textStates, patternStates };
  };

  pushSearch({
    i: 0,
    j: 0,
    ...searchRows(0, 0),
    description: getAlgorithmDescription(ALGORITHM_STEPS.KMP_SEARCH_START, {
      n,
      m,
      lps: listText(lps),
    }),
  });

  let j = 0;
  let i = 0;
  while (i < n && m > 0 && m <= n) {
    // Stop once the pattern would run past the end of the text.
    if (i - j + m > n) break;
    const rows = searchRows(i, j);
    const equal = T[i] === P[j];
    rows.textStates[i] = equal ? 'match' : 'mismatch';
    rows.patternStates[j] = equal ? 'match' : 'mismatch';
    const params = { i, j, a: T[i], b: P[j] };
    pushSearch({
      i,
      j,
      ...rows,
      description: getAlgorithmDescription(
        equal ? ALGORITHM_STEPS.KMP_MATCH : ALGORITHM_STEPS.KMP_MISMATCH,
        params
      ),
    });

    if (equal) {
      i += 1;
      j += 1;
      if (j === m) {
        matches.push(i - m);
        pushSearch({
          i: i - 1,
          j: m - 1,
          textStates: foundCells(),
          patternStates: fill(m, 'found'),
          description: getAlgorithmDescription(ALGORITHM_STEPS.KMP_FOUND, {
            index: i - m,
            end: i - 1,
          }),
        });
        const from = j;
        j = lps[j - 1];
        if (i < n && i - j + m <= n) {
          const helperStates = fill(m);
          helperStates[from - 1] = 'dependency';
          pushSearch({
            i,
            j,
            ...searchRows(i, j),
            helperStates,
            description: getAlgorithmDescription(
              ALGORITHM_STEPS.KMP_SHIFT_AFTER_FOUND,
              { prev: from - 1, value: j }
            ),
          });
        }
      }
    } else if (j > 0) {
      const from = j;
      j = lps[j - 1];
      // Past the end of the text no match is possible; the loop stops next.
      if (i - j + m > n) continue;
      const helperStates = fill(m);
      helperStates[from - 1] = 'dependency';
      pushSearch({
        i,
        j,
        ...searchRows(i, j),
        helperStates,
        description: getAlgorithmDescription(
          j > 0 ? ALGORITHM_STEPS.KMP_SHIFT : ALGORITHM_STEPS.KMP_SHIFT_RESTART,
          {
            j: from,
            prev: from - 1,
            value: j,
            skipped: from - j,
          }
        ),
      });
    } else {
      i += 1;
    }
  }

  const finalOffset = Math.max(0, Math.min(i - j, n - m));
  steps.push({
    strip: {
      phase: 'search',
      text: T,
      textStates: matches.length ? foundCells() : fill(n, 'dim'),
      pattern: P,
      patternStates: fill(m, matches.length ? 'found' : 'dim'),
      offset: matches.length ? matches[matches.length - 1] : finalOffset,
      helper: { label: 'LPS', values: [...lps], states: fill(m) },
      pointers: [],
    },
    description: matches.length
      ? getAlgorithmDescription(ALGORITHM_STEPS.KMP_DONE, {
          count: matches.length,
          matches: listText(matches),
        })
      : getAlgorithmDescription(ALGORITHM_STEPS.KMP_NOT_FOUND, { pattern }),
    graphArtifacts: { badges: searchBadges() },
  });

  return steps;
}
