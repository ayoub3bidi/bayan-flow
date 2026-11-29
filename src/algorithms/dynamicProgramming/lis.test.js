/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { LIS_N_BY_SIZE, createLisInput, lis, lisPure } from './lis.js';
import { createDynamicProgrammingInput } from './index.js';
import {
  SOUND_EVENT_KINDS,
  getSoundEventsForStep,
} from '../../utils/soundEvents.js';
import { ALGORITHM_TYPES } from '../../constants/index.js';

const columns = (step, state) =>
  step.matrix.cellStates[1].flatMap((s, i) => (s === state ? [i] : []));

/** LIS length by trying every subset (fine for ≤ 12 values). */
function bruteForce(nums) {
  let best = 0;
  for (let mask = 0; mask < 1 << nums.length; mask += 1) {
    const picked = nums.filter((_, i) => mask & (1 << i));
    if (picked.every((v, k) => k === 0 || picked[k - 1] < v)) {
      best = Math.max(best, picked.length);
    }
  }
  return best;
}

/** True when `sub` is strictly increasing and appears in order inside `nums`. */
function isIncreasingSubsequence(sub, nums) {
  let k = 0;
  for (const v of nums) if (v === sub[k]) k += 1;
  return k === sub.length && sub.every((v, i) => i === 0 || sub[i - 1] < v);
}

describe('lisPure', () => {
  it.each([
    [[10, 9, 2, 5, 3, 7, 101, 18], 4],
    [[5, 4, 3, 2, 1], 1],
    [[7, 7, 7, 7], 1],
    [[1, 2, 3, 4, 5, 6], 6],
    [[], 0],
  ])('%j → %i', (nums, expected) => {
    const { length, subsequence } = lisPure(nums);
    expect(length).toBe(expected);
    expect(isIncreasingSubsequence(subsequence, nums)).toBe(true);
  });

  it('matches brute force on random inputs', () => {
    let s = 11;
    const rng = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let run = 0; run < 50; run += 1) {
      const { nums } = createLisInput('large', rng);
      const { length, subsequence } = lisPure(nums);
      expect(length).toBe(bruteForce(nums));
      expect(subsequence).toHaveLength(length);
      expect(isIncreasingSubsequence(subsequence, nums)).toBe(true);
    }
  });
});

describe('lis steps', () => {
  const nums = [10, 9, 2, 5, 3, 7, 101, 18];
  const steps = lis({ nums });
  const { dp } = lisPure(nums);

  it('puts the array above the dp row and seeds every dp[i] with 1', () => {
    expect(steps[0].matrix.rowLabels).toEqual(['a[i]', 'dp[i]']);
    expect(steps[0].matrix.columnLabels).toHaveLength(nums.length);
    expect(steps[0].matrix.cells[0]).toEqual(nums.map(String));
    expect(steps[0].matrix.cells[1].every(cell => cell === '')).toBe(true);
    expect(steps[1].matrix.cells[1]).toEqual(Array(nums.length).fill('1'));
  });

  it('highlights the same columns in both rows on every step', () => {
    for (const { matrix } of steps) {
      expect(matrix.cellStates[0]).toEqual(matrix.cellStates[1]);
      expect(matrix.cellStates[1]).toHaveLength(nums.length);
    }
  });

  it('compares every pair j < i once', () => {
    const compares = steps.filter(
      step =>
        columns(step, 'current').length === 1 &&
        columns(step, 'dependency').length === 1 &&
        columns(step, 'updated').length === 0
    );
    expect(compares).toHaveLength((nums.length * (nums.length - 1)) / 2);
  });

  it('fills the same dp row as lisPure', () => {
    expect(steps.at(-1).matrix.cells[1]).toEqual(dp.map(String));
  });

  it('ends on the chosen columns with the length and subsequence badges', () => {
    const last = steps.at(-1);
    const chosen = columns(last, 'path');
    expect(chosen).toHaveLength(4);
    const picked = chosen.map(i => nums[i]);
    expect(isIncreasingSubsequence(picked, nums)).toBe(true);
    expect(last.graphArtifacts.badges.map(badge => badge.text)).toEqual([
      'a = [10, 9, 2, 5, 3, 7, 101, 18]',
      'length = 4',
      `LIS = [${picked.join(', ')}]`,
    ]);
  });

  it('plays a consider sound while backtracking and completes at the end', () => {
    const sound = index =>
      getSoundEventsForStep({
        algorithmType: ALGORITHM_TYPES.DYNAMIC_PROGRAMMING,
        step: steps[index],
        stepIndex: index,
        totalSteps: steps.length,
      }).map(event => event.kind);
    expect(sound(steps.length - 2)).toEqual([
      SOUND_EVENT_KINDS.MATRIX_CONSIDER,
    ]);
    expect(sound(steps.length - 1)).toEqual([SOUND_EVENT_KINDS.COMPLETE]);
  });

  it('handles an empty array', () => {
    const last = lis({ nums: [] }).at(-1);
    expect(last.graphArtifacts.badges.at(-1).text).toBe('length = 0');
  });
});

describe('lis input', () => {
  it.each(Object.entries(LIS_N_BY_SIZE))(
    '%s preset has %i values in 1..20',
    (preset, n) => {
      const { nums } = createDynamicProgrammingInput('lis', preset);
      expect(n).toBeLessThanOrEqual(12);
      expect(nums).toHaveLength(n);
      nums.forEach(v => {
        expect(v).toBeGreaterThanOrEqual(1);
        expect(v).toBeLessThanOrEqual(20);
      });
    }
  );

  it('is deterministic for a given rng', () => {
    const seeded = () => {
      let s = 5;
      return () => (s = (s * 9301 + 49297) % 233280) / 233280;
    };
    expect(createLisInput('large', seeded())).toEqual(
      createLisInput('large', seeded())
    );
  });
});
