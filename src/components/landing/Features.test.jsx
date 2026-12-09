/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import { within } from '@testing-library/react';
import { renderWithI18n, screen } from '../../test/testUtils';
import i18n from '../../i18n';
import Features from './Features';
import { TOTAL_ALGORITHM_COUNT } from './landingCounts';

const SPOTLIGHT_KEYS = ['control', 'python', 'blocks'];
const MORE_KEYS = [
  'pseudocode',
  'insight',
  'notes',
  'sound',
  'fullscreen',
  'videoExport',
];

describe('Features', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders the heading and subheading', () => {
    renderWithI18n(<Features />);
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: i18n.t('landing.features.heading'),
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(i18n.t('landing.features.subheading'))
    ).toBeInTheDocument();
  });

  it('renders three spotlights in order, each with a lazy, sized screenshot', () => {
    renderWithI18n(<Features />);
    const articles = screen.getAllByTestId(/^feature-spotlight-/);
    expect(articles.map(a => a.dataset.testid)).toEqual(
      SPOTLIGHT_KEYS.map(k => `feature-spotlight-${k}`)
    );
    for (const key of SPOTLIGHT_KEYS) {
      const article = screen.getByTestId(`feature-spotlight-${key}`);
      const img = within(article).getByRole('img', {
        name: i18n.t(`landing.features.spotlights.${key}.alt`),
      });
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).toHaveAttribute('width');
      expect(img).toHaveAttribute('height');
    }
  });

  it('ships every spotlight image it references', () => {
    renderWithI18n(<Features />);
    for (const img of screen.getAllByRole('img')) {
      const file = resolve(
        process.cwd(),
        'public',
        img.getAttribute('src').slice(1)
      );
      expect(existsSync(file)).toBe(true);
    }
  });

  it('alternates the screenshot side on the middle spotlight', () => {
    renderWithI18n(<Features />);
    const textCol = key =>
      screen.getByTestId(`feature-spotlight-${key}`).firstElementChild;
    expect(textCol('control')).not.toHaveClass('lg:order-last');
    expect(textCol('python')).toHaveClass('lg:order-last');
    expect(textCol('blocks')).not.toHaveClass('lg:order-last');
  });

  it('shows the New badge only on Blocks and interpolates the algorithm count', () => {
    renderWithI18n(<Features />);
    const blocks = screen.getByTestId('feature-spotlight-blocks');
    expect(
      within(blocks).getByText(
        i18n.t('landing.features.spotlights.blocks.badge')
      )
    ).toBeInTheDocument();
    expect(blocks).toHaveTextContent(`${TOTAL_ALGORITHM_COUNT} algorithms`);
    expect(
      within(screen.getByTestId('feature-spotlight-control')).queryByText(
        i18n.t('landing.features.spotlights.blocks.badge')
      )
    ).not.toBeInTheDocument();
  });

  it('lists the remaining features compactly', () => {
    renderWithI18n(<Features />);
    for (const key of MORE_KEYS) {
      expect(
        screen.getByText(i18n.t(`landing.features.${key}.title`))
      ).toBeInTheDocument();
    }
  });

  it.each(['fr', 'ar'])('renders %s copy', async lng => {
    await i18n.changeLanguage(lng);
    renderWithI18n(<Features />);
    expect(
      screen.getByText(i18n.t('landing.features.spotlights.python.title'))
    ).toBeInTheDocument();
  });
});
