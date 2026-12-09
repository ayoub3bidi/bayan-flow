/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect } from 'vitest';
import { ALGORITHM_TYPE_LIST } from '../../constants';
import { CATEGORY_CONFIG } from '../../registry/categoryConfig';
import {
  TOTAL_ALGORITHM_COUNT,
  CATEGORY_COUNT,
  ANONYMOUS_ALGORITHM_COUNT,
} from './landingCounts';

describe('landingCounts', () => {
  it('counts every registered algorithm', () => {
    const keys = ALGORITHM_TYPE_LIST.flatMap(
      type => CATEGORY_CONFIG[type].algorithmKeys
    );
    expect(TOTAL_ALGORITHM_COUNT).toBe(keys.length);
  });

  it('counts every category', () => {
    expect(CATEGORY_COUNT).toBe(ALGORITHM_TYPE_LIST.length);
  });

  it('keeps the anonymous allowlist smaller than the full catalog', () => {
    expect(ANONYMOUS_ALGORITHM_COUNT).toBeGreaterThan(0);
    expect(ANONYMOUS_ALGORITHM_COUNT).toBeLessThan(TOTAL_ALGORITHM_COUNT);
  });
});
