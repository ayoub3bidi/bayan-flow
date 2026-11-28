/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { DP_SIZES, DEFAULT_DP_SIZE } from '../../constants/index.js';
import { FIBONACCI_N_BY_SIZE, fibonacci, fibonacciPure } from './fibonacci.js';

export { fibonacci, fibonacciPure };

export const dynamicProgrammingAlgorithms = {
  fibonacci,
};

export const pureDynamicProgrammingAlgorithms = {
  fibonacci: fibonacciPure,
};

/**
 * Builds an algorithm's input for a size preset.
 * shortcut: only Fibonacci exists, so the key is ignored; branch on it (with an rng) when Knapsack lands.
 * @param {string} _algorithmKey
 * @param {string} [size]
 */
export function createDynamicProgrammingInput(
  _algorithmKey,
  size = DEFAULT_DP_SIZE
) {
  const preset = Object.values(DP_SIZES).includes(size)
    ? size
    : DEFAULT_DP_SIZE;
  return { n: FIBONACCI_N_BY_SIZE[preset] };
}
