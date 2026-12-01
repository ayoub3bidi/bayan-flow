/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CharStripSvg from './CharStripSvg.jsx';
import { getCharStripLayout } from '../utils/charStripLayout.js';

const colors = {
  border: '#999',
  label: '#666',
  index: '#666',
  pointer: '#00f',
};

function renderStrip(strip, offset = strip.offset) {
  const layout = getCharStripLayout({
    textLength: strip.text.length,
    viewportWidth: 960,
    viewportHeight: 400,
  });
  return render(
    <svg>
      <CharStripSvg
        strip={strip}
        layout={layout}
        offset={offset}
        windowStart={0}
        colors={colors}
      />
    </svg>
  );
}

const strip = {
  text: ['A', 'B', 'A', 'B', 'C'],
  textStates: ['match', 'match', 'mismatch', 'default', 'default'],
  pattern: ['A', 'B', 'C'],
  patternStates: ['match', 'match', 'mismatch'],
  offset: 2,
  helper: { label: 'LPS', values: [0, 0, null], states: [] },
  pointers: [
    { id: 'i', row: 'text', index: 2 },
    { id: 'j', row: 'pattern', index: 2 },
  ],
};

describe('CharStripSvg', () => {
  it('draws every text character, the pattern, the helper row and both pointers', () => {
    renderStrip(strip);
    expect(screen.getAllByTestId('char-strip-text-cell')).toHaveLength(5);
    expect(screen.getByText('LPS')).toBeInTheDocument();
    expect(screen.getByTestId('char-strip-pointer-i')).toBeInTheDocument();
    expect(screen.getByTestId('char-strip-pointer-j')).toBeInTheDocument();
  });

  it('slides the pattern group to the offset', () => {
    const { container } = renderStrip(strip, 2);
    const cellSize = getCharStripLayout({
      textLength: 5,
      viewportWidth: 960,
      viewportHeight: 400,
    }).cellSize;
    const slide = screen.getByTestId('char-strip-pattern').parentElement;
    expect(slide.getAttribute('transform')).toBe(
      `translate(${2 * cellSize} 0)`
    );
    expect(container.querySelector('clipPath')).not.toBeNull();
  });
});
