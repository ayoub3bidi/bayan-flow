/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  editDistance,
  editDistancePure,
  formatEditOp,
} from './editDistance.js';
import { createLcsInput } from './lcs.js';
import { createDynamicProgrammingInput } from './index.js';
import {
  SOUND_EVENT_KINDS,
  getSoundEventsForStep,
} from '../../utils/soundEvents.js';
import { ALGORITHM_TYPES } from '../../constants/index.js';

/** Applies an edit script to a and returns the resulting string. */
function applyScript(a, b, script) {
  return script
    .filter(({ op }) => op !== 'del')
    .map(({ op, i, j }) => (op === 'keep' ? a[i - 1] : b[j - 1]))
    .join('');
}

const states = (step, state) =>
  step.matrix.cellStates.flatMap((row, i) =>
    row.flatMap((s, j) => (s === state ? [[i, j]] : []))
  );

describe('editDistancePure', () => {
  it.each([
    ['kitten', 'sitting', 3],
    ['flaw', 'lawn', 2],
    ['intention', 'execution', 5],
    ['ABCD', 'ABCD', 0],
    ['', 'abc', 3],
    ['abc', '', 3],
    ['', '', 0],
  ])('%j → %j = %i', (a, b, expected) => {
    const { distance, script } = editDistancePure(a, b);
    expect(distance).toBe(expected);
    // The script has exactly `distance` edits and really turns a into b.
    expect(script.filter(({ op }) => op !== 'keep')).toHaveLength(expected);
    expect(applyScript(a, b, script)).toBe(b);
  });

  it('builds the table with base row 0..n and base column 0..m', () => {
    expect(editDistancePure('AB', 'BA').table).toEqual([
      [0, 1, 2],
      [1, 1, 1],
      [2, 1, 2],
    ]);
  });

  it('formats the script compactly', () => {
    const { script } = editDistancePure('kitten', 'sitting');
    expect(script.map(e => formatEditOp(e, 'kitten', 'sitting'))).toEqual([
      'k→s',
      'i',
      't',
      't',
      'e→i',
      'n',
      '+g',
    ]);
  });
});

describe('editDistance steps', () => {
  const a = 'ABCAB';
  const b = 'BACB';
  const steps = editDistance({ a, b });
  const { table, distance } = editDistancePure(a, b);

  it('puts both strings on the axes and seeds the base row and column', () => {
    expect(steps[0].matrix.rowLabels).toEqual(['ε', ...a]);
    expect(steps[0].matrix.columnLabels).toEqual(['ε', ...b]);
    expect(steps[0].matrix.cornerLabel).toBe('a \\ b');
    const base = steps[1].matrix.cells;
    expect(base[0]).toEqual(['0', '1', '2', '3', '4']);
    expect(base.map(row => row[0])).toEqual(['0', '1', '2', '3', '4', '5']);
  });

  it('keeps cellStates the same shape as cells on every step', () => {
    for (const { matrix } of steps) {
      expect(matrix.cells).toHaveLength(a.length + 1);
      expect(matrix.cellStates).toHaveLength(a.length + 1);
      matrix.cellStates.forEach(row => expect(row).toHaveLength(b.length + 1));
    }
  });

  it('reads the diagonal on a match and all three neighbours otherwise', () => {
    const readAt = (i, j) =>
      steps.find(
        step =>
          step.matrix.cellStates[i][j] === 'current' &&
          states(step, 'dependency').length > 0
      );
    // (1, 2): 'A' = 'A' → diagonal only. (1, 1): 'A' ≠ 'B' → all three.
    expect(states(readAt(1, 2), 'dependency')).toEqual([[0, 1]]);
    expect(states(readAt(1, 1), 'dependency')).toEqual([
      [0, 0],
      [0, 1],
      [1, 0],
    ]);
  });

  it('names the diagonal cell when a match copies it', () => {
    const copy = steps.find(
      s =>
        s.description.key === 'algorithmSteps.editDistanceWrite' &&
        s.description.params.i === 1 &&
        s.description.params.j === 2
    );
    expect(copy.description.params.formula).toBe('dp[0][1]');
  });

  it('fills the same table as editDistancePure', () => {
    const filled = steps.findLast(step => states(step, 'updated').length > 0);
    expect(filled.matrix.cells).toEqual(table.map(row => row.map(String)));
  });

  it('ends on a corner-to-origin path with the distance and script badges', () => {
    const last = steps.at(-1);
    const path = states(last, 'path');
    expect(path).toContainEqual([a.length, b.length]);
    expect(path).toContainEqual([0, 0]);
    const [, , result, script] = last.graphArtifacts.badges;
    expect(result.text).toBe(`distance = ${distance}`);
    expect(script.text).not.toMatch(/…/);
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

  it('handles an empty string without a script badge', () => {
    const last = editDistance({ a: '', b: '' }).at(-1);
    expect(last.graphArtifacts.badges.map(badge => badge.id)).toEqual([
      'a',
      'b',
      'result',
    ]);
  });
});

describe('edit distance input', () => {
  it('reuses the LCS strings for each preset', () => {
    let s = 0;
    const rng = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const first = createDynamicProgrammingInput('editDistance', 'large', rng);
    s = 0;
    expect(first).toEqual(createLcsInput('large', rng));
  });
});
