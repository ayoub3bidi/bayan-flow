/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { DEFAULT_STRING_SIZE, STRING_SIZES } from '../../constants/index.js';
import { computeLpsPure, kmp, kmpPure } from './kmp.js';
import { rabinKarp, rabinKarpPure } from './rabinKarp.js';
import { boyerMoore, boyerMoorePure } from './boyerMoore.js';
import { zAlgorithm, zAlgorithmPure } from './zAlgorithm.js';
import { ahoCorasick, ahoCorasickPure } from './ahoCorasick.js';
import {
  AHO_CORASICK_SIZES,
  STRING_LENGTHS_BY_SIZE,
  generateAhoCorasickInput,
  generateRabinKarpInput,
  generateStringInput,
} from './generateStringInput.js';

export {
  ahoCorasick,
  ahoCorasickPure,
  boyerMoore,
  boyerMoorePure,
  computeLpsPure,
  kmp,
  kmpPure,
  rabinKarp,
  rabinKarpPure,
  zAlgorithm,
  zAlgorithmPure,
};

export const stringAlgorithms = {
  kmp,
  rabinKarp,
  boyerMoore,
  zAlgorithm,
  ahoCorasick,
};

export const pureStringAlgorithms = {
  kmp: kmpPure,
  rabinKarp: rabinKarpPure,
  boyerMoore: boyerMoorePure,
  zAlgorithm: zAlgorithmPure,
  ahoCorasick: ahoCorasickPure,
};

/**
 * Builds a text and a pattern for a size preset. Rabin-Karp gets one with a
 * false hash match planted when possible; Aho-Corasick gets several patterns
 * (`{ text, patterns }`).
 * @param {string} algorithmKey
 * @param {string} [size]
 * @param {() => number} [rng]
 */
export function createStringInput(
  algorithmKey,
  size = DEFAULT_STRING_SIZE,
  rng = Math.random
) {
  const preset = Object.values(STRING_SIZES).includes(size)
    ? size
    : DEFAULT_STRING_SIZE;
  if (algorithmKey === 'ahoCorasick') {
    return generateAhoCorasickInput(AHO_CORASICK_SIZES[preset], rng);
  }
  const generate =
    algorithmKey === 'rabinKarp' ? generateRabinKarpInput : generateStringInput;
  return generate(STRING_LENGTHS_BY_SIZE[preset], rng);
}
