/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  getCharStripCellStyle,
  getCharStripLegendStates,
} from './charStripStyles.js';

describe('getCharStripCellStyle', () => {
  it.each(['kmp', 'rabinKarp', 'boyerMoore', 'zAlgorithm', 'ahoCorasick'])(
    'gives every %s legend state its own fill',
    algorithm => {
      const fills = getCharStripLegendStates(algorithm).map(
        state => getCharStripCellStyle(state).fill
      );
      expect(new Set(fills).size).toBe(fills.length);
    }
  );

  it('picks the legend for the helper row each algorithm uses', () => {
    expect(getCharStripLegendStates('kmp')).toContain('dependency');
    expect(getCharStripLegendStates('rabinKarp')).toContain('collision');
    expect(getCharStripLegendStates('boyerMoore')).toContain('dependency');
    expect(getCharStripLegendStates('zAlgorithm')).toContain('dependency');
    expect(getCharStripLegendStates('ahoCorasick')).toEqual(
      expect.arrayContaining(['current', 'dependency'])
    );
    expect(getCharStripLegendStates('unknown')).toEqual([
      'match',
      'mismatch',
      'found',
    ]);
  });

  it('falls back to the given default colours and fades dim cells', () => {
    const fallback = { fill: '#111', textColor: '#eee' };
    expect(getCharStripCellStyle('default', fallback)).toEqual(fallback);
    expect(getCharStripCellStyle('dim', fallback)).toEqual({
      ...fallback,
      opacity: 0.4,
    });
  });
});
