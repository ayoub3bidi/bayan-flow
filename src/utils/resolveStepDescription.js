/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import i18n from '../i18n';

/**
 * Turns a step's description into text in the given (or current) language.
 * A description is a StepText ({ key, params }, from describeText /
 * getAlgorithmDescription), a bare i18n key, or plain text. StepText params
 * that are StepTexts themselves are translated first.
 *
 * @param {import('./algorithmTranslations.js').StepText | string | undefined | null} description
 * @param {string} [lng] - i18n language code (e.g. from export); uses current language if omitted
 * @returns {string}
 */
export function resolveStepDescription(description, lng) {
  if (description == null || description === '') return '';
  const opts = lng ? { lng } : undefined;
  if (typeof description === 'object' && typeof description.key === 'string') {
    const params = Object.fromEntries(
      Object.entries(description.params ?? {}).map(([name, value]) => [
        name,
        value !== null && typeof value === 'object' && 'key' in value
          ? resolveStepDescription(value, lng)
          : value,
      ])
    );
    return i18n.t(description.key, { ...params, ...opts });
  }
  if (typeof description !== 'string') return String(description);
  if (i18n.exists(description, opts)) {
    return i18n.t(description, opts);
  }
  return description;
}
