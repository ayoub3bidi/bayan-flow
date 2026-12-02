/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { getSupabaseClient } from '@/lib/supabaseClient';

// RLS decides what each caller can read and write; the ideas_* triggers enforce
// credits, lengths and moderation. Nothing here is a security check.

/** @typedef {'considering' | 'planned' | 'in_progress' | 'shipped'} PublishedStatus */

export const PUBLISHED_STATUSES = [
  'considering',
  'planned',
  'in_progress',
  'shipped',
];

export const IDEA_ERRORS = {
  CREDIT_LIMIT: 'IDEA_CREDIT_LIMIT',
  INVALID_LENGTH: 'IDEA_INVALID_LENGTH',
};

const IDEA_COLUMNS =
  'id, author_id, title, body, status, moderation_rule, reason, merged_into, pro_key, is_pro, created_at';

function requireClient() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }
  return supabase;
}

/** Tags the trigger's errors with a code the UI can translate. */
function check(error) {
  if (!error) {
    return;
  }
  const message = error.message ?? '';
  if (message.includes('idea_credit_limit')) {
    error.code = IDEA_ERRORS.CREDIT_LIMIT;
  } else if (message.includes('idea_invalid_length')) {
    error.code = IDEA_ERRORS.INVALID_LENGTH;
  }
  throw error;
}

/** Every idea the caller may see: published ones, plus own (or, for admins, all) others. */
export async function listIdeas() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return [];
  }
  const { data, error } = await supabase
    .from('ideas')
    .select(IDEA_COLUMNS)
    .order('created_at', { ascending: true });
  check(error);
  return data ?? [];
}

/** @returns {Promise<{ idea_id: string, votes: number, pro_votes: number }[]>} */
export async function getVoteTotals() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return [];
  }
  const { data, error } = await supabase.rpc('idea_vote_totals');
  check(error);
  return data ?? [];
}

/** @returns {Promise<string[]>} ids of the ideas this user upvoted */
export async function listMyVotes(userId) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return [];
  }
  const { data, error } = await supabase
    .from('idea_votes')
    .select('idea_id')
    .eq('user_id', userId);
  check(error);
  return (data ?? []).map(row => row.idea_id);
}

export async function addVote(ideaId, userId) {
  const { error } = await requireClient()
    .from('idea_votes')
    .insert({ idea_id: ideaId, user_id: userId });
  check(error);
}

export async function removeVote(ideaId, userId) {
  const { error } = await requireClient()
    .from('idea_votes')
    .delete()
    .eq('idea_id', ideaId)
    .eq('user_id', userId);
  check(error);
}

/** The returned row's status/moderation_rule carry the server's verdict. */
export async function suggestIdea({ title, body, isPro = false }) {
  const { data, error } = await requireClient()
    .from('ideas')
    .insert({ title: title.trim(), body: body.trim(), is_pro: Boolean(isPro) })
    .select(IDEA_COLUMNS)
    .single();
  check(error);
  return data;
}

/** Admin only (empty for everyone else). */
export async function listIdeaAuthors() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return [];
  }
  const { data, error } = await supabase.rpc('admin_idea_authors');
  check(error);
  return data ?? [];
}

// .single() turns a 0-row update (RLS refused it) into an error instead of a silent no-op.
async function updateIdea(id, patch) {
  const { error } = await requireClient()
    .from('ideas')
    .update(patch)
    .eq('id', id)
    .select('id')
    .single();
  check(error);
}

export const approveIdea = (id, title, isPro = false) =>
  updateIdea(id, {
    status: 'considering',
    title: title.trim(),
    is_pro: Boolean(isPro),
  });

export const rejectIdea = (id, reason = '') =>
  updateIdea(id, { status: 'rejected', reason: reason.trim() || null });

export const mergeIdea = (id, targetId) =>
  updateIdea(id, { status: 'merged', merged_into: targetId });

export const restoreIdea = id =>
  updateIdea(id, { status: 'pending', moderation_rule: null });

export const setIdeaStatus = (id, status) => updateIdea(id, { status });

export const setIdeaPro = (id, isPro) =>
  updateIdea(id, { is_pro: Boolean(isPro) });

/** Admin publishes directly: no credit, no review. */
export async function addIdeaAsAdmin({ title, body }) {
  const { error } = await requireClient()
    .from('ideas')
    .insert({ title: title.trim(), body: body.trim(), status: 'considering' });
  check(error);
}
