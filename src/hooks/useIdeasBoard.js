/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { getIdeaCreditLimit } from '@/services/entitlementService';
import {
  PUBLISHED_STATUSES,
  addIdeaAsAdmin,
  addVote,
  approveIdea,
  getVoteTotals,
  listIdeaAuthors,
  listIdeas,
  listMyVotes,
  mergeIdea,
  rejectIdea,
  removeVote,
  restoreIdea,
  setIdeaPro,
  setIdeaStatus,
  suggestIdea,
} from '@/services/ideasService';
import { trackIdeaSuggested, trackIdeaVoted } from '@/services/analyticsEvents';

const startOfUtcMonth = () => {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
};

/**
 * Ideas board state over Supabase. Refetches whenever the panel opens (no
 * realtime); admins also load once on mount so the tab badge shows pending work.
 * @param {boolean} isOpen
 */
export function useIdeasBoard(isOpen) {
  const { user, profile } = useAuth();
  const userId = user?.id ?? null;
  const isAdmin = Boolean(profile?.isAdmin);
  const plan = profile?.plan ?? 'free';
  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState({});
  const [authors, setAuthors] = useState({});
  const [voted, setVoted] = useState({});
  const [adminView, setAdminView] = useState(false);
  const loadId = useRef(0);

  const refetch = useCallback(async () => {
    const id = ++loadId.current;
    const [ideas, voteTotals, myVotes, ideaAuthors] = await Promise.all([
      listIdeas(),
      getVoteTotals(),
      userId ? listMyVotes(userId) : [],
      isAdmin ? listIdeaAuthors() : [],
    ]);
    if (id !== loadId.current) return; // a newer load won
    setRows(ideas);
    setTotals(
      Object.fromEntries(
        voteTotals.map(t => [t.idea_id, { votes: t.votes, pro: t.pro_votes }])
      )
    );
    setVoted(Object.fromEntries(myVotes.map(ideaId => [ideaId, true])));
    setAuthors(
      Object.fromEntries(
        ideaAuthors.map(a => [
          a.idea_id,
          { name: a.display_name ?? '', plan: a.plan },
        ])
      )
    );
  }, [userId, isAdmin]);

  useEffect(() => {
    if (!isOpen && !isAdmin) return;
    refetch().catch(error => console.error('Failed to load ideas:', error));
  }, [isOpen, isAdmin, refetch]);

  useEffect(() => {
    if (!isAdmin) setAdminView(false);
  }, [isAdmin]);

  // Fresh queue (and author names for suggestions made since the last load).
  useEffect(() => {
    if (!adminView) return;
    refetch().catch(error => console.error('Failed to load ideas:', error));
  }, [adminView, refetch]);

  const ideas = useMemo(
    () =>
      rows
        .filter(row => PUBLISHED_STATUSES.includes(row.status))
        .map(row => ({
          id: row.id,
          proKey: row.pro_key,
          title: row.title,
          body: row.body,
          status: row.status,
          isPro: Boolean(row.is_pro),
          votes: totals[row.id]?.votes ?? 0,
          pro: totals[row.id]?.pro ?? 0,
          community: Boolean(row.author_id) && !row.pro_key,
        })),
    [rows, totals]
  );

  const submissions = useMemo(
    () =>
      rows
        .filter(row => !PUBLISHED_STATUSES.includes(row.status))
        .map(row => ({
          id: row.id,
          title: row.title,
          body: row.body,
          state: row.status,
          isPro: Boolean(row.is_pro),
          rule: row.moderation_rule,
          reason: row.reason,
          mergedInto: row.merged_into,
          createdAt: row.created_at,
          mine: Boolean(userId) && row.author_id === userId,
          author: authors[row.id] ?? { name: '', plan: 'free' },
        })),
    [rows, authors, userId]
  );

  const mine = submissions.filter(s => s.mine);
  const creditLimit = getIdeaCreditLimit(userId ? { plan } : null);
  const usedThisMonth = rows.filter(
    row =>
      userId &&
      row.author_id === userId &&
      Date.parse(row.created_at) >= startOfUtcMonth()
  ).length;

  /** Optimistic; rolls back and rethrows when the server refuses. */
  const toggleVote = async ideaId => {
    const delta = voted[ideaId] ? -1 : 1;
    const proDelta = plan === 'pro' ? delta : 0;
    const apply = sign => {
      setVoted(v => ({ ...v, [ideaId]: sign * delta > 0 }));
      setTotals(t => {
        const current = t[ideaId] ?? { votes: 0, pro: 0 };
        return {
          ...t,
          [ideaId]: {
            votes: current.votes + sign * delta,
            pro: current.pro + sign * proDelta,
          },
        };
      });
    };
    apply(1);
    try {
      await (delta > 0 ? addVote(ideaId, userId) : removeVote(ideaId, userId));
      trackIdeaVoted(delta > 0 ? 'add' : 'remove');
    } catch (error) {
      apply(-1);
      throw error;
    }
    return delta;
  };

  const submit = async draft => {
    const row = await suggestIdea(draft);
    setRows(list => [...list, row]);
    const verdict = row.status === 'pending' ? 'pending' : 'auto_rejected';
    trackIdeaSuggested(verdict, row.moderation_rule ?? null);
    return { verdict, rule: row.moderation_rule };
  };

  const adminAction =
    action =>
    async (...args) => {
      await action(...args);
      await refetch();
    };

  return {
    isAnonymous: !userId,
    plan,
    creditLimit,
    isAdmin,
    adminView,
    setAdminView,
    ideas,
    submissions,
    voted,
    mine,
    pendingCount: submissions.filter(s => s.state === 'pending').length,
    creditsLeft: Math.max(creditLimit - usedThisMonth, 0),
    toggleVote,
    submit,
    approve: adminAction((sub, title, isPro) =>
      approveIdea(sub.id, title, isPro)
    ),
    reject: adminAction((sub, reason) => rejectIdea(sub.id, reason)),
    merge: adminAction((sub, ideaId) => mergeIdea(sub.id, ideaId)),
    restore: adminAction(sub => restoreIdea(sub.id)),
    setStatus: adminAction((ideaId, status) => setIdeaStatus(ideaId, status)),
    setPro: adminAction(setIdeaPro),
    addIdea: adminAction(addIdeaAsAdmin),
  };
}
