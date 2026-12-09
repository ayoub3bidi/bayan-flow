/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TechPattern from './TechPattern';

describe('TechPattern', () => {
  it('renders one decorative, non-interactive, viewport-fixed layer', () => {
    render(<TechPattern />);
    const layer = screen.getByTestId('landing-ambient');
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer).toHaveClass('fixed', 'inset-0', 'pointer-events-none');
  });

  it('renders the dot grid, both glows and the lit grid inside the primary glow', () => {
    const { container } = render(<TechPattern />);
    expect(
      container.querySelector('.landing-ambient__dots')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.landing-ambient__glow--b')
    ).toBeInTheDocument();
    expect(
      container.querySelector(
        '.landing-ambient__glow--a > .landing-ambient__lit'
      )
    ).toBeInTheDocument();
  });
});
