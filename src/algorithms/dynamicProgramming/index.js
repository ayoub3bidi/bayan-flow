/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { DP_SIZES, DEFAULT_DP_SIZE } from '../../constants/index.js';
import { FIBONACCI_N_BY_SIZE, fibonacci, fibonacciPure } from './fibonacci.js';
import {
  coinChange,
  coinChangePure,
  createCoinChangeInput,
} from './coinChange.js';
import { lcs, lcsPure, createLcsInput } from './lcs.js';
import { editDistance, editDistancePure } from './editDistance.js';
import { knapsack, knapsackPure, createKnapsackInput } from './knapsack.js';
import { lis, lisPure, createLisInput } from './lis.js';

export {
  fibonacci,
  fibonacciPure,
  coinChange,
  coinChangePure,
  lcs,
  lcsPure,
  editDistance,
  editDistancePure,
  knapsack,
  knapsackPure,
  lis,
  lisPure,
};

export const dynamicProgrammingAlgorithms = {
  fibonacci,
  coinChange,
  lcs,
  editDistance,
  knapsack,
  lis,
};

export const pureDynamicProgrammingAlgorithms = {
  fibonacci: fibonacciPure,
  coinChange: coinChangePure,
  lcs: lcsPure,
  editDistance: editDistancePure,
  knapsack: knapsackPure,
  lis: lisPure,
};

const INPUT_BUILDERS = {
  fibonacci: preset => ({ n: FIBONACCI_N_BY_SIZE[preset] }),
  coinChange: createCoinChangeInput,
  lcs: createLcsInput,
  // Same two random strings as LCS.
  editDistance: createLcsInput,
  knapsack: createKnapsackInput,
  lis: createLisInput,
};

/** Algorithms whose input is fixed per preset ("Generate New Input" would change nothing). */
export const FIXED_INPUT_DP_ALGORITHMS = new Set(['fibonacci']);

/**
 * Builds an algorithm's input for a size preset.
 * @param {string} algorithmKey
 * @param {string} [size]
 * @param {() => number} [rng]
 */
export function createDynamicProgrammingInput(
  algorithmKey,
  size = DEFAULT_DP_SIZE,
  rng = Math.random
) {
  const preset = Object.values(DP_SIZES).includes(size)
    ? size
    : DEFAULT_DP_SIZE;
  const build = INPUT_BUILDERS[algorithmKey] ?? INPUT_BUILDERS.fibonacci;
  return build(preset, rng);
}
