/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import JourneyNextSteps from './JourneyNextSteps';

describe('JourneyNextSteps', () => {
  it('offers the app, the Pro waitlist and the DevLogs', () => {
    render(
      <MemoryRouter>
        <JourneyNextSteps />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('heading', { name: 'Be part of what comes next' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /open the visualizer/i })
    ).toHaveAttribute('href', '/app');
    expect(
      screen.getByRole('link', { name: /join the pro waitlist/i })
    ).toHaveAttribute('href', '/pro');
    const devlogs = screen.getByRole('link', { name: /watch the devlogs/i });
    expect(devlogs.getAttribute('href')).toContain(
      'list=PLxwZj5_tQTaWbGevDtdrm8ajz9MBnLWTm'
    );
    expect(devlogs).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
