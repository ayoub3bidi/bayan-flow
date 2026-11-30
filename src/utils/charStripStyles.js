/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/** Fill and text colours for character-strip cells, by cell state. */
const CHAR_STRIP_STYLES = Object.freeze({
  comparing: { fill: '#bfdbfe', textColor: '#1d4ed8' },
  match: { fill: '#bbf7d0', textColor: '#166534' },
  mismatch: { fill: '#fecaca', textColor: '#991b1b' },
  // A full occurrence of the pattern.
  found: { fill: '#fde68a', textColor: '#92400e' },
  // Helper cells: the one being written, and the one a fallback reads.
  current: { fill: '#fed7aa', textColor: '#9a3412' },
  dependency: { fill: '#e9d5ff', textColor: '#6b21a8' },
  updated: { fill: '#bbf7d0', textColor: '#166534' },
});

export const CHAR_STRIP_LEGEND_STATES = Object.freeze([
  'match',
  'mismatch',
  'found',
  'dependency',
]);

/**
 * @param {string} state
 * @param {{ fill: string, textColor: string }} [fallback] - colours for `default` / `dim`
 */
export function getCharStripCellStyle(
  state,
  fallback = {
    fill: 'var(--color-bg)',
    textColor: 'var(--color-text-primary)',
  }
) {
  const style = CHAR_STRIP_STYLES[state] ?? fallback;
  return state === 'dim' ? { ...fallback, opacity: 0.4 } : style;
}
