/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { computeLpsPure, kmp, kmpPure } from './kmp.js';
import { ALGORITHM_STEPS } from '../../utils/algorithmTranslations.js';

function naive(text, pattern) {
  const out = [];
  if (!pattern.length) return out;
  for (let i = 0; i + pattern.length <= text.length; i += 1) {
    if (text.slice(i, i + pattern.length) === pattern) out.push(i);
  }
  return out;
}

// Small seeded LCG so failures are reproducible.
function makeRng(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const keyOf = step => step.description.key.replace('algorithmSteps.', '');

describe('computeLpsPure', () => {
  it.each([
    ['A', [0]],
    ['AAAA', [0, 1, 2, 3]],
    ['ABAB', [0, 0, 1, 2]],
    ['AABAAA', [0, 1, 0, 1, 2, 2]],
    ['ABCAB', [0, 0, 0, 1, 2]],
    ['AACAAAC', [0, 1, 0, 1, 2, 2, 3]],
  ])('LPS of %s', (pattern, expected) => {
    expect(computeLpsPure(pattern)).toEqual(expected);
  });
});

describe('kmpPure', () => {
  it('finds overlapping matches', () => {
    expect(kmpPure('AAAA', 'AA')).toEqual([0, 1, 2]);
    expect(kmpPure('ABABABA', 'ABA')).toEqual([0, 2, 4]);
  });

  it('handles no match, equal strings and a pattern longer than the text', () => {
    expect(kmpPure('ABCABC', 'CBA')).toEqual([]);
    expect(kmpPure('ABC', 'ABC')).toEqual([0]);
    expect(kmpPure('AB', 'ABC')).toEqual([]);
  });

  it('agrees with a naive scan on 200 random inputs', () => {
    const rng = makeRng(7);
    const pick = length =>
      Array.from({ length }, () => 'ABC'[Math.floor(rng() * 3)]).join('');
    for (let run = 0; run < 200; run += 1) {
      const text = pick(1 + Math.floor(rng() * 24));
      const pattern = pick(1 + Math.floor(rng() * 5));
      expect(kmpPure(text, pattern)).toEqual(naive(text, pattern));
    }
  });
});

describe('kmp steps', () => {
  it('builds LPS first, then searches', () => {
    const steps = kmp({ text: 'ABABCABAB', pattern: 'ABAB' });
    const phases = steps.map(step => step.strip.phase);
    const firstSearch = phases.indexOf('search');
    expect(firstSearch).toBeGreaterThan(0);
    expect(phases.slice(firstSearch).every(p => p === 'search')).toBe(true);
    expect(steps[firstSearch - 1].strip.helper.values).toEqual([0, 0, 1, 2]);
    expect(keyOf(steps[firstSearch])).toBe(ALGORITHM_STEPS.KMP_SEARCH_START);
  });

  it('reports every match on the final step', () => {
    const steps = kmp({ text: 'ABABCABAB', pattern: 'ABAB' });
    const last = steps.at(-1);
    expect(keyOf(last)).toBe(ALGORITHM_STEPS.KMP_DONE);
    expect(last.description.params.matches).toBe('[0, 5]');
    expect(last.strip.textStates.filter(s => s === 'found')).toHaveLength(8);
    expect(
      steps.filter(step => keyOf(step) === ALGORITHM_STEPS.KMP_FOUND)
    ).toHaveLength(2);
  });

  it('jumps by the LPS value on a mismatch instead of restarting', () => {
    const steps = kmp({ text: 'ABABCABAB', pattern: 'ABAB' });
    const restart = steps.find(
      step => keyOf(step) === ALGORITHM_STEPS.KMP_SHIFT_RESTART
    );
    expect(restart.description.params).toMatchObject({ j: 2, value: 0 });
    const shift = kmp({ text: 'ABABAC', pattern: 'ABAC' }).find(
      step => keyOf(step) === ALGORITHM_STEPS.KMP_SHIFT
    );
    expect(shift.description.params).toMatchObject({
      j: 3,
      value: 1,
      skipped: 2,
    });
    expect(shift.strip.offset).toBe(2);
    const afterFound = steps.find(
      step => keyOf(step) === ALGORITHM_STEPS.KMP_SHIFT_AFTER_FOUND
    );
    expect(afterFound.strip.helper.states[3]).toBe('dependency');
    expect(afterFound.strip.offset).toBe(2);
  });

  it('ends on a not-found step when the pattern never occurs', () => {
    const last = kmp({ text: 'AAAAAA', pattern: 'AB' }).at(-1);
    expect(keyOf(last)).toBe(ALGORITHM_STEPS.KMP_NOT_FOUND);
    expect(last.strip.textStates.every(s => s === 'dim')).toBe(true);
  });

  it('keeps every alignment on the strip', () => {
    const rng = makeRng(11);
    for (let run = 0; run < 50; run += 1) {
      const pick = length =>
        Array.from({ length }, () => 'AB'[Math.floor(rng() * 2)]).join('');
      const text = pick(6 + Math.floor(rng() * 18));
      const pattern = pick(2 + Math.floor(rng() * 4));
      for (const { strip } of kmp({ text, pattern })) {
        const rowLength = strip.text.length;
        expect(strip.offset).toBeGreaterThanOrEqual(0);
        if (strip.phase === 'search') {
          expect(strip.offset + strip.pattern.length).toBeLessThanOrEqual(
            rowLength
          );
        } else {
          expect(strip.offset).toBeLessThan(rowLength);
        }
        for (const pointer of strip.pointers) {
          const limit =
            pointer.row === 'text' ? rowLength : strip.pattern.length;
          expect(pointer.index).toBeLessThan(limit);
        }
      }
    }
  });
});
