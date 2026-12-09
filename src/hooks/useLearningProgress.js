/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  listCompletedNodes,
  markNodeComplete,
} from '@/services/learningPathService';
import { isCompletableNodeId } from '@/constants/learningPath';
import { trackLearningNodeCompleted } from '@/services/analyticsEvents';

/**
 * Completed learning-path nodes for a signed-in user (empty when signed out).
 * @param {import('@supabase/supabase-js').User | null} user
 */
export function useLearningProgress(user) {
  const [completed, setCompleted] = useState(() => new Set());
  const [isLoading, setIsLoading] = useState(false);
  const requestRef = useRef(0);
  const completedRef = useRef(completed);
  completedRef.current = completed;

  useEffect(() => {
    const requestId = ++requestRef.current;
    if (!user?.id) {
      setCompleted(new Set());
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    listCompletedNodes(user.id)
      .then(ids => {
        if (requestRef.current === requestId) setCompleted(ids);
      })
      .catch(error => {
        if (requestRef.current === requestId) {
          console.error('Failed to load learning progress:', error);
        }
      })
      .finally(() => {
        if (requestRef.current === requestId) setIsLoading(false);
      });
  }, [user?.id]);

  /** Mark a node done (optimistic). Never throws: progress is not critical. */
  const markComplete = useCallback(
    async nodeId => {
      if (
        !user?.id ||
        !isCompletableNodeId(nodeId) ||
        completedRef.current.has(nodeId)
      ) {
        return;
      }
      setCompleted(prev => new Set(prev).add(nodeId));
      try {
        await markNodeComplete(user.id, nodeId);
        trackLearningNodeCompleted(nodeId);
      } catch (error) {
        console.error('Failed to save learning progress:', error);
        setCompleted(prev => {
          const next = new Set(prev);
          next.delete(nodeId);
          return next;
        });
      }
    },
    [user?.id]
  );

  return { completed, isLoading, markComplete };
}
