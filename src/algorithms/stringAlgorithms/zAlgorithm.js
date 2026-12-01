/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ALGORITHM_STEPS,
  getAlgorithmDescription,
} from '../../utils/algorithmTranslations.js';
import { SOUND_EVENT_KINDS } from '../../utils/soundEvents.js';

/** Separator between the pattern and the text; never in the generated alphabet. */
export const Z_SEPARATOR = '$';

/**
 * Z array: Z[i] is the length of the longest substring starting at i that is
 * also a prefix of `chars`. Z[0] is left at 0.
 * @param {string[]|string} chars
 * @returns {number[]}
 */
export function zArrayPure(chars) {
  const S = [...chars];
  const N = S.length;
  const Z = Array(N).fill(0);
  let L = 0;
  let R = 0;
  for (let i = 1; i < N; i += 1) {
    let z = i <= R ? Math.min(R - i + 1, Z[i - L]) : 0;
    while (i + z < N && S[z] === S[i + z]) z += 1;
    Z[i] = z;
    if (i + z - 1 > R) {
      L = i;
      R = i + z - 1;
    }
  }
  return Z;
}

/**
 * Start index of every occurrence of `pattern` in `text` (overlaps included):
 * positions of `pattern + $ + text` whose Z value equals the pattern length.
 * @param {string} text
 * @param {string} pattern
 * @returns {number[]}
 */
export function zAlgorithmPure(text, pattern) {
  const m = [...pattern].length;
  if (!m || m > [...text].length) return [];
  const Z = zArrayPure([...pattern, Z_SEPARATOR, ...text]);
  const matches = [];
  for (let i = m + 1; i < Z.length; i += 1) {
    if (Z[i] === m) matches.push(i - m - 1);
  }
  return matches;
}

const fill = (length, state = 'default') => Array(length).fill(state);
const listText = values => `[${values.join(', ')}]`;

/** Text-row pointers; ones on the same cell share a label so they don't overlap. */
function textPointers(entries) {
  const byIndex = new Map();
  for (const [id, index] of entries) {
    if (index === null) continue;
    byIndex.set(index, [...(byIndex.get(index) ?? []), id]);
  }
  return [...byIndex].map(([index, ids]) => ({
    id: ids.join(','),
    row: 'text',
    index,
  }));
}

/**
 * Z algorithm on the character strip. The top row is S = pattern + $ + text;
 * the row under it is S's prefix (the pattern and $) slid to position i, so
 * each comparison S[i+k] vs S[k] lines up. The helper row fills in the Z
 * array, and the L and R pointers mark the Z-box, the rightmost known match
 * of a prefix, whose values are copied instead of compared again.
 *
 * @param {{ text: string, pattern: string }} input
 * @returns {Array} steps
 */
