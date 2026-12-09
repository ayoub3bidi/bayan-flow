/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ReleaseGrowthChart from './ReleaseGrowthChart';
import { roadmapData } from '../../data/roadmapData';

describe('ReleaseGrowthChart', () => {
  it('renders one bar button per release', () => {
    render(<ReleaseGrowthChart />);
    expect(screen.getAllByRole('button')).toHaveLength(roadmapData.length);
  });

  it('labels shipped bars with their count and planned ones as coming next', () => {
    render(<ReleaseGrowthChart />);
    expect(
      screen.getByRole('button', { name: 'Version 0.5.0: 45 algorithms' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Version 0.7.0: coming next' })
    ).toHaveTextContent('?');
  });

  it('scrolls to the release card when a bar is clicked', () => {
    const card = document.createElement('li');
    card.id = 'release-v0-4-0';
    card.scrollIntoView = vi.fn();
    document.body.appendChild(card);
    try {
      render(<ReleaseGrowthChart />);
      fireEvent.click(screen.getByRole('button', { name: /^Version 0\.4\.0/ }));
      expect(card.scrollIntoView).toHaveBeenCalledWith(
        expect.objectContaining({ block: 'start' })
      );
    } finally {
      card.remove();
    }
  });

  it('does not throw when the target card is missing', () => {
    render(<ReleaseGrowthChart />);
    expect(() =>
      fireEvent.click(screen.getByRole('button', { name: /^Version 0\.1\.0/ }))
    ).not.toThrow();
  });
});
