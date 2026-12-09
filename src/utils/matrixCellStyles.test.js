/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { getMatrixCellStyle } from './matrixCellStyles.js';

describe('getMatrixCellStyle', () => {
  it('gives DP dependency and path cells their own colours', () => {
    const fills = [
      'current',
      'updated',
      'considering',
      'dependency',
      'path',
    ].map(state => getMatrixCellStyle(state).fill);
    expect(new Set(fills).size).toBe(5);
  });

  it('falls back to the theme background for unknown states', () => {
    expect(getMatrixCellStyle('default').fill).toBe('var(--color-bg)');
  });
});
