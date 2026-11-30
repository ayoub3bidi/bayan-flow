/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { DEFAULT_STRING_SIZE, STRING_SIZES } from '../../constants/index.js';
import { computeLpsPure, kmp, kmpPure } from './kmp.js';
import {
  STRING_LENGTHS_BY_SIZE,
  generateStringInput,
} from './generateStringInput.js';

export { computeLpsPure, kmp, kmpPure };

export const stringAlgorithms = {
  kmp,
};

export const pureStringAlgorithms = {
  kmp: kmpPure,
};

/**
 * Builds a text and a pattern for a size preset.
 * shortcut: every string algorithm shares one input shape, so the key is ignored; branch on it if Aho-Corasick needs several patterns.
 * @param {string} _algorithmKey
 * @param {string} [size]
 * @param {() => number} [rng]
 */
export function createStringInput(
  _algorithmKey,
  size = DEFAULT_STRING_SIZE,
  rng = Math.random
) {
  const preset = Object.values(STRING_SIZES).includes(size)
    ? size
    : DEFAULT_STRING_SIZE;
  return generateStringInput(STRING_LENGTHS_BY_SIZE[preset], rng);
}
