/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  STRING_LENGTHS_BY_SIZE,
  generateRabinKarpInput,
  generateStringInput,
} from './generateStringInput.js';
import { computeLpsPure, kmpPure } from './kmp.js';
import { countFalseHashMatches } from './rabinKarp.js';

function makeRng(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

describe('generateStringInput', () => {
  it('is deterministic for a given rng', () => {
    const lengths = STRING_LENGTHS_BY_SIZE.medium;
    expect(generateStringInput(lengths, makeRng(3))).toEqual(
      generateStringInput(lengths, makeRng(3))
    );
  });

  it.each(Object.entries(STRING_LENGTHS_BY_SIZE))(
    '%s: right lengths, a bordered pattern, and at least one match',
    (_size, lengths) => {
      for (let seed = 1; seed <= 100; seed += 1) {
        const { text, pattern } = generateStringInput(lengths, makeRng(seed));
        expect(text).toHaveLength(lengths.textLength);
        expect(pattern).toHaveLength(lengths.patternLength);
        expect(text).toMatch(/^[ABC]+$/);
        expect(new Set(pattern).size).toBeGreaterThan(1);
        expect(computeLpsPure(pattern).at(-1)).toBeGreaterThan(0);
        expect(kmpPure(text, pattern).length).toBeGreaterThan(0);
      }
    }
  );
});

describe('generateRabinKarpInput', () => {
  it('is deterministic for a given rng', () => {
    const lengths = STRING_LENGTHS_BY_SIZE.small;
    expect(generateRabinKarpInput(lengths, makeRng(5))).toEqual(
      generateRabinKarpInput(lengths, makeRng(5))
    );
  });

  it.each(Object.entries(STRING_LENGTHS_BY_SIZE))(
    '%s: a match and one or two false hash matches',
    (_size, lengths) => {
      for (let seed = 1; seed <= 100; seed += 1) {
        const { text, pattern } = generateRabinKarpInput(
          lengths,
          makeRng(seed)
        );
        expect(text).toHaveLength(lengths.textLength);
        expect(kmpPure(text, pattern).length).toBeGreaterThan(0);
        const falseHits = countFalseHashMatches(text, pattern);
        expect(falseHits).toBeGreaterThanOrEqual(1);
        expect(falseHits).toBeLessThanOrEqual(2);
      }
    }
  );
});
