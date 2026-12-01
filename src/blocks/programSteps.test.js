/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect } from 'vitest';
import {
  buildProgramSteps,
  buildSearchProgramSteps,
  buildPathProgramSteps,
  buildTreeProgramSteps,
  treeToDict,
  buildGraphProgramSteps,
  buildMatrixProgramSteps,
  buildDpProgramSteps,
  buildStringProgramSteps,
  buildRabinKarpProgramSteps,
  buildBoyerMooreProgramSteps,
  buildZProgramSteps,
  buildAhoCorasickProgramSteps,
  dpProgramArgs,
  graphNodeNames,
  graphToArgs,
  isValidGridPath,
  shortestPathLength,
  isSortedAscending,
} from './programSteps.js';
import { stepText } from '../test/stepText.js';

// Events a correct bubble sort records for [3, 1, 2].
const EVENTS = [
  { kind: 'compare', i: 0, j: 1, array: [3, 1, 2], blockId: 'cmp' },
  { kind: 'swap', i: 0, j: 1, array: [1, 3, 2], blockId: 'swp' },
  { kind: 'compare', i: 1, j: 2, array: [1, 3, 2], blockId: 'cmp' },
  { kind: 'swap', i: 1, j: 2, array: [1, 2, 3], blockId: 'swp' },
  { kind: 'compare', i: 0, j: 1, array: [1, 2, 3], blockId: 'cmp' },
];

describe('buildProgramSteps', () => {
  it('shows the returned array in a solved final frame', () => {
    // The program sorted a copy; the traced arr is still [2, 1].
    const { steps, sorted, shuffles } = buildProgramSteps([], [2, 1], [1, 2]);
    expect(sorted).toBe(true);
    expect(steps.at(-1).array).toEqual([1, 2]);
    expect(shuffles).toBe(0);
  });

  it('only counts a rearrangement of the input as sorted', () => {
    const overwritten = buildProgramSteps([], [3, 1, 2], [0, 0, 0]);
    expect(overwritten).toMatchObject({ sorted: false, valuesChanged: true });
    expect(overwritten.steps.at(-1).states).toEqual([
      'default',
      'default',
      'default',
    ]);
    expect(stepText(overwritten.steps.at(-1).description)).toContain(
      'its values changed'
    );

    expect(buildProgramSteps([], [2, 2, 1], [1, 2, 2])).toMatchObject({
      sorted: true,
      valuesChanged: false,
    });
    expect(buildProgramSteps([], [3, 1, 2], [3, 1, 2])).toMatchObject({
      sorted: false,
      valuesChanged: false,
    });
  });

  it('turns events into compare/swap steps that carry their block id', () => {
    const { steps, sorted } = buildProgramSteps(EVENTS, [3, 1, 2], [1, 2, 3]);
    expect(sorted).toBe(true);
    expect(steps).toHaveLength(EVENTS.length + 2);
    expect(steps[0]).toMatchObject({
      array: [3, 1, 2],
      states: ['default', 'default', 'default'],
      blockId: null,
    });
    expect(steps[1]).toMatchObject({
      states: ['comparing', 'comparing', 'default'],
      blockId: 'cmp',
    });
    expect(steps[2]).toMatchObject({
      array: [1, 3, 2],
      states: ['swapping', 'swapping', 'default'],
      blockId: 'swp',
    });
    expect(steps.at(-1)).toMatchObject({
      array: [1, 2, 3],
      states: ['sorted', 'sorted', 'sorted'],
      blockId: null,
    });
  });

  it('gives every step ids that form a permutation, following swapped elements', () => {
    const { steps } = buildProgramSteps(EVENTS, [3, 1, 2], [1, 2, 3]);
    for (const step of steps) {
      expect([...step.ids].sort()).toEqual([0, 1, 2]);
    }
    // The 3 (id 0) slides right across both swaps.
    expect(steps[2].ids[1]).toBe(0);
    expect(steps[4].ids[2]).toBe(0);
  });

  it('marks an unsorted result without the sorted state', () => {
    const { steps, sorted } = buildProgramSteps(
      EVENTS.slice(0, 1),
      [3, 1, 2],
      [3, 1, 2]
    );
    expect(sorted).toBe(false);
    expect(steps.at(-1).states).toEqual(['default', 'default', 'default']);
  });

  it('treats a missing or wrong-length result as not sorted', () => {
    expect(buildProgramSteps([], [2, 1], null).sorted).toBe(false);
    expect(buildProgramSteps([], [2, 1], [1]).sorted).toBe(false);
  });
});

describe('buildProgramSteps: reads, writes, shuffles and checks', () => {
  it('highlights one index per read/write and the whole array otherwise', () => {
    const events = [
      { kind: 'read', i: 1, j: null, array: [3, 1, 2], blockId: 'get' },
      { kind: 'write', i: 0, j: null, array: [1, 1, 2], blockId: 'set' },
      { kind: 'shuffle', i: null, j: null, array: [2, 1, 1], blockId: 'mix' },
      { kind: 'check', i: null, j: null, array: [2, 1, 1], blockId: 'ok' },
    ];
    const { steps } = buildProgramSteps(events, [3, 1, 2], [2, 1, 1], 'demo');
    expect(steps.slice(1, 5).map(step => step.states)).toEqual([
      ['default', 'comparing', 'default'],
      ['swapping', 'default', 'default'],
      ['swapping', 'swapping', 'swapping'],
      ['comparing', 'comparing', 'comparing'],
    ]);
    expect(steps.slice(1, 5).map(step => step.blockId)).toEqual([
      'get',
      'set',
      'mix',
      'ok',
    ]);
    expect(steps[2].array).toEqual([1, 1, 2]);
    for (const step of steps) expect(stepText(step.description)).toBeTruthy();
  });

  it('ignores out-of-range indexes instead of growing the states', () => {
    const { steps } = buildProgramSteps(
      [{ kind: 'read', i: -1, j: null, array: [3, 1], blockId: 'get' }],
      [3, 1],
      [3, 1]
    );
    expect(steps[1].states).toEqual(['default', 'default']);
  });
});

describe('buildSearchProgramSteps: every array search', () => {
  it.each([
    'linearSearch',
    'binarySearch',
    'ternarySearch',
    'jumpSearch',
    'interpolationSearch',
    'exponentialSearch',
    'fibonacciSearch',
  ])('%s skips reads and finds the returned index', key => {
    const events = [
      { kind: 'read', i: 0, j: null, array: [5, 7, 9], blockId: 'get' },
      { kind: 'compare', i: 2, j: null, array: [5, 7, 9], blockId: 'cmp' },
    ];
    const { steps, solved } = buildSearchProgramSteps(
      events,
      [5, 7, 9],
      9,
      2,
      key
    );
    expect(solved).toBe(true);
    expect(steps).toHaveLength(3);
    expect(steps[1].blockId).toBe('cmp');
    expect(steps.at(-1).states).toEqual(['default', 'default', 'sorted']);
  });
});

describe('isSortedAscending', () => {
  it('accepts ascending runs with duplicates', () => {
    expect(isSortedAscending([])).toBe(true);
    expect(isSortedAscending([1, 1, 2])).toBe(true);
    expect(isSortedAscending([2, 1])).toBe(false);
  });
});

