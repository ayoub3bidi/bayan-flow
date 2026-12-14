/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi } from 'vitest';
import { pseudocodeStringsEn } from './strings.en.js';
import { CATEGORY_CONFIG } from '@/registry/categoryConfig';
import { ELEMENT_STATES } from '@/constants';
import { sortingAlgorithms } from '../sorting/index.js';

/**
 * The JS visualization is the source of truth: these lines pin the choices
 * that make each pseudocode describe what the visualizer runs (early exits,
 * pivot and gap rules, visit order, tie-breaks). Changing an algorithm means
 * updating its pseudocode, Pure, Python and Blocks copies, then this entry.
 */
const SORTED_ORDER = 'Vertices and neighbors are taken in sorted order.';
const PSEUDOCODE_MARKERS = {
  bubbleSort: ['swapped ← false', 'n − pass − 2'],
  quickSort: ['mid ← floor((low + high) ÷ 2)', 'IF array[j] < pivot:'],
  mergeSort: ['IF first of left ≤ first of right:'],
  selectionSort: ['IF minIndex ≠ i:'],
  insertionSort: ['WHILE j ≥ 0 AND array[j] > key:'],
  heapSort: ['FOR i FROM floor(n ÷ 2) − 1 DOWNTO 0:', 'Heapify(array, end, 0)'],
  shellSort: ['gap ← 3 × gap + 1', 'gap ← floor((gap − 1) ÷ 3)'],
  radixSort: ['floor(maxValue ÷ digitPlace) > 0'],
  countingSort: [
    'counts[v] ← counts[v] + counts[v − 1]',
    'FOR i FROM n − 1 DOWNTO 0:',
  ],
  bucketSort: ['bucketCount ← floor(√n)', 'sort bucket with insertion sort'],
  cycleSort: ['IF pos = cycleStart:'],
  combSort: ['shrink ← 1.3'],
  timSort: ['run ← min(32, n)'],
  bogoSort: ['shuffles < 1000'],

  bfs: ['current ← dequeue front'],
  dijkstra: ['alt ← distance[current] + w'],
  aStar: ['f = g + h'],
  bidirectionalSearch: ['in turn', 'neighbor was visited by the other search'],
  greedyBestFirstSearch: ['ordered by h only'],
  jumpPointSearch: [
    "the goal's row or column",
    'only the direction current was reached from',
  ],
  bellmanFord: ['updated ← false', 'round ≤ number of nodes − 1'],
  idaStar: ['not on the current path', 'smallest f first'],
  dStarLite: ['RETURN plan'],

  linearSearch: ['IF array[i] = target:'],
  binarySearch: ['mid ← floor((low + high) ÷ 2)'],
  ternarySearch: ['third ← floor((high − low) ÷ 3)'],
  jumpSearch: ['WHILE sortedArray[prev] < target:'],
  interpolationSearch: ['sortedArray[low] = sortedArray[high]'],
  exponentialSearch: ['IF first element > target:', 'bound ← bound × 2'],
  fibonacciSearch: ['i ← min(offset + fibM2, n − 1)'],
  depthFirstSearch: ['in reverse adjacency order'],
  breadthFirstSearchGraph: ['enqueue neighbor'],

  inorderTraversal: ['InorderTraversal(left child of node)\n  visit node'],
  levelOrderTraversal: ['enqueue left child'],
  zigzagLevelOrderTraversal: ['spatialOrder(level)'],
  preorderTraversal: ['visit node\n  PreorderTraversal(left child of node)'],
  postorderTraversal: ['PostorderTraversal(right child of node)\n  visit node'],
  morrisTraversal: ['restore right child of pred ← null'],

  topologicalSort: ['REPORT cycle and stop', SORTED_ORDER],
  kahnAlgorithm: [
    'insert neighbor into queue, keeping it sorted',
    SORTED_ORDER,
  ],
  kruskalAlgorithm: ['sort edges by ascending weight, ties by vertex names'],
  primAlgorithm: [
    'start ← first vertex in sorted order',
    'ties by vertex names',
  ],
  tarjanAlgorithm: [
    'lowLink[vertex] ← MIN(lowLink[vertex], indices[neighbor])',
    SORTED_ORDER,
  ],
  kosarajuAlgorithm: ['FOR each vertex in reverse(finishStack):', SORTED_ORDER],
  floydWarshallAlgorithm: ['next[i][j] ← next[i][k]', 'REPORT negative cycle'],

  fibonacci: ['dp[i] ← dp[i - 1] + dp[i - 2]'],
  coinChange: ['FOR a FROM 1 TO amount:\n    FOR each coin c in coins:'],
  lcs: ['ELSE IF dp[i - 1][j] ≥ dp[i][j - 1]:'],
  editDistance: ['1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])'],
  knapsack: ['FOR w FROM 1 TO W:'],
  lis: ['IF a[j] < a[i] AND dp[j] + 1 > dp[i]:'],

  kmp: ['j ← lps[j - 1]'],
  rabinKarp: ['B ← 10', 'Q ← 13'],
  ahoCorasick: ['out[child] ← out[child] + out[fail[child]]'],
  boyerMoore: ['s ← s + max(1, j - last[text[s + j]])'],
  zAlgorithm: ['z[i] ← min(right - i + 1, z[i - left])'],
};

const ALL_KEYS = Object.values(CATEGORY_CONFIG).flatMap(c => c.algorithmKeys);
// The test setup stubs @/constants with an empty ALGORITHM_COMPLEXITY.
const { ALGORITHM_COMPLEXITY } = await vi.importActual('@/constants');

describe('pseudocode parity with the visualizations', () => {
  it('pins every algorithm in the registry', () => {
    expect(ALL_KEYS.filter(key => !PSEUDOCODE_MARKERS[key])).toEqual([]);
  });

  it.each(Object.entries(PSEUDOCODE_MARKERS))(
    '%s pseudocode keeps the choices its visualization makes',
    (key, markers) => {
      const text = pseudocodeStringsEn[key];
      expect(text).toBeTruthy();
      expect(markers.filter(marker => !text.includes(marker))).toEqual([]);
    }
  );

  // An O(n) best case only holds with an early exit, so run each such sort on
  // sorted input: a full O(n²) pass would draw far more compare steps.
  const linearBest = Object.keys(sortingAlgorithms).filter(
    key => ALGORITHM_COMPLEXITY[key]?.timeComplexity.best === 'O(n)'
  );

  it('covers the sorts that claim an O(n) best case', () => {
    expect(linearBest.sort()).toEqual([
      'bogoSort',
      'bubbleSort',
      'insertionSort',
      'timSort',
    ]);
  });

  it.each(linearBest)('%s stays linear on already-sorted input', key => {
    const n = 32;
    const sorted = Array.from({ length: n }, (_, i) => i + 1);
    const compareSteps = sortingAlgorithms[key](sorted).filter(step =>
      step.states?.includes(ELEMENT_STATES.COMPARING)
    ).length;
    expect(compareSteps).toBeLessThanOrEqual(2 * n);
  });
});
