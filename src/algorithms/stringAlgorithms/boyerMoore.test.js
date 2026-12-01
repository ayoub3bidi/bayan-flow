/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  badCharacterShift,
  boyerMoore,
  boyerMoorePure,
  lastOccurrencePure,
} from './boyerMoore.js';
import { generateStringInput } from './generateStringInput.js';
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

const keyOf = step => step.description.key.replace('algorithmSteps.', '');
const keysOf = steps => steps.map(keyOf);
const soundOf = (steps, index) =>
  getSoundEventsForStep({
    algorithmType: ALGORITHM_TYPES.STRING_ALGORITHMS,
    algorithmKey: 'boyerMoore',
    step: steps[index],
    stepIndex: index,
    totalSteps: steps.length,
  }).map(event => event.kind);

describe('bad-character table', () => {
  it('keeps the last index of each character', () => {
    expect(lastOccurrencePure('ABCAB')).toEqual({ A: 3, B: 4, C: 2 });
  });

  it('shifts past a missing character and never by less than 1', () => {
    const last = lastOccurrencePure('ABA');
    expect(badCharacterShift(last, 'C', 2)).toBe(3);
    expect(badCharacterShift(last, 'B', 2)).toBe(1);
    expect(badCharacterShift(last, 'A', 0)).toBe(1);
  });
});

describe('boyerMoorePure', () => {
  it('finds overlapping matches', () => {
    expect(boyerMoorePure('AAAA', 'AA')).toEqual([0, 1, 2]);
    expect(boyerMoorePure('ABABABA', 'ABA')).toEqual([0, 2, 4]);
  });

  it('handles no match, equal strings and a pattern longer than the text', () => {
    expect(boyerMoorePure('ABCABC', 'CBA')).toEqual([]);
    expect(boyerMoorePure('ABC', 'ABC')).toEqual([0]);
    expect(boyerMoorePure('AB', 'ABC')).toEqual([]);
    expect(boyerMoorePure('ABC', '')).toEqual([]);
  });

  it('agrees with a naive scan on 300 random inputs', () => {
    const rng = makeRng(7);
    const pick = length =>
      Array.from({ length }, () => 'ABCD'[Math.floor(rng() * 4)]).join('');
    for (let run = 0; run < 300; run += 1) {
      const text = pick(1 + Math.floor(rng() * 24));
      const pattern = pick(1 + Math.floor(rng() * 5));
      expect(boyerMoorePure(text, pattern)).toEqual(naive(text, pattern));
    }
  });
});

