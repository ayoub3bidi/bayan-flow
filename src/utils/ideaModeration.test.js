/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import { findBlockedTerm, moderateIdea } from './ideaModeration';
import CASES from './ideaModeration.cases.json';

describe('findBlockedTerm', () => {
  it.each([
    ['this app is shit', 'shit'],
    ['F U C K this', 'fuck'],
    ['f.u.c.k', 'fuck'],
    ['fuuuuuck', 'fuck'],
    ['sh1t', 'shit'],
    ['a$$hole', 'asshole'],
    ['quel connard', 'connard'],
    ['enculés', 'encul'],
    ['MERDE', 'merde'],
    ['wtf is this', 'wtf'],
  ])('blocks %j', (text, term) => {
    expect(findBlockedTerm(text)).toBe(term);
  });

  it.each([
    'Add a class diagram view',
    'Assess my sorting skills with a quiz',
    'Shiitake? no, Shift + arrow keys to step',
    'Dickens-style storytelling for algorithms',
    'Show the cocktail shaker sort',
    'Compare as many algorithms as possible',
    'Une vue condensée des étapes',
    'Bubble sort sucks on big inputs, show why',
    'Pros and cons of each sort',
  ])('allows %j', text => {
    expect(findBlockedTerm(text)).toBeNull();
  });
});

describe('moderateIdea', () => {
  it('queues a clean idea for review', () => {
    expect(
      moderateIdea({
        title: 'Recursion tree view',
        body: 'Show each recursive call as a tree node.',
      })
    ).toEqual({ verdict: 'pending' });
  });

  it('auto-rejects profanity in the body', () => {
    expect(
      moderateIdea({ title: 'Feedback', body: 'your app is shit, fix it' })
    ).toMatchObject({ verdict: 'auto_rejected', rule: 'language' });
  });

  it('auto-rejects links', () => {
    expect(
      moderateIdea({ title: 'Cheap followers', body: 'visit www.spam.ru now' })
    ).toMatchObject({ verdict: 'auto_rejected', rule: 'link' });
    expect(
      moderateIdea({ title: 'Promo', body: 'go to bestdeals.com today' })
    ).toMatchObject({ verdict: 'auto_rejected', rule: 'link' });
  });

  it('does not treat Node.js style names as links', () => {
    expect(
      moderateIdea({
        title: 'Node.js examples',
        body: 'Show the code in Node.js too.',
      })
    ).toEqual({ verdict: 'pending' });
  });
});

// Same cases run against public.idea_moderation_rule() in supabase/tests/ideas.test.sql.
describe('moderateIdea shared cases', () => {
  it.each(CASES)('$title -> $rule', ({ title, body = '', rule }) => {
    const result = moderateIdea({ title, body });
    expect(result.verdict === 'pending' ? null : result.rule).toBe(rule);
  });
});
