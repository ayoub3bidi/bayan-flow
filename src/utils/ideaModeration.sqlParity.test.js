/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BLOCKED_STEMS, BLOCKED_WORDS } from './ideaModeration';
import CASES from './ideaModeration.cases.json';

// The database copy (public.idea_moderation_rule) is the authority; this keeps
// the client copy and the SQL tests from drifting without needing a database.
const root = resolve(__dirname, '../..');
const migrationsDir = resolve(root, 'supabase/migrations');
// Latest migration wins: a later one may redefine the function.
const migration = readdirSync(migrationsDir)
  .filter(name => name.endsWith('.sql'))
  .sort()
  .map(name => readFileSync(resolve(migrationsDir, name), 'utf8'))
  .filter(sql => sql.includes('-- blocked_words:start'))
  .at(-1);
const sqlTests = readFileSync(
  resolve(root, 'supabase/tests/ideas.test.sql'),
  'utf8'
);

function sqlList(marker) {
  const block = migration.match(
    new RegExp(`-- ${marker}:start([\\s\\S]*?)-- ${marker}:end`)
  )[1];
  return [...block.matchAll(/'([^']+)'/g)].map(m => m[1]);
}

const sqlLiteral = text => `'${text.replace(/'/g, "''")}'`;

describe('ideaModeration SQL parity', () => {
  it('uses the same blocked words', () => {
    expect(sqlList('blocked_words')).toEqual(BLOCKED_WORDS);
  });

  it('uses the same blocked stems', () => {
    expect(sqlList('blocked_stems')).toEqual(BLOCKED_STEMS);
  });

  it.each(CASES)(
    'runs $title in the SQL tests',
    ({ title, body = '', rule }) => {
      const expected = rule ? `${sqlLiteral(rule)}::text` : 'null::text';
      expect(sqlTests).toContain(
        `public.idea_moderation_rule(${sqlLiteral(title)}, ${sqlLiteral(body)}), ${expected}`
      );
    }
  );
});