describe('boyerMoore steps', () => {
  it('compares right to left and jumps past a missing character', () => {
    const steps = boyerMoore({ text: 'ACAB', pattern: 'AB' });
    expect(keysOf(steps)).toEqual([
      ALGORITHM_STEPS.BOYER_MOORE_START,
      ALGORITHM_STEPS.BOYER_MOORE_MISMATCH,
      ALGORITHM_STEPS.BOYER_MOORE_SHIFT_ABSENT,
      ALGORITHM_STEPS.BOYER_MOORE_MATCH,
      ALGORITHM_STEPS.BOYER_MOORE_MATCH,
      ALGORITHM_STEPS.BOYER_MOORE_FOUND,
      ALGORITHM_STEPS.BOYER_MOORE_DONE,
    ]);
    expect(steps[0].graphArtifacts.badges[0].text).toBe('last: A=0 B=1 C=-1');
    // The first comparison is the pattern's last character.
    expect(steps[1].strip.pointers).toEqual([
      { id: 'i', row: 'text', index: 1 },
      { id: 'j', row: 'pattern', index: 1 },
    ]);
    const shift = steps[2];
    expect(shift.strip.offset).toBe(2);
    expect(shift.strip.helper).toMatchObject({ label: 'last', align: 'text' });
    expect(shift.strip.helper.values[1]).toBe(-1);
    expect(shift.strip.helper.states[1]).toBe('dependency');
    expect(shift.description.params).toMatchObject({ c: 'C', shift: 2 });
    expect(steps[3].strip.pointers[0].index).toBe(3);
    expect(steps[4].strip.pointers[0].index).toBe(2);
  });

  it('lines the read character up with its last copy, or moves by 1', () => {
    const steps = boyerMoore({ text: 'AABA', pattern: 'BA' });
    expect(keysOf(steps)).toContain(ALGORITHM_STEPS.BOYER_MOORE_SHIFT_ONE);
    const shift = steps.find(
      step => keyOf(step) === ALGORITHM_STEPS.BOYER_MOORE_SHIFT
    );
    expect(shift.description.params).toMatchObject({
      c: 'B',
      k: 0,
      j: 1,
      shift: 1,
    });
    // The text 'B' now sits over the pattern's 'B'.
    expect(shift.strip.offset).toBe(2);
    expect(shift.strip.textStates[2]).toBe('dependency');
    expect(shift.strip.patternStates[0]).toBe('dependency');
  });

  it('reads the character after a match to keep going', () => {
    const steps = boyerMoore({ text: 'ABAB', pattern: 'AB' });
    const after = steps.find(
      step => keyOf(step) === ALGORITHM_STEPS.BOYER_MOORE_SHIFT_AFTER_FOUND
    );
    expect(after.description.params).toMatchObject({ c: 'A', k: 0, shift: 2 });
    expect(after.strip.offset).toBe(2);
    expect(steps.at(-1).description.params).toMatchObject({
      matches: '[0, 2]',
      count: 2,
    });
  });

  it('plays a cue for each kind of step', () => {
    const steps = boyerMoore({ text: 'ACAB', pattern: 'AB' });
    const kinds = steps.map((_, index) => soundOf(steps, index)[0]);
    expect(kinds).toEqual([
      undefined,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.PATTERN_SHIFT,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.TARGET_FOUND,
      SOUND_EVENT_KINDS.COMPLETE,
    ]);
  });

  it('shows the last look-up when the shift would pass the end of the text', () => {
    const steps = boyerMoore({ text: 'AAAAAA', pattern: 'AB' });
    const index = steps.length - 2;
    const stop = steps[index];
    expect(keyOf(stop)).toBe(ALGORITHM_STEPS.BOYER_MOORE_SHIFT_PAST_END);
    expect(keyOf(steps[index - 1])).toBe(ALGORITHM_STEPS.BOYER_MOORE_MISMATCH);
    expect(stop.description.params).toMatchObject({ c: 'A', k: 0, shift: 1 });
    // The pattern stays at the last window; only the table read lights up.
    expect(stop.strip.offset).toBe(4);
    expect(stop.strip.helper.values[5]).toBe(0);
    expect(stop.strip.helper.states[5]).toBe('dependency');
    expect(soundOf(steps, index)).toEqual([]);
  });

  it('ends on a not-found step when the pattern never occurs', () => {
    const steps = boyerMoore({ text: 'AAAAAA', pattern: 'AB' });
    const last = steps.at(-1);
    expect(keyOf(last)).toBe(ALGORITHM_STEPS.BOYER_MOORE_NOT_FOUND);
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
      const steps = boyerMoore({ text, pattern });
      const found = steps.filter(
        step => keyOf(step) === ALGORITHM_STEPS.BOYER_MOORE_FOUND
      );
      expect(found.map(step => step.description.params.index)).toEqual(
        boyerMoorePure(text, pattern)
      );
      for (const { strip } of steps) {
        expect(strip.offset).toBeGreaterThanOrEqual(0);
        if (pattern.length <= text.length) {
          expect(strip.offset + pattern.length).toBeLessThanOrEqual(
            text.length
          );
        }
      }
    }
  });

  it('jumps more than one place on most generated inputs', () => {
    const rng = makeRng(3);
    let bigJumps = 0;
    for (let run = 0; run < 40; run += 1) {
      const input = generateStringInput(
        { textLength: 18, patternLength: 4 },
        rng
      );
      const shifts = boyerMoore(input)
        .map(step => step.description.params.shift)
        .filter(Boolean);
      if (Math.max(0, ...shifts) >= 3) bigJumps += 1;
    }
    expect(bigJumps).toBeGreaterThan(30);
  });
});