describe('buildSearchProgramSteps', () => {
  const INPUT = [2, 4, 6, 8];
  const checks = indexes =>
    indexes.map(i => ({
      kind: 'compare',
      i,
      j: null,
      array: INPUT,
      blockId: 'cmp',
    }));

  it('highlights each check and marks the returned index as found', () => {
    const { steps, solved } = buildSearchProgramSteps(
      checks([1, 2]),
      INPUT,
      6,
      2,
      'binarySearch'
    );
    expect(solved).toBe(true);
    expect(steps).toHaveLength(4);
    expect(steps.every(step => step.targetValue === 6)).toBe(true);
    expect(steps[1]).toMatchObject({
      states: ['default', 'comparing', 'default', 'default'],
      blockId: 'cmp',
    });
    expect(steps.at(-1)).toMatchObject({
      states: ['default', 'default', 'sorted', 'default'],
      blockId: null,
    });
    expect(stepText(steps.at(-1).description)).toContain('6');
  });

  it.each([
    ['-1 for a present target', -1],
    ['an index that does not hold the target', 0],
    ['an out-of-range index', 9],
    ['no index at all', null],
  ])('is not solved when the program returns %s', (_label, result) => {
    const { steps, solved } = buildSearchProgramSteps(
      checks([0]),
      INPUT,
      6,
      result,
      'linearSearch'
    );
    expect(solved).toBe(false);
    expect(steps.at(-1).states).toEqual(Array(4).fill('default'));
  });
});

describe('buildPathProgramSteps', () => {
  const GRID = [
    [0, 0, 0],
    [0, 1, 0],
  ];
  const START = { row: 0, col: 0 };
  const END = { row: 1, col: 2 };
  const PATH = [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 2],
  ];
  const EVENTS = [
    { kind: 'visit', cell: [0, 0], blockId: 'pop' },
    { kind: 'open', cell: [0, 1], blockId: 'push' },
    { kind: 'open', cell: [1, 0], blockId: 'push' },
    { kind: 'visit', cell: [0, 1], blockId: 'pop' },
    { kind: 'leave', cell: [1, 0], blockId: 'back' },
  ];

  it('marks frontier and explored cells, never over start or end', () => {
    const { steps, solved } = buildPathProgramSteps(
      EVENTS,
      GRID,
      START,
      END,
      PATH,
      'bfs'
    );
    expect(solved).toBe(true);
    expect(steps).toHaveLength(EVENTS.length + 2);
    expect(steps[0].states).toEqual([
      ['start', 'default', 'default'],
      ['default', 'default', 'end'],
    ]);
    expect(steps[1].states[0][0]).toBe('start');
    expect(steps[2]).toMatchObject({ blockId: 'push', grid: GRID });
    expect(steps[2].states[0][1]).toBe('open');
    expect(steps[4].states[0][1]).toBe('closed');
    expect(steps[5].states[1][0]).toBe('closed');
    expect(steps.at(-1).states).toEqual([
      ['start', 'path', 'path'],
      ['closed', 'default', 'end'],
    ]);
    expect(steps.at(-1).blockId).toBeNull();
  });

  it('rejects an empty path and one that skips or leaves the start', () => {
    expect(buildPathProgramSteps([], GRID, START, END, []).solved).toBe(false);
    const { steps, solved } = buildPathProgramSteps([], GRID, START, END, [
      [0, 0],
      [1, 2],
    ]);
    expect(solved).toBe(false);
    expect(steps.at(-1).states[0][1]).toBe('default');
  });

  it('passes a longer valid path but says it is not the shortest', () => {
    const detour = [
      [0, 0],
      [1, 0],
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2],
    ];
    const { steps, solved, shortest } = buildPathProgramSteps(
      [],
      GRID,
      START,
      END,
      detour
    );
    expect(solved).toBe(true);
    expect(shortest).toBe(4);
    expect(stepText(steps.at(-1).description)).toBe(
      'Path found: 6 cells, but the shortest path has 4. Valid, just not the shortest.'
    );
    const best = buildPathProgramSteps([], GRID, START, END, PATH);
    expect(stepText(best.steps.at(-1).description)).toBe(
      'Path found! Length: 4 cells'
    );
  });

  it('measures the shortest path around walls, 0 when unreachable', () => {
    expect(shortestPathLength(GRID, START, END)).toBe(4);
    expect(
      shortestPathLength(
        [
          [0, 1, 0],
          [0, 1, 0],
        ],
        START,
        { row: 0, col: 2 }
      )
    ).toBe(0);
  });

  it('validates paths: adjacency, walls, bounds and endpoints', () => {
    expect(isValidGridPath(PATH, GRID, START, END)).toBe(true);
    const throughWall = [
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 2],
    ];
    expect(isValidGridPath(throughWall, GRID, START, END)).toBe(false);
    expect(isValidGridPath(PATH.slice(1), GRID, START, END)).toBe(false);
    expect(
      isValidGridPath(
        [
          [0, 0],
          [0, 3],
        ],
        GRID,
        START,
        END
      )
    ).toBe(false);
    expect(isValidGridPath(null, GRID, START, END)).toBe(false);
  });
});

// 2 at the root, 1 on the left, 3 on the right (values double as node names).
const TREE = {
  nodes: [
    { id: '0', label: '2' },
    { id: '1', label: '1' },
    { id: '2', label: '3' },
  ],
  edges: [
    { from: '0', to: '1' },
    { from: '0', to: '2' },
  ],
  children: {
    0: { left: '1', right: '2' },
    1: { left: null, right: null },
    2: { left: null, right: null },
  },
  rootId: '0',
  nodeValues: { 0: 2, 1: 1, 2: 3 },
};
const output = (node, blockId = 'vis') => ({ kind: 'output', node, blockId });

describe('treeToDict', () => {
  it('nests nodes as { value, left, right } with null leaves', () => {
    expect(treeToDict(TREE)).toEqual({
      value: 2,
      left: { value: 1, left: null, right: null },
      right: { value: 3, left: null, right: null },
    });
  });
});

