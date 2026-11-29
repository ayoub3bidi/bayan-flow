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
 * @param {string} a
 * @param {string} b
 * @returns {{ table: number[][], distance: number, script: Array<{ op: 'keep'|'sub'|'del'|'ins', i: number, j: number }> }}
 *   table[i][j] is the edit distance from a[0..i) to b[0..j); script is in reading order
 */
export function editDistancePure(a, b) {
  const table = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : 0))
  );
  for (let i = 1; i <= a.length; i += 1) {
    table[i][0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      table[i][j] =
        a[i - 1] === b[j - 1]
          ? table[i - 1][j - 1]
          : 1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]);
    }
  }
  const script = backtrack(a, b, table).reverse();
  return { table, distance: table[a.length][b.length], script };
}

/**
 * Operations walking back from (m, n) to (0, 0), each tagged with the cell it
 * leaves. Ties prefer keep, then substitute, delete, insert, like the Python version.
 */
function backtrack(a, b, table) {
  const ops = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    const here = table[i][j];
    let op;
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && here === table[i - 1][j - 1])
      op = 'keep';
    else if (i > 0 && j > 0 && here === table[i - 1][j - 1] + 1) op = 'sub';
    else if (i > 0 && here === table[i - 1][j] + 1) op = 'del';
    else op = 'ins';
    ops.push({ op, i, j });
    if (op === 'keep' || op === 'sub') {
      i -= 1;
      j -= 1;
    } else if (op === 'del') {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  return ops;
}

/** Compact, language-neutral notation: A (keep), A→B (substitute), −A (delete), +B (insert). */
export function formatEditOp({ op, i, j }, a, b) {
  if (op === 'keep') return a[i - 1];
  if (op === 'sub') return `${a[i - 1]}→${b[j - 1]}`;
  if (op === 'del') return `−${a[i - 1]}`;
  return `+${b[j - 1]}`;
}

/**
 * One edit distance table step: the strings on the axes, `values` as cell text
 * ('' = not filled yet). Also drawn by Blocks programs.
 * @param {{ a: string, b: string, values: string[][], cellStates: string[][],
 *   description: object, result?: string|null, script?: string|null }} args
 */
export function makeEditDistanceStep({
  a,
  b,
  values,
  cellStates,
  description,
  result = null,
  script = null,
}) {
  const badges = [
    { id: 'a', text: `a = "${a}"` },
    { id: 'b', text: `b = "${b}"` },
  ];
  if (result != null) badges.push({ id: 'result', text: result });
  if (script != null) badges.push({ id: 'script', text: script });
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
 * Wagner–Fischer: each cell copies its diagonal on a match, otherwise takes
 * 1 + the smallest of substitute (↖), delete (↑) and insert (←); then a
 * backtrack from (m, n) recovers the edit script.
 * @param {{ a: string, b: string }} input
 * @returns {Array} steps
 */
export function editDistance({ a, b }) {
  const m = a.length;
  const n = b.length;
  const { table, distance, script } = editDistancePure(a, b);
  const values = Array.from({ length: m + 1 }, () => Array(n + 1).fill(''));
  const blank = () =>
    Array.from({ length: m + 1 }, () => Array(n + 1).fill('default'));
  const steps = [];
  const push = (cellStates, description, extra = {}) =>
    steps.push(
      makeEditDistanceStep({ a, b, values, cellStates, description, ...extra })
    );

  push(
    blank(),
    getAlgorithmDescription(ALGORITHM_STEPS.EDIT_DISTANCE_START, { a, b })
  );

  const base = blank();
  for (let i = 0; i <= m; i += 1) {
    values[i][0] = String(i);
    base[i][0] = 'updated';
  }
  for (let j = 0; j <= n; j += 1) {
    values[0][j] = String(j);
    base[0][j] = 'updated';
  }
  push(base, getAlgorithmDescription(ALGORITHM_STEPS.EDIT_DISTANCE_BASE));

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const states = blank();
      states[i][j] = 'current';
      states[i - 1][j - 1] = 'dependency';
      const diag = table[i - 1][j - 1];
      let formula;
      if (a[i - 1] === b[j - 1]) {
        formula = `dp[${i - 1}][${j - 1}]`;
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.EDIT_DISTANCE_READ_MATCH, {
            i,
            j,
            letter: a[i - 1],
            value: diag,
          })
        );
      } else {
        states[i - 1][j] = 'dependency';
        states[i][j - 1] = 'dependency';
        const up = table[i - 1][j];
        const left = table[i][j - 1];
        formula = `1 + min(${diag}, ${up}, ${left})`;
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.EDIT_DISTANCE_READ_EDIT, {
            i,
            j,
            x: a[i - 1],
            y: b[j - 1],
            diag,
            up,
            left,
          })
        );
      }

      values[i][j] = String(table[i][j]);
      const written = states.map(row => [...row]);
      written[i][j] = 'updated';
      push(
        written,
        getAlgorithmDescription(ALGORITHM_STEPS.EDIT_DISTANCE_WRITE, {
          i,
          j,
          formula,
          value: table[i][j],
        })
      );
    }
  }

  // Backtrack: path cells so far, the visited cell as current, no `updated` (it plays a consider sound).
  const BACKTRACK_STEP = {
    keep: ALGORITHM_STEPS.EDIT_DISTANCE_BACKTRACK_KEEP,
    sub: ALGORITHM_STEPS.EDIT_DISTANCE_BACKTRACK_SUB,
    del: ALGORITHM_STEPS.EDIT_DISTANCE_BACKTRACK_DELETE,
    ins: ALGORITHM_STEPS.EDIT_DISTANCE_BACKTRACK_INSERT,
  };
  const walk = [...script].reverse();
  const path = [];
  const found = [];
  for (const edit of walk) {
    const { op, i, j } = edit;
    const states = blank();
    path.forEach(([pi, pj]) => {
      states[pi][pj] = 'path';
    });
    states[i][j] = 'current';
    found.unshift(formatEditOp(edit, a, b));
    push(
      states,
      getAlgorithmDescription(BACKTRACK_STEP[op], {
        i,
        j,
        x: a[i - 1] ?? '',
        y: b[j - 1] ?? '',
      }),
      { script: `…${found.join(' ')}` }
    );
    path.push([i, j]);
  }

  const final = blank();
  [...path, [0, 0]].forEach(([i, j]) => {
    final[i][j] = 'path';
  });
  push(
    final,
    getAlgorithmDescription(ALGORITHM_STEPS.EDIT_DISTANCE_DONE, {
      value: distance,
    }),
    {
      result: `distance = ${distance}`,
      script: found.length ? found.join(' ') : null,
    }
  );

  return steps;
}
