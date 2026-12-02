/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useLearningProgress } from './useLearningProgress';
import {
  listCompletedNodes,
  markNodeComplete,
} from '@/services/learningPathService';
import { trackLearningNodeCompleted } from '@/services/analyticsEvents';

vi.mock('@/services/learningPathService', () => ({
  listCompletedNodes: vi.fn(),
  markNodeComplete: vi.fn(),
}));
vi.mock('@/services/analyticsEvents', () => ({
  trackLearningNodeCompleted: vi.fn(),
}));

const user = { id: 'user-1' };

describe('useLearningProgress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listCompletedNodes.mockResolvedValue(new Set(['sorting.bubbleSort']));
    markNodeComplete.mockResolvedValue();
  });

  it('is empty and does not query when signed out', () => {
    const { result } = renderHook(() => useLearningProgress(null));
    expect(result.current.completed.size).toBe(0);
    expect(listCompletedNodes).not.toHaveBeenCalled();
  });

  it('loads completed nodes for a signed-in user', async () => {
    const { result } = renderHook(() => useLearningProgress(user));
    await waitFor(() =>
      expect(result.current.completed.has('sorting.bubbleSort')).toBe(true)
    );
  });

  it('marks a new node once and tracks it', async () => {
    const { result } = renderHook(() => useLearningProgress(user));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(() => result.current.markComplete('lesson.bigO'));
    expect(markNodeComplete).toHaveBeenCalledWith('user-1', 'lesson.bigO');
    expect(trackLearningNodeCompleted).toHaveBeenCalledWith('lesson.bigO');
    expect(result.current.completed.has('lesson.bigO')).toBe(true);

    await act(() => result.current.markComplete('lesson.bigO'));
    await act(() => result.current.markComplete('sorting.bubbleSort'));
    await act(() => result.current.markComplete('sorting.bogoSort'));
    expect(markNodeComplete).toHaveBeenCalledTimes(1);
  });

  it('rolls back when the write fails', async () => {
    markNodeComplete.mockRejectedValue(new Error('offline'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = renderHook(() => useLearningProgress(user));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(() => result.current.markComplete('lesson.bigO'));
    expect(result.current.completed.has('lesson.bigO')).toBe(false);
    expect(trackLearningNodeCompleted).not.toHaveBeenCalled();
  });
});
