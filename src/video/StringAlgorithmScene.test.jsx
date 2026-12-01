/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StringAlgorithmScene from './StringAlgorithmScene.jsx';
import { kmp } from '../algorithms/stringAlgorithms/kmp.js';
import { ahoCorasick } from '../algorithms/stringAlgorithms/ahoCorasick.js';

let currentFrame = 0;

vi.mock('remotion', async () => {
  const actual = await vi.importActual('remotion');
  return { ...actual, useCurrentFrame: () => currentFrame };
});

const steps = kmp({ text: 'ABABCABAB', pattern: 'ABAB' });
const FRAMES = 10;
const patternX = () =>
  screen
    .getByTestId('char-strip-pattern')
    .parentElement.getAttribute('transform');

describe('StringAlgorithmScene', () => {
  it('renders the strip and the step badges', () => {
    currentFrame = 0;
    render(
      <StringAlgorithmScene steps={steps} framesPerStep={FRAMES} lng="en" />
    );
    expect(screen.getByTestId('string-algorithm-scene')).toBeInTheDocument();
    expect(screen.getByText('Phase 1: build LPS')).toBeInTheDocument();
  });

  it('draws the Aho-Corasick trie under the strip, matching the step', () => {
    const acSteps = ahoCorasick({ text: 'USHERS', patterns: ['HE', 'SHE'] });
    const index = acSteps.length - 1;
    currentFrame = index * FRAMES;
    render(
      <StringAlgorithmScene steps={acSteps} framesPerStep={FRAMES} lng="en" />
    );
    expect(screen.getAllByTestId('trie-node')).toHaveLength(
      acSteps[index].trie.nodes.length
    );
    expect(screen.getAllByTestId('trie-fail-edge').length).toBeGreaterThan(0);
  });

  it('shows the match count when the match list would not fit on one line', () => {
    const final = ahoCorasick({ text: 'USHERS', patterns: ['HE', 'SHE'] }).at(
      -1
    );
    const long = `matches = [${Array.from({ length: 12 }, (_, k) => `(${k}, P1)`).join(', ')}]`;
    const badges = final.graphArtifacts.badges.map(badge =>
      badge.id === 'matches'
        ? { ...badge, text: long, compactText: 'len(matches) = 12' }
        : badge
    );
    currentFrame = 0;
    const { unmount } = render(
      <StringAlgorithmScene
        steps={[{ ...final, graphArtifacts: { badges } }]}
        framesPerStep={FRAMES}
        lng="en"
      />
    );
    expect(screen.getByText('len(matches) = 12')).toBeInTheDocument();
    unmount();

    render(
      <StringAlgorithmScene steps={[final]} framesPerStep={FRAMES} lng="en" />
    );
    expect(
      screen.getByText('matches = [(1, P2), (2, P1)]')
    ).toBeInTheDocument();
  });

  it('draws no trie for single-pattern algorithms', () => {
    currentFrame = 0;
    render(<StringAlgorithmScene steps={steps} framesPerStep={FRAMES} />);
    expect(screen.queryByTestId('trie-svg')).not.toBeInTheDocument();
  });

  it('slides the pattern from the previous offset during a step', () => {
    const shiftIndex = steps.findIndex(
      (step, i) =>
        i > 0 &&
        step.strip.phase === steps[i - 1].strip.phase &&
        step.strip.offset !== steps[i - 1].strip.offset
    );
    expect(shiftIndex).toBeGreaterThan(0);

    const xAt = frame => {
      currentFrame = frame;
      const { unmount } = render(
        <StringAlgorithmScene steps={steps} framesPerStep={FRAMES} />
      );
      const x = patternX();
      unmount();
      return x;
    };
    const start = xAt(shiftIndex * FRAMES);
    expect(start).toBe(xAt((shiftIndex - 1) * FRAMES + FRAMES - 1));
    expect(xAt(shiftIndex * FRAMES + FRAMES - 1)).not.toBe(start);
  });
});
