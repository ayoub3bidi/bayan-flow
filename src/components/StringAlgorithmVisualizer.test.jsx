/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { act, renderWithProviders, screen } from '../test/testUtils';
import { describe, expect, it, vi } from 'vitest';
import StringAlgorithmVisualizer from './StringAlgorithmVisualizer.jsx';
import { kmp } from '../algorithms/stringAlgorithms/kmp.js';
import i18n from '../i18n';

const steps = kmp({ text: 'ABABCABAB', pattern: 'ABAB' });

describe('StringAlgorithmVisualizer', () => {
  it('draws the strip left to right with the step text and badges', () => {
    const step = steps[0];
    renderWithProviders(
      <StringAlgorithmVisualizer
        strip={step.strip}
        graphArtifacts={step.graphArtifacts}
        description={step.description}
        algorithm="kmp"
      />
    );
    expect(screen.getByTestId('char-strip-frame')).toHaveAttribute(
      'dir',
      'ltr'
    );
    expect(
      screen.getByRole('img', { name: 'Text and pattern strip' })
    ).toBeInTheDocument();
    expect(screen.getByText('Phase 1: build LPS')).toBeInTheDocument();
    expect(
      screen.getByText(/build the LPS table of "ABAB"/)
    ).toBeInTheDocument();
  });

  it('translates the current step when the language changes', async () => {
    const step = steps.at(-1);
    renderWithProviders(
      <StringAlgorithmVisualizer
        strip={step.strip}
        graphArtifacts={step.graphArtifacts}
        description={step.description}
        algorithm="kmp"
      />
    );
    expect(screen.getByText(/matches at \[0, 5\]/)).toBeInTheDocument();
    await act(() => i18n.changeLanguage('fr'));
    expect(screen.getByText(/occurrences en \[0, 5\]/)).toBeInTheDocument();
    await act(() => i18n.changeLanguage('en'));
  });

  it('shows the complexity panel shortly after completion', () => {
    vi.useFakeTimers();
    const step = steps.at(-1);
    renderWithProviders(
      <StringAlgorithmVisualizer
        strip={step.strip}
        description={step.description}
        isComplete
        algorithm="kmp"
      />
    );
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.queryByTestId('char-strip-frame')).toBeNull();
    vi.useRealTimers();
  });
});
