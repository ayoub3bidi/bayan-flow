/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { fibonacci } from '../algorithms/dynamicProgramming/fibonacci.js';
import { lis } from '../algorithms/dynamicProgramming/lis.js';
import { wrapTableRow } from './dpTableLayout.js';

describe('wrapTableRow', () => {
  it('splits a 13-cell row into two index/value row pairs', () => {
    const { matrix } = fibonacci({ n: 12 }).at(-1);
    const wrapped = wrapTableRow(matrix);

    expect(wrapped.rowLabels).toEqual(['i', 'F(i)', 'i', 'F(i)']);
    expect(wrapped.cells[0]).toEqual(['0', '1', '2', '3', '4', '5', '6']);
    expect(wrapped.cells[2]).toEqual(['7', '8', '9', '10', '11', '12', '']);
    expect(wrapped.cells[3].slice(-2)).toEqual(['144', '']);
    expect(wrapped.cellStates[3].slice(-2)).toEqual(['path', 'label']);
    expect(wrapped.cellStates[0].every(state => state === 'label')).toBe(true);
  });

  it('keeps both rows of the LIS strip under each index row', () => {
    const { matrix } = lis({ nums: [3, 1, 4, 1, 5, 9, 2, 6, 5] }).at(-1);
    const wrapped = wrapTableRow(matrix);

    expect(wrapped.rowLabels).toEqual([
      'i',
      'a[i]',
      'dp[i]',
      'i',
      'a[i]',
      'dp[i]',
    ]);
    expect(wrapped.cells[1]).toEqual(['3', '1', '4', '1', '5', '9', '2']);
    expect(wrapped.cells[4]).toEqual(['6', '5', '', '', '', '', '']);
    expect(wrapped.cellStates[1]).toEqual(wrapped.cellStates[2]);
    expect(wrapped.cellStates[5].slice(-1)).toEqual(['label']);
  });
});
