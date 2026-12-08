/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import RoadmapHero from './RoadmapHero';
import {
  TOTAL_ALGORITHM_COUNT,
  CATEGORY_COUNT,
} from '../landing/landingCounts';
import { roadmapData } from '../../data/roadmapData';

const { mockIsProductionMainBranch } = vi.hoisted(() => ({
  mockIsProductionMainBranch: vi.fn(() => false),
}));

vi.mock('../../utils/deployContext', () => ({
  isProductionMainBranch: () => mockIsProductionMainBranch(),
}));

vi.mock('./ReleaseGrowthChart', () => ({
  default: () => <div data-testid="release-growth-chart" />,
}));

// The <dd> holding the number sits next to its <dt> label.
const statValue = label =>
  screen.getByText(label).parentElement.querySelector('dd').textContent;

describe('RoadmapHero', () => {
  beforeEach(() => {
    mockIsProductionMainBranch.mockReturnValue(false);
  });

  describe('Dev feedback note (production main only)', () => {
    it('does not show dev / GitHub feedback note when not production main', () => {
      render(<RoadmapHero />);
      expect(
        screen.queryByRole('link', { name: /dev version/i })
      ).not.toBeInTheDocument();
    });

    it('shows dev / GitHub feedback note when production main', () => {
      mockIsProductionMainBranch.mockReturnValue(true);
      render(<RoadmapHero />);
      expect(
        screen.getByRole('link', { name: /dev version/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: /creating an issue/i })
      ).toBeInTheDocument();
    });
  });

  it('renders the title as the only h1 and the subtitle', () => {
    render(<RoadmapHero />);
    const section = screen.getByTestId('roadmap-hero');
    expect(section.tagName).toBe('SECTION');
    expect(within(section).getAllByRole('heading', { level: 1 })).toHaveLength(
      1
    );
    expect(screen.getByText('The Product Journey')).toBeInTheDocument();
    expect(screen.getByText(/Every update, every DevLog/)).toBeInTheDocument();
  });

  it('shows stats computed from the registry and the roadmap', () => {
    render(<RoadmapHero />);
    expect(statValue('algorithms')).toBe(String(TOTAL_ALGORITHM_COUNT));
    expect(statValue('categories')).toBe(String(CATEGORY_COUNT));
    expect(statValue('releases shipped')).toBe(
      String(roadmapData.filter(r => r.status === 'completed').length)
    );
    expect(statValue('languages')).toBe('3');
  });

  it('includes the release growth chart', () => {
    render(<RoadmapHero />);
    expect(screen.getByTestId('release-growth-chart')).toBeInTheDocument();
  });
});
