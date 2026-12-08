/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { renderWithI18n, screen } from '../../test/testUtils';
import { BrowserRouter } from 'react-router-dom';
import i18n from '../../i18n';
import FinalCTA from './FinalCTA';

const renderComponent = () =>
  renderWithI18n(
    <BrowserRouter>
      <FinalCTA />
    </BrowserRouter>
  );

describe('FinalCTA', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders the heading as an h2', () => {
    renderComponent();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: i18n.t('landing.finalCTA.heading'),
      })
    ).toBeInTheDocument();
  });

  it('renders the description', () => {
    renderComponent();
    expect(
      screen.getByText(i18n.t('landing.finalCTA.description'))
    ).toBeInTheDocument();
  });

  it('sends the primary action into the app', () => {
    renderComponent();
    const cta = screen.getByRole('link', {
      name: i18n.t('landing.finalCTA.button'),
    });
    expect(cta).toHaveAttribute('href', '/app');
  });

  it('keeps the learning path and product journey as secondary links', () => {
    renderComponent();
    expect(
      screen.getByRole('link', { name: i18n.t('landing.finalCTA.learnPath') })
    ).toHaveAttribute('href', '/learn');
    expect(
      screen.getByRole('link', { name: i18n.t('landing.finalCTA.journey') })
    ).toHaveAttribute('href', '/journey');
  });

  it('has no nested interactive elements', () => {
    const { container } = renderComponent();
    expect(container.querySelector('a a, a button')).not.toBeInTheDocument();
  });

  it.each(['fr', 'ar'])('renders %s copy', async lng => {
    await i18n.changeLanguage(lng);
    renderComponent();
    expect(
      screen.getByText(i18n.t('landing.finalCTA.heading'))
    ).toBeInTheDocument();
  });
});
