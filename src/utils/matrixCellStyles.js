/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/** Fill and text colours for matrix / DP table cells, by cell state. */
const MATRIX_CELL_STYLES = Object.freeze({
  current: { fill: '#fed7aa', textColor: '#9a3412' },
  updated: { fill: '#bbf7d0', textColor: '#166534' },
  considering: { fill: '#bfdbfe', textColor: '#1d4ed8' },
  // Cells the current cell is built from (DP tables).
  dependency: { fill: '#e9d5ff', textColor: '#6b21a8' },
  // Cells of the answer (DP backtrack / result).
  path: { fill: '#fde68a', textColor: '#92400e' },
  // Plain text in the grid (index rows of a wrapped DP table).
  label: {
    fill: 'transparent',
    stroke: 'transparent',
    textColor: 'var(--color-text-secondary)',
  },
});

export function getMatrixCellStyle(state) {
  return (
    MATRIX_CELL_STYLES[state] ?? {
      fill: 'var(--color-bg)',
      textColor: 'var(--color-text-primary)',
    }
  );
}
