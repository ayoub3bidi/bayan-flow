/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

// Rule-based auto-moderation for idea suggestions (no AI).
// Client copy for instant feedback only: the authoritative copy is
// public.idea_moderation_rule() in supabase/migrations/*_ideas_board.sql.
// Change both together; ideaModeration.sqlParity.test.js fails on drift.

// Whole-word matches only, so "class", "assess" or "Dickens" never trip.
// Plain insults ("stupid", "sucks") stay out: they also appear in honest criticism.
export const BLOCKED_WORDS = [
  // English
  'ass',
  'asshole',
  'bastard',
  'bitch',
  'bullshit',
  'cock',
  'cunt',
  'dick',
  'douche',
  'piss',
  'retard',
  'slut',
  'twat',
  'whore',
  'wtf',
  'stfu',
  // French
  'batard',
  'conne',
  'connard',
  'connasse',
  'debile',
  'encule',
  'merde',
  'nique',
  'ntm',
  'pute',
  'putain',
  'salope',
];
// shortcut: no Arabic list yet — add terms once real Arabic submissions show what's needed.

// Prefix matches for words with many inflections (fucking, shitty, enculés...).
export const BLOCKED_STEMS = [
  'fuck',
  'shit',
  'bitch',
  'cunt',
  'motherf',
  'encul',
  'connar',
  'salop',
  'putain',
];

const LEET = {
  0: 'o',
  1: 'i',
  3: 'e',
  4: 'a',
  5: 's',
  7: 't',
  '@': 'a',
  $: 's',
  '!': 'i',
};

const LINK_PATTERN =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|xyz|ru|ly|me|info|biz|link)\b)/i;

function tokenize(text) {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[0134578@$!]/g, ch => LEET[ch] ?? ch);

  const tokens = normalized.split(/[^\p{L}]+/u).filter(Boolean);

  // Re-join spaced-out letters: "f u c k" or "f.u.c.k" -> "fuck".
  const joined = [];
  let run = '';
  for (const token of tokens) {
    if (token.length === 1) {
      run += token;
      continue;
    }
    if (run) joined.push(run);
    run = '';
    joined.push(token);
  }
  if (run) joined.push(run);
  return joined;
}

// "fuuuuck" -> "fuck" and "asss" -> "ass": shrink 3+ repeats to 1 and to 2.
function variants(token) {
  return new Set([
    token,
    token.replace(/(\p{L})\1{2,}/gu, '$1'),
    token.replace(/(\p{L})\1{2,}/gu, '$1$1'),
  ]);
}

export function findBlockedTerm(text) {
  for (const token of tokenize(text)) {
    for (const form of variants(token)) {
      if (BLOCKED_WORDS.includes(form)) return form;
      const stem = BLOCKED_STEMS.find(s => form.startsWith(s));
      if (stem) return stem;
    }
  }
  return null;
}

export const AUTO_REJECT_REASONS = {
  language: "Doesn't follow our community guidelines.",
  link: "Links aren't allowed in suggestions.",
};

/** @returns {{ verdict: 'pending' } | { verdict: 'auto_rejected', rule: 'language' | 'link', term?: string }} */
export function moderateIdea({ title = '', body = '' }) {
  const text = `${title}\n${body}`;
  const term = findBlockedTerm(text);
  if (term) return { verdict: 'auto_rejected', rule: 'language', term };
  if (LINK_PATTERN.test(text))
    return { verdict: 'auto_rejected', rule: 'link' };
  return { verdict: 'pending' };
}
