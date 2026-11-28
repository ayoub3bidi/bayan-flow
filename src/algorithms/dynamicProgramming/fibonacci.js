/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ALGORITHM_STEPS,
  getAlgorithmDescription,
} from '../../utils/algorithmTranslations.js';

/** Readable table width per size preset (issue #235: n ≤ 12). */
export const FIBONACCI_N_BY_SIZE = Object.freeze({
  small: 6,
  medium: 9,
  large: 12,
});

/**
 * @param {number} n
 * @returns {number[]} dp, where dp[i] = F(i)
 */
export function fibonacciPure(n) {
  const dp = Array(n + 1).fill(0);
  if (n >= 1) dp[1] = 1;
  for (let i = 2; i <= n; i += 1) dp[i] = dp[i - 1] + dp[i - 2];
  return dp;
}

/**
 * One table step. Also used by Fibonacci block programs.
 * @param {{ n: number, values: Array<number|null>, cellStates: string[], description: string, result?: number|null }} args
 */
export function makeFibonacciStep({
  n,
  values,
  cellStates,
  description,
  result = null,
}) {
  const badges = [{ id: 'n', text: `n = ${n}` }];
  if (result != null) {
    badges.push({ id: 'result', text: `F(${n}) = ${result}` });
  }
  return {
    matrix: {
      rowLabels: ['F(i)'],
      columnLabels: Array.from({ length: n + 1 }, (_, i) => String(i)),
      cells: [values.map(value => (value == null ? '' : String(value)))],
      cellStates: [[...cellStates]],
    },
    description,
    graphArtifacts: { badges },
  };
}

/**
 * Bottom-up Fibonacci: each cell reads the two cells before it, then is written.
 * @param {{ n: number }} input
 * @returns {Array} steps
 */
export function fibonacci({ n }) {
  const dp = fibonacciPure(n);
  const values = Array(n + 1).fill(null);
  const blank = () => Array(n + 1).fill('default');
  const steps = [];
  const push = (cellStates, description, result) =>
    steps.push(
      makeFibonacciStep({ n, values, cellStates, description, result })
    );

  push(
    blank(),
    getAlgorithmDescription(ALGORITHM_STEPS.FIBONACCI_START, { count: n + 1 })
  );

  for (let i = 0; i <= Math.min(1, n); i += 1) {
    values[i] = dp[i];
    const states = blank();
    states[i] = 'updated';
    push(
      states,
      getAlgorithmDescription(ALGORITHM_STEPS.FIBONACCI_BASE, {
        i,
        value: dp[i],
      })
    );
  }

  for (let i = 2; i <= n; i += 1) {
    const states = blank();
    states[i - 1] = 'dependency';
    states[i - 2] = 'dependency';
    states[i] = 'current';
    const params = {
      i,
      a: i - 1,
      b: i - 2,
      va: dp[i - 1],
      vb: dp[i - 2],
      value: dp[i],
    };
    push(
      states,
      getAlgorithmDescription(ALGORITHM_STEPS.FIBONACCI_READ, params)
    );

    values[i] = dp[i];
    const written = [...states];
    written[i] = 'updated';
    push(
      written,
      getAlgorithmDescription(ALGORITHM_STEPS.FIBONACCI_WRITE, params)
    );
  }

  const final = blank();
  final[n] = 'path';
  push(
    final,
    getAlgorithmDescription(ALGORITHM_STEPS.FIBONACCI_DONE, {
      n,
      value: dp[n],
    }),
    dp[n]
  );

  return steps;
}
