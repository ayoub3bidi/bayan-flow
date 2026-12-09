/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ChartBar,
  GitBranch,
  GridFour,
  Network,
  MagnifyingGlass,
  Table,
  TextAa,
} from '@phosphor-icons/react';
import { algorithms } from '../algorithms';
import { pathfindingAlgorithms } from '../algorithms/pathfinding';
import { searchingAlgorithms } from '../algorithms/searching';
import { graphAlgorithms } from '../algorithms/graphAlgorithm';
import {
  createDynamicProgrammingInput,
  dynamicProgrammingAlgorithms,
  FIXED_INPUT_DP_ALGORITHMS,
} from '../algorithms/dynamicProgramming';
import {
  createStringInput,
  stringAlgorithms,
} from '../algorithms/stringAlgorithms';
import {
  generateRandomArray,
  generateSortedRandomArray,
} from '../utils/arrayHelpers';
import { createEmptyGrid } from '../utils/gridHelpers';
import {
  ALGORITHM_TYPES,
  DEFAULT_ARRAY_SIZE,
  DEFAULT_DP_SIZE,
  DP_SIZES,
  DEFAULT_GRAPH_NODE_COUNT,
  DEFAULT_GRID_SIZE,
  DEFAULT_TREE_NODE_COUNT,
  DEFAULT_STRING_SIZE,
  GRID_SIZES,
  STRING_SIZES,
} from '../constants';
import { treeTraversalAlgorithms } from '../algorithms/treeTraversal';
import { generateTreeForTraversal } from '../utils/treeGenerators';
import {
  createGraphInputForAlgorithm,
  GRAPH_ALGORITHM_GROUPS,
  GRAPH_ALGORITHM_KEYS,
} from './graphAlgorithmRegistry.js';

/**
 * Per-category configuration registry.
 *
 * Each entry defines:
 *   defaultAlgorithm  — key of the algorithm selected on first load.
 *   i18nPrefix        — prefix for algorithm name translations (`t(\`${i18nPrefix}.${key}\`)`).
 *   i18nTabKey        — translation key for the category tab label in SettingsPanel.
 *   icon              — Phosphor icon component for the category tab button.
 *   getAlgorithmFn    — (key: string) => function that returns steps[].
 *   generateData      — (size?: number) => the input data structure (array, grid, …).
 *                       Sorting: random array (VisualizerApp uses this for initial data, resize, shuffle).
 *                       Pathfinding: empty grid template only; random start/end live in
 *                       usePathfindingVisualization.generateNewGrid / regenerateGrid.
 *   features          — per-category UI feature flags.
 *     hasDataRefresh  — whether the "shuffle / new data" button is shown in ControlPanel
 *                       (a boolean, or a function of the algorithm key).
 *   complexityDataset — 'sorting' | 'pathfinding': which static complexity map Remotion uses
 *                       (see complexityDatasetRegistry.js).
 *   sizeBinding       — 'array' | 'grid': which parent state SettingsPanel reads/writes
 *                       (arraySize vs gridSize in VisualizerApp).
 *   sizeControl       — descriptor consumed by SettingsPanel's SizeControl component.
 *     type            — 'slider' | 'buttons'
 *     i18nKey         — translation key for the label.
 *     (slider) min, max, step
 *     (buttons) options — array of preset size values
 *     (buttons) optionLabelPrefix — optional i18n prefix for option labels (default `N×N`)
 *   algorithmKeys     — ordered list of algorithm keys for the dropdown.
 *   groupDefs         — dropdown group definitions: { labelKey, algorithms[] }.
 *
 * Adding a new category (checklist):
 *   1. Add the type to ALGORITHM_TYPES and ALGORITHM_TYPE_LIST (constants/index.js).
 *   2. Add a full entry below (including features, complexityDataset, algorithmKeys, …).
 *   3. Register VISUALIZER_REGISTRY, VIDEO_SCENE_RENDERERS / VIDEO_TITLE_FALLBACK (if video export),
 *      getExtraVisualizerProps, and complexityDatasetRegistry if you add a new dataset key.
 *   4. In VisualizerApp.jsx: call the category hook unconditionally (Rules of Hooks), merge its
 *      result into useCategoryVisualizations (add one property to the object returned there), and
 *      wire any new top-level state.
 */
