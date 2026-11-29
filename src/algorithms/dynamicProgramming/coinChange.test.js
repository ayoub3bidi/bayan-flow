/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  COIN_CHANGE_BY_SIZE,
  coinChange,
  coinChangePure,
  createCoinChangeInput,
} from './coinChange.js';
import { createDynamicProgrammingInput } from './index.js';

/** Deterministic rng (mulberry32). */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('coinChangePure', () => {
  it('beats greedy and marks unreachable amounts as Infinity', () => {
    expect(coinChangePure([1, 3, 4], 6)).toEqual([0, 1, 2, 1, 1, 2, 2]);
    expect(coinChangePure([2], 3)).toEqual([0, Infinity, 1, Infinity]);
    expect(coinChangePure([1, 2, 5], 11)[11]).toBe(3);
    expect(coinChangePure([5], 0)).toEqual([0]);
  });
});

describe('coinChange steps', () => {
  const steps = coinChange({ coins: [2, 3], amount: 4 });
  const row = step => step.matrix.cellStates[0];
  const cells = step => step.matrix.cells[0];

  it('starts empty, then writes the base case', () => {
    expect(steps[0].matrix.columnLabels).toEqual(['0', '1', '2', '3', '4']);
    expect(cells(steps[0]).every(cell => cell === '')).toBe(true);
    expect(row(steps[1])[0]).toBe('updated');
    expect(cells(steps[1])[0]).toBe('0');
  });

  it('writes ∞ straight away when no coin fits', () => {
    // a = 1: no read step, coins 2 and 3 are too big.
    expect(row(steps[2])[1]).toBe('updated');
    expect(cells(steps[2])[1]).toBe('∞');
  });

  it('reads dp[a − c] for every coin that fits, then writes the minimum', () => {
    // a = 4 reads dp[2] (coin 2) and dp[1] (coin 3).
    const read = steps.at(-3);
    expect(row(read)).toEqual([
      'default',
      'dependency',
      'dependency',
      'default',
      'current',
    ]);
    expect(cells(read)[4]).toBe('');
    const write = steps.at(-2);
    expect(row(write)[4]).toBe('updated');
    expect(cells(write)[4]).toBe('2');
  });

  it('ends on the answer with its badges', () => {
    const last = steps.at(-1);
    expect(row(last)[4]).toBe('path');
    expect(cells(last)).toEqual(['0', '∞', '1', '1', '2']);
    expect(last.graphArtifacts.badges.map(b => b.text)).toEqual([
      'coins = {2, 3}',
      'amount = 4',
      'dp[4] = 2',
    ]);
  });

  it('ends with ∞ when the amount cannot be made', () => {
    const last = coinChange({ coins: [2], amount: 3 }).at(-1);
    expect(last.matrix.cells[0][3]).toBe('∞');
    expect(last.graphArtifacts.badges.at(-1).text).toBe('dp[3] = ∞');
  });
});

describe('createCoinChangeInput', () => {
  it.each(Object.keys(COIN_CHANGE_BY_SIZE))(
    '%s: distinct sorted coins, always reachable',
    preset => {
      const { amount, coinCount } = COIN_CHANGE_BY_SIZE[preset];
      for (let seed = 1; seed <= 200; seed += 1) {
        const input = createCoinChangeInput(preset, seeded(seed));
        expect(input.amount).toBe(amount);
        expect(input.coins).toHaveLength(coinCount);
        expect(new Set(input.coins).size).toBe(coinCount);
        expect(input.coins).toEqual([...input.coins].sort((a, b) => a - b));
        expect(
          Number.isFinite(coinChangePure(input.coins, amount)[amount])
        ).toBe(true);
      }
    }
  );

  it('is deterministic for a given rng and routed by algorithm key', () => {
    expect(createCoinChangeInput('large', seeded(7))).toEqual(
      createCoinChangeInput('large', seeded(7))
    );
    expect(
      createDynamicProgrammingInput('coinChange', 'small', seeded(7))
    ).toEqual(createCoinChangeInput('small', seeded(7)));
    expect(createDynamicProgrammingInput('fibonacci', 'small')).toEqual({
      n: 6,
    });
  });
});
