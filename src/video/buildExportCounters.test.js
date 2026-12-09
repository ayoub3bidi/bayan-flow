/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect } from 'vitest';
import { buildExportCounters } from './buildExportCounters.js';
import { bubbleSort } from '../algorithms/sorting/bubbleSort.js';
import { ALGORITHM_TYPES, ELEMENT_STATES } from '../constants/index.js';

describe('buildExportCounters', () => {
  it('counts every comparison and swap of a bubble sort run', () => {
    const steps = bubbleSort([4, 3, 2, 1]);
    const counters = buildExportCounters({
      algorithmType: ALGORITHM_TYPES.SORTING,
      algorithmKey: 'bubbleSort',
      steps,
    });

    const count = state => steps.filter(s => s.states.includes(state)).length;
    expect(counters).toHaveLength(steps.length);
    // A reversed 4-item array: 6 comparisons, each followed by a swap.
    expect(counters.at(-1)).toEqual({ comparisons: 6, swaps: 6 });
    expect(count(ELEMENT_STATES.SWAPPING)).toBe(6);
  });

  it('keeps running totals that never go down', () => {
    const counters = buildExportCounters({
      algorithmType: ALGORITHM_TYPES.SORTING,
      algorithmKey: 'bubbleSort',
      steps: bubbleSort([5, 1, 4, 2, 8]),
    });
    counters.slice(1).forEach((totals, i) => {
      for (const [key, value] of Object.entries(counters[i])) {
        expect(totals[key]).toBeGreaterThanOrEqual(value);
      }
    });
    expect(Object.keys(counters.at(-1))[0]).toBe('comparisons');
  });

  it('returns nothing for an empty run', () => {
    expect(
      buildExportCounters({ algorithmType: ALGORITHM_TYPES.SORTING, steps: [] })
    ).toEqual([]);
  });
});
