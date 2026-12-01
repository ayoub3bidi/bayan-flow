/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { zAlgorithm, zAlgorithmPure, zArrayPure } from './zAlgorithm.js';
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
    algorithmKey: 'zAlgorithm',
    step: steps[index],
    stepIndex: index,
    totalSteps: steps.length,
  }).map(event => event.kind);

describe('zArrayPure', () => {
  it('measures each prefix match', () => {
    expect(zArrayPure('aabxaab')).toEqual([0, 1, 0, 0, 3, 1, 0]);
    expect(zArrayPure('AAAA')).toEqual([0, 3, 2, 1]);
    expect(zArrayPure('')).toEqual([]);
  });
});

describe('zAlgorithmPure', () => {
  it('finds overlapping matches', () => {
    expect(zAlgorithmPure('AAAA', 'AA')).toEqual([0, 1, 2]);
    expect(zAlgorithmPure('ABABABA', 'ABA')).toEqual([0, 2, 4]);
  });

  it('handles no match, equal strings and a pattern longer than the text', () => {
    expect(zAlgorithmPure('ABCABC', 'CBA')).toEqual([]);
    expect(zAlgorithmPure('ABC', 'ABC')).toEqual([0]);
    expect(zAlgorithmPure('AB', 'ABC')).toEqual([]);
    expect(zAlgorithmPure('ABC', '')).toEqual([]);
  });

  it('agrees with a naive scan on 300 random inputs', () => {
    const rng = makeRng(7);
    const pick = length =>
      Array.from({ length }, () => 'ABCD'[Math.floor(rng() * 4)]).join('');
    for (let run = 0; run < 300; run += 1) {
      const text = pick(1 + Math.floor(rng() * 24));
      const pattern = pick(1 + Math.floor(rng() * 5));
      expect(zAlgorithmPure(text, pattern)).toEqual(naive(text, pattern));
    }
  });
});

