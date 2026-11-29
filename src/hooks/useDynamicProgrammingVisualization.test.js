/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDynamicProgrammingVisualization } from './useDynamicProgrammingVisualization.js';

describe('useDynamicProgrammingVisualization', () => {
  it('loads Fibonacci steps for the size preset and shows the first table', () => {
    const { result } = renderHook(() =>
      useDynamicProgrammingVisualization('fibonacci', 1000, 'manual', 'small')
    );

    expect(result.current.dpContext).toEqual({ n: 6 });
    expect(result.current.totalSteps).toBe(14);
    expect(result.current.states).toEqual([]);
    expect(result.current.matrix.columnLabels).toHaveLength(7);

    act(() => result.current.stepForward());
    expect(result.current.matrix.cellStates[0][0]).toBe('updated');
  });

  it('reloads when the preset changes', () => {
    const { result, rerender } = renderHook(
      ({ size }) =>
        useDynamicProgrammingVisualization('fibonacci', 1000, 'manual', size),
      { initialProps: { size: 'small' } }
    );
    rerender({ size: 'large' });
    expect(result.current.totalSteps).toBe(26);
  });

  it('draws a new Coin Change input on regenerateInput', () => {
    const { result } = renderHook(() =>
      useDynamicProgrammingVisualization('coinChange', 1000, 'manual', 'small')
    );
    expect(result.current.dpContext.amount).toBe(8);
    expect(result.current.matrix.columnLabels).toHaveLength(9);

    const first = result.current.dpContext;
    act(() => result.current.regenerateInput());
    expect(result.current.dpContext).not.toBe(first);
    expect(result.current.dpContext.amount).toBe(8);
    expect(result.current.matrix.columnLabels).toHaveLength(9);
  });

  it('builds a 2D table for LCS sized by the preset', () => {
    const { result } = renderHook(() =>
      useDynamicProgrammingVisualization('lcs', 1000, 'manual', 'small')
    );
    expect(result.current.dpContext.a).toHaveLength(4);
    expect(result.current.dpContext.b).toHaveLength(5);
    expect(result.current.matrix.cells).toHaveLength(5);
    expect(result.current.matrix.columnLabels).toHaveLength(6);
  });

  it('builds the edit distance table from the preset strings', () => {
    const { result } = renderHook(() =>
      useDynamicProgrammingVisualization(
        'editDistance',
        1000,
        'manual',
        'small'
      )
    );
    expect(result.current.dpContext.a).toHaveLength(4);
    expect(result.current.matrix.cells).toHaveLength(5);
    expect(result.current.matrix.columnLabels).toHaveLength(6);
  });

  it('builds the knapsack table from the preset items and capacity', () => {
    const { result } = renderHook(() =>
      useDynamicProgrammingVisualization('knapsack', 1000, 'manual', 'small')
    );
    expect(result.current.dpContext.weights).toHaveLength(3);
    expect(result.current.dpContext.capacity).toBe(5);
    expect(result.current.matrix.cells).toHaveLength(4);
    expect(result.current.matrix.columnLabels).toHaveLength(6);
  });

  it('builds the LIS strip from the preset array', () => {
    const { result } = renderHook(() =>
      useDynamicProgrammingVisualization('lis', 1000, 'manual', 'small')
    );
    expect(result.current.dpContext.nums).toHaveLength(6);
    expect(result.current.matrix.cells).toHaveLength(2);
    expect(result.current.matrix.columnLabels).toHaveLength(6);
  });
});
