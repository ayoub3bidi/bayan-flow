/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { CATEGORY_CONFIG } from '../registry/categoryConfig';
import { DEFAULT_SITE_DESCRIPTION } from './siteSeo';

// Static copy can't read the registry, so this guards the hardcoded counts against drift.
const TOTAL = Object.values(CATEGORY_CONFIG).reduce(
  (sum, cat) => sum + cat.algorithmKeys.length,
  0
);
const COUNT_PATTERN =
  /(\d+)\s*(?:interactive\s+)?(?:algorithms|algorithm visualizations|algorithmes|خوارزمية)|الخوارزميات الـ\s?(\d+)/gi;

const read = path => readFileSync(resolve(process.cwd(), path), 'utf8');
const counts = text =>
  [...text.matchAll(COUNT_PATTERN)].map(m => Number(m[1] ?? m[2]));

const STATIC_FILES = [
  'index.html',
  'public/llms.txt',
  'public/markdown/index.md',
  'public/markdown/app.md',
  'public/markdown/_fallback.md',
  'public/markdown/roadmap.md',
  'public/.well-known/mcp.json',
  'public/.well-known/mcp/server-card.json',
];

/** Collects string values, skipping the roadmap timeline (past releases keep their historic counts). */
function localeStrings(node, path = []) {
  if (typeof node === 'string') return [node];
  if (!node || typeof node !== 'object') return [];
  if (path.at(-1) === 'roadmap') return [];
  return Object.entries(node).flatMap(([key, value]) =>
    localeStrings(value, [...path, key])
  );
}

describe('catalog copy matches the algorithm registry', () => {
  it.each(STATIC_FILES)('%s states the registry total', path => {
    const found = counts(read(path));
    expect(found.length).toBeGreaterThan(0);
    expect(found).toEqual(found.map(() => TOTAL));
  });

  it.each(['en', 'fr', 'ar'])('%s locale states the registry total', lng => {
    const json = JSON.parse(read(`src/i18n/locales/${lng}/translation.json`));
    const found = localeStrings(json).flatMap(counts);
    expect(found.length).toBeGreaterThan(0);
    expect(found).toEqual(found.map(() => TOTAL));
  });

  it('static SEO fallback states the registry total', () => {
    expect(counts(DEFAULT_SITE_DESCRIPTION)).toEqual([TOTAL]);
  });

  it.each([
    'index.html',
    'public/llms.txt',
    'public/manifest.json',
    'package.json',
  ])('%s names the dynamic programming and string categories', path => {
    const text = read(path).toLowerCase();
    expect(text).toContain('dynamic programming');
    expect(text).toMatch(/string (?:matching|algorithms)/);
  });

  it.each([
    'public/.well-known/mcp.json',
    'public/.well-known/mcp/server-card.json',
  ])('%s lists every category in its filters', path => {
    const text = read(path);
    expect(text).toContain('dynamic-programming');
    expect(text).toContain('string-algorithms');
  });
});
