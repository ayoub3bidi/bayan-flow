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
import { ALGORITHM_TYPES } from '../constants';

/**
 * Data-only category fields (no algorithm or generator imports), so the
 * landing page, SEO and counts can read them without loading every algorithm
 * into the entry chunk. CATEGORY_CONFIG spreads these into each entry; see
 * categoryConfig.js for what each field means.
 */
export const CATEGORY_META = {
  [ALGORITHM_TYPES.SORTING]: {
    i18nPrefix: 'algorithms.sorting',
    i18nTabKey: 'modes.sorting',
    icon: ChartBar,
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
  },

  [ALGORITHM_TYPES.PATHFINDING]: {
    i18nPrefix: 'algorithms.pathfinding',
    i18nTabKey: 'modes.pathfinding',
    icon: GridFour,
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
  },

  [ALGORITHM_TYPES.SEARCHING]: {
    i18nPrefix: 'algorithms.searching',
    i18nTabKey: 'modes.searching',
    icon: MagnifyingGlass,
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
  },

  [ALGORITHM_TYPES.TREE_TRAVERSAL]: {
    i18nPrefix: 'algorithms.treeTraversal',
    i18nTabKey: 'modes.treeTraversal',
    icon: GitBranch,
    algorithmKeys: [
      'inorderTraversal',
      'preorderTraversal',
      'postorderTraversal',
      'levelOrderTraversal',
      'zigzagLevelOrderTraversal',
      'morrisTraversal',
    ],
  },

  [ALGORITHM_TYPES.GRAPH_ALGORITHM]: {
    i18nPrefix: 'algorithms.graphAlgorithm',
    i18nTabKey: 'modes.graphAlgorithm',
    icon: Network,
    // Mirrors GRAPH_ALGORITHM_KEYS; that registry imports graph generators, so it stays out of here.
    algorithmKeys: [
      'topologicalSort',
      'kahnAlgorithm',
      'kruskalAlgorithm',
      'primAlgorithm',
      'tarjanAlgorithm',
      'kosarajuAlgorithm',
      'floydWarshallAlgorithm',
    ],
  },

  [ALGORITHM_TYPES.DYNAMIC_PROGRAMMING]: {
    i18nPrefix: 'algorithms.dynamicProgramming',
    i18nTabKey: 'modes.dynamicProgramming',
    icon: Table,
    algorithmKeys: [
      'fibonacci',
      'coinChange',
      'lcs',
      'editDistance',
      'knapsack',
      'lis',
    ],
  },

  [ALGORITHM_TYPES.STRING_ALGORITHMS]: {
    i18nPrefix: 'algorithms.stringAlgorithms',
    i18nTabKey: 'modes.stringAlgorithms',
    icon: TextAa,
    algorithmKeys: [
      'kmp',
      'rabinKarp',
      'boyerMoore',
      'zAlgorithm',
      'ahoCorasick',
    ],
  },
};
