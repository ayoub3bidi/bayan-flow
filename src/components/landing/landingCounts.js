/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { CATEGORY_CONFIG } from '../../registry/categoryConfig';
import { ANONYMOUS_TIER_ALGORITHMS } from '../../constants/algorithmEntitlements';

/** Landing copy interpolates these so marketing numbers never drift from the registry. */
export const TOTAL_ALGORITHM_COUNT = Object.values(CATEGORY_CONFIG).reduce(
  (sum, cat) => sum + cat.algorithmKeys.length,
  0
);

export const CATEGORY_COUNT = Object.keys(CATEGORY_CONFIG).length;

export const ANONYMOUS_ALGORITHM_COUNT = Object.values(
  ANONYMOUS_TIER_ALGORITHMS
).reduce((sum, set) => sum + set.size, 0);
