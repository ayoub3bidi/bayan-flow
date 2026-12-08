/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderWithProviders, screen, within } from '../../test/testUtils';
import i18n from '../../i18n';
import SocialProofStrip from './SocialProofStrip';
import { SHOW_LANDING_SOCIAL_PROOF } from './landingSocialProof';
import { CATEGORY_COUNT, TOTAL_ALGORITHM_COUNT } from './landingCounts';

describe('landingSocialProof', () => {
  it('is enabled now that the strip shows registry-backed facts', () => {
    expect(SHOW_LANDING_SOCIAL_PROOF).toBe(true);
  });
});

describe('SocialProofStrip', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  it.each([
    ['algorithms', TOTAL_ALGORITHM_COUNT],
    ['categories', CATEGORY_COUNT],
    ['languages', 3],
  ])('renders the %s tile with its registry-backed number', (key, count) => {
    renderWithProviders(<SocialProofStrip />);
    const tile = screen.getByTestId(`social-proof-${key}`);
    // The rolling digit columns are aria-hidden; the real value is exposed once.
    expect(tile.querySelector('.sr-only')).toHaveTextContent(
      new RegExp(`^${count}$`)
    );
    expect(tile).toHaveTextContent(
      i18n.t(`landing.socialProof.items.${key}.label`)
    );
    expect(tile).toHaveTextContent(
      i18n.t(`landing.socialProof.items.${key}.caption`)
    );
  });

  it('renders each icon as a decorative watermark', () => {
    renderWithProviders(<SocialProofStrip />);
    for (const key of ['algorithms', 'categories', 'languages']) {
      expect(screen.getByTestId(`social-proof-icon-${key}`)).toHaveAttribute(
        'aria-hidden',
        'true'
      );
    }
  });

  it('renders three tiles inside an accessible region', () => {
    renderWithProviders(<SocialProofStrip />);
    const region = screen.getByLabelText(
      i18n.t('landing.socialProof.ariaLabel')
    );
    expect(within(region).getAllByRole('listitem')).toHaveLength(3);
  });
});