describe('zAlgorithm steps', () => {
  it('compares outside the box, sets a box and copies inside it', () => {
    const steps = zAlgorithm({ text: 'AAB', pattern: 'AB' });
    expect(keysOf(steps)).toEqual([
      ALGORITHM_STEPS.Z_START,
      ALGORITHM_STEPS.Z_MISMATCH,
      ALGORITHM_STEPS.Z_SET,
      ALGORITHM_STEPS.Z_MISMATCH,
      ALGORITHM_STEPS.Z_SET,
      ALGORITHM_STEPS.Z_MATCH,
      ALGORITHM_STEPS.Z_MISMATCH,
      ALGORITHM_STEPS.Z_SET_BOX,
      ALGORITHM_STEPS.Z_MATCH,
      ALGORITHM_STEPS.Z_MATCH,
      ALGORITHM_STEPS.Z_FOUND,
      ALGORITHM_STEPS.Z_COPY,
      ALGORITHM_STEPS.Z_DONE,
    ]);
    const { strip } = steps[0];
    expect(strip.text).toEqual(['A', 'B', '$', 'A', 'A', 'B']);
    expect(strip.pattern).toEqual(['A', 'B', '$']);
    expect(strip.labels).toEqual({ text: 'S', pattern: 'P$' });
    expect(strip.helper).toMatchObject({ label: 'Z', align: 'text' });

    // The prefix slides under position i, and k points at the compared cell.
    const compare = steps[6];
    expect(compare.strip.offset).toBe(3);
    expect(compare.description.params).toMatchObject({ p: 4, k: 1 });
    expect(compare.strip.textStates[4]).toBe('mismatch');
    expect(compare.strip.patternStates[1]).toBe('mismatch');

    const found = steps[10];
    expect(found.description.params).toMatchObject({ index: 1, end: 2 });
    expect(found.strip.helper.values[4]).toBe(2);
    expect(found.strip.textStates.slice(4, 6)).toEqual(['found', 'found']);

    // i = 5 sits in the box [4, 5]; Z[1] = 0 is copied.
    const copy = steps[11];
    expect(copy.description.params).toMatchObject({ i: 5, L: 4, R: 5, k: 1 });
    expect(copy.strip.helper.states[1]).toBe('dependency');
    expect(copy.strip.helper.states[5]).toBe('dependency');
    // Pointers on the same cell share a label; i stays first for the window.
    expect(copy.strip.pointers).toEqual([
      { id: 'i,R', row: 'text', index: 5 },
      { id: 'L', row: 'text', index: 4 },
    ]);
    expect(copy.graphArtifacts.badges[0].text).toBe('Z-box = [4, 5]');
  });

  it('extends past the box when the copied value reaches its edge', () => {
    const steps = zAlgorithm({ text: 'AAA', pattern: 'AA' });
    const extend = steps.find(step => keyOf(step) === ALGORITHM_STEPS.Z_EXTEND);
    expect(extend.description.params).toMatchObject({
      i: 4,
      L: 3,
      R: 4,
      k: 1,
      v: 1,
      room: 1,
      next: 5,
    });
    expect(extend.strip.patternStates[0]).toBe('match');
    expect(steps.at(-1).description.params).toMatchObject({
      matches: '[0, 1]',
      count: 2,
    });
    expect(steps.at(-1).strip.helper.values).toEqual([null, 1, 0, 2, 2, 1]);
  });

  it('plays a cue for each kind of step', () => {
    const steps = zAlgorithm({ text: 'AAB', pattern: 'AB' });
    const kinds = steps.map((_, index) => soundOf(steps, index)[0]);
    expect(kinds).toEqual([
      undefined,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.MATRIX_UPDATE,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.MATRIX_UPDATE,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.MATRIX_UPDATE,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.COMPARE,
      SOUND_EVENT_KINDS.TARGET_FOUND,
      SOUND_EVENT_KINDS.PATTERN_SHIFT,
      SOUND_EVENT_KINDS.COMPLETE,
    ]);
  });

  it('ends on a not-found step when the pattern never occurs', () => {
    const steps = zAlgorithm({ text: 'AAAAAA', pattern: 'AB' });
    const last = steps.at(-1);
    expect(keyOf(last)).toBe(ALGORITHM_STEPS.Z_NOT_FOUND);
    expect(last.strip.textStates.every(s => s === 'dim')).toBe(true);
    expect(soundOf(steps, steps.length - 1)).toEqual([
      SOUND_EVENT_KINDS.NO_RESULT,
    ]);
  });

  it('agrees with the pure search and the Z array on random inputs', () => {
    const rng = makeRng(11);
    for (let run = 0; run < 50; run += 1) {
      const pick = length =>
        Array.from({ length }, () => 'ABC'[Math.floor(rng() * 3)]).join('');
      const text = pick(6 + Math.floor(rng() * 18));
      const pattern = pick(2 + Math.floor(rng() * 4));
      const steps = zAlgorithm({ text, pattern });
      const found = steps.filter(
        step => keyOf(step) === ALGORITHM_STEPS.Z_FOUND
      );
      expect(found.map(step => step.description.params.index)).toEqual(
        zAlgorithmPure(text, pattern)
      );
      const S = `${pattern}$${text}`;
      expect(steps.at(-1).strip.helper.values.slice(1)).toEqual(
        zArrayPure(S).slice(1)
      );
      for (const { strip } of steps) {
        expect(strip.offset).toBeGreaterThanOrEqual(0);
        expect(strip.offset).toBeLessThan(S.length);
      }
    }
  });

  it('copies values from the Z-box on most generated inputs', () => {
    const rng = makeRng(3);
    let copies = 0;
    for (let run = 0; run < 40; run += 1) {
      const input = generateStringInput(
        { textLength: 18, patternLength: 4 },
        rng
      );
      const steps = zAlgorithm(input);
      if (keysOf(steps).includes(ALGORITHM_STEPS.Z_COPY)) copies += 1;
      // Fits comfortably within a video export.
      expect(steps.length).toBeLessThan(120);
    }
    expect(copies).toBeGreaterThan(30);
  });
});