describe('buildTreeProgramSteps', () => {
  it('plays each visit as visiting then visited and solves the right order', () => {
    const { steps, solved } = buildTreeProgramSteps(
      [output(1), output(2), output(3)],
      TREE,
      'inorderTraversal',
      [1, 2, 3]
    );
    expect(solved).toBe(true);
    expect(steps).toHaveLength(1 + 3 * 2 + 1);
    expect(steps[1].nodeStates).toEqual({
      0: 'default',
      1: 'visiting',
      2: 'default',
    });
    expect(steps[1].blockId).toBe('vis');
    expect(steps[2].nodeStates[1]).toBe('visited');
    expect(steps[2].visitOrder).toEqual(['1']);
    expect(Object.values(steps.at(-1).nodeStates)).toEqual([
      'visited',
      'visited',
      'visited',
    ]);
  });

  it('fails a wrong order and names both orders', () => {
    const { solved, got, expected, steps } = buildTreeProgramSteps(
      [output(2), output(1), output(3)],
      TREE,
      'inorderTraversal',
      [2, 1, 3]
    );
    expect(solved).toBe(false);
    expect(got).toBe('2, 1, 3');
    expect(expected).toBe('1, 2, 3');
    expect(stepText(steps.at(-1).description)).toContain('1, 2, 3');
    expect(
      buildTreeProgramSteps([], TREE, 'inorderTraversal', null).solved
    ).toBe(false);
  });

  it('mirrors a queue (the untraced [root] included) but not a stack', () => {
    const queue = buildTreeProgramSteps(
      [
        { kind: 'visit', cell: 2, blockId: 'pop' },
        { kind: 'open', cell: 1, blockId: 'push' },
        { kind: 'open', cell: 3, blockId: 'push' },
        { kind: 'visit', cell: 1, blockId: 'pop' },
      ],
      TREE,
      'levelOrderTraversal',
      []
    ).steps;
    expect(queue.map(step => step.queueOrder)).toEqual([
      [],
      [],
      ['1'],
      ['1', '2'],
      ['2'],
      [],
    ]);
    const stack = buildTreeProgramSteps(
      [
        { kind: 'open', cell: 1, blockId: 'push' },
        { kind: 'open', cell: 3, blockId: 'push' },
        { kind: 'leave', cell: 3, blockId: 'pop' },
      ],
      TREE,
      'preorderTraversal',
      []
    ).steps;
    expect(stack[3].queueOrder).toEqual([]);
  });

  it('draws a Morris thread as an extra edge until it is removed', () => {
    const { steps } = buildTreeProgramSteps(
      [
        { kind: 'thread', node: 1, other: 2, blockId: 'th' },
        { kind: 'unthread', node: 1, other: null, blockId: 'un' },
      ],
      TREE,
      'morrisTraversal',
      []
    );
    expect(steps[1].edges).toContainEqual({ from: '1', to: '0' });
    expect(stepText(steps[1].description)).toContain('1 → 2');
    expect(steps[2].edges).toEqual(TREE.edges);
    expect(steps[2].blockId).toBe('un');
  });

  it('shows the zigzag scan direction of each level from its visits', () => {
    const tree = {
      ...TREE,
      nodes: [
        { id: '0', label: '2', x: 0.5 },
        { id: '1', label: '1', x: 0 },
        { id: '2', label: '3', x: 1 },
      ],
    };
    // Root (one node: depth 0 → ltr), then level 1 right to left.
    const { steps } = buildTreeProgramSteps(
      [output(2), output(3), output(1)],
      tree,
      'zigzagLevelOrderTraversal',
      [2, 3, 1]
    );
    expect(steps[1].levelScanDirection).toBe('ltr');
    expect(steps[3].levelScanDirection).toBe('rtl');
    expect(steps.at(-1).levelScanDirection).toBeUndefined();
    // Other traversals have no badge.
    const inorder = buildTreeProgramSteps(
      [output(1)],
      tree,
      'inorderTraversal',
      [1]
    ).steps;
    expect(inorder[1].levelScanDirection).toBeUndefined();
  });

  it('fails a right order that leaves a Morris thread in the tree', () => {
    const { solved, threadsLeft, steps } = buildTreeProgramSteps(
      [
        { kind: 'thread', node: 1, other: 2, blockId: 'th' },
        output(1),
        output(2),
        output(3),
      ],
      TREE,
      'morrisTraversal',
      [1, 2, 3]
    );
    expect(solved).toBe(false);
    expect(threadsLeft).toBe(1);
    expect(stepText(steps.at(-1).description)).toContain('still in the tree');
    expect(steps.at(-1).edges).toContainEqual({ from: '1', to: '0' });
  });
});

// A → B → C, directed; node ids differ from the labels the program sees.
const node = (id, label) => ({ id, label, x: 0, y: 0 });
const CHAIN = {
  nodes: [node('0', 'A'), node('1', 'B'), node('2', 'C')],
  edges: [
    { id: '0->1', from: '0', to: '1' },
    { id: '1->2', from: '1', to: '2' },
  ],
  adjacency: { 0: ['1'], 1: ['2'], 2: [] },
  directed: true,
};
// A triangle with weights A-B 1, B-C 2, A-C 3 (MST weight 3).
const TRIANGLE = {
  nodes: CHAIN.nodes,
  edges: [
    { id: '0<->1', from: '0', to: '1', weight: 1 },
    { id: '1<->2', from: '1', to: '2', weight: 2 },
    { id: '0<->2', from: '0', to: '2', weight: 3 },
  ],
  adjacency: { 0: ['1', '2'], 1: ['0', '2'], 2: ['0', '1'] },
  directed: false,
  weighted: true,
};
const ev = (kind, extra) => ({ kind, blockId: 'b', ...extra });

describe('graph program inputs', () => {
  it('names nodes by label, or by id when labels repeat', () => {
    expect(graphNodeNames(CHAIN.nodes)).toEqual({ 0: 'A', 1: 'B', 2: 'C' });
    expect(graphNodeNames([node('0', 'A'), node('1', 'A')])).toEqual({
      0: '0',
      1: '1',
    });
  });

  it('builds the arguments of each algorithm family', () => {
    expect(graphToArgs(CHAIN, 'topologicalSort')).toEqual([
      { A: ['B'], B: ['C'], C: [] },
    ]);
    expect(graphToArgs(TRIANGLE, 'kruskalAlgorithm')).toEqual([
      ['A', 'B', 'C'],
      [
        ['A', 'B', 1],
        ['B', 'C', 2],
        ['A', 'C', 3],
      ],
    ]);
    expect(
      graphToArgs({ ...TRIANGLE, rootId: '0', goalId: '2' }, 'depthFirstSearch')
    ).toEqual([{ A: ['B', 'C'], B: ['A', 'C'], C: ['A', 'B'] }, 'A', 'C']);
  });
});

