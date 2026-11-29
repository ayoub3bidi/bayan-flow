/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  KNAPSACK_BY_SIZE,
  createKnapsackInput,
  knapsack,
  knapsackPure,
} from './knapsack.js';
import { createDynamicProgrammingInput } from './index.js';
import {
  SOUND_EVENT_KINDS,
  getSoundEventsForStep,
} from '../../utils/soundEvents.js';
import { ALGORITHM_TYPES } from '../../constants/index.js';

const states = (step, state) =>
  step.matrix.cellStates.flatMap((row, i) =>
    row.flatMap((s, j) => (s === state ? [[i, j]] : []))
  );

/** Best value by trying every subset (fine for ≤ 6 items). */
function bruteForce(weights, values, capacity) {
  let best = 0;
  for (let mask = 0; mask < 1 << weights.length; mask += 1) {
    let weight = 0;
    let value = 0;
    weights.forEach((wt, i) => {
      if (mask & (1 << i)) {
        weight += wt;
        value += values[i];
      }
    });
    if (weight <= capacity) best = Math.max(best, value);
  }
  return best;
}

describe('knapsackPure', () => {
  it.each([
    [[1, 3, 4, 5], [1, 4, 5, 7], 7, 9, [2, 3]],
    [[6, 7, 8], [5, 6, 7], 5, 0, []],
    [[1, 2, 3], [4, 5, 6], 10, 15, [1, 2, 3]],
    [[1, 2], [3, 4], 0, 0, []],
    [[1, 3, 4], [15, 20, 30], 4, 35, [1, 2]],
    [[], [], 5, 0, []],
  ])('w=%j v=%j W=%i → %i', (weights, values, capacity, best, chosen) => {
    const result = knapsackPure(weights, values, capacity);
    expect(result.best).toBe(best);
    expect(result.chosen).toEqual(chosen);
  });

  it('matches brute force and picks items that fit and add up', () => {
    let s = 7;
    const rng = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let run = 0; run < 50; run += 1) {
      const { weights, values, capacity } = createKnapsackInput('large', rng);
      const { best, chosen } = knapsackPure(weights, values, capacity);
      expect(best).toBe(bruteForce(weights, values, capacity));
      const pick = list => chosen.reduce((sum, i) => sum + list[i - 1], 0);
      expect(pick(weights)).toBeLessThanOrEqual(capacity);
      expect(pick(values)).toBe(best);
    }
  });
});

describe('knapsack steps', () => {
  const input = { weights: [1, 3, 4, 5], values: [1, 4, 5, 7], capacity: 7 };
  const steps = knapsack(input);
  const { table } = knapsackPure(input.weights, input.values, input.capacity);

  it('puts items on the rows, capacities on the columns, and seeds zeros', () => {
    expect(steps[0].matrix.rowLabels).toEqual(['∅', '1', '2', '3', '4']);
    expect(steps[0].matrix.columnLabels).toHaveLength(8);
    expect(steps[0].matrix.cornerLabel).toBe('i \\ w');
    const base = steps[1].matrix.cells;
    expect(base[0]).toEqual(Array(8).fill('0'));
    expect(base.map(row => row[0])).toEqual(Array(5).fill('0'));
  });

  it('keeps cellStates the same shape as cells on every step', () => {
    for (const { matrix } of steps) {
      expect(matrix.cells).toHaveLength(5);
      expect(matrix.cellStates).toHaveLength(5);
      matrix.cellStates.forEach(row => expect(row).toHaveLength(8));
    }
  });

  it('reads only the cell above when the item does not fit, skip and take otherwise', () => {
    const readAt = (i, w) =>
      steps.find(
        step =>
          step.matrix.cellStates[i][w] === 'current' &&
          states(step, 'dependency').length > 0
      );
    // Item 2 weighs 3: at w = 2 it doesn't fit, at w = 5 it does (take reads w − 3 = 2).
    expect(states(readAt(2, 2), 'dependency')).toEqual([[1, 2]]);
    expect(states(readAt(2, 5), 'dependency')).toEqual([
      [1, 2],
      [1, 5],
    ]);
  });

  it('names the source cell when a write copies the cell above', () => {
    // Item 2 weighs 3, so at w = 1 it doesn't fit and dp[2][1] copies dp[1][1].
    const copy = steps.find(
      s =>
        s.description.key === 'algorithmSteps.knapsackWrite' &&
        s.description.params.i === 2 &&
        s.description.params.w === 1
    );
    expect(copy.description.params.formula).toBe('dp[1][1]');
  });

  it('fills the same table as knapsackPure', () => {
    const filled = steps.findLast(step => states(step, 'updated').length > 0);
    expect(filled.matrix.cells).toEqual(table.map(row => row.map(String)));
  });

  it('ends on a corner-to-row-0 path with the best value and items', () => {
    const last = steps.at(-1);
    const path = states(last, 'path');
    // Items 3 then 2 taken: (4,7) → (3,7) → (2,3) → (1,0) → (0,0).
    expect(path).toEqual([
      [0, 0],
      [1, 0],
      [2, 3],
      [3, 7],
      [4, 7],
    ]);
    const badges = last.graphArtifacts.badges.map(badge => badge.text);
    expect(badges).toEqual([
      'w = [1, 3, 4, 5]',
      'v = [1, 4, 5, 7]',
      'W = 7',
      'best = 9',
      'items = {2, 3}',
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

  it('handles no items and nothing that fits', () => {
    expect(
      knapsack({ weights: [], values: [], capacity: 3 })
        .at(-1)
        .graphArtifacts.badges.at(-1).text
    ).toBe('items = {}');
    const last = knapsack({ weights: [9], values: [4], capacity: 3 }).at(-1);
    expect(last.graphArtifacts.badges.at(-2).text).toBe('best = 0');
  });
});

describe('knapsack input', () => {
  it.each(Object.entries(KNAPSACK_BY_SIZE))(
    '%s preset stays within the readable limits',
    (preset, { items, capacity }) => {
      const input = createDynamicProgrammingInput('knapsack', preset);
      expect(input.capacity).toBe(capacity);
      expect(input.weights).toHaveLength(items);
      expect(input.values).toHaveLength(items);
      expect(items).toBeLessThanOrEqual(6);
      expect(capacity).toBeLessThanOrEqual(10);
      input.weights.forEach(w => {
        expect(w).toBeGreaterThanOrEqual(1);
        expect(w).toBeLessThanOrEqual(Math.ceil(capacity / 2) + 1);
      });
      input.values.forEach(v => {
        expect(v).toBeGreaterThanOrEqual(1);
        expect(v).toBeLessThanOrEqual(9);
      });
    }
  );

  it('is deterministic for a given rng', () => {
    const seeded = () => {
      let s = 3;
      return () => (s = (s * 9301 + 49297) % 233280) / 233280;
    };
    expect(createKnapsackInput('medium', seeded())).toEqual(
      createKnapsackInput('medium', seeded())
    );
  });
});
