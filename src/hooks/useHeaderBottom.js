/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useLayoutEffect, useState } from 'react';

const DEFAULT_HEADER_HEIGHT = 56;

export function measureHeaderBottom() {
  const header = document.querySelector('header');
  if (!header) return 0;
  return Math.max(0, header.getBoundingClientRect().bottom);
}

/**
 * Viewport y where the app header ends. The header is not sticky and the Pro
 * banner can sit above it, so side panels measure instead of assuming 56px.
 */
export function useHeaderBottom(active) {
  const [bottom, setBottom] = useState(DEFAULT_HEADER_HEIGHT);

  useLayoutEffect(() => {
    if (!active) return undefined;
    const measure = () => setBottom(measureHeaderBottom());
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [active]);

  return bottom;
}
