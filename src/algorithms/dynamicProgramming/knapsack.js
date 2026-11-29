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
 * Item count and capacity per size preset (issue #238: ≤ 6 items, W ≤ 10).
 * W stops at 8: 9 columns of two-digit values is the most that stays readable at 390px.
 */
export const KNAPSACK_BY_SIZE = Object.freeze({
  small: { items: 3, capacity: 5 },
  medium: { items: 4, capacity: 7 },
  large: { items: 6, capacity: 8 },
});

/**
 * @param {number[]} weights
 * @param {number[]} values
 * @param {number} capacity
 * @returns {{ table: number[][], best: number, chosen: number[] }}
 *   table[i][w] is the best value using the first i items within capacity w;
 *   chosen lists the taken items, 1-based and ascending
 */
export function knapsackPure(weights, values, capacity) {
  const n = weights.length;
  const table = Array.from({ length: n + 1 }, () =>
    Array(capacity + 1).fill(0)
  );
  for (let i = 1; i <= n; i += 1) {
    const wt = weights[i - 1];
    for (let w = 1; w <= capacity; w += 1) {
      table[i][w] =
        wt > w
          ? table[i - 1][w]
          : Math.max(table[i - 1][w], values[i - 1] + table[i - 1][w - wt]);
    }
  }
  return {
    table,
    best: table[n][capacity],
    chosen: backtrack(weights, capacity, table).flatMap(({ i, taken }) =>
      taken ? [i] : []
    ),
  };
}

/** Rows walked back from (n, W) to row 1; an item was taken when its row changed the value. */
function backtrack(weights, capacity, table) {
  const walk = [];
  let w = capacity;
  for (let i = weights.length; i >= 1; i -= 1) {
    const taken = table[i][w] !== table[i - 1][w];
    walk.push({ i, w, taken });
    if (taken) w -= weights[i - 1];
  }
  return walk.reverse();
}

/**
 * Random items for a preset. Weights go up to about half the capacity + 1, so
 * some items don't fit everywhere and the take/skip choice matters.
 * @param {keyof typeof KNAPSACK_BY_SIZE} preset
 * @param {() => number} [rng]
 */
export function createKnapsackInput(preset, rng = Math.random) {
  const { items, capacity } = KNAPSACK_BY_SIZE[preset];
  const maxWeight = Math.ceil(capacity / 2) + 1;
  const pick = max => 1 + Math.floor(rng() * max);
  const weights = Array.from({ length: items }, () => pick(maxWeight));
  const values = Array.from({ length: items }, () => pick(9));
  return { weights, values, capacity };
}

const itemSet = items =>
  `items = {${[...items].sort((x, y) => x - y).join(', ')}}`;

/**
 * One knapsack table step: items on the rows, capacities on the columns,
 * `cells` as cell text ('' = not filled yet). Also drawn by Blocks programs.
 * @param {{ weights: number[], values: number[], capacity: number,
 *   cells: string[][], cellStates: string[][], description: object,
 *   result?: string|null, items?: number[]|null }} args
 */
export function makeKnapsackStep({
  weights,
  values,
  capacity,
  cells,
  cellStates,
  description,
  result = null,
  items = null,
}) {
  const badges = [
    { id: 'weights', text: `w = [${weights.join(', ')}]` },
    { id: 'values', text: `v = [${values.join(', ')}]` },
    { id: 'capacity', text: `W = ${capacity}` },
  ];
  if (result != null) badges.push({ id: 'result', text: result });
  if (items != null) badges.push({ id: 'items', text: itemSet(items) });
  return {
    matrix: {
      rowLabels: ['∅', ...weights.map((_, i) => String(i + 1))],
      columnLabels: Array.from({ length: capacity + 1 }, (_, w) => String(w)),
      cornerLabel: 'i \\ w',
      cells: cells.map(row => [...row]),
      cellStates,
    },
    description,
    graphArtifacts: { badges },
  };
}

/**
 * 0/1 knapsack: dp[i][w] skips item i (the cell above) or, when it fits, takes
 * it (its value + the cell above and wt to the left), whichever is larger; then
 * a backtrack from (n, W) recovers the chosen items.
 * @param {{ weights: number[], values: number[], capacity: number }} input
 * @returns {Array} steps
 */
export function knapsack({ weights, values, capacity }) {
  const n = weights.length;
  const { table, best, chosen } = knapsackPure(weights, values, capacity);
  const cells = Array.from({ length: n + 1 }, () =>
    Array(capacity + 1).fill('')
  );
  const blank = () =>
    Array.from({ length: n + 1 }, () => Array(capacity + 1).fill('default'));
  const steps = [];
  const push = (cellStates, description, extra = {}) =>
    steps.push(
      makeKnapsackStep({
        weights,
        values,
        capacity,
        cells,
        cellStates,
        description,
        ...extra,
      })
    );

  push(
    blank(),
    getAlgorithmDescription(ALGORITHM_STEPS.KNAPSACK_START, { n, capacity })
  );

  const base = blank();
  for (let w = 0; w <= capacity; w += 1) {
    cells[0][w] = '0';
    base[0][w] = 'updated';
  }
  for (let i = 0; i <= n; i += 1) {
    cells[i][0] = '0';
    base[i][0] = 'updated';
  }
  push(base, getAlgorithmDescription(ALGORITHM_STEPS.KNAPSACK_BASE));

  for (let i = 1; i <= n; i += 1) {
    const wt = weights[i - 1];
    const v = values[i - 1];
    for (let w = 1; w <= capacity; w += 1) {
      const states = blank();
      states[i][w] = 'current';
      states[i - 1][w] = 'dependency';
      const skip = table[i - 1][w];
      let formula;
      if (wt > w) {
        formula = `dp[${i - 1}][${w}]`;
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.KNAPSACK_READ_SKIP_ONLY, {
            i,
            w,
            weight: wt,
            skip,
          })
        );
      } else {
        states[i - 1][w - wt] = 'dependency';
        const prev = table[i - 1][w - wt];
        formula = `max(${skip}, ${v} + ${prev})`;
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.KNAPSACK_READ_CHOICE, {
            i,
            w,
            weight: wt,
            value: v,
            skip,
            prev,
          })
        );
      }

      cells[i][w] = String(table[i][w]);
      const written = states.map(row => [...row]);
      written[i][w] = 'updated';
      push(
        written,
        getAlgorithmDescription(ALGORITHM_STEPS.KNAPSACK_WRITE, {
          i,
          w,
          formula,
          value: table[i][w],
        })
      );
    }
  }

  // Backtrack: path cells so far, the visited cell as current, no `updated` (it plays a consider sound).
  const path = [];
  const found = [];
  let finalW = capacity;
  for (const { i, w, taken } of backtrack(weights, capacity, table).reverse()) {
    const states = blank();
    path.forEach(([pi, pw]) => {
      states[pi][pw] = 'path';
    });
    states[i][w] = 'current';
    if (taken) found.push(i);
    push(
      states,
      getAlgorithmDescription(
        taken
          ? ALGORITHM_STEPS.KNAPSACK_BACKTRACK_TAKE
          : ALGORITHM_STEPS.KNAPSACK_BACKTRACK_SKIP,
        {
          i,
          w,
          value: table[i][w],
          above: table[i - 1][w],
          weight: weights[i - 1],
        }
      ),
      { items: found }
    );
    path.push([i, w]);
    finalW = taken ? w - weights[i - 1] : w;
  }

  const final = blank();
  [...path, [0, finalW]].forEach(([i, w]) => {
    final[i][w] = 'path';
  });
  push(
    final,
    getAlgorithmDescription(ALGORITHM_STEPS.KNAPSACK_DONE, {
      value: best,
      items: chosen.length ? chosen.join(', ') : '∅',
    }),
    { result: `best = ${best}`, items: chosen }
  );

  return steps;
}
