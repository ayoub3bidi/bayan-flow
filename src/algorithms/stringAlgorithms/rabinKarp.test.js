/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  countFalseHashMatches,
  hashPure,
  rabinKarp,
  rabinKarpPure,
  windowHashesPure,
} from './rabinKarp.js';
import { ALGORITHM_STEPS } from '../../utils/algorithmTranslations.js';
import {
  SOUND_EVENT_KINDS,
  getSoundEventsForStep,
} from '../../utils/soundEvents.js';
import { ALGORITHM_TYPES } from '../../constants/index.js';

function naive(text, pattern) {
  const out = [];
  if (!pattern.length) return out;
  for (let i = 0; i + pattern.length <= text.length; i += 1) {
    if (text.slice(i, i + pattern.length) === pattern) out.push(i);
  }
  return out;
}

function makeRng(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

// Another 3-letter word over A–C with the same hash as `pattern`.
const findTwin = pattern => {
  for (let code = 0; code < 27; code += 1) {
    const word = [9, 3, 1]
      .map(div => 'ABC'[Math.floor(code / div) % 3])
      .join('');
    if (word !== pattern && hashPure(word) === hashPure(pattern)) return word;
  }
  return undefined;
};

const keyOf = step => step.description.key.replace('algorithmSteps.', '');
const soundOf = (steps, index) =>
  getSoundEventsForStep({
    algorithmType: ALGORITHM_TYPES.STRING_ALGORITHMS,
    algorithmKey: 'rabinKarp',
    step: steps[index],
    stepIndex: index,
    totalSteps: steps.length,
  }).map(event => event.kind);

describe('hashes', () => {
  it('reads letters as digits before the mod', () => {
    expect(hashPure('ABC')).toBe(123 % 13);
    expect(hashPure('CAB')).toBe(312 % 13);
  });

  it('rolls every window to the same value as hashing it from scratch', () => {
    const text = 'ABCCBAABCACB';
    for (let m = 1; m <= 5; m += 1) {
      const rolled = windowHashesPure(text, m);
      expect(rolled).toHaveLength(text.length - m + 1);
      rolled.forEach((hash, s) =>
        expect(hash).toBe(hashPure(text.slice(s, s + m)))
      );
    }
  });

  it('counts windows that share the hash but not the text', () => {
    const pattern = 'AAB';
    const twin = findTwin(pattern);
    expect(twin).toBeDefined();
    expect(countFalseHashMatches(`${twin}${pattern}`, pattern)).toBe(1);
  });
});

describe('rabinKarpPure', () => {
  it('finds overlapping matches', () => {
    expect(rabinKarpPure('AAAA', 'AA')).toEqual([0, 1, 2]);
    expect(rabinKarpPure('ABABABA', 'ABA')).toEqual([0, 2, 4]);
  });

  it('handles no match, equal strings and a pattern longer than the text', () => {
    expect(rabinKarpPure('ABCABC', 'CBA')).toEqual([]);
    expect(rabinKarpPure('ABC', 'ABC')).toEqual([0]);
    expect(rabinKarpPure('AB', 'ABC')).toEqual([]);
    expect(rabinKarpPure('ABC', '')).toEqual([]);
  });

  it('agrees with a naive scan on 200 random inputs', () => {
    const rng = makeRng(7);
    const pick = length =>
      Array.from({ length }, () => 'ABC'[Math.floor(rng() * 3)]).join('');
    for (let run = 0; run < 200; run += 1) {
      const text = pick(1 + Math.floor(rng() * 24));
      const pattern = pick(1 + Math.floor(rng() * 5));
      expect(rabinKarpPure(text, pattern)).toEqual(naive(text, pattern));
    }
  });
});

describe('rabinKarp steps', () => {
  it('fills the hash row window by window under the text', () => {
    const steps = rabinKarp({ text: 'ABCAB', pattern: 'CAB' });
    expect(keyOf(steps[0])).toBe(ALGORITHM_STEPS.RABIN_KARP_START);
    expect(steps[0].strip.helper.values).toEqual([null, null, null]);
    expect(steps[0].strip.helper.align).toBe('text');
    const last = steps.at(-1);
    expect(last.strip.helper.values).toEqual(windowHashesPure('ABCAB', 3));
    expect(keyOf(steps[1])).toBe(ALGORITHM_STEPS.RABIN_KARP_FIRST_SKIP);
    expect(keyOf(steps[2])).toBe(ALGORITHM_STEPS.RABIN_KARP_ROLL_SKIP);
    expect(steps[2].description.params).toMatchObject({ out: 'A', in: 'A' });
    expect(steps[2].strip.offset).toBe(1);
  });

  it('checks characters only when the hashes agree and reports matches', () => {
    const steps = rabinKarp({ text: 'ABCAB', pattern: 'CAB' });
    const last = steps.at(-1);
    expect(keyOf(last)).toBe(ALGORITHM_STEPS.RABIN_KARP_DONE);
    expect(last.description.params).toMatchObject({
      matches: '[2]',
      falseHits: 0,
    });
    const verifies = steps.filter(
      step => keyOf(step) === ALGORITHM_STEPS.RABIN_KARP_VERIFY_MATCH
    );
    expect(verifies).toHaveLength(3);
    expect(verifies.every(step => step.strip.offset === 2)).toBe(true);
  });

  it('marks a false hash match and keeps it on the hash row', () => {
    const pattern = 'AAB';
    const twin = findTwin(pattern);
    const steps = rabinKarp({ text: `${twin}B${pattern}`, pattern });
    const falseStep = steps.find(
      step => keyOf(step) === ALGORITHM_STEPS.RABIN_KARP_FALSE_MATCH
    );
    expect(falseStep.strip.helper.states[0]).toBe('collision');
    expect(falseStep.strip.patternStates).toContain('collision');
    expect(falseStep.strip.patternStates).toContain('mismatch');
    const last = steps.at(-1);
    expect(last.strip.helper.states[0]).toBe('collision');
    expect(last.strip.helper.states[4]).toBe('found');
    expect(last.description.params).toMatchObject({
      matches: '[4]',
      falseHits: 1,
    });
  });

  it('plays a cue for each kind of step', () => {
    const pattern = 'AAB';
    const steps = rabinKarp({
      text: `${findTwin(pattern)}B${pattern}`,
      pattern,
    });
    const kinds = steps.map((_, index) => soundOf(steps, index)[0]);
    expect(kinds[0]).toBeUndefined();
    expect(kinds).toContain(SOUND_EVENT_KINDS.PATTERN_SHIFT);
    expect(kinds).toContain(SOUND_EVENT_KINDS.HASH_COLLISION);
    expect(kinds).toContain(SOUND_EVENT_KINDS.TARGET_FOUND);
    expect(kinds.at(-1)).toBe(SOUND_EVENT_KINDS.COMPLETE);
    const hit = steps.findIndex(
      step => keyOf(step) === ALGORITHM_STEPS.RABIN_KARP_FIRST_HIT
    );
    expect(kinds[hit]).toBe(SOUND_EVENT_KINDS.COMPARE);
  });

  it('ends on a not-found step when the pattern never occurs', () => {
    const steps = rabinKarp({ text: 'AAAAAA', pattern: 'AB' });
    const last = steps.at(-1);
    expect(keyOf(last)).toBe(ALGORITHM_STEPS.RABIN_KARP_NOT_FOUND);
    expect(last.strip.textStates.every(s => s === 'dim')).toBe(true);
    expect(soundOf(steps, steps.length - 1)).toEqual([
      SOUND_EVENT_KINDS.NO_RESULT,
    ]);
  });

  it('agrees with the pure search and keeps every alignment on the strip', () => {
    const rng = makeRng(11);
    for (let run = 0; run < 50; run += 1) {
      const pick = length =>
        Array.from({ length }, () => 'ABC'[Math.floor(rng() * 3)]).join('');
      const text = pick(6 + Math.floor(rng() * 18));
      const pattern = pick(2 + Math.floor(rng() * 4));
      const steps = rabinKarp({ text, pattern });
      const found = steps.filter(
        step => keyOf(step) === ALGORITHM_STEPS.RABIN_KARP_FOUND
      );
      expect(found.map(step => step.description.params.index)).toEqual(
        rabinKarpPure(text, pattern)
      );
      for (const { strip } of steps) {
        expect(strip.offset).toBeGreaterThanOrEqual(0);
        if (pattern.length <= text.length) {
          expect(strip.offset + pattern.length).toBeLessThanOrEqual(
            text.length
          );
        }
        for (const pointer of strip.pointers) {
          const limit =
            pointer.row === 'text' ? text.length : strip.pattern.length;
          expect(pointer.index).toBeLessThan(limit);
        }
      }
    }
  });
});
