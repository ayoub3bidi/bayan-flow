/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { LCS_BY_SIZE, createLcsInput, lcs, lcsPure } from './lcs.js';
import { createDynamicProgrammingInput } from './index.js';
import {
  SOUND_EVENT_KINDS,
  getSoundEventsForStep,
} from '../../utils/soundEvents.js';
import { ALGORITHM_TYPES } from '../../constants/index.js';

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

describe('lcsPure', () => {
  it('finds a longest common subsequence', () => {
    expect(lcsPure('ABCBDAB', 'BDCABA').subsequence).toBe('BCBA');
    expect(lcsPure('AGGTAB', 'GXTXAYB').subsequence).toBe('GTAB');
    expect(lcsPure('ABCD', 'ABCD').subsequence).toBe('ABCD');
  });

  it('returns "" when nothing is shared or a string is empty', () => {
    expect(lcsPure('ABC', 'DEF').subsequence).toBe('');
    expect(lcsPure('', 'ABC')).toEqual({
      table: [[0, 0, 0, 0]],
      subsequence: '',
    });
  });

  it('builds the (m + 1) × (n + 1) length table', () => {
    const { table } = lcsPure('AB', 'BA');
    expect(table).toEqual([
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
    ]);
  });
});

describe('lcs steps', () => {
  const a = 'ABCBDAB';
  const b = 'BDCABA';
  const steps = lcs({ a, b });
  const { table, subsequence } = lcsPure(a, b);

  it('puts both strings on the axes with a corner label', () => {
    const { matrix } = steps[0];
    expect(matrix.rowLabels).toEqual(['ε', ...a]);
    expect(matrix.columnLabels).toEqual(['ε', ...b]);
    expect(matrix.cornerLabel).toBe('a \\ b');
  });

  it('keeps cellStates the same shape as cells on every step', () => {
    for (const { matrix } of steps) {
      expect(matrix.cells).toHaveLength(a.length + 1);
      expect(matrix.cellStates).toHaveLength(a.length + 1);
      matrix.cells.forEach((row, i) => {
        expect(row).toHaveLength(b.length + 1);
        expect(matrix.cellStates[i]).toHaveLength(b.length + 1);
      });
    }
  });

  it('reads the diagonal on a match and top + left otherwise', () => {
    // (1, 4): 'A' = 'A' → diagonal. (1, 1): 'A' ≠ 'B' → top and left.
    const reads = steps.filter(step =>
      step.matrix.cellStates.some(row => row.includes('dependency'))
    );
    const readAt = (i, j) =>
      reads.find(step => step.matrix.cellStates[i][j] === 'current');
    const deps = step =>
      step.matrix.cellStates.flatMap((row, i) =>
        row.flatMap((s, j) => (s === 'dependency' ? [[i, j]] : []))
      );
    expect(deps(readAt(1, 4))).toEqual([[0, 3]]);
    expect(deps(readAt(1, 1))).toEqual([
      [0, 1],
      [1, 0],
    ]);
  });

  it('fills the same table as lcsPure', () => {
    const filled = steps.findLast(step =>
      step.matrix.cellStates.some(row => row.includes('updated'))
    );
    expect(filled.matrix.cells).toEqual(table.map(row => row.map(String)));
  });

  it('ends on the backtracked path and the result badge', () => {
    const last = steps.at(-1);
    const path = last.matrix.cellStates.flatMap((row, i) =>
      row.flatMap((s, j) => (s === 'path' ? [[i, j]] : []))
    );
    expect(last.matrix.cellStates[a.length][b.length]).toBe('path');
    expect(path.some(([i, j]) => i === 0 || j === 0)).toBe(true);
    expect(last.graphArtifacts.badges.map(badge => badge.text)).toEqual([
      `a = "${a}"`,
      `b = "${b}"`,
      `LCS = "${subsequence}" (length ${subsequence.length})`,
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
});

describe('createLcsInput', () => {
  it.each(Object.keys(LCS_BY_SIZE))(
    '%s: strings of the preset lengths',
    preset => {
      const { m, n } = LCS_BY_SIZE[preset];
      for (let seed = 1; seed <= 50; seed += 1) {
        const { a, b } = createLcsInput(preset, seeded(seed));
        expect(a).toMatch(new RegExp(`^[ABCD]{${m}}$`));
        expect(b).toMatch(new RegExp(`^[ABCD]{${n}}$`));
      }
    }
  );

  it('is deterministic for a given rng and routed by algorithm key', () => {
    expect(createLcsInput('large', seeded(7))).toEqual(
      createLcsInput('large', seeded(7))
    );
    expect(createDynamicProgrammingInput('lcs', 'small', seeded(7))).toEqual(
      createLcsInput('small', seeded(7))
    );
  });
});