describe('buildGraphProgramSteps', () => {
  const TOPO_EVENTS = [
    ev('mark', { node: 'A' }),
    ev('edge', { from: 'A', to: 'B' }),
    ev('mark', { node: 'B' }),
    ev('edge', { from: 'B', to: 'C' }),
    ev('mark', { node: 'C' }),
    ev('output', { node: 'C' }),
    ev('output', { node: 'B' }),
    ev('output', { node: 'A' }),
  ];

  it('lights edges, mirrors the recursion stack and accepts a valid order', () => {
    const { steps, solved } = buildGraphProgramSteps(
      TOPO_EVENTS,
      CHAIN,
      'topologicalSort',
      ['A', 'B', 'C']
    );
    expect(solved).toBe(true);
    expect(steps).toHaveLength(1 + TOPO_EVENTS.length + 1);
    expect(steps[1].nodeStates[0]).toBe('current');
    expect(steps[2].edgeStates['0->1']).toBe('active');
    // The next event settles the lit edge.
    expect(steps[3].edgeStates['0->1']).toBe('visited');
    expect(stepText(steps[5].graphArtifacts.badges[0].text)).toContain(
      'A → B → C'
    );
    expect(steps[6].nodeStates[2]).toBe('path');
    expect(steps.every(step => step.blockId !== undefined)).toBe(true);
    expect(steps.at(-1).graphArtifacts.badges.map(b => b.id)).toEqual([
      'order',
    ]);
    // Appends are the finish order; the end shows the returned order.
    expect(stepText(steps[6].graphArtifacts.badges.at(-1).text)).toContain(
      'Finish order: C'
    );
    expect(stepText(steps.at(-1).graphArtifacts.badges[0].text)).toContain(
      'Topological order: A → B → C'
    );
  });

  it('shows in-degrees, index/low-links and the Kosaraju pass from the program', () => {
    const store = (name, key, value) => ev('store', { name, key, value });
    const kahn = buildGraphProgramSteps(
      [
        store('in_degree', 'A', 0),
        store('in_degree', 'B', 1),
        ev('edge', { from: 'A', to: 'B' }),
        store('in_degree', 'B', 0),
        ev('output', { node: 'A' }),
      ],
      CHAIN,
      'kahnAlgorithm',
      null
    );
    // Stores add no step and don't settle the lit edge early.
    expect(kahn.steps).toHaveLength(1 + 2 + 1);
    expect(kahn.steps[1].edgeStates['0->1']).toBe('active');
    const badgeOf = (step, id) =>
      stepText(step.graphArtifacts.badges.find(b => b.id === id)?.text);
    expect(badgeOf(kahn.steps[1], 'inDegree')).toContain('A:0, B:1');
    expect(badgeOf(kahn.steps[2], 'inDegree')).toContain('A:0, B:0');

    const tarjan = buildGraphProgramSteps(
      [
        store('index', 'A', 0),
        store('low', 'A', 0),
        ev('open', { cell: 'A' }),
        store('index', 'B', 1),
        ev('open', { cell: 'B' }),
      ],
      CHAIN,
      'tarjanAlgorithm',
      null
    );
    expect(badgeOf(tarjan.steps[2], 'lowLink')).toContain('A:0/0, B:1/1');

    const kosaraju = buildGraphProgramSteps(
      [
        ev('mark', { node: 'A', set: 'visited' }),
        ev('mark', { node: 'A', set: 'assigned' }),
      ],
      CHAIN,
      'kosarajuAlgorithm',
      null
    );
    expect(badgeOf(kosaraju.steps[0], 'pass')).toContain('1');
    expect(badgeOf(kosaraju.steps[1], 'pass')).toContain('1');
    expect(badgeOf(kosaraju.steps[2], 'pass')).toContain('2');
  });

  it('fails an invalid order and names a valid one', () => {
    const { solved, got, expected } = buildGraphProgramSteps(
      TOPO_EVENTS,
      CHAIN,
      'topologicalSort',
      ['C', 'B', 'A']
    );
    expect(solved).toBe(false);
    expect(got).toBe('C, B, A');
    expect(expected).toBe('A, B, C');
  });

  it('expects None from Kahn on a cycle', () => {
    const cycle = {
      ...CHAIN,
      edges: [...CHAIN.edges, { id: '2->0', from: '2', to: '0' }],
      adjacency: { 0: ['1'], 1: ['2'], 2: ['0'] },
    };
    expect(
      buildGraphProgramSteps([], cycle, 'kahnAlgorithm', null).solved
    ).toBe(true);
    expect(
      buildGraphProgramSteps([], cycle, 'kahnAlgorithm', ['A']).solved
    ).toBe(false);
    // `return 0` arrives as a null list, but it isn't None.
    expect(
      buildGraphProgramSteps(
        [],
        cycle,
        'kahnAlgorithm',
        null,
        'f',
        false,
        false
      ).solved
    ).toBe(false);
  });

  it('keeps the queue strip in sorted order and lights transpose edges backwards', () => {
    const both = {
      ...CHAIN,
      edges: [...CHAIN.edges, { id: '1->0', from: '1', to: '0' }],
    };
    const { steps } = buildGraphProgramSteps(
      [
        ev('open', { cell: 'C' }),
        ev('open', { cell: 'B' }),
        ev('reorder', { items: ['B', 'C'] }),
        ev('edge', { from: 'A', to: 'B', reversed: true }),
        ev('visit', { cell: 'B' }),
      ],
      both,
      'kahnAlgorithm',
      null
    );
    const queueOf = step =>
      stepText(step.graphArtifacts.badges.find(b => b.id === 'stack')?.text);
    expect(queueOf(steps[1])).toContain('C');
    // The reorder adds no step: the push before it shows the sorted queue,
    // and so does the next step.
    expect(queueOf(steps[2])).toContain('B → C');
    expect(queueOf(steps[3])).toContain('B → C');
    expect(steps[3].edgeStates['1->0']).toBe('active');
    expect(steps[3].edgeStates['0->1']).toBeUndefined();
  });

  it('never passes a program that fell off its end, even where None is right', () => {
    const cycle = {
      ...CHAIN,
      edges: [...CHAIN.edges, { id: '2->0', from: '2', to: '0' }],
      adjacency: { 0: ['1'], 1: ['2'], 2: ['0'] },
    };
    for (const key of ['kahnAlgorithm', 'topologicalSort']) {
      const { steps, solved, noReturn } = buildGraphProgramSteps(
        [],
        cycle,
        key,
        null,
        'f',
        true
      );
      expect(solved).toBe(false);
      expect(noReturn).toBe(true);
      expect(stepText(steps.at(-1).description)).toContain(
        'finished without returning an answer'
      );
    }
  });

  it('selects spanning-tree edges, rejects the rest, and checks the weight', () => {
    const events = [
      ev('edge', { from: 'A', to: 'B' }),
      ev('output', { node: ['A', 'B', 1] }),
      ev('edge', { from: 'B', to: 'C' }),
      ev('output', { node: ['B', 'C', 2] }),
      ev('edge', { from: 'A', to: 'C' }),
    ];
    const tree = [
      ['A', 'B', 1],
      ['B', 'C', 2],
    ];
    const { steps, solved } = buildGraphProgramSteps(
      events,
      TRIANGLE,
      'kruskalAlgorithm',
      tree
    );
    expect(solved).toBe(true);
    expect(steps.at(-1).edgeStates).toEqual({
      '0<->1': 'selected',
      '1<->2': 'selected',
      '0<->2': 'cycle',
    });
    expect(stepText(steps.at(-1).graphArtifacts.badges[0].text)).toContain('3');
    // A malformed entry is a wrong answer, not a crash.
    expect(
      buildGraphProgramSteps([], TRIANGLE, 'kruskalAlgorithm', [null]).solved
    ).toBe(false);
    // A cycle, a heavier tree, a made-up edge.
    for (const answer of [
      [...tree, ['A', 'C', 3]],
      [
        ['A', 'B', 1],
        ['A', 'C', 3],
      ],
      [
        ['A', 'B', 1],
        ['B', 'C', 9],
      ],
    ]) {
      expect(
        buildGraphProgramSteps([], TRIANGLE, 'primAlgorithm', answer).solved
      ).toBe(false);
    }
  });

  it('highlights each component and compares partitions, not order', () => {
    const { steps, solved } = buildGraphProgramSteps(
      [ev('output', { node: ['C'] })],
      CHAIN,
      'tarjanAlgorithm',
      [['C'], ['B'], ['A']]
    );
    expect(solved).toBe(true);
    expect(steps[1].nodeStates[2]).toBe('path');
    expect(
      buildGraphProgramSteps([], CHAIN, 'kosarajuAlgorithm', [['A', 'B', 'C']])
        .solved
    ).toBe(false);
  });

  it('accepts a search path along edges and flags a long BFS path', () => {
    const square = {
      nodes: [node('0', '0'), node('1', '1'), node('2', '2'), node('3', '3')],
      edges: [
        { from: '0', to: '1' },
        { from: '1', to: '2' },
        { from: '2', to: '3' },
        { from: '0', to: '3' },
      ],
      adjacency: { 0: ['1', '3'], 1: ['0', '2'], 2: ['1', '3'], 3: ['0', '2'] },
      rootId: '0',
      goalId: '2',
    };
    const events = [ev('open', { cell: '1' }), ev('visit', { cell: '1' })];
    const bfs = buildGraphProgramSteps(
      events,
      square,
      'breadthFirstSearchGraph',
      ['0', '1', '2']
    );
    expect(bfs.solved).toBe(true);
    expect(bfs.steps[1].stackOrder).toEqual(['1']);
    expect(bfs.steps[1].nodeStates[1]).toBe('frontier');
    expect(bfs.steps[2].nodeStates[1]).toBe('current');
    expect(bfs.steps.at(-1).nodeStates[0]).toBe('root');
    expect(bfs.steps.at(-1).goalNodeId).toBe('2');
    expect(bfs.length).toBe(bfs.shortest);

    const longer = buildGraphProgramSteps(
      [],
      { ...square, goalId: '3' },
      'breadthFirstSearchGraph',
      ['0', '1', '2', '3']
    );
    expect(longer.solved).toBe(true);
    expect(longer.length).toBeGreaterThan(longer.shortest);
    // DFS makes no shortest-path promise.
    expect(
      buildGraphProgramSteps([], square, 'depthFirstSearch', ['0', '3', '2'])
        .shortest
    ).toBeUndefined();
    expect(
      buildGraphProgramSteps([], square, 'depthFirstSearch', ['0', '2']).solved
    ).toBe(false);
    expect(
      buildGraphProgramSteps([], square, 'depthFirstSearch', null).solved
    ).toBe(false);
  });
});

