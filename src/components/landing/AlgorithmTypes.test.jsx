/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { renderWithI18n, screen } from '../../test/testUtils';
import i18n from '../../i18n';
import AlgorithmTypes from './AlgorithmTypes';
import { ALGORITHM_TYPE_LIST } from '../../constants';
import { CATEGORY_CONFIG } from '../../registry/categoryConfig';
import { getNodeAppLink } from '../../constants/learningPath';
import { isAlgorithmFreeForAnonymous } from '../../constants/algorithmEntitlements';

const authRef = { current: { isAuthenticated: false, isLoading: false } };

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => authRef.current,
}));

const renderComponent = () =>
  renderWithI18n(
    <MemoryRouter>
      <AlgorithmTypes />
    </MemoryRouter>
  );

const lockedLabel = () => i18n.t('landing.algorithmTypes.locked');

describe('AlgorithmTypes', () => {
  beforeEach(async () => {
    authRef.current = { isAuthenticated: false, isLoading: false };
    await i18n.changeLanguage('en');
  });

  it('renders the heading and subheading', () => {
    renderComponent();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: i18n.t('landing.algorithmTypes.heading'),
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(i18n.t('landing.algorithmTypes.subheading'))
    ).toBeInTheDocument();
  });

  it('renders one tile per registered category with its title', () => {
    renderComponent();
    for (const type of ALGORITHM_TYPE_LIST) {
      const tile = screen.getByTestId(`algorithm-type-${type}`);
      expect(within(tile).getByRole('heading', { level: 3 })).toHaveTextContent(
        i18n.t(`landing.algorithmTypes.${type}.title`)
      );
    }
  });

  it('links every algorithm chip to its deep link in the app', () => {
    renderComponent();
    for (const type of ALGORITHM_TYPE_LIST) {
      const cfg = CATEGORY_CONFIG[type];
      const tile = screen.getByTestId(`algorithm-type-${type}`);
      const links = within(tile).getAllByRole('link');
      expect(links).toHaveLength(cfg.algorithmKeys.length);
      cfg.algorithmKeys.forEach((key, i) => {
        expect(links[i]).toHaveAttribute(
          'href',
          getNodeAppLink({ category: type, algorithmKey: key })
        );
        expect(links[i]).toHaveTextContent(i18n.t(`${cfg.i18nPrefix}.${key}`));
      });
    }
  });

  it('shows each category count as a decorative watermark with an accessible equivalent', () => {
    renderComponent();
    for (const type of ALGORITHM_TYPE_LIST) {
      const count = CATEGORY_CONFIG[type].algorithmKeys.length;
      const watermark = screen.getByTestId(`algorithm-type-count-${type}`);
      expect(watermark).toHaveAttribute('aria-hidden', 'true');
      expect(watermark).toHaveTextContent(String(count));
      expect(
        within(screen.getByTestId(`algorithm-type-${type}`)).getByRole(
          'heading',
          { level: 3 }
        )
      ).toHaveTextContent(i18n.t('landing.algorithmTypes.count', { count }));
    }
  });

  it('marks exactly the non-allowlisted algorithms as locked for signed-out visitors', () => {
    renderComponent();
    expect(screen.getByTestId('algorithm-lock-legend')).toBeInTheDocument();
    for (const type of ALGORITHM_TYPE_LIST) {
      const cfg = CATEGORY_CONFIG[type];
      const links = within(
        screen.getByTestId(`algorithm-type-${type}`)
      ).getAllByRole('link');
      cfg.algorithmKeys.forEach((key, i) => {
        const locked = !isAlgorithmFreeForAnonymous(key, type);
        if (locked) {
          expect(links[i]).toHaveTextContent(lockedLabel());
        } else {
          expect(links[i]).not.toHaveTextContent(lockedLabel());
        }
      });
    }
  });

  it('shows no locks once signed in', () => {
    authRef.current = { isAuthenticated: true, isLoading: false };
    renderComponent();
    expect(
      screen.queryByTestId('algorithm-lock-legend')
    ).not.toBeInTheDocument();
    expect(screen.queryAllByText(lockedLabel())).toHaveLength(0);
  });

  it('shows no locks while auth is still loading', () => {
    authRef.current = { isAuthenticated: false, isLoading: true };
    renderComponent();
    expect(screen.queryAllByText(lockedLabel())).toHaveLength(0);
  });

  it('stretches a lone last tile across the full lg row', () => {
    renderComponent();
    const last = ALGORITHM_TYPE_LIST[ALGORITHM_TYPE_LIST.length - 1];
    const tile = screen.getByTestId(`algorithm-type-${last}`);
    if (ALGORITHM_TYPE_LIST.length % 3 === 1) {
      expect(tile).toHaveClass('lg:col-span-3');
    } else {
      expect(tile).not.toHaveClass('lg:col-span-3');
    }
  });

  it.each(['fr', 'ar'])('renders %s copy', async lng => {
    await i18n.changeLanguage(lng);
    renderComponent();
    expect(
      screen.getByText(i18n.t('landing.algorithmTypes.heading'))
    ).toBeInTheDocument();
  });
});
