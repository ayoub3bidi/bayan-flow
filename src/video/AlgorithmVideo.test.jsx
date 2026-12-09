/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import AlgorithmVideo from './AlgorithmVideo.jsx';

const useCurrentFrame = vi.fn();
const sortingRenderer = vi.fn(() => (
  <div data-testid="sorting-scene">Sorting scene</div>
));
const pathfindingRenderer = vi.fn(() => (
  <div data-testid="pathfinding-scene">Pathfinding scene</div>
));
const complexityScene = vi.fn(() => (
  <div data-testid="complexity-scene">Complexity</div>
));

vi.mock('@remotion/media', () => ({
  Audio: ({ src }) => <span data-testid="export-audio" data-src={src} />,
}));

vi.mock('remotion', () => ({
  AbsoluteFill: ({ children }) => <div>{children}</div>,
  useCurrentFrame: () => useCurrentFrame(),
  useVideoConfig: () => ({ width: 1280, height: 720 }),
  staticFile: p => p,
  interpolate: () => 1,
  Sequence: ({ children, from }) => (
    <div data-testid="sequence" data-from={from}>
      {children}
    </div>
  ),
}));

vi.mock('./ComplexityScene.jsx', () => ({
  default: props => complexityScene(props),
}));

vi.mock('../registry/videoSceneRegistry.jsx', () => ({
  VIDEO_SCENE_RENDERERS: {
    sorting: props => sortingRenderer(props),
    searching: props => sortingRenderer(props),
    pathfinding: props => pathfindingRenderer(props),
  },
  VIDEO_TITLE_FALLBACK: {
    sorting: 'Sorting',
    pathfinding: 'Pathfinding',
    searching: 'Searching',
  },
}));

vi.mock('../components/landing/landingCounts.js', () => ({
  TOTAL_ALGORITHM_COUNT: 56,
}));

vi.mock('../registry/categoryConfig.js', () => ({
  CATEGORY_CONFIG: {
    sorting: { complexityDataset: 'sorting' },
    pathfinding: { complexityDataset: 'pathfinding' },
    searching: { complexityDataset: 'searching' },
  },
}));

vi.mock('../registry/complexityDatasetRegistry.js', () => ({
  DEFAULT_COMPLEXITY_DATASET: 'sorting',
}));