describe('buildMatrixProgramSteps', () => {
  // A → B 1, B → C 1, A → C 5: going through B improves A → C to 2.
  const GRAPH = {
    nodes: CHAIN.nodes,
    edges: [
      { from: '0', to: '1', weight: 1 },
      { from: '1', to: '2', weight: 1 },
      { from: '0', to: '2', weight: 5 },
    ],
  };
  const write = (i, j, value) => ev('write', { i, j, value });
  const read = (i, j) => ev('read', { i, j });

  it('replays writes and shows an improvement through k', () => {
    const { steps, solved } = buildMatrixProgramSteps(
      [write(0, 2, 5), read(0, 1), read(1, 2), write(0, 2, 2)],
      GRAPH,
      [
        [0, 1, 2],
        [null, 0, 1],
        [null, null, 0],
      ]
    );
    expect(solved).toBe(true);
    expect(steps).toHaveLength(1 + 2 + 1);
    expect(steps[1].matrix.cells[0][2]).toBe('5');
    expect(steps[1].matrix.cellStates[0][2]).toBe('updated');
    const update = steps[2].matrix;
    expect(update.cells[0][2]).toBe('2');
    expect(update.cellStates[1][1]).toBe('current');
    expect(update.cellStates[0][1]).toBe('considering');
    expect(update.cellStates[1][2]).toBe('considering');
    expect(steps[2].blockId).toBe('b');
  });

  it('fails a wrong matrix and shows both', () => {
    const { solved, got, expected } = buildMatrixProgramSteps([], GRAPH, [
      [0, 1, 5],
      [null, 0, 1],
      [null, null, 0],
    ]);
    expect(solved).toBe(false);
    expect(got).toBe('[0, 1, 5] [∞, 0, 1] [∞, ∞, 0]');
    expect(expected).toBe('[0, 1, 2] [∞, 0, 1] [∞, ∞, 0]');
    // The final table is the returned matrix, even with no writes traced.
    expect(
      buildMatrixProgramSteps([], GRAPH, [
        [0, 1, 5],
        [null, 0, 1],
        [null, null, 0],
      ]).steps.at(-1).matrix.cells[0][2]
    ).toBe('5');
  });

  it('fails a list of node names without throwing', () => {
    const { solved, got } = buildMatrixProgramSteps([], GRAPH, ['A', 'B', 'C']);
    expect(solved).toBe(false);
    expect(got).toBe('A B C');
  });

  it('describes a higher write as a plain write, not an improvement', () => {
    const { steps } = buildMatrixProgramSteps(
      [write(0, 2, 5), read(0, 1), read(1, 2), write(0, 2, 8)],
      GRAPH,
      null
    );
    expect(steps[2].matrix.cellStates[1][1]).not.toBe('current');
    expect(steps[2].intermediateId ?? null).toBeNull();
  });
});

