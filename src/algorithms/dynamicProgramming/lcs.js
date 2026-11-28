/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ALGORITHM_STEPS,
  getAlgorithmDescription,
} from '../../utils/algorithmTranslations.js';

/** String lengths per size preset (issue #235: ≤ 8 letters each). */
export const LCS_BY_SIZE = Object.freeze({
  small: { m: 4, n: 5 },
  medium: { m: 6, n: 6 },
  large: { m: 8, n: 8 },
});

// A small alphabet so the two strings share plenty of letters.
const ALPHABET = 'ABCD';

/**
 * @param {string} a
 * @param {string} b
 * @returns {{ table: number[][], subsequence: string }}
 *   table[i][j] is the LCS length of a[0..i) and b[0..j)
 */
export function lcsPure(a, b) {
  const table = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0)
  );
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      table[i][j] =
        a[i - 1] === b[j - 1]
          ? table[i - 1][j - 1] + 1
          : Math.max(table[i - 1][j], table[i][j - 1]);
    }
  }
  const walk = backtrack(a, b, table);
  const subsequence = walk
    .filter(cell => cell.match)
    .map(cell => a[cell.i - 1])
    .reverse()
    .join('');
  return { table, subsequence };
}

/**
 * Cells visited walking back from (m, n); ties move up, like the Python version.
 * The last entry is the edge cell (row 0 or column 0) where the walk stops.
 */
function backtrack(a, b, table) {
  const walk = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    const match = a[i - 1] === b[j - 1];
    walk.push({ i, j, match });
    if (match) {
      i -= 1;
      j -= 1;
    } else if (table[i - 1][j] >= table[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  walk.push({ i, j, match: false });
  return walk;
}

/**
 * Two random strings over ALPHABET for a preset.
 * @param {keyof typeof LCS_BY_SIZE} preset
 * @param {() => number} [rng]
 */
export function createLcsInput(preset, rng = Math.random) {
  const { m, n } = LCS_BY_SIZE[preset];
  const word = length =>
    Array.from(
      { length },
      () => ALPHABET[Math.floor(rng() * ALPHABET.length)]
    ).join('');
  return { a: word(m), b: word(n) };
}

/**
 * One LCS table step: the strings on the axes, `values` as cell text ('' = not
 * filled yet). Also drawn by Blocks programs.
 * @param {{ a: string, b: string, values: string[][], cellStates: string[][],
 *   description: object, result?: string|null }} args
 */
export function makeLcsStep({
  a,
  b,
  values,
  cellStates,
  description,
  result = null,
}) {
  const badges = [
    { id: 'a', text: `a = "${a}"` },
    { id: 'b', text: `b = "${b}"` },
  ];
  if (result != null) badges.push({ id: 'result', text: result });
  return {
    matrix: {
      rowLabels: ['ε', ...a],
      columnLabels: ['ε', ...b],
      cornerLabel: 'a \\ b',
      cells: values.map(row => [...row]),
      cellStates,
    },
    description,
    graphArtifacts: { badges },
  };
}

/**
 * Bottom-up LCS: each cell reads its diagonal on a match, or its top and left
 * neighbours otherwise; then a backtrack from (m, n) spells the subsequence.
 * @param {{ a: string, b: string }} input
 * @returns {Array} steps
 */
export function lcs({ a, b }) {
  const m = a.length;
  const n = b.length;
  const { table } = lcsPure(a, b);
  const values = Array.from({ length: m + 1 }, () => Array(n + 1).fill(''));
  const blank = () =>
    Array.from({ length: m + 1 }, () => Array(n + 1).fill('default'));
  const steps = [];
  const push = (cellStates, description, result = null) =>
    steps.push(makeLcsStep({ a, b, values, cellStates, description, result }));

  push(blank(), getAlgorithmDescription(ALGORITHM_STEPS.LCS_START, { a, b }));

  const base = blank();
  for (let i = 0; i <= m; i += 1) {
    values[i][0] = '0';
    base[i][0] = 'updated';
  }
  for (let j = 0; j <= n; j += 1) {
    values[0][j] = '0';
    base[0][j] = 'updated';
  }
  push(base, getAlgorithmDescription(ALGORITHM_STEPS.LCS_BASE));

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const match = a[i - 1] === b[j - 1];
      const states = blank();
      states[i][j] = 'current';
      let formula;
      if (match) {
        states[i - 1][j - 1] = 'dependency';
        formula = `${table[i - 1][j - 1]} + 1`;
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.LCS_READ_MATCH, {
            i,
            j,
            letter: a[i - 1],
            value: table[i - 1][j - 1],
          })
        );
      } else {
        states[i - 1][j] = 'dependency';
        states[i][j - 1] = 'dependency';
        formula = `max(${table[i - 1][j]}, ${table[i][j - 1]})`;
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.LCS_READ_SKIP, {
            i,
            j,
            x: a[i - 1],
            y: b[j - 1],
            up: table[i - 1][j],
            left: table[i][j - 1],
          })
        );
      }

      values[i][j] = String(table[i][j]);
      const written = states.map(row => [...row]);
      written[i][j] = 'updated';
      push(
        written,
        getAlgorithmDescription(ALGORITHM_STEPS.LCS_WRITE, {
          i,
          j,
          formula,
          value: table[i][j],
        })
      );
    }
  }

  // Backtrack: path cells so far, the visited cell as current, no `updated` (it plays a consider sound).
  const walk = backtrack(a, b, table);
  const path = [];
  let found = '';
  for (const { i, j, match } of walk.slice(0, -1)) {
    const states = blank();
    path.forEach(([pi, pj]) => {
      states[pi][pj] = 'path';
    });
    states[i][j] = 'current';
    if (match) found = a[i - 1] + found;
    push(
      states,
      match
        ? getAlgorithmDescription(ALGORITHM_STEPS.LCS_BACKTRACK_MATCH, {
            i,
            j,
            letter: a[i - 1],
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.LCS_BACKTRACK_MOVE, {
            i,
            j,
            direction: table[i - 1][j] >= table[i][j - 1] ? '↑' : '←',
          }),
      `LCS = "…${found}"`
    );
    path.push([i, j]);
  }

  const final = blank();
  walk.forEach(({ i, j }) => {
    final[i][j] = 'path';
  });
  push(
    final,
    getAlgorithmDescription(ALGORITHM_STEPS.LCS_DONE, {
      value: found,
      length: found.length,
    }),
    `LCS = "${found}" (length ${found.length})`
  );

  return steps;
}
