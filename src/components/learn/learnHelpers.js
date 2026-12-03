/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { COMPLEXITY_FUNCTIONS } from '@/constants';

const PATH_SWING_PX = 70;

/** Winding offset for the i-th node of a unit (Duolingo-style zig-zag). */
export function getPathOffset(index, isRtl) {
  const offset = Math.round(Math.sin((index * Math.PI) / 4) * PATH_SWING_PX);
  return (isRtl ? -offset : offset) || 0;
}

/** Worst-case checks: linear search looks at every item, binary halves each time. */
export function getSearchChecks(n) {
  return {
    linear: COMPLEXITY_FUNCTIONS['O(n)'](n),
    binary: Math.floor(COMPLEXITY_FUNCTIONS['O(log n)'](n)) + 1,
  };
}
