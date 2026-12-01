/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { act, renderWithProviders, screen } from '../test/testUtils';
import { describe, expect, it, vi } from 'vitest';
import StringAlgorithmVisualizer from './StringAlgorithmVisualizer.jsx';
import { kmp } from '../algorithms/stringAlgorithms/kmp.js';
import { ahoCorasick } from '../algorithms/stringAlgorithms/ahoCorasick.js';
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

  it('draws no trie for single-pattern algorithms', () => {
    const step = steps[0];
    renderWithProviders(
      <StringAlgorithmVisualizer
        strip={step.strip}
        graphArtifacts={step.graphArtifacts}
        description={step.description}
        algorithm="kmp"
      />
    );
    expect(screen.queryByTestId('trie-svg')).not.toBeInTheDocument();
  });

  it('draws the Aho-Corasick trie under the strip, inside the LTR frame', () => {
    const acSteps = ahoCorasick({ text: 'USHERS', patterns: ['HE', 'SHE'] });
    const step = acSteps.at(-1);
    renderWithProviders(
      <StringAlgorithmVisualizer
        strip={step.strip}
        trie={step.trie}
        graphArtifacts={step.graphArtifacts}
        description={step.description}
        algorithm="ahoCorasick"
      />
    );
    const frame = screen.getByTestId('char-strip-frame');
    expect(frame).toContainElement(screen.getByTestId('trie-svg'));
    expect(screen.getAllByTestId('trie-node')).toHaveLength(
      step.trie.nodes.length
    );
    expect(screen.getByText('Phase 3: search')).toBeInTheDocument();
    expect(screen.getByText('Current trie node')).toBeInTheDocument();
  });

  it('shows the Aho-Corasick match count instead of the list on phones', () => {
    const step = ahoCorasick({ text: 'USHERS', patterns: ['HE', 'SHE'] }).at(
      -1
    );
    const renderAt = narrow => {
      const spy = vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
        matches: narrow && query === '(max-width: 639px)',
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      }));
      const view = renderWithProviders(
        <StringAlgorithmVisualizer
          strip={step.strip}
          trie={step.trie}
          graphArtifacts={step.graphArtifacts}
          description={step.description}
          algorithm="ahoCorasick"
        />
      );
      spy.mockRestore();
      return view;
    };

    const wide = renderAt(false);
    expect(
      screen.getByText('matches = [(1, P2), (2, P1)]')
    ).toBeInTheDocument();
    wide.unmount();

    renderAt(true);
    expect(screen.getByText('len(matches) = 2')).toBeInTheDocument();
    expect(screen.queryByText(/^matches = /)).not.toBeInTheDocument();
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