describe('buildDpProgramSteps', () => {
  const write = (i, array) => ({ kind: 'write', i, array, blockId: `w${i}` });
  const read = (i, array) => ({ kind: 'read', i, array, blockId: `r${i}` });

  it('shows the reads as dependencies of the cell being written', () => {
    const events = [
      write(0, [0, 0, 0]),
      write(1, [0, 1, 0]),
      read(1, [0, 1, 0]),
      read(0, [0, 1, 0]),
      write(2, [0, 1, 1]),
    ];
    const { steps, solved } = buildDpProgramSteps(
      events,
      'fibonacci',
      { n: 2 },
      [0, 1, 1]
    );

    expect(solved).toBe(true);
    expect(steps).toHaveLength(7);
    expect(steps.every(step => 'blockId' in step)).toBe(true);
    expect(steps[5].matrix.cellStates[0]).toEqual([
      'dependency',
      'dependency',
      'updated',
    ]);
    expect(steps[5].blockId).toBe('w2');
    expect(steps.at(-1).matrix.cellStates[0][2]).toBe('path');
  });

  it('fails a wrong table and shows both answers', () => {
    const { solved, got, expected, steps } = buildDpProgramSteps(
      [write(5, [0, 0, 0, 0, 0, 9])],
      'fibonacci',
      { n: 3 },
      [0, 1, 2, 3]
    );
    expect(solved).toBe(false);
    expect(got).toBe('[0, 1, 2, 3]');
    expect(expected).toBe('[0, 1, 1, 2]');
    // Out-of-table writes are skipped: only the start and verdict steps.
    expect(steps).toHaveLength(2);
    expect(stepText(steps.at(-1).description)).toContain('[0, 1, 1, 2]');
  });

  it('passes the program arguments each DP problem takes', () => {
    expect(dpProgramArgs('fibonacci', { n: 6 })).toEqual([6]);
    expect(dpProgramArgs('coinChange', { coins: [1, 3], amount: 4 })).toEqual([
      [1, 3],
      4,
    ]);
    expect(dpProgramArgs('lcs', { a: 'AB', b: 'BA' })).toEqual(['AB', 'BA']);
  });

  describe('coinChange', () => {
    const input = { coins: [2, 3], amount: 4 };

    it('draws ∞ cells and accepts the fewest coins', () => {
      const events = [
        write(0, [0, null, null, null, null]),
        write(1, [0, null, null, null, null]),
        read(0, [0, null, null, null, null]),
        write(2, [0, null, 1, null, null]),
      ];
      const { steps, solved } = buildDpProgramSteps(
        events,
        'coinChange',
        input,
        2
      );
      expect(solved).toBe(true);
      // A traced ∞ (null) shows as ∞; unwritten cells stay blank.
      expect(steps[2].matrix.cells[0]).toEqual(['0', '∞', '', '', '']);
      expect(steps[4].matrix.cellStates[0].slice(0, 3)).toEqual([
        'dependency',
        'default',
        'updated',
      ]);
      const last = steps.at(-1);
      expect(last.matrix.cellStates[0][4]).toBe('path');
      expect(last.graphArtifacts.badges.at(-1).text).toBe('dp[4] = 2');
    });

    it('expects -1 when the amount cannot be made', () => {
      const impossible = { coins: [2], amount: 3 };
      expect(buildDpProgramSteps([], 'coinChange', impossible, -1).solved).toBe(
        true
      );
      const wrong = buildDpProgramSteps([], 'coinChange', impossible, null);
      expect(wrong.solved).toBe(false);
      expect(wrong.got).toBe('None');
      expect(wrong.expected).toBe('-1');
    });

    it('fails a wrong count', () => {
      const { solved, got, expected } = buildDpProgramSteps(
        [],
        'coinChange',
        input,
        4
      );
      expect([solved, got, expected]).toEqual([false, '4', '2']);
    });
  });

  describe('lcs', () => {
    const input = { a: 'ABCBDAB', b: 'BDCABA' };
    const cellWrite = (i, j, value) => ({
      kind: 'write',
      i,
      j,
      value,
      blockId: `w${i}${j}`,
    });
    const cellRead = (i, j, value) => ({
      kind: 'read',
      i,
      j,
      value,
      blockId: `r${i}${j}`,
    });

    it('draws dp[i][j] reads and writes on the 2D table', () => {
      const { steps } = buildDpProgramSteps(
        [cellRead(0, 0, 0), cellWrite(1, 1, 0), cellRead(9, 9, 1)],
        'lcs',
        input,
        'BCBA'
      );
      // Start, read, write, verdict: the out-of-table read is skipped.
      expect(steps).toHaveLength(4);
      expect(steps[0].matrix.cornerLabel).toBe('a \\ b');
      expect(steps[2].matrix.cellStates[0][0]).toBe('dependency');
      expect(steps[2].matrix.cellStates[1][1]).toBe('updated');
      expect(steps[2].matrix.cells[1][1]).toBe('0');
      expect(stepText(steps[1].description)).toContain('dp[0][0]');
      // dp[0][0] was never written, but the read shows its 0.
      expect(steps[1].matrix.cells[0][0]).toBe('0');
    });

    it('ends a right answer on the full table it was judged against', () => {
      const last = buildDpProgramSteps([], 'lcs', input, 'BDAB').steps.at(-1);
      expect(last.matrix.cells[0].every(cell => cell === '0')).toBe(true);
      expect(last.matrix.cells[7][6]).toBe('4');
      const wrong = buildDpProgramSteps([], 'lcs', input, 'X').steps.at(-1);
      expect(wrong.matrix.cells[7][6]).toBe('');
    });

    it('accepts any longest common subsequence', () => {
      for (const answer of ['BCBA', 'BDAB', 'BCAB']) {
        const { solved, steps } = buildDpProgramSteps([], 'lcs', input, answer);
        expect(solved).toBe(true);
        expect(steps.at(-1).matrix.cellStates[7][6]).toBe('path');
        expect(steps.at(-1).graphArtifacts.badges.at(-1).text).toBe(
          `LCS = "${answer}" (length 4)`
        );
      }
    });

    it('fails a string that is too short or not a common subsequence', () => {
      for (const answer of ['BCB', 'ABCD', 'AAAA', 4]) {
        const { solved, expected } = buildDpProgramSteps(
          [],
          'lcs',
          input,
          answer
        );
        expect(solved).toBe(false);
        expect(expected).toBe('"BCBA"');
      }
      expect(
        buildDpProgramSteps([], 'lcs', { a: 'ABC', b: 'DEF' }, '').solved
      ).toBe(true);
    });
  });

  describe('editDistance', () => {
    const input = { a: 'kitten', b: 'sitting' };

    it('passes both strings and judges the returned distance', () => {
      expect(dpProgramArgs('editDistance', input)).toEqual([
        'kitten',
        'sitting',
      ]);
      const { solved, steps } = buildDpProgramSteps(
        [],
        'editDistance',
        input,
        3
      );
      expect(solved).toBe(true);
      const last = steps.at(-1);
      expect(last.matrix.cornerLabel).toBe('a \\ b');
      expect(last.matrix.cells[0]).toEqual([
        '0',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
      ]);
      expect(last.matrix.cellStates[6][7]).toBe('path');
      expect(last.graphArtifacts.badges.at(-1).text).toBe('distance = 3');
    });

    it('fails a wrong distance and shows the expected one', () => {
      for (const answer of [2, '3', null]) {
        const { solved, expected } = buildDpProgramSteps(
          [],
          'editDistance',
          input,
          answer
        );
        expect(solved).toBe(false);
        expect(expected).toBe('3');
      }
    });
  });

  describe('knapsack', () => {
    const input = { weights: [1, 3, 4, 5], values: [1, 4, 5, 7], capacity: 7 };

    it('passes the items and capacity and judges the returned best value', () => {
      expect(dpProgramArgs('knapsack', input)).toEqual([
        [1, 3, 4, 5],
        [1, 4, 5, 7],
        7,
      ]);
      const { solved, steps } = buildDpProgramSteps([], 'knapsack', input, 9);
      expect(solved).toBe(true);
      const last = steps.at(-1);
      expect(last.matrix.cornerLabel).toBe('i \\ w');
      expect(last.matrix.rowLabels).toEqual(['∅', '1', '2', '3', '4']);
      expect(last.matrix.cellStates[4][7]).toBe('path');
      expect(last.graphArtifacts.badges.at(-1).text).toBe('best = 9');
    });

    it('fails a wrong best value and shows the expected one', () => {
      for (const answer of [8, '9', null]) {
        const { solved, expected } = buildDpProgramSteps(
          [],
          'knapsack',
          input,
          answer
        );
        expect(solved).toBe(false);
        expect(expected).toBe('9');
      }
    });
  });

  describe('lis', () => {
    const input = { nums: [10, 9, 2, 5, 3, 7, 101, 18] };

    it('passes the array, judges the returned length and draws both rows', () => {
      expect(dpProgramArgs('lis', input)).toEqual([
        [10, 9, 2, 5, 3, 7, 101, 18],
      ]);
      const { solved, steps } = buildDpProgramSteps([], 'lis', input, 4);
      expect(solved).toBe(true);
      const last = steps.at(-1);
      expect(last.matrix.rowLabels).toEqual(['a[i]', 'dp[i]']);
      expect(last.matrix.cells[1]).toEqual([
        '1',
        '1',
        '1',
        '2',
        '2',
        '3',
        '4',
        '4',
      ]);
      expect(last.matrix.cellStates[0]).toEqual(last.matrix.cellStates[1]);
      expect(last.matrix.cellStates[1][6]).toBe('path');
      expect(last.graphArtifacts.badges.at(-1).text).toBe('length = 4');
    });

    it('fails a wrong length and shows the expected one', () => {
      for (const answer of [3, '4', null]) {
        const { solved, expected } = buildDpProgramSteps(
          [],
          'lis',
          input,
          answer
        );
        expect(solved).toBe(false);
        expect(expected).toBe('4');
      }
    });
  });
});

