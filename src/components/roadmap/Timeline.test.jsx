/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Timeline from './Timeline';

vi.mock('./TimelineItem', () => ({
  default: ({ title, index }) => (
    <li data-testid={`timeline-item-${index}`}>{title}</li>
  ),
}));

vi.mock('../ui/Container', () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock('../../data/roadmapData', () => ({
  roadmapData: [
    { id: 1, title: 'Feature 1' },
    { id: 2, title: 'Feature 2' },
    { id: 3, title: 'Feature 3' },
  ],
}));

describe('Timeline', () => {
  it('renders one ordered item per release, in order', () => {
    render(<Timeline />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(list.children).toHaveLength(3);
    expect(list.children[0]).toHaveTextContent('Feature 1');
    expect(list.children[2]).toHaveTextContent('Feature 3');
  });

  it('passes the index to each item', () => {
    render(<Timeline />);
    expect(screen.getByTestId('timeline-item-1')).toHaveTextContent(
      'Feature 2'
    );
  });

  it('draws the scroll-driven spine outside the list', () => {
    render(<Timeline />);
    const fill = screen.getByTestId('timeline-spine-fill');
    expect(fill).toHaveAttribute('aria-hidden');
    expect(screen.getByRole('list').contains(fill)).toBe(false);
  });

  it('localizes checkpoints by id when a translation exists', async () => {
    const { default: i18n } = await import('../../i18n');
    await i18n.changeLanguage('fr');
    try {
      render(<Timeline />);
      // fr overrides id 1's title from translation.json
      expect(screen.getByTestId('timeline-item-0')).not.toHaveTextContent(
        'Feature 1'
      );
    } finally {
      await i18n.changeLanguage('en');
    }
  });
});
