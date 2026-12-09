/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { ALGORITHM_TYPES } from '../constants';
import SortingScene from '../video/SortingScene.jsx';
import PathfindingScene from '../video/PathfindingScene.jsx';
import SearchingVideoScene from '../video/SearchingVideoScene.jsx';
import TreeTraversalScene from '../video/TreeTraversalScene.jsx';
import GraphAlgorithmVideoScene from '../video/GraphAlgorithmVideoScene.jsx';
import GraphAlgorithmMatrixScene from '../video/GraphAlgorithmMatrixScene.jsx';
import StringAlgorithmScene from '../video/StringAlgorithmScene.jsx';

/**
 * Remotion main-scene renderers. Add an entry when a new category exports video.
 * Each renderer receives unified props from AlgorithmVideo.
 */
export const VIDEO_SCENE_RENDERERS = {
  [ALGORITHM_TYPES.SORTING]: ({
    steps,
    framesPerStep,
    arrayView,
    exportTheme,
  }) => (
    <SortingScene
      steps={steps}
      framesPerStep={framesPerStep}
      arrayView={arrayView}
      exportTheme={exportTheme}
    />
  ),
  [ALGORITHM_TYPES.SEARCHING]: ({
    steps,
    framesPerStep,
    gridSize,
    exportTheme,
    arrayView,
  }) => (
    <SearchingVideoScene
      steps={steps}
      framesPerStep={framesPerStep}
      gridSize={gridSize}
      exportTheme={exportTheme}
      arrayView={arrayView}
    />
  ),
  [ALGORITHM_TYPES.PATHFINDING]: ({ steps, framesPerStep, gridSize }) => (
    <PathfindingScene
      steps={steps}
      framesPerStep={framesPerStep}
      gridSize={gridSize}
    />
  ),
  [ALGORITHM_TYPES.TREE_TRAVERSAL]: ({
    steps,
    framesPerStep,
    exportTheme,
    lng,
  }) => (
    <TreeTraversalScene
      steps={steps}
      framesPerStep={framesPerStep}
      exportTheme={exportTheme}
      lng={lng}
    />
  ),
  [ALGORITHM_TYPES.GRAPH_ALGORITHM]: ({
    steps,
    framesPerStep,
    exportTheme,
    algorithmKey,
    lng,
  }) => (
    <GraphAlgorithmVideoScene
      steps={steps}
      framesPerStep={framesPerStep}
      exportTheme={exportTheme}
      algorithmKey={algorithmKey}
      lng={lng}
    />
  ),
  [ALGORITHM_TYPES.DYNAMIC_PROGRAMMING]: ({
    steps,
    framesPerStep,
    exportTheme,
    lng,
  }) => (
    <GraphAlgorithmMatrixScene
      steps={steps}
      framesPerStep={framesPerStep}
      exportTheme={exportTheme}
      cornerLabel="i"
      lng={lng}
    />
  ),
  [ALGORITHM_TYPES.STRING_ALGORITHMS]: ({
    steps,
    framesPerStep,
    exportTheme,
    lng,
  }) => (
    <StringAlgorithmScene
      steps={steps}
      framesPerStep={framesPerStep}
      exportTheme={exportTheme}
      lng={lng}
    />
  ),
};

/** Fallback title when algorithmName is empty (Remotion bundle has no i18n). */
export const VIDEO_TITLE_FALLBACK = {
  [ALGORITHM_TYPES.SORTING]: 'Sorting',
  [ALGORITHM_TYPES.PATHFINDING]: 'Pathfinding',
  [ALGORITHM_TYPES.SEARCHING]: 'Searching',
  [ALGORITHM_TYPES.TREE_TRAVERSAL]: 'Tree Traversals',
  [ALGORITHM_TYPES.GRAPH_ALGORITHM]: 'Graph Algorithms',
  [ALGORITHM_TYPES.DYNAMIC_PROGRAMMING]: 'Dynamic Programming',
  [ALGORITHM_TYPES.STRING_ALGORITHMS]: 'String Algorithms',
};
