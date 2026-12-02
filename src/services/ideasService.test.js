/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  IDEA_ERRORS,
  addIdeaAsAdmin,
  addVote,
  approveIdea,
  setIdeaPro,
  getVoteTotals,
  listIdeas,
  listMyVotes,
  mergeIdea,
  rejectIdea,
  removeVote,
  restoreIdea,
  suggestIdea,
} from './ideasService';

vi.mock('@/lib/supabaseClient', () => import('@/test/supabaseMock'));

import {
  createSupabaseQueryBuilder,
  getSupabaseClient,
  mockSupabaseConfigured,
  resetSupabaseMocks,
  supabaseClientMock,
  supabaseFromMock,
} from '@/test/supabaseMock';

describe('ideasService', () => {
  beforeEach(() => {
    resetSupabaseMocks();
    mockSupabaseConfigured(true);
  });

  it('reads return empty lists when Supabase is not configured', async () => {
    getSupabaseClient.mockReturnValue(null);
    await expect(listIdeas()).resolves.toEqual([]);
    await expect(getVoteTotals()).resolves.toEqual([]);
    await expect(listMyVotes('u1')).resolves.toEqual([]);
  });

  it('writes throw when Supabase is not configured', async () => {
    getSupabaseClient.mockReturnValue(null);
    await expect(addVote('i1', 'u1')).rejects.toThrow(/not configured/);
  });

  it('listIdeas returns rows oldest first', async () => {
    const rows = [{ id: 'i1', status: 'considering' }];
    const order = vi.fn(async () => ({ data: rows, error: null }));
    supabaseFromMock.mockReturnValue(createSupabaseQueryBuilder({ order }));
    await expect(listIdeas()).resolves.toEqual(rows);
    expect(supabaseFromMock).toHaveBeenCalledWith('ideas');
    expect(order).toHaveBeenCalledWith('created_at', { ascending: true });
  });

  it('getVoteTotals calls the counts-only RPC', async () => {
    const totals = [{ idea_id: 'i1', votes: 3, pro_votes: 1 }];
    supabaseClientMock.rpc.mockResolvedValue({ data: totals, error: null });
    await expect(getVoteTotals()).resolves.toEqual(totals);
    expect(supabaseClientMock.rpc).toHaveBeenCalledWith('idea_vote_totals');
  });

  it('listMyVotes returns idea ids', async () => {
    const eq = vi.fn(async () => ({
      data: [{ idea_id: 'i1' }, { idea_id: 'i2' }],
      error: null,
    }));
    supabaseFromMock.mockReturnValue(createSupabaseQueryBuilder({ eq }));
    await expect(listMyVotes('u1')).resolves.toEqual(['i1', 'i2']);
    expect(eq).toHaveBeenCalledWith('user_id', 'u1');
  });

  it('addVote and removeVote target the caller’s own row', async () => {
    const builder = createSupabaseQueryBuilder();
    supabaseFromMock.mockReturnValue(builder);
    await addVote('i1', 'u1');
    expect(builder.insert).toHaveBeenCalledWith({
      idea_id: 'i1',
      user_id: 'u1',
    });
    await removeVote('i1', 'u1');
    expect(builder.eq).toHaveBeenCalledWith('idea_id', 'i1');
    expect(builder.eq).toHaveBeenCalledWith('user_id', 'u1');
  });

  it('suggestIdea sends only trimmed title and body, and returns the verdict row', async () => {
    const row = { id: 'i9', status: 'auto_rejected', moderation_rule: 'link' };
    const builder = createSupabaseQueryBuilder({
      single: vi.fn(async () => ({ data: row, error: null })),
    });
    supabaseFromMock.mockReturnValue(builder);
    await expect(
      suggestIdea({ title: '  Idea title  ', body: ' body text ', isPro: true })
    ).resolves.toEqual(row);
    expect(builder.insert).toHaveBeenCalledWith({
      title: 'Idea title',
      body: 'body text',
      is_pro: true,
    });
  });

  it.each([
    ['idea_credit_limit', IDEA_ERRORS.CREDIT_LIMIT],
    ['idea_invalid_length', IDEA_ERRORS.INVALID_LENGTH],
  ])('maps the trigger error %s to a code', async (message, code) => {
    supabaseFromMock.mockReturnValue(
      createSupabaseQueryBuilder({
        single: vi.fn(async () => ({ data: null, error: { message } })),
      })
    );
    await expect(
      suggestIdea({ title: 'Valid title', body: 'Valid body text' })
    ).rejects.toMatchObject({ code });
  });

  it('admin updates send the right patch and surface RLS refusals', async () => {
    const builder = createSupabaseQueryBuilder();
    supabaseFromMock.mockReturnValue(builder);

    await approveIdea('i1', ' Better title ', true);
    expect(builder.update).toHaveBeenLastCalledWith({
      status: 'considering',
      title: 'Better title',
      is_pro: true,
    });
    await setIdeaPro('i1', false);
    expect(builder.update).toHaveBeenLastCalledWith({ is_pro: false });
    await rejectIdea('i1', '   ');
    expect(builder.update).toHaveBeenLastCalledWith({
      status: 'rejected',
      reason: null,
    });
    await mergeIdea('i1', 'i2');
    expect(builder.update).toHaveBeenLastCalledWith({
      status: 'merged',
      merged_into: 'i2',
    });
    await restoreIdea('i1');
    expect(builder.update).toHaveBeenLastCalledWith({
      status: 'pending',
      moderation_rule: null,
    });

    builder.single.mockResolvedValueOnce({
      data: null,
      error: {
        message: 'JSON object requested, multiple (or no) rows returned',
      },
    });
    await expect(approveIdea('i1', 'Title')).rejects.toBeTruthy();
  });

  it('addIdeaAsAdmin publishes directly', async () => {
    const builder = createSupabaseQueryBuilder();
    supabaseFromMock.mockReturnValue(builder);
    await addIdeaAsAdmin({ title: 'Admin idea', body: '' });
    expect(builder.insert).toHaveBeenCalledWith({
      title: 'Admin idea',
      body: '',
      status: 'considering',
    });
  });
});
