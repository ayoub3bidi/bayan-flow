/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/**
 * @fileoverview The learning path shown on /learn: ordered units of nodes.
 * Single source of truth for path order, the `+N more in the app` counts and
 * which runs mark progress. Node ids are `${category}.${algorithmKey}` for
 * algorithms and `lesson.<key>` for in-page lessons; they are stored as-is in
 * Supabase `learning_progress.node_id`, so never rename an existing id.
 */

/** @typedef {'algorithm' | 'lesson' | 'soon' | 'pro'} LearningNodeKind */

/**
 * @typedef {Object} LearningNode
 * @property {string} id
 * @property {LearningNodeKind} kind
 * @property {string} [category]      algorithm nodes only
 * @property {string} [algorithmKey]  algorithm nodes only
 */

/**
 * @typedef {Object} LearningUnit
 * @property {string} key            i18n key under `learn.units`
 * @property {string} [moreCategory] category whose off-path algorithms the unit footer counts
 * @property {LearningNode[]} nodes
 */

export const BIG_O_LESSON_ID = 'lesson.bigO';

const algo = (category, algorithmKey) => ({
  id: `${category}.${algorithmKey}`,
  kind: 'algorithm',
  category,
  algorithmKey,
});

/** @type {LearningUnit[]} */
export const LEARNING_UNITS = [
  {
    key: 'searchingBasics',
    moreCategory: 'searching',
    nodes: [
      algo('searching', 'linearSearch'),
      algo('searching', 'binarySearch'),
      { id: BIG_O_LESSON_ID, kind: 'lesson' },
      algo('searching', 'jumpSearch'),
    ],
  },
  {
    key: 'simpleSorting',
    nodes: [
      algo('sorting', 'bubbleSort'),
      algo('sorting', 'selectionSort'),
      algo('sorting', 'insertionSort'),
    ],
  },
  {
    key: 'fastSorting',
    moreCategory: 'sorting',
    nodes: [
      algo('sorting', 'mergeSort'),
      algo('sorting', 'quickSort'),
      algo('sorting', 'heapSort'),
      algo('sorting', 'countingSort'),
      algo('sorting', 'radixSort'),
    ],
  },
  {
    key: 'trees',
    moreCategory: 'treeTraversal',
    nodes: [
      algo('treeTraversal', 'preorderTraversal'),
      algo('treeTraversal', 'inorderTraversal'),
      algo('treeTraversal', 'postorderTraversal'),
      algo('treeTraversal', 'levelOrderTraversal'),
    ],
  },
  {
    key: 'exploringGraphs',
    nodes: [
      algo('searching', 'depthFirstSearch'),
      algo('searching', 'breadthFirstSearchGraph'),
      algo('pathfinding', 'bfs'),
    ],
  },
  {
    key: 'shortestPaths',
    moreCategory: 'pathfinding',
    nodes: [
      algo('pathfinding', 'dijkstra'),
      algo('pathfinding', 'aStar'),
      algo('pathfinding', 'bellmanFord'),
    ],
  },
  {
    key: 'graphStructure',
    nodes: [
      algo('graphAlgorithm', 'topologicalSort'),
      algo('graphAlgorithm', 'kahnAlgorithm'),
      algo('graphAlgorithm', 'kruskalAlgorithm'),
      algo('graphAlgorithm', 'primAlgorithm'),
      algo('graphAlgorithm', 'tarjanAlgorithm'),
      algo('graphAlgorithm', 'kosarajuAlgorithm'),
      algo('graphAlgorithm', 'floydWarshallAlgorithm'),
    ],
  },
  {
    key: 'dynamicProgramming',
    nodes: [
      algo('dynamicProgramming', 'fibonacci'),
      algo('dynamicProgramming', 'coinChange'),
      algo('dynamicProgramming', 'lis'),
      algo('dynamicProgramming', 'lcs'),
      algo('dynamicProgramming', 'editDistance'),
      algo('dynamicProgramming', 'knapsack'),
    ],
  },
  {
    key: 'strings',
    nodes: [
      algo('stringAlgorithms', 'kmp'),
      algo('stringAlgorithms', 'zAlgorithm'),
      algo('stringAlgorithms', 'rabinKarp'),
      algo('stringAlgorithms', 'boyerMoore'),
      algo('stringAlgorithms', 'ahoCorasick'),
    ],
  },
  {
    key: 'comingNext',
    nodes: [
      { id: 'soon.dataStructures', kind: 'soon' },
      { id: 'pro.quizExam', kind: 'pro' },
      { id: 'pro.comparison', kind: 'pro' },
    ],
  },
];

/** Nodes a learner can complete (algorithms + lessons), in path order. */
export const COMPLETABLE_NODES = LEARNING_UNITS.flatMap(unit =>
  unit.nodes.filter(n => n.kind === 'algorithm' || n.kind === 'lesson')
);

const COMPLETABLE_NODE_IDS = new Set(COMPLETABLE_NODES.map(n => n.id));

/**
 * @param {string} nodeId
 * @returns {boolean} True when the id is a node whose completion is tracked.
 */
export function isCompletableNodeId(nodeId) {
  return COMPLETABLE_NODE_IDS.has(nodeId);
}

/**
 * @param {string} category
 * @param {string} algorithmKey
 * @returns {string}
 */
export function getAlgorithmNodeId(category, algorithmKey) {
  return `${category}.${algorithmKey}`;
}

/**
 * @param {LearningNode} node
 * @returns {string} The /app deep link for an algorithm node.
 */
export function getNodeAppLink(node) {
  const params = new URLSearchParams({
    category: node.category,
    algo: node.algorithmKey,
  });
  return `/app?${params.toString()}`;
}