describe('buildStringProgramSteps', () => {
  const input = { text: 'ABAB', pattern: 'AB' };
  const read = (name, i, value) => ({
    kind: 'read',
    name,
    i,
    value,
    blockId: 'b',
  });
  const events = [
    read('pattern', 1, 'B'),
    read('pattern', 0, 'A'),
    { kind: 'write', name: 'lps', i: 1, value: 0, blockId: 'w' },
    read('text', 0, 'A'),
    read('pattern', 0, 'A'),
    read('text', 1, 'B'),
    read('pattern', 1, 'B'),
    read('lps', 1, 0),
    read('text', 2, 'A'),
    read('pattern', 0, 'A'),
  ];

  it('turns paired reads into LPS and search comparisons on the strip', () => {
    const { steps } = buildStringProgramSteps(events, input, [0, 2]);
    const lpsCompare = steps[1].strip;
    expect(lpsCompare.phase).toBe('preprocess');
    expect(lpsCompare.offset).toBe(1);
    expect(lpsCompare.patternStates[0]).toBe('mismatch');
    expect(steps[2].strip.helper.states[1]).toBe('updated');
    const search = steps.filter(step => step.strip.phase === 'search');
    expect(search[0].strip.offset).toBe(0);
    expect(search.at(-2).strip.offset).toBe(2);
    expect(
      steps.some(step => step.strip.helper.states.includes('dependency'))
    ).toBe(true);
  });

  it('passes the right match list and reports a wrong one', () => {
    expect(buildStringProgramSteps(events, input, [0, 2]).solved).toBe(true);
    const wrong = buildStringProgramSteps(events, input, [0]);
    expect(wrong.solved).toBe(false);
    expect(wrong.got).toBe('[0]');
    expect(wrong.expected).toBe('[0, 2]');
    expect(stepText(wrong.steps.at(-1).description)).toContain(
      'Expected: [0, 2]'
    );
  });
});

describe('buildRabinKarpProgramSteps', () => {
  // "CCC" and "AAB" share hash 8, so window 0 is a false hash match.
  const input = { text: 'CCCBAAB', pattern: 'AAB' };
  const read = (name, i, value) => ({
    kind: 'read',
    name,
    i,
    value,
    blockId: 'b',
  });
  const write = (i, value) => ({
    kind: 'write',
    name: 'hashes',
    i,
    value,
    blockId: 'w',
  });
  const events = [
    // Hashing reads: not comparisons.
    read('pattern', 0, 'A'),
    read('text', 0, 'C'),
    write(0, 8),
    read('text', 0, 'C'),
    read('pattern', 0, 'A'),
    read('text', 0, 'C'),
    read('text', 3, 'B'),
    write(1, 7),
    write(2, 9),
    write(3, 3),
    write(4, 8),
    read('text', 4, 'A'),
    read('pattern', 0, 'A'),
    read('text', 5, 'A'),
    read('pattern', 1, 'A'),
    read('text', 6, 'B'),
    read('pattern', 2, 'B'),
  ];

  it('fills the hash row and marks the false hash match and the match', () => {
    const { steps } = buildStringProgramSteps(
      events,
      input,
      [4],
      'rabin_karp_search'
    );
    const hashSteps = steps.filter(
      step => step.description.key === 'algorithmSteps.blocksStringHashWrite'
    );
    expect(hashSteps).toHaveLength(5);
    expect(hashSteps[0].strip.helper.states[0]).toBe('match');
    expect(hashSteps[1].strip.helper.states[1]).toBe('current');
    const falseHit = steps.find(step =>
      step.strip.patternStates.includes('collision')
    );
    expect(falseHit.strip.patternStates[0]).toBe('mismatch');
    expect(falseHit.strip.helper.states[0]).toBe('collision');
    const found = steps.find(step =>
      step.strip.patternStates.every(state => state === 'found')
    );
    expect(found.strip.helper.states[4]).toBe('found');
    // Hashing and rolling reads never became comparisons.
    const compares = steps.filter(step => step.strip.pointers.length);
    expect(compares).toHaveLength(4);
  });

  it('passes the right match list and reports a wrong one', () => {
    expect(buildRabinKarpProgramSteps(events, input, [4]).solved).toBe(true);
    const wrong = buildRabinKarpProgramSteps(events, input, [0, 4]);
    expect(wrong.solved).toBe(false);
    expect(wrong.expected).toBe('[4]');
    expect(stepText(wrong.steps.at(-1).description)).toContain('Expected: [4]');
  });
});

describe('buildBoyerMooreProgramSteps', () => {
  // last: A=0 B=1 C=-1. Window 0 mismatches on 'C' (missing), window 2 matches.
  const input = { text: 'ACAB', pattern: 'AB' };
  const read = (name, i, value) => ({
    kind: 'read',
    name,
    i,
    value,
    blockId: 'b',
  });
  const events = [
    // Building last: pattern reads with no text read to pair with.
    read('pattern', 0, 'A'),
    read('pattern', 1, 'B'),
    // Window 0, right to left: pattern[1] vs text[1] differ.
    read('pattern', 1, 'B'),
    read('text', 1, 'C'),
    // The lookup of last['C'].
    read('text', 1, 'C'),
    // Window 2: both characters match.
    read('pattern', 1, 'B'),
    read('text', 3, 'B'),
    read('pattern', 0, 'A'),
    read('text', 2, 'A'),
  ];

  it('pairs comparisons, shows the lookup in the last row and the match', () => {
    const { steps, solved } = buildStringProgramSteps(
      events,
      input,
      [2],
      'boyer_moore_search'
    );
    expect(solved).toBe(true);
    const compares = steps.filter(step => step.strip.pointers.length);
    expect(compares.map(step => step.strip.offset)).toEqual([0, 2, 2]);
    expect(compares[0].strip.patternStates).toEqual(['default', 'mismatch']);
    // The second comparison in window 2 keeps the matched suffix green.
    expect(compares[2].strip.patternStates).toEqual(['match', 'match']);
    const lookup = steps.find(
      step => step.description.key === 'algorithmSteps.blocksStringLastRead'
    );
    expect(lookup.description.params).toMatchObject({ char: 'C', value: -1 });
    expect(lookup.strip.helper.states[1]).toBe('dependency');
    expect(lookup.strip.helper.values[1]).toBe(-1);
    const found = steps.find(step =>
      step.strip.patternStates.every(state => state === 'found')
    );
    expect(found.description.params).toMatchObject({ index: 2 });
    expect(steps.at(-1).description.params).toMatchObject({
      comparisons: 3,
      matches: '[2]',
    });
  });

  it('reports a wrong match list', () => {
    const wrong = buildBoyerMooreProgramSteps(events, input, [0]);
    expect(wrong.solved).toBe(false);
    expect(stepText(wrong.steps.at(-1).description)).toContain('Expected: [2]');
  });
});

