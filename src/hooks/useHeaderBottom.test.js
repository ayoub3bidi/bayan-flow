/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { measureHeaderBottom, useHeaderBottom } from './useHeaderBottom';

function mountHeader(bottom) {
  const header = document.createElement('header');
  header.getBoundingClientRect = vi.fn(() => ({ bottom }));
  document.body.appendChild(header);
  return header;
}

describe('useHeaderBottom', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('returns 0 when there is no header (full screen)', () => {
    expect(measureHeaderBottom()).toBe(0);
  });

  it('clamps a scrolled-away header to 0', () => {
    mountHeader(-40);
    expect(measureHeaderBottom()).toBe(0);
  });

  it('includes the banner height above the header', () => {
    mountHeader(125);
    const { result } = renderHook(() => useHeaderBottom(true));
    expect(result.current).toBe(125);
  });

  it('re-measures on scroll while active', () => {
    const header = mountHeader(125);
    const { result } = renderHook(() => useHeaderBottom(true));
    header.getBoundingClientRect.mockReturnValue({ bottom: 30 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(result.current).toBe(30);
  });

  it('keeps the default while inactive', () => {
    mountHeader(125);
    const { result } = renderHook(() => useHeaderBottom(false));
    expect(result.current).toBe(56);
  });
});