export function zAlgorithm({ text, pattern }) {
  const P = [...pattern];
  const m = P.length;
  const S = [...P, Z_SEPARATOR, ...text];
  const Q = [...P, Z_SEPARATOR];
  const N = S.length;
  const Z = fill(N, null);
  const matches = [];
  let L = null;
  let R = null;
  let comparisons = 0;
  const steps = [];

  const badges = () => [
    {
      id: 'zBox',
      text: L === null ? 'Z-box = —' : `Z-box = [${L}, ${R}]`,
    },
    { id: 'matches', text: `matches = ${listText(matches)}` },
  ];
  const baseTextStates = () => {
    const states = fill(N);
    states[m] = 'dim';
    for (const start of matches) {
      for (let k = 0; k < m; k += 1) states[m + 1 + start + k] = 'found';
    }
    return states;
  };
  const basePatternStates = () => {
    const states = fill(m + 1);
    states[m] = 'dim';
    return states;
  };
  const push = ({
    offset,
    textStates = baseTextStates(),
    patternStates = basePatternStates(),
    helperStates = fill(N),
    pointers = [],
    description,
    soundEvent,
  }) =>
    steps.push({
      strip: {
        phase: 'search',
        labels: { text: 'S', pattern: 'P$' },
        text: S,
        textStates,
        pattern: Q,
        patternStates,
        offset,
        helper: {
          label: 'Z',
          align: 'text',
          values: [...Z],
          states: helperStates,
        },
        pointers,
      },
      description,
      graphArtifacts: { badges: badges() },
      ...(soundEvent && { soundEvent }),
    });
  const boxPointers = i =>
    textPointers([
      ['i', i],
      ['L', L],
      ['R', R],
    ]);

  push({
    offset: 0,
    description: getAlgorithmDescription(ALGORITHM_STEPS.Z_START, {
      pattern,
      s: S.join(''),
      m,
    }),
  });

  for (let i = 1; m > 0 && i < N; i += 1) {
    const inBox = R !== null && i <= R;
    const room = inBox ? R - i + 1 : 0;
    const k = inBox ? i - L : 0;

    if (inBox && Z[k] < room) {
      // Inside the box and short of its edge: the value is copied, no comparison.
      Z[i] = Z[k];
      const helperStates = fill(N);
      helperStates[k] = 'dependency';
      helperStates[i] = 'dependency';
      const patternStates = basePatternStates();
      for (let c = 0; c < Z[i]; c += 1) patternStates[c] = 'match';
      push({
        offset: i,
        patternStates,
        helperStates,
        pointers: boxPointers(i),
        description: getAlgorithmDescription(ALGORITHM_STEPS.Z_COPY, {
          i,
          L,
          R,
          k,
          z: Z[i],
          room,
        }),
      });
      continue;
    }

    let z = 0;
    if (inBox) {
      // Z[k] reaches the box edge: the first `room` characters already match.
      z = room;
      const helperStates = fill(N);
      helperStates[k] = 'dependency';
      const patternStates = basePatternStates();
      for (let c = 0; c < z; c += 1) patternStates[c] = 'match';
      push({
        offset: i,
        patternStates,
        helperStates,
        pointers: boxPointers(i),
        description: getAlgorithmDescription(ALGORITHM_STEPS.Z_EXTEND, {
          i,
          L,
          R,
          k,
          v: Z[k],
          room,
          next: R + 1,
        }),
      });
    }

    while (i + z < N) {
      comparisons += 1;
      const p = i + z;
      const same = S[z] === S[p];
      const textStates = baseTextStates();
      const patternStates = basePatternStates();
      for (let c = 0; c < z; c += 1) {
        if (textStates[i + c] !== 'found') textStates[i + c] = 'match';
        patternStates[c] = 'match';
      }
      textStates[p] = same ? 'match' : 'mismatch';
      patternStates[z] = same ? 'match' : 'mismatch';
      push({
        offset: i,
        textStates,
        patternStates,
        pointers: [...boxPointers(i), { id: 'k', row: 'pattern', index: z }],
        description: getAlgorithmDescription(
          same ? ALGORITHM_STEPS.Z_MATCH : ALGORITHM_STEPS.Z_MISMATCH,
          { i, p, k: z, a: S[p], b: S[z], z: z + 1 }
        ),
      });
      if (!same) break;
      z += 1;
    }

    Z[i] = z;
    const grows = z > 0 && i + z - 1 > (R ?? -1);
    if (grows) {
      L = i;
      R = i + z - 1;
    }
    const helperStates = fill(N);
    helperStates[i] = 'updated';

    if (i > m && z === m) {
      const index = i - m - 1;
      matches.push(index);
      push({
        offset: i,
        patternStates: [...fill(m, 'found'), 'dim'],
        helperStates,
        pointers: boxPointers(i),
        // The '$' cell stays dim, so the all-found rule can't pick this up.
        soundEvent: SOUND_EVENT_KINDS.TARGET_FOUND,
        description: getAlgorithmDescription(ALGORITHM_STEPS.Z_FOUND, {
          i,
          m,
          index,
          end: index + m - 1,
        }),
      });
      continue;
    }

    push({
      offset: i,
      helperStates,
      pointers: boxPointers(i),
      description: grows
        ? getAlgorithmDescription(ALGORITHM_STEPS.Z_SET_BOX, { i, z, L, R })
        : getAlgorithmDescription(ALGORITHM_STEPS.Z_SET, { i, z }),
    });
  }

  steps.push({
    strip: {
      phase: 'search',
      labels: { text: 'S', pattern: 'P$' },
      text: S,
      textStates: matches.length ? baseTextStates() : fill(N, 'dim'),
      pattern: Q,
      patternStates: matches.length
        ? [...fill(m, 'found'), 'dim']
        : fill(m + 1, 'dim'),
      offset: matches.length ? matches[matches.length - 1] + m + 1 : 0,
      helper: {
        label: 'Z',
        align: 'text',
        values: [...Z],
        states: fill(N),
      },
      pointers: [],
    },
    description: matches.length
      ? getAlgorithmDescription(ALGORITHM_STEPS.Z_DONE, {
          count: matches.length,
          matches: listText(matches),
          comparisons,
          total: N,
        })
      : getAlgorithmDescription(ALGORITHM_STEPS.Z_NOT_FOUND, {
          pattern,
          comparisons,
          total: N,
        }),
    graphArtifacts: { badges: badges() },
  });

  return steps;
}
