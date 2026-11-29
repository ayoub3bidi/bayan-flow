/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import i18n from '../i18n';
import { resolveStepDescription } from './resolveStepDescription.js';
import {
  ALGORITHM_STEPS,
  describeText,
  getAlgorithmDescription,
} from './algorithmTranslations.js';

describe('resolveStepDescription', () => {
  beforeAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('resolves algorithms.descriptions.* keys used on initial steps', () => {
    expect(resolveStepDescription('algorithms.descriptions.bubbleSort')).toBe(
      'Starting Bubble Sort'
    );
  });

  it('returns plain text unchanged', () => {
    expect(resolveStepDescription('Comparing elements at index 0 and 1')).toBe(
      'Comparing elements at index 0 and 1'
    );
  });

  it('handles empty input', () => {
    expect(resolveStepDescription('')).toBe('');
    expect(resolveStepDescription(null)).toBe('');
    expect(resolveStepDescription(undefined)).toBe('');
  });

  it('resolves keys in a given export language (Arabic)', async () => {
    await i18n.changeLanguage('en');
    expect(
      resolveStepDescription('algorithms.descriptions.bubbleSort', 'ar')
    ).toBe('بدء الترتيب الفقاعي');
  });

  it('translates a step descriptor in the current language when resolved', async () => {
    const step = getAlgorithmDescription(ALGORITHM_STEPS.LCS_BASE);
    await i18n.changeLanguage('en');
    expect(resolveStepDescription(step)).toMatch(/^Base case/);
    await i18n.changeLanguage('fr');
    expect(resolveStepDescription(step)).toMatch(/^Cas de base/);
    await i18n.changeLanguage('en');
  });

  it('interpolates params and resolves nested descriptors', () => {
    const badge = describeText('visualization.topologicalOrderBadge', {
      order: 'A → B',
    });
    expect(resolveStepDescription(badge, 'en')).toBe(
      'Topological order: A → B'
    );
    const nested = describeText('visualization.topologicalOrderBadge', {
      order: getAlgorithmDescription(ALGORITHM_STEPS.LCS_WRITE, {
        i: 1,
        j: 2,
        formula: 'max(0, 1)',
        value: 1,
      }),
    });
    expect(resolveStepDescription(nested, 'fr')).toBe(
      'Ordre topologique : dp[1][2] = max(0, 1) = 1.'
    );
  });

  it('resolves a descriptor in a given export language', () => {
    expect(
      resolveStepDescription(
        getAlgorithmDescription(ALGORITHM_STEPS.LCS_BASE),
        'ar'
      )
    ).toMatch(/^الحالة الأساسية/);
  });
});
