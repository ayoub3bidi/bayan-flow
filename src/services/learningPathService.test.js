/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { listCompletedNodes, markNodeComplete } from './learningPathService';

vi.mock('@/lib/supabaseClient', () => import('@/test/supabaseMock'));

import {
  getSupabaseClient,
  resetSupabaseMocks,
  mockSupabaseConfigured,
  createSupabaseQueryBuilder,
  supabaseFromMock,
} from '@/test/supabaseMock';

describe('learningPathService', () => {
  beforeEach(() => {
    resetSupabaseMocks();
    mockSupabaseConfigured(true);
  });

  it('listCompletedNodes returns an empty set without a client', async () => {
    getSupabaseClient.mockReturnValue(null);
    await expect(listCompletedNodes('user-1')).resolves.toEqual(new Set());
  });

  it('listCompletedNodes drops ids that are no longer on the path', async () => {
    const builder = createSupabaseQueryBuilder({
      eq: vi.fn(async () => ({
        data: [
          { node_id: 'sorting.bubbleSort' },
          { node_id: 'lesson.bigO' },
          { node_id: 'sorting.bogoSort' },
        ],
        error: null,
      })),
    });
    supabaseFromMock.mockReturnValue(builder);

    const ids = await listCompletedNodes('user-1');
    expect(supabaseFromMock).toHaveBeenCalledWith('learning_progress');
    expect(builder.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(ids).toEqual(new Set(['sorting.bubbleSort', 'lesson.bigO']));
  });

  it('listCompletedNodes throws on a query error', async () => {
    supabaseFromMock.mockReturnValue(
      createSupabaseQueryBuilder({
        eq: vi.fn(async () => ({ data: null, error: new Error('boom') })),
      })
    );
    await expect(listCompletedNodes('user-1')).rejects.toThrow('boom');
  });

  it('markNodeComplete upserts with ignore-duplicates', async () => {
    const upsert = vi.fn(async () => ({ error: null }));
    supabaseFromMock.mockReturnValue(createSupabaseQueryBuilder({ upsert }));

    await markNodeComplete('user-1', 'searching.binarySearch');
    expect(upsert).toHaveBeenCalledWith(
      { user_id: 'user-1', node_id: 'searching.binarySearch' },
      { onConflict: 'user_id,node_id', ignoreDuplicates: true }
    );
  });

  it('markNodeComplete rejects ids that are not on the path', async () => {
    await expect(
      markNodeComplete('user-1', 'sorting.bogoSort')
    ).rejects.toThrow('Unknown learning path node');
    expect(supabaseFromMock).not.toHaveBeenCalled();
  });

  it('markNodeComplete throws on a write error', async () => {
    supabaseFromMock.mockReturnValue(
      createSupabaseQueryBuilder({
        upsert: vi.fn(async () => ({ error: new Error('denied') })),
      })
    );
    await expect(markNodeComplete('user-1', 'lesson.bigO')).rejects.toThrow(
      'denied'
    );
  });
});
