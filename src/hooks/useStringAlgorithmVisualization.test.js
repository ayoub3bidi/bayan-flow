/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useStringAlgorithmVisualization } from './useStringAlgorithmVisualization.js';

describe('useStringAlgorithmVisualization', () => {
  it('loads KMP steps for the size preset and starts on the LPS phase', () => {
    const { result } = renderHook(() =>
      useStringAlgorithmVisualization('kmp', 1000, 'manual', 'small')
    );

    expect(result.current.stringContext.text).toHaveLength(12);
    expect(result.current.stringContext.pattern).toHaveLength(3);
    expect(result.current.totalSteps).toBeGreaterThan(3);
    expect(result.current.states).toEqual([]);

    act(() => result.current.stepForward());
    expect(result.current.strip.phase).toBe('preprocess');
    expect(result.current.strip.text).toEqual([
      ...result.current.stringContext.pattern,
    ]);
  });

  it('draws a longer text when the preset changes', () => {
    const { result, rerender } = renderHook(
      ({ size }) =>
        useStringAlgorithmVisualization('kmp', 1000, 'manual', size),
      { initialProps: { size: 'small' } }
    );
    rerender({ size: 'large' });
    expect(result.current.stringContext.text).toHaveLength(24);
  });

  it('draws a new input on regenerateInput', () => {
    const { result } = renderHook(() =>
      useStringAlgorithmVisualization('kmp', 1000, 'manual', 'medium')
    );
    const first = result.current.stringContext;
    act(() => result.current.regenerateInput());
    expect(result.current.stringContext).not.toBe(first);
    expect(result.current.stringContext.text).toHaveLength(18);
  });
});