describe('AlgorithmVideo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCurrentFrame.mockReturnValue(0);
  });

  it('plays the pre-mixed sound track through a single Audio element', () => {
    const steps = Array.from({ length: 50 }, () => ({ description: 'x' }));
    const { rerender } = render(
      <AlgorithmVideo steps={steps} exportAudioSrc="blob:mix" />
    );
    const tracks = screen.getAllByTestId('export-audio');
    expect(tracks).toHaveLength(1);
    expect(tracks[0]).toHaveAttribute('data-src', 'blob:mix');

    rerender(<AlgorithmVideo steps={steps} />);
    expect(screen.queryByTestId('export-audio')).not.toBeInTheDocument();
  });

  it('renders the empty state when there are no steps', () => {
    render(<AlgorithmVideo steps={[]} />);
    expect(screen.getByText('No steps to display')).toBeInTheDocument();
  });

  it('uses title fallback when algorithmName is empty', () => {
    render(
      <AlgorithmVideo
        steps={[{ description: 'x' }]}
        algorithmType="sorting"
        algorithmName=""
        algorithmKey="bubbleSort"
      />
    );
    expect(screen.getByText('Sorting')).toBeInTheDocument();
  });

  it('renders the registered main scene for the active category', () => {
    render(
      <AlgorithmVideo
        steps={[{ description: 'visit' }]}
        algorithmType="pathfinding"
        algorithmKey="bfs"
        gridSize={25}
      />
    );

    expect(pathfindingRenderer).toHaveBeenCalledWith(
      expect.objectContaining({
        steps: [{ description: 'visit' }],
        framesPerStep: 6,
        gridSize: 25,
        exportTheme: 'dark',
      })
    );
    expect(screen.getByTestId('pathfinding-scene')).toBeInTheDocument();
    expect(screen.getByText('Pathfinding')).toBeInTheDocument();
    expect(screen.getByText('Pathfinding scene')).toBeInTheDocument();
  });

  it('renders array scene for searching category', () => {
    render(
      <AlgorithmVideo
        steps={[{ description: 'check', array: [1, 2], states: [] }]}
        algorithmType="searching"
        algorithmKey="binarySearch"
      />
    );

    expect(sortingRenderer).toHaveBeenCalledWith(
      expect.objectContaining({
        steps: [{ description: 'check', array: [1, 2], states: [] }],
        framesPerStep: 6,
        exportTheme: 'dark',
      })
    );
    expect(screen.getByText('Searching')).toBeInTheDocument();
    expect(screen.getByText('Sorting scene')).toBeInTheDocument();
  });

  it('routes to ComplexityScene with the category dataset after the main segment', () => {
    useCurrentFrame.mockReturnValue(6);

    render(
      <AlgorithmVideo
        steps={[{ description: 'visit' }]}
        algorithmType="pathfinding"
        algorithmKey="bfs"
        algorithmName="Breadth First Search"
      />
    );

    expect(complexityScene).toHaveBeenCalledWith(
      expect.objectContaining({
        algorithmKey: 'bfs',
        complexityDataset: 'pathfinding',
        algorithmName: 'Breadth First Search',
        exportTheme: 'dark',
      })
    );
    expect(screen.getByTestId('complexity-scene')).toBeInTheDocument();
  });

  it('routes searching exports to searching complexity dataset', () => {
    useCurrentFrame.mockReturnValue(6);

    render(
      <AlgorithmVideo
        steps={[{ description: 's' }]}
        algorithmType="searching"
        algorithmKey="binarySearch"
        algorithmName="Binary Search"
      />
    );

    expect(complexityScene).toHaveBeenCalledWith(
      expect.objectContaining({
        algorithmKey: 'binarySearch',
        complexityDataset: 'searching',
        algorithmName: 'Binary Search',
        exportTheme: 'dark',
      })
    );
  });
  describe('hook card, counters and closing card', () => {
    const steps = [{ description: 'a' }, { description: 'b' }];
    const counters = [{ comparisons: 1 }, { comparisons: 2, swaps: 1 }];
    // 2 steps × 6 frames after a 10-frame intro; complexity lasts 150 frames.
    const props = {
      steps,
      counters,
      algorithmType: 'sorting',
      algorithmKey: 'bubbleSort',
      algorithmName: 'Bubble Sort',
      introFrames: 10,
      endCardFrames: 60,
      exportAudioSrc: 'blob:mix',
    };

    it('opens on the hook card', () => {
      useCurrentFrame.mockReturnValue(0);
      render(<AlgorithmVideo {...props} />);
      expect(
        screen.getByText('How many comparisons does it take to sort this?')
      ).toBeInTheDocument();
      expect(sortingRenderer).not.toHaveBeenCalled();
    });

    it('starts the steps and the sound track after the hook card', () => {
      useCurrentFrame.mockReturnValue(16);
      render(<AlgorithmVideo {...props} />);
      expect(screen.getByText('Step 2 of 2')).toBeInTheDocument();
      expect(screen.getByTestId('sorting-scene').parentElement).toHaveAttribute(
        'data-from',
        '10'
      );
      expect(screen.getByTestId('export-audio').parentElement).toHaveAttribute(
        'data-from',
        '10'
      );
      expect(screen.getByTestId('counter-comparisons')).toHaveTextContent(
        'Comparisons2'
      );
      expect(screen.getByTestId('counter-swaps')).toHaveTextContent('Swaps1');
    });

    it('starts the complexity segment from its own first frame', () => {
      useCurrentFrame.mockReturnValue(22);
      render(<AlgorithmVideo {...props} />);
      expect(
        screen.getByTestId('complexity-scene').parentElement
      ).toHaveAttribute('data-from', '22');
    });

    it('ends on the closing card with the final totals and no corner badge', () => {
      useCurrentFrame.mockReturnValue(172);
      render(<AlgorithmVideo {...props} />);
      expect(screen.getByText('bayanflow.com/v')).toBeInTheDocument();
      expect(screen.getByText('Final count')).toBeInTheDocument();
      expect(screen.getByTestId('counter-swaps')).toHaveTextContent('Swaps1');
      expect(screen.queryByTestId('complexity-scene')).not.toBeInTheDocument();
      // The corner badge would repeat the brand the card already shows.
      expect(screen.getAllByText('Bayan Flow')).toHaveLength(1);
    });
  });
});
