/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { getSupabaseClient } from '@/lib/supabaseClient';
import { isCompletableNodeId } from '@/constants/learningPath';

/**
 * @param {string} userId
 * @returns {Promise<Set<string>>} Completed node ids that are still on the path.
 */
export async function listCompletedNodes(userId) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return new Set();
  }

  const { data, error } = await supabase
    .from('learning_progress')
    .select('node_id')
    .eq('user_id', userId);

  if (error) {
    throw error;
  }

  return new Set(
    (data ?? []).map(row => row.node_id).filter(isCompletableNodeId)
  );
}

/**
 * Record a completed node. Repeats are a no-op (ON CONFLICT DO NOTHING).
 * @param {string} userId
 * @param {string} nodeId
 * @returns {Promise<void>}
 */
export async function markNodeComplete(userId, nodeId) {
  if (!isCompletableNodeId(nodeId)) {
    throw new Error('Unknown learning path node');
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    return;
  }

  const { error } = await supabase
    .from('learning_progress')
    .upsert(
      { user_id: userId, node_id: nodeId },
      { onConflict: 'user_id,node_id', ignoreDuplicates: true }
    );

  if (error) {
    throw error;
  }
}
