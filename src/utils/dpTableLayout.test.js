/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { fibonacci } from '../algorithms/dynamicProgramming/fibonacci.js';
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
});
