/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  getCharStripLayout,
  getCharStripWindowStart,
} from './charStripLayout.js';

const wide = { viewportWidth: 960, viewportHeight: 400 };
const narrow = {
  viewportWidth: 360,
  viewportHeight: 300,
  sidePadding: 8,
  labelWidth: 36,
  minCell: 26,
};

describe('getCharStripLayout', () => {
  it('fits a 24-character text on desktop without a window', () => {
    const layout = getCharStripLayout({ textLength: 24, ...wide });
    expect(layout.windowed).toBe(false);
    expect(layout.windowCount).toBe(24);
    expect(layout.gridX + layout.stripWidth).toBeLessThanOrEqual(960);
  });

  it('keeps cells readable on a phone by showing a window of the text', () => {
    const layout = getCharStripLayout({ textLength: 24, ...narrow });
    expect(layout.cellSize).toBeGreaterThanOrEqual(26);
    expect(layout.windowed).toBe(true);
    expect(layout.windowCount).toBeLessThan(24);
    expect(layout.gridX + layout.stripWidth).toBeLessThanOrEqual(360);
  });

  it('stacks the rows top to bottom inside the viewport', () => {
    const { rows, viewportHeight, pointerHeight } = getCharStripLayout({
      textLength: 12,
      ...wide,
    });
    expect(rows.textPointer).toBeLessThan(rows.index);
    expect(rows.index).toBeLessThan(rows.text);
    expect(rows.text).toBeLessThan(rows.pattern);
    expect(rows.pattern).toBeLessThan(rows.helper);
    expect(rows.helper).toBeLessThan(rows.patternPointer);
    expect(rows.patternPointer + pointerHeight).toBeLessThanOrEqual(
      viewportHeight + 1
    );
  });

  it('caps the cell size for short texts', () => {
    expect(getCharStripLayout({ textLength: 3, ...wide }).cellSize).toBe(72);
  });
});

describe('getCharStripWindowStart', () => {
  it('is 0 when the whole text is visible', () => {
    const layout = getCharStripLayout({ textLength: 12, ...wide });
    expect(getCharStripWindowStart(layout, { textLength: 12, offset: 9 })).toBe(
      0
    );
  });

  it('centres on the focus index and clamps at both ends', () => {
    const layout = getCharStripLayout({ textLength: 24, ...narrow });
    const maxStart = 24 - layout.windowCount;
    expect(
      getCharStripWindowStart(layout, { textLength: 24, focusIndex: 0 })
    ).toBe(0);
    expect(
      getCharStripWindowStart(layout, { textLength: 24, focusIndex: 23 })
    ).toBe(maxStart);
    const middle = getCharStripWindowStart(layout, {
      textLength: 24,
      focusIndex: 12,
    });
    expect(12).toBeGreaterThanOrEqual(middle);
    expect(12).toBeLessThan(middle + layout.windowCount);
  });

  it('keeps the pattern in view when there is no focus index', () => {
    const layout = getCharStripLayout({ textLength: 24, ...narrow });
    const start = getCharStripWindowStart(layout, {
      textLength: 24,
      offset: 14,
      patternLength: 4,
    });
    expect(14).toBeGreaterThanOrEqual(start);
    expect(18).toBeLessThanOrEqual(start + layout.windowCount);
  });
});
