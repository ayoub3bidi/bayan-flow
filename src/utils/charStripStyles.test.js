/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  CHAR_STRIP_LEGEND_STATES,
  getCharStripCellStyle,
} from './charStripStyles.js';

describe('getCharStripCellStyle', () => {
  it('gives every legend state its own fill', () => {
    const fills = CHAR_STRIP_LEGEND_STATES.map(
      state => getCharStripCellStyle(state).fill
    );
    expect(new Set(fills).size).toBe(fills.length);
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
