/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

export const WRAP_COLUMNS = 7;

/**
 * Wraps a one- or two-row table into chunks of WRAP_COLUMNS columns, each
 * under its own index row, so a 13-cell table stays readable on a phone.
 */
export function wrapTableRow(matrix, size = WRAP_COLUMNS) {
  const rowLabels = [];
  const cells = [];
  const cellStates = [];
  const pad = (list, fill) => [
    ...list,
    ...Array(size - list.length).fill(fill),
  ];
  for (let start = 0; start < matrix.cells[0].length; start += size) {
    const end = start + size;
    rowLabels.push(matrix.columnLabels?.length ? 'i' : '', ...matrix.rowLabels);
    cells.push(
      pad(matrix.columnLabels.slice(start, end), ''),
      ...matrix.cells.map(row => pad(row.slice(start, end), ''))
    );
    cellStates.push(
      Array(size).fill('label'),
      ...matrix.cellStates.map(row => pad(row.slice(start, end), 'label'))
    );
  }
  return { rowLabels, columnLabels: Array(size).fill(''), cells, cellStates };
}
