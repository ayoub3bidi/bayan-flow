/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TimelineItem from './TimelineItem';

const baseProps = {
  version: '0.5.0',
  date: 'September 2026',
  title: 'Tree Traversals & Graph Algorithms (0.5.0)',
  highlights: ['First highlight', 'Second highlight'],
  articleUrl: '',
  videoUrl: '',
  categoriesAdded: [],
  status: 'completed',
  index: 0,
};

const renderItem = (props = {}) =>
  render(
    <MemoryRouter>
      <ol>
        <TimelineItem {...baseProps} {...props} />
      </ol>
    </MemoryRouter>
  );

describe('TimelineItem', () => {
  it('renders title without the trailing version, date and highlights', () => {
    renderItem();
    expect(
      screen.getByRole('heading', {
        name: 'Tree Traversals & Graph Algorithms',
      })
    ).toBeInTheDocument();
    expect(screen.getAllByText('September 2026').length).toBeGreaterThan(0);
    const item = screen.getByTestId('timeline-item');
    expect(within(item).getAllByRole('listitem')).toHaveLength(2);
  });

  it('shows the version marker and uses it as the anchor id', () => {
    renderItem();
    expect(screen.getAllByText('v0.5.0').length).toBeGreaterThan(0);
    expect(screen.getByTestId('timeline-item')).toHaveAttribute(
      'id',
      'release-v0-5-0'
    );
  });

  it.each([
    ['completed', 'Completed'],
    ['in-progress', 'In Progress'],
    ['planned', 'Planned'],
  ])('shows the %s status badge', (status, label) => {
    renderItem({ status });
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('falls back to planned for an unknown status', () => {
    renderItem({ status: 'unknown' });
    expect(screen.getByText('Planned')).toBeInTheDocument();
  });

  it('marks only the in-progress release as now building', () => {
    renderItem({ status: 'in-progress' });
    expect(screen.getByText('Now building')).toBeInTheDocument();
  });

  it('does not mark a completed release as now building', () => {
    renderItem();
    expect(screen.queryByText('Now building')).not.toBeInTheDocument();
  });

  it('links each added category to its default algorithm in the app', () => {
    renderItem({ categoriesAdded: ['treeTraversal', 'graphAlgorithm'] });
    const links = screen
      .getAllByRole('link')
      .filter(link => link.getAttribute('href').startsWith('/app'));
    expect(links).toHaveLength(2);
    links.forEach(link => {
      const params = new URL(link.href).searchParams;
      expect(params.get('category')).toBeTruthy();
      expect(params.get('algo')).toBeTruthy();
    });
    expect(links[0].getAttribute('href')).toContain('category=treeTraversal');
  });

  it('renders the article link only when provided', () => {
    const { unmount } = renderItem();
    expect(
      screen.queryByRole('link', { name: /read article/i })
    ).not.toBeInTheDocument();
    unmount();

    renderItem({ articleUrl: 'https://dev.to/x' });
    const link = screen.getByRole('link', { name: /read article/i });
    expect(link).toHaveAttribute('href', 'https://dev.to/x');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders the video facade only when a video is provided', () => {
    const { unmount } = renderItem();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    unmount();

    renderItem({ videoUrl: 'https://www.youtube.com/embed/test123' });
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('shows a waitlist CTA on a planned release at full opacity', () => {
    renderItem({ status: 'planned' });
    expect(
      screen.getByRole('link', { name: 'Join the waitlist' })
    ).toHaveAttribute('href', '/pro');
    expect(
      screen.getByTestId('timeline-item').querySelector('.opacity-60')
    ).toBeNull();
  });

  it('has no waitlist CTA on a shipped release', () => {
    renderItem();
    expect(
      screen.queryByRole('link', { name: 'Join the waitlist' })
    ).not.toBeInTheDocument();
  });
});
