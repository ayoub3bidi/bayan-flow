/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { fibonacci, fibonacciPure } from './fibonacci.js';
import { createDynamicProgrammingInput } from './index.js';

describe('fibonacciPure', () => {
  it('returns the table F(0..n)', () => {
    expect(fibonacciPure(0)).toEqual([0]);
    expect(fibonacciPure(1)).toEqual([0, 1]);
    expect(fibonacciPure(9)).toEqual([0, 1, 1, 2, 3, 5, 8, 13, 21, 34]);
  });
});

describe('fibonacci steps', () => {
  const steps = fibonacci({ n: 6 });
  const row = step => step.matrix.cellStates[0];

  it('fills a 1 × (n + 1) table in 2n + 2 steps', () => {
    expect(steps).toHaveLength(14);
    expect(steps[0].matrix.columnLabels).toEqual([
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
    ]);
    expect(steps[0].matrix.cells[0].every(cell => cell === '')).toBe(true);
  });

  it('reads the two previous cells, then writes the current one', () => {
    const read = steps[3];
    expect(row(read).slice(0, 3)).toEqual([
      'dependency',
      'dependency',
      'current',
    ]);
    expect(read.matrix.cells[0][2]).toBe('');

    const write = steps[4];
    expect(row(write)[2]).toBe('updated');
    expect(write.matrix.cells[0][2]).toBe('1');
  });

  it('ends on the answer with its badge', () => {
    const last = steps.at(-1);
    expect(row(last)[6]).toBe('path');
    expect(last.matrix.cells[0]).toEqual(['0', '1', '1', '2', '3', '5', '8']);
    expect(last.graphArtifacts.badges.map(b => b.text)).toContain('F(6) = 8');
  });

  it('handles n = 0 and n = 1', () => {
    expect(fibonacci({ n: 0 }).at(-1).matrix.cells[0]).toEqual(['0']);
    expect(fibonacci({ n: 1 }).at(-1).matrix.cells[0]).toEqual(['0', '1']);
  });
});

describe('createDynamicProgrammingInput', () => {
  it('maps size presets to readable table widths', () => {
    expect(createDynamicProgrammingInput('fibonacci', 'small')).toEqual({
      n: 6,
    });
    expect(createDynamicProgrammingInput('fibonacci', 'large')).toEqual({
      n: 12,
    });
    expect(createDynamicProgrammingInput('fibonacci', 'bogus')).toEqual({
      n: 9,
    });
  });
});