export const CATEGORY_CONFIG = {
  [ALGORITHM_TYPES.SORTING]: {
    defaultAlgorithm: 'bubbleSort',
    i18nPrefix: 'algorithms.sorting',
    i18nTabKey: 'modes.sorting',
    icon: ChartBar,
    sizeBinding: 'array',
    getAlgorithmFn: key => algorithms[key],
    generateData: (size = DEFAULT_ARRAY_SIZE) => generateRandomArray(size),
    features: {
      hasDataRefresh: true,
    },
    complexityDataset: 'sorting',
    sizeControl: {
      type: 'slider',
      i18nKey: 'settings.arraySize',
      min: 5,
      max: 100,
      step: 5,
    },
    algorithmKeys: [
      'bubbleSort',
      'quickSort',
      'mergeSort',
      'selectionSort',
      'insertionSort',
      'heapSort',
      'shellSort',
      'radixSort',
      'countingSort',
      'bucketSort',
      'cycleSort',
      'combSort',
      'timSort',
      'bogoSort',
    ],
    groupDefs: [
      {
        labelKey: 'algorithmGroups.comparisonBased',
        algorithms: [
          'bubbleSort',
          'quickSort',
          'mergeSort',
          'selectionSort',
          'insertionSort',
          'heapSort',
          'shellSort',
          'combSort',
          'timSort',
        ],
      },
      {
        labelKey: 'algorithmGroups.nonComparison',
        algorithms: ['radixSort', 'countingSort', 'bucketSort'],
      },
      {
        labelKey: 'algorithmGroups.writeOptimal',
        algorithms: ['cycleSort'],
      },
      {
        labelKey: 'algorithmGroups.educational',
        algorithms: ['bogoSort'],
      },
    ],
  },

  [ALGORITHM_TYPES.PATHFINDING]: {
    defaultAlgorithm: 'bfs',
    i18nPrefix: 'algorithms.pathfinding',
    i18nTabKey: 'modes.pathfinding',
    icon: GridFour,
    sizeBinding: 'grid',
    getAlgorithmFn: key => pathfindingAlgorithms[key],
    generateData: (size = DEFAULT_GRID_SIZE) => createEmptyGrid(size, size),
    features: {
      hasDataRefresh: true,
    },
    complexityDataset: 'pathfinding',
    sizeControl: {
      type: 'buttons',
      i18nKey: 'settings.gridSize',
      options: [GRID_SIZES.SMALL, GRID_SIZES.MEDIUM, GRID_SIZES.LARGE],
    },
    algorithmKeys: [
      'bfs',
      'dijkstra',
      'aStar',
      'bidirectionalSearch',
      'greedyBestFirstSearch',
      'jumpPointSearch',
      'bellmanFord',
      'idaStar',
      'dStarLite',
    ],
    groupDefs: [
      {
        labelKey: 'algorithmGroups.unweighted',
        algorithms: ['bfs', 'bidirectionalSearch'],
      },
      {
        labelKey: 'algorithmGroups.weightedOptimal',
        algorithms: ['dijkstra', 'aStar', 'idaStar', 'dStarLite'],
      },
      {
        labelKey: 'algorithmGroups.heuristicBased',
        algorithms: ['greedyBestFirstSearch', 'jumpPointSearch'],
      },
      {
        labelKey: 'algorithmGroups.specialCases',
        algorithms: ['bellmanFord'],
      },
    ],
  },

  [ALGORITHM_TYPES.SEARCHING]: {
    defaultAlgorithm: 'binarySearch',
    i18nPrefix: 'algorithms.searching',
    i18nTabKey: 'modes.searching',
    icon: MagnifyingGlass,
    sizeBinding: 'array',
    getAlgorithmFn: key => searchingAlgorithms[key],
    generateData: (size = DEFAULT_ARRAY_SIZE) =>
      generateSortedRandomArray(size),
    features: {
      hasDataRefresh: true,
    },
    complexityDataset: 'searching',
    sizeControl: {
      type: 'slider',
      i18nKey: 'settings.arraySize',
      min: 5,
      max: 100,
      step: 5,
    },
    algorithmKeys: [
      'linearSearch',
      'binarySearch',
      'ternarySearch',
      'jumpSearch',
      'interpolationSearch',
      'exponentialSearch',
      'fibonacciSearch',
      'depthFirstSearch',
      'breadthFirstSearchGraph',
    ],
    groupDefs: [
      {
        labelKey: 'algorithmGroups.sequentialSearch',
        algorithms: ['linearSearch'],
      },
      {
        labelKey: 'algorithmGroups.logarithmicSearch',
        algorithms: [
          'binarySearch',
          'ternarySearch',
          'exponentialSearch',
          'fibonacciSearch',
        ],
      },
      {
        labelKey: 'algorithmGroups.blockJumpSearch',
        algorithms: ['jumpSearch'],
      },
      {
        labelKey: 'algorithmGroups.distributionAwareSearch',
        algorithms: ['interpolationSearch'],
      },
      {
        labelKey: 'algorithmGroups.graphTraversalSearch',
        algorithms: ['depthFirstSearch', 'breadthFirstSearchGraph'],
      },
    ],
  },

  [ALGORITHM_TYPES.TREE_TRAVERSAL]: {
    defaultAlgorithm: 'inorderTraversal',
    i18nPrefix: 'algorithms.treeTraversal',
    i18nTabKey: 'modes.treeTraversal',
    icon: GitBranch,
    sizeBinding: 'tree',
    getAlgorithmFn: key => treeTraversalAlgorithms[key],
    generateData: (size = DEFAULT_TREE_NODE_COUNT) =>
      generateTreeForTraversal({ nodeCount: size }),
    features: {
      hasDataRefresh: true,
    },
    complexityDataset: 'treeTraversal',
    sizeControl: {
      type: 'slider',
      i18nKey: 'settings.treeNodeCount',
      min: 3,
      max: 31,
      step: 1,
    },
    algorithmKeys: [
      'inorderTraversal',
      'preorderTraversal',
      'postorderTraversal',
      'levelOrderTraversal',
      'zigzagLevelOrderTraversal',
      'morrisTraversal',
    ],
    groupDefs: [
      {
        labelKey: 'algorithmGroups.depthFirstTraversal',
        algorithms: [
          'inorderTraversal',
          'preorderTraversal',
          'postorderTraversal',
        ],
      },
      {
        labelKey: 'algorithmGroups.breadthFirstTraversal',
        algorithms: ['levelOrderTraversal', 'zigzagLevelOrderTraversal'],
      },
      {
        labelKey: 'algorithmGroups.spaceOptimizedTraversal',
        algorithms: ['morrisTraversal'],
      },
    ],
  },

  [ALGORITHM_TYPES.GRAPH_ALGORITHM]: {
    defaultAlgorithm: 'topologicalSort',
    i18nPrefix: 'algorithms.graphAlgorithm',
    i18nTabKey: 'modes.graphAlgorithm',
    icon: Network,
    sizeBinding: 'graph',
    getAlgorithmFn: key => graphAlgorithms[key],
    generateData: (size = DEFAULT_GRAPH_NODE_COUNT) =>
      createGraphInputForAlgorithm('topologicalSort', { nodeCount: size }),
    features: {
      hasDataRefresh: true,
    },
    complexityDataset: 'graphAlgorithm',
    sizeControl: {
      type: 'slider',
      i18nKey: 'settings.graphNodeCount',
      min: 3,
      max: 18,
      step: 1,
    },
    algorithmKeys: GRAPH_ALGORITHM_KEYS,
    groupDefs: GRAPH_ALGORITHM_GROUPS,
  },

  [ALGORITHM_TYPES.DYNAMIC_PROGRAMMING]: {
    defaultAlgorithm: 'fibonacci',
    i18nPrefix: 'algorithms.dynamicProgramming',
    i18nTabKey: 'modes.dynamicProgramming',
    icon: Table,
    sizeBinding: 'dp',
    getAlgorithmFn: key => dynamicProgrammingAlgorithms[key],
    generateData: (size = DEFAULT_DP_SIZE, key = 'fibonacci') =>
      createDynamicProgrammingInput(key, size),
    features: {
      hasDataRefresh: key => !FIXED_INPUT_DP_ALGORITHMS.has(key),
    },
    complexityDataset: 'dynamicProgramming',
    sizeControl: {
      type: 'buttons',
      i18nKey: 'settings.dpInputSize',
      optionLabelPrefix: 'settings.sizePresets',
      options: [DP_SIZES.SMALL, DP_SIZES.MEDIUM, DP_SIZES.LARGE],
    },
    algorithmKeys: [
      'fibonacci',
      'coinChange',
      'lcs',
      'editDistance',
      'knapsack',
      'lis',
    ],
    groupDefs: [
      {
        labelKey: 'algorithmGroups.oneDimensionalDp',
        algorithms: ['fibonacci', 'coinChange', 'lis'],
      },
      {
        labelKey: 'algorithmGroups.twoDimensionalDp',
        algorithms: ['lcs', 'editDistance', 'knapsack'],
      },
    ],
  },
  [ALGORITHM_TYPES.STRING_ALGORITHMS]: {
    defaultAlgorithm: 'kmp',
    i18nPrefix: 'algorithms.stringAlgorithms',
    i18nTabKey: 'modes.stringAlgorithms',
    icon: TextAa,
    sizeBinding: 'string',
    getAlgorithmFn: key => stringAlgorithms[key],
    generateData: (size = DEFAULT_STRING_SIZE, key = 'kmp') =>
      createStringInput(key, size),
    features: {
      hasDataRefresh: true,
    },
    complexityDataset: 'stringAlgorithms',
    sizeControl: {
      type: 'buttons',
      i18nKey: 'settings.stringInputSize',
      optionLabelPrefix: 'settings.sizePresets',
      options: [STRING_SIZES.SMALL, STRING_SIZES.MEDIUM, STRING_SIZES.LARGE],
    },
    algorithmKeys: [
      'kmp',
      'rabinKarp',
      'boyerMoore',
      'zAlgorithm',
      'ahoCorasick',
    ],
    groupDefs: [
      {
        labelKey: 'algorithmGroups.singlePatternMatching',
        algorithms: ['kmp', 'rabinKarp', 'boyerMoore', 'zAlgorithm'],
      },
      {
        labelKey: 'algorithmGroups.multiPatternMatching',
        algorithms: ['ahoCorasick'],
      },
    ],
  },
};
