/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi } from 'vitest';
import * as constants from './index.js';

// src/test/setup.js mocks constants with an empty COMPLEXITY_FUNCTIONS.
vi.unmock('./index.js');

const { COMPLEXITY_FUNCTIONS } = constants;

const averages = Object.entries(constants)
  .filter(([name]) => name.endsWith('_COMPLEXITY'))
  .flatMap(([name, table]) =>
    Object.entries(table).map(([algorithm, { timeComplexity }]) => [
      `${name}.${algorithm}`,
      timeComplexity.average,
    ])
  );

describe('COMPLEXITY_FUNCTIONS', () => {
  it('covers every complexity table', () => {
    expect(averages.length).toBeGreaterThanOrEqual(56);
  });

  // ComplexityPanel and ComplexityScene both chart the average case; a missing
  // key silently falls back to a curve that does not match the label.
  it.each(averages)('charts %s (%s)', (_, label) => {
    const func = COMPLEXITY_FUNCTIONS[label];
    expect(func).toBeTypeOf('function');
    for (let n = 1; n <= 1001; n += 20) {
      const value = func(n);
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });
});
