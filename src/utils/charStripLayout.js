/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Row heights in cell units, top to bottom: text pointer, index, text, gap, pattern, helper, pattern pointer.
const ROW_UNITS = {
  pointer: 0.7,
  index: 0.55,
  text: 1,
  gap: 0.45,
  pattern: 1,
  helper: 0.85,
};
const TOTAL_UNITS =
  ROW_UNITS.pointer * 2 +
  ROW_UNITS.index +
  ROW_UNITS.text +
  ROW_UNITS.gap +
  ROW_UNITS.pattern +
  ROW_UNITS.helper;

/**
 * Geometry for the character strip (text row, sliding pattern row, helper row).
 * When the whole text can't fit at `minCell`, the strip shows a window of
 * `windowCount` cells; `getCharStripWindowStart` picks where it sits.
 *
 * @param {{ textLength: number, viewportWidth: number, viewportHeight: number,
 *   sidePadding?: number, labelWidth?: number, minCell?: number, maxCell?: number }} args
 */
export function getCharStripLayout({
  textLength,
  viewportWidth,
  viewportHeight,
  sidePadding = 24,
  labelWidth = 56,
  minCell = 30,
  maxCell = 72,
}) {
  const length = Math.max(1, textLength);
  const availableWidth = Math.max(
    1,
    viewportWidth - sidePadding * 2 - labelWidth
  );
  const heightCell = viewportHeight / TOTAL_UNITS;
  const fitCell = Math.floor(Math.min(availableWidth / length, heightCell));
  const cellSize = clamp(fitCell, Math.min(minCell, heightCell), maxCell);
  const windowCount = Math.max(
    1,
    Math.min(length, Math.floor(availableWidth / cellSize))
  );
  const windowed = windowCount < length;
  const stripWidth = windowCount * cellSize;
  const gridX = Math.round(
    sidePadding + labelWidth + (availableWidth - stripWidth) / 2
  );
  const totalHeight = TOTAL_UNITS * cellSize;
  let y = Math.max(0, Math.round((viewportHeight - totalHeight) / 2));
  const rows = {};
  rows.textPointer = y;
  y += ROW_UNITS.pointer * cellSize;
  rows.index = y;
  y += ROW_UNITS.index * cellSize;
  rows.text = y;
  y += (ROW_UNITS.text + ROW_UNITS.gap) * cellSize;
  rows.pattern = y;
  y += ROW_UNITS.pattern * cellSize;
  rows.helper = y;
  y += ROW_UNITS.helper * cellSize;
  rows.patternPointer = y;

  const cellInset = clamp(Math.round(cellSize * 0.1), 3, 8);
  return {
    viewportWidth,
    viewportHeight,
    cellSize,
    drawCellSize: cellSize - cellInset,
    cellInset,
    cellRadius: clamp(Math.round(cellSize * 0.18), 4, 12),
    helperHeight: ROW_UNITS.helper * cellSize,
    pointerHeight: ROW_UNITS.pointer * cellSize,
    indexHeight: ROW_UNITS.index * cellSize,
    windowCount,
    windowed,
    gridX,
    labelX: gridX - 10,
    stripWidth,
    rows,
    charFontSize: clamp(Math.round(cellSize * 0.5), 12, 34),
    smallFontSize: clamp(Math.round(cellSize * 0.32), 10, 22),
  };
}

/**
 * First visible text index: keeps the pattern (and the text pointer) centred,
 * clamped so the window never runs past either end of the text.
 *
 * @param {{ windowCount: number }} layout
 * @param {{ textLength: number, offset?: number, patternLength?: number, focusIndex?: number|null }} args
 */
export function getCharStripWindowStart(
  layout,
  { textLength, offset = 0, patternLength = 0, focusIndex = null }
) {
  const maxStart = Math.max(0, textLength - layout.windowCount);
  if (maxStart === 0) return 0;
  const centre = focusIndex ?? offset + Math.max(0, patternLength - 1) / 2;
  return clamp(centre - (layout.windowCount - 1) / 2, 0, maxStart);
}