describe('buildZProgramSteps', () => {
  // s = 'AB$AAB'; the program finds the match at text index 1.
  const input = { text: 'AAB', pattern: 'AB' };
  const ev = (kind, name, i, value) => ({ kind, name, i, value, blockId: 'b' });
  const events = [
    // i = 1 and i = 2: one mismatch each.
    ev('read', 's', 0, 'A'),
    ev('read', 's', 1, 'B'),
    ev('write', 'z', 1, 0),
    ev('read', 's', 0, 'A'),
    ev('read', 's', 2, '$'),
    ev('write', 'z', 2, 0),
    // i = 3: one match, then 'A' against 'B'.
    ev('read', 's', 0, 'A'),
    ev('read', 's', 3, 'A'),
    ev('read', 's', 1, 'B'),
    ev('read', 's', 4, 'A'),
    ev('write', 'z', 3, 1),
    // i = 4: two matches, a whole pattern.
    ev('read', 's', 0, 'A'),
    ev('read', 's', 4, 'A'),
    ev('read', 's', 1, 'B'),
    ev('read', 's', 5, 'B'),
    ev('write', 'z', 4, 2),
    // i = 5: inside the box [4, 5], z[1] is copied.
    ev('read', 'z', 1, 0),
    ev('write', 'z', 5, 0),
  ];

  it('pairs s reads into comparisons and fills the Z row', () => {
    const { steps, solved } = buildStringProgramSteps(
      events,
      input,
      [1],
      'z_algorithm_search'
    );
    expect(solved).toBe(true);
    expect(steps[0].strip.text).toEqual(['A', 'B', '$', 'A', 'A', 'B']);
    const compares = steps.filter(step =>
      step.strip.pointers.some(pointer => pointer.row === 'pattern')
    );
    expect(compares.map(step => step.strip.offset)).toEqual([1, 2, 3, 3, 4, 4]);
    // The second comparison at i = 3 keeps the first character green.
    expect(compares[3].strip.patternStates).toEqual([
      'match',
      'mismatch',
      'dim',
    ]);
    const found = steps.find(
      step => step.description.key === 'algorithmSteps.zFound'
    );
    expect(found.description.params).toMatchObject({ index: 1 });
    expect(found.soundEvent).toBe('targetFound');
    const copy = steps.find(
      step => step.description.key === 'algorithmSteps.blocksStringZRead'
    );
    expect(copy.strip.helper.states[1]).toBe('dependency');
    expect(steps.at(-1).strip.helper.values).toEqual([null, 0, 0, 1, 2, 0]);
    expect(steps.at(-1).description.params).toMatchObject({
      comparisons: 6,
      matches: '[1]',
    });
  });

  it('reports a wrong match list', () => {
    const wrong = buildZProgramSteps(events, input, [0]);
    expect(wrong.solved).toBe(false);
    expect(stepText(wrong.steps.at(-1).description)).toContain('Expected: [1]');
  });
});

describe('buildAhoCorasickProgramSteps', () => {
  // Trie of HE and SHE: 1 = H, 2 = HE, 3 = S, 4 = SH, 5 = SHE.
  const input = { text: 'USHES', patterns: ['HE', 'SHE'] };
  const ev = (kind, name, i, value) => ({ kind, name, i, value, blockId: 'b' });
  const events = [
    // Build: walk the trie while inserting (one step per new node read).
    ev('read', 'goto', 0, null),
    ev('read', 'goto', 1, null),
    // Failure links worth drawing: SH -> H, SHE -> HE.
    ev('write', 'fail', 4, 1),
    ev('read', 'fail', 4, 1),
    ev('write', 'fail', 5, 2),
    // Search.
    ev('read', 'text', 0, 'U'),
    ev('read', 'goto', 0, null),
    ev('read', 'out', 0, null),
    ev('read', 'text', 1, 'S'),
    ev('read', 'goto', 0, null),
    ev('read', 'out', 3, null),
    ev('read', 'text', 2, 'H'),
    ev('read', 'goto', 3, null),
    ev('read', 'goto', 3, null),
    ev('read', 'out', 4, null),
    ev('read', 'text', 3, 'E'),
    ev('read', 'goto', 4, null),
    ev('read', 'out', 5, null),
    // 'S' after SHE: two failure links, back to the root, then S.
    ev('read', 'text', 4, 'S'),
    ev('read', 'goto', 5, null),
    ev('read', 'fail', 5, 2),
    ev('read', 'goto', 2, null),
    ev('read', 'fail', 2, 0),
    ev('read', 'goto', 0, null),
    ev('read', 'out', 3, null),
  ];
  const keys = steps => steps.map(step => step.description.key.split('.')[1]);

  it('draws the trie, failure links and the matches the program reports', () => {
    const { steps, solved } = buildStringProgramSteps(
      events,
      input,
      [
        [1, 1],
        [2, 0],
      ],
      'aho_corasick_search'
    );
    expect(solved).toBe(true);
    expect(steps.every(step => step.trie.nodes.length === 6)).toBe(true);
    const written = steps.find(step => keys([step])[0] === 'acFailSet');
    expect(written.trie.edges).toContainEqual({
      from: '4',
      to: '1',
      kind: 'fail',
      state: 'active',
    });
    // The read right after the write is not a second step.
    expect(
      keys(steps).filter(k => k === 'blocksStringAcFailRead')
    ).toHaveLength(0);
    // SHE reports SHE, then HE through its failure chain.
    const found = steps.filter(step => step.soundEvent === 'targetFound');
    expect(keys(found)).toEqual(['acFound', 'acOutputLink']);
    expect(found[1].description.params).toMatchObject({ index: 2, end: 3 });
    expect(found[1].strip.patternStates).toEqual(['match', 'found', 'found']);
    // Following a failure link shrinks the bottom row and plays the shift.
    const hops = steps.filter(step => keys([step])[0] === 'acFollowFail');
    expect(hops.map(step => step.strip.pattern.join(''))).toEqual(['HE', '']);
    expect(hops.every(step => step.soundEvent === 'patternShift')).toBe(true);
    // A read of the node the program is already at (after out[] or a
    // failure link moved it there) is not a step of its own.
    const nodeSteps = steps.filter(
      step => keys([step])[0] === 'blocksStringAcNode'
    );
    expect(nodeSteps.map(step => step.description.params.index)).toEqual([
      0, 1, 0,
    ]);
    expect(steps.at(-1).description.params).toMatchObject({
      matches: '[(1, P2), (2, P1)]',
    });
    expect(steps.at(-1).strip.textStates).toEqual([
      'default',
      'found',
      'found',
      'found',
      'default',
    ]);
  });

  it('fails a program that returns the wrong matches', () => {
    const wrong = buildAhoCorasickProgramSteps(events, input, [[1, 1]]);
    expect(wrong.solved).toBe(false);
    expect(wrong.expected).toBe('[[1, 1], [2, 0]]');
    expect(stepText(wrong.steps.at(-1).description)).toContain(
      'Expected: [[1, 1], [2, 0]]'
    );
    expect(buildAhoCorasickProgramSteps([], input, 'oops').solved).toBe(false);
  });
});
