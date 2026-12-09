/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 *
 * Converts tracer events from a block program into sorting, searching,
 * pathfinding, tree traversal or graph visualizer steps.
 * No Blockly import: this runs on the main thread after the worker replies.
 */

import {
  ELEMENT_STATES,
  GRAPH_EDGE_STATES,
  GRAPH_NODE_STATES,
  GRID_ELEMENT_STATES,
  TREE_NODE_STATES,
} from '../constants/index.js';
import { pureTreeTraversalAlgorithms } from '../algorithms/treeTraversal/index.js';
import {
  isValidTopologicalOrder,
  kruskalAlgorithmPure,
  pureGraphAlgorithms,
} from '../algorithms/graphAlgorithm/index.js';
import {
  makeNodeLinkStep,
  normalizeAdjacency,
  sortNodeIds,
} from '../algorithms/graphAlgorithm/shared.js';
import { makeFloydMatrixStep } from '../algorithms/graphAlgorithm/floydWarshallAlgorithm.js';
import {
  fibonacciPure,
  makeFibonacciStep,
} from '../algorithms/dynamicProgramming/fibonacci.js';
import {
  coinChangePure,
  makeCoinChangeStep,
} from '../algorithms/dynamicProgramming/coinChange.js';
import { lcsPure, makeLcsStep } from '../algorithms/dynamicProgramming/lcs.js';
import {
  editDistancePure,
  makeEditDistanceStep,
} from '../algorithms/dynamicProgramming/editDistance.js';
import {
  knapsackPure,
  makeKnapsackStep,
} from '../algorithms/dynamicProgramming/knapsack.js';
import { lisPure, makeLisStep } from '../algorithms/dynamicProgramming/lis.js';
import { kmpPure } from '../algorithms/stringAlgorithms/kmp.js';
import {
  boyerMoorePure,
  lastOccurrencePure,
} from '../algorithms/stringAlgorithms/boyerMoore.js';
import {
  countFalseHashMatches,
  hashPure,
  rabinKarpPure,
} from '../algorithms/stringAlgorithms/rabinKarp.js';
import {
  Z_SEPARATOR,
  zAlgorithmPure,
} from '../algorithms/stringAlgorithms/zAlgorithm.js';
import {
  ahoCorasickPure,
  createTrieView,
} from '../algorithms/stringAlgorithms/ahoCorasick.js';
import { SOUND_EVENT_KINDS } from '../utils/soundEvents.js';
import { isNodeLinkSearchingAlgorithm } from '../registry/searchingSubstrate.js';
import {
  describeText,
  getAlgorithmDescription,
  ALGORITHM_STEPS,
} from '../utils/algorithmTranslations.js';
import { withElementIds } from '../utils/elementIds.js';

/** @param {number[]} array */
export function isSortedAscending(array) {
  return array.every((value, i) => i === 0 || array[i - 1] <= value);
}

/**
 * States and description for one tracer event on `arr`.
 * @param {{ kind: string, i: number|null, j: number|null, array: number[] }} event
 * @param {number} n
 */
function describeEvent({ kind, i, j, array }, n) {
  const states = Array(n).fill(ELEMENT_STATES.DEFAULT);
  const mark = (state, ...indexes) => {
    for (const index of indexes) {
      if (index >= 0 && index < n) states[index] = state;
    }
  };
  switch (kind) {
    case 'swap':
      mark(ELEMENT_STATES.SWAPPING, i, j);
      // After a swap the values already moved: name them in their old order.
      return {
        states,
        description: getAlgorithmDescription(ALGORITHM_STEPS.SWAPPING, {
          a: array[j],
          b: array[i],
        }),
      };
    case 'read':
      mark(ELEMENT_STATES.COMPARING, i);
      return {
        states,
        description: getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_READ, {
          index: i,
          value: array[i],
        }),
      };
    case 'write':
      mark(ELEMENT_STATES.SWAPPING, i);
      return {
        states,
        description: getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_WRITE, {
          index: i,
          value: array[i],
        }),
      };
    case 'shuffle':
      return {
        states: Array(n).fill(ELEMENT_STATES.SWAPPING),
        description: getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_SHUFFLE),
      };
    case 'check':
      return {
        states: Array(n).fill(ELEMENT_STATES.COMPARING),
        description: getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_CHECK),
      };
    default:
      mark(ELEMENT_STATES.COMPARING, i, j);
      return {
        states,
        description: getAlgorithmDescription(ALGORITHM_STEPS.COMPARING, {
          a: array[i],
          b: array[j],
        }),
      };
  }
}

/**
 * @param {Array<{ kind: 'compare'|'swap'|'read'|'write'|'shuffle'|'check',
 *   i: number|null, j: number|null, array: number[], blockId: string }>} events
 * @param {number[]} inputArray
 * @param {number[]|null} finalArray - What the program returned.
 * @param {string} [functionName] - Named in the starting step.
 * @returns {{ steps: object[], sorted: boolean, valuesChanged: boolean,
 *   shuffles: number }}
 */
export function buildProgramSteps(
  events,
  inputArray,
  finalArray,
  functionName = 'sort'
) {
  const n = inputArray.length;
  const defaults = () => Array(n).fill(ELEMENT_STATES.DEFAULT);

  const steps = [
    {
      array: [...inputArray],
      states: defaults(),
      description: getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
        algorithm: `${functionName}(arr)`,
      }),
      blockId: null,
    },
  ];

  for (const event of events) {
    steps.push({
      array: event.array,
      ...describeEvent(event, n),
      blockId: event.blockId,
    });
  }

  const lastArray = steps[steps.length - 1].array;
  const inOrder =
    Array.isArray(finalArray) &&
    finalArray.length === n &&
    isSortedAscending(finalArray);
  // A sort may only rearrange: writing 0 everywhere is "in order" too.
  const valuesChanged = inOrder && !haveSameValues(finalArray, inputArray);
  const sorted = inOrder && !valuesChanged;
  let finalKey = ALGORITHM_STEPS.BLOCKS_NOT_SORTED;
  if (sorted) finalKey = ALGORITHM_STEPS.COMPLETED;
  else if (valuesChanged) finalKey = ALGORITHM_STEPS.BLOCKS_VALUES_CHANGED;
  steps.push({
    // A program may sort a copy: show the array it returned once it's right.
    array: sorted ? [...finalArray] : [...lastArray],
    states: sorted ? Array(n).fill(ELEMENT_STATES.SORTED) : defaults(),
    description: getAlgorithmDescription(finalKey),
    blockId: null,
  });
  const shuffles = events.filter(event => event.kind === 'shuffle').length;

  return { steps: withElementIds(steps), sorted, valuesChanged, shuffles };
}

/** Same values, same counts, any order. */
function haveSameValues(a, b) {
  const byValue = (x, y) => x - y;
  const sortedA = [...a].sort(byValue);
  const sortedB = [...b].sort(byValue);
  return sortedA.every((value, i) => value === sortedB[i]);
}

/** Start/found description keys per search; `check` stays generic. */
const searchKeys = name => ({
  start: ALGORITHM_STEPS[`SEARCH_${name}_START`],
  found: ALGORITHM_STEPS[`SEARCH_${name}_FOUND`],
});
const SEARCH_KEYS = {
  linearSearch: searchKeys('LINEAR'),
  binarySearch: searchKeys('BINARY'),
  ternarySearch: searchKeys('TERNARY'),
  jumpSearch: searchKeys('JUMP'),
  interpolationSearch: searchKeys('INTERPOLATION'),
  exponentialSearch: searchKeys('EXPONENTIAL'),
  fibonacciSearch: searchKeys('FIBONACCI'),
};

/**
 * shortcut: binary search steps don't gray out the discarded halves (the
 * tracer can't see left/right); add bound tracing if learners find it unclear.
 *
 * @param {Array<{ kind: string, i: number, array: number[], blockId: string }>} events
 *   Only target compares become steps; reads (e.g. in a formula) are skipped.
 * @param {number[]} inputArray
 * @param {number} target - Always picked from the array.
 * @param {number|null} result - The index the program returned.
 * @param {string} algorithmKey
 * @returns {{ steps: object[], solved: boolean }}
 */
export function buildSearchProgramSteps(
  events,
  inputArray,
  target,
  result,
  algorithmKey
) {
  const keys = SEARCH_KEYS[algorithmKey] ?? SEARCH_KEYS.linearSearch;
  const n = inputArray.length;
  const defaults = () => Array(n).fill(ELEMENT_STATES.DEFAULT);
  const step = (states, description, blockId = null) => ({
    array: [...inputArray],
    states,
    description,
    targetValue: target,
    blockId,
  });

  const steps = [
    step(
      defaults(),
      // `m` is jump search's block size.
      getAlgorithmDescription(keys.start, {
        target,
        m: Math.floor(Math.sqrt(n)),
      })
    ),
  ];
  for (const event of events) {
    if (event.kind !== 'compare') continue;
    const states = defaults();
    states[event.i] = ELEMENT_STATES.COMPARING;
    steps.push(
      step(
        states,
        getAlgorithmDescription(ALGORITHM_STEPS.SEARCH_LINEAR_CHECK, {
          index: event.i,
          value: inputArray[event.i],
          target,
        }),
        event.blockId
      )
    );
  }

  const solved =
    Number.isInteger(result) &&
    result >= 0 &&
    result < n &&
    inputArray[result] === target;
  const finalStates = defaults();
  let description;
  if (solved) {
    finalStates[result] = ELEMENT_STATES.SORTED;
    description = getAlgorithmDescription(keys.found, {
      target,
      // Each search's "found" string names the index differently.
      ...Object.fromEntries(
        ['index', 'mid', 'prev', 'pos', 'probe'].map(key => [key, result])
      ),
    });
  } else if (result === -1) {
    description = getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_NOT_FOUND, {
      target,
    });
  } else {
    description = getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_WRONG_INDEX, {
      target,
      index: result,
    });
  }
  steps.push(step(finalStates, description));

  return { steps: withElementIds(steps), solved };
}

/**
 * True when `path` goes from start to end through free, in-bounds cells, each
 * one step (up/down/left/right) from the previous.
 * @param {number[][]} path - `[row, col]` cells
 */
export function isValidGridPath(path, grid, start, end) {
  if (!Array.isArray(path) || path.length === 0) return false;
  const free = cell => Array.isArray(cell) && grid[cell[0]]?.[cell[1]] === 0;
  const same = (cell, { row, col }) => cell[0] === row && cell[1] === col;
  return (
    path.every(free) &&
    same(path[0], start) &&
    same(path[path.length - 1], end) &&
    path.every(
      (cell, i) =>
        i === 0 ||
        Math.abs(cell[0] - path[i - 1][0]) +
          Math.abs(cell[1] - path[i - 1][1]) ===
          1
    )
  );
}

/**
 * Cells on a shortest start → end path (4 moves, around walls), or 0 when the
 * end can't be reached. Used to tell a valid path from a shortest one.
 */
export function shortestPathLength(grid, start, end) {
  const key = (row, col) => `${row},${col}`;
  const seen = new Set([key(start.row, start.col)]);
  let frontier = [[start.row, start.col]];
  for (let length = 1; frontier.length > 0; length++) {
    const next = [];
    for (const [row, col] of frontier) {
      if (row === end.row && col === end.col) return length;
      for (const [r, c] of [
        [row - 1, col],
        [row + 1, col],
        [row, col - 1],
        [row, col + 1],
      ]) {
        if (grid[r]?.[c] !== 0 || seen.has(key(r, c))) continue;
        seen.add(key(r, c));
        next.push([r, c]);
      }
    }
    frontier = next;
  }
  return 0;
}

/** Cell state and description per tracer event (`leave` mirrors IDA*'s backtrack). */
const PATH_EVENTS = {
  open: [GRID_ELEMENT_STATES.OPEN, ALGORITHM_STEPS.BLOCKS_OPEN],
  visit: [GRID_ELEMENT_STATES.CLOSED, ALGORITHM_STEPS.EXPLORING],
  leave: [GRID_ELEMENT_STATES.CLOSED, ALGORITHM_STEPS.IDA_BACKTRACKING],
};

/**
 * @param {Array<{ kind: 'open'|'visit'|'leave', cell: number[], blockId: string }>} events
 * @param {number[][]} grid - 0 = free, 1 = wall
 * @param {{ row: number, col: number }} start
 * @param {{ row: number, col: number }} end
 * @param {number[][]|null} path - What the program returned.
 * @param {string} [functionName] - Named in the starting step.
 * @returns {{ steps: object[], solved: boolean, shortest: number }}
 *   `solved` for any valid path; `shortest` is the length to compare it with.
 */
export function buildPathProgramSteps(
  events,
  grid,
  start,
  end,
  path,
  functionName = 'find_path'
) {
  const states = grid.map(row => row.map(() => GRID_ELEMENT_STATES.DEFAULT));
  states[start.row][start.col] = GRID_ELEMENT_STATES.START;
  states[end.row][end.col] = GRID_ELEMENT_STATES.END;
  const isEndpoint = (row, col) =>
    (row === start.row && col === start.col) ||
    (row === end.row && col === end.col);
  const step = (description, blockId = null) => ({
    grid: grid.map(row => [...row]),
    states: states.map(row => [...row]),
    description,
    blockId,
  });

  const steps = [
    step(
      getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
        algorithm: `${functionName}(grid, start, end)`,
      })
    ),
  ];
  for (const { kind, cell, blockId } of events) {
    const [state, key] = PATH_EVENTS[kind] ?? PATH_EVENTS.visit;
    const [row, col] = cell;
    if (states[row]?.[col] === undefined) continue;
    if (!isEndpoint(row, col)) states[row][col] = state;
    steps.push(
      step(
        // IDA*'s backtrack string names the cell as (x, y) = (col, row).
        getAlgorithmDescription(key, { row, col, x: col, y: row }),
        blockId
      )
    );
  }

  const solved = isValidGridPath(path, grid, start, end);
  const shortest = shortestPathLength(grid, start, end);
  let description;
  if (solved) {
    for (const [row, col] of path) {
      if (!isEndpoint(row, col)) states[row][col] = GRID_ELEMENT_STATES.PATH;
    }
    // Still solved: greedy search, for one, isn't meant to be shortest.
    description = getAlgorithmDescription(
      path.length > shortest
        ? ALGORITHM_STEPS.BLOCKS_PATH_LONGER
        : ALGORITHM_STEPS.PATH_FOUND,
      { length: path.length, shortest }
    );
  } else {
    description = getAlgorithmDescription(
      Array.isArray(path) && path.length === 0
        ? ALGORITHM_STEPS.BLOCKS_NO_PATH
        : ALGORITHM_STEPS.BLOCKS_INVALID_PATH
    );
  }
  steps.push(step(description));

  return { steps, solved, shortest };
}

/**
 * The visualizer's tree as the nested dicts a tree program takes:
 * `{ value, left, right }`, null for a missing child.
 * @param {{ children: Record<string, {left: string|null, right: string|null}>,
 *   rootId: string|null, nodeValues: Record<string, number> }} tree
 */
export function treeToDict({ children, rootId, nodeValues }) {
  const toDict = id =>
    id == null
      ? null
      : {
          value: nodeValues[id],
          left: toDict(children[id].left),
          right: toDict(children[id].right),
        };
  return toDict(rootId);
}

/**
 * Zigzag's "this level" badge for a block run: a level's direction comes from
 * where its first two visits sit; a one-node level alternates by depth like
 * the JS traversal.
 * @returns {(id: string) => 'ltr'|'rtl'}
 */
function zigzagDirections(events, { nodes, children, rootId }, idByValue) {
  const depth = {};
  const stack = [[rootId, 0]];
  while (stack.length) {
    const [id, d] = stack.pop();
    if (id == null) continue;
    depth[id] = d;
    stack.push([children[id]?.left, d + 1], [children[id]?.right, d + 1]);
  }
  const xById = Object.fromEntries(nodes.map(n => [n.id, n.x]));
  const firstVisits = {};
  for (const { kind, node } of events) {
    const id = idByValue[node];
    if (kind !== 'output' || id === undefined) continue;
    const level = (firstVisits[depth[id]] ??= []);
    if (level.length < 2) level.push(id);
  }
  return id => {
    const [a, b] = firstVisits[depth[id]] ?? [];
    if (b === undefined) return depth[id] % 2 === 0 ? 'ltr' : 'rtl';
    return xById[b] > xById[a] ? 'ltr' : 'rtl';
  };
}

/**
 * Tree traversal steps from a tree program's events. Nodes are named by value.
 * `output` (a visit) plays visiting then visited like the JS traversals;
 * queue pushes/pops update the queue strip (hidden once the list is used as a
 * stack); Morris threads show as extra edges. Solved when the returned values
 * match the algorithm's order and no thread is left in the tree.
 *
 * @param {object[]} events
 * @param {{ nodes: object[], edges: object[], children: object, rootId: string|null,
 *   nodeValues: Record<string, number> }} tree
 * @param {string} algorithmKey
 * @param {number[]|null} returned
 * @param {string} [functionName]
 */
export function buildTreeProgramSteps(
  events,
  tree,
  algorithmKey,
  returned,
  functionName = 'traversal'
) {
  const { nodes, edges, children, rootId, nodeValues } = tree;
  const idByValue = Object.fromEntries(
    Object.entries(nodeValues).map(([id, value]) => [value, id])
  );
  const completed = [];
  let queue = [];
  let showQueue = true;
  const threads = [];
  const directionOf =
    algorithmKey === 'zigzagLevelOrderTraversal'
      ? zigzagDirections(events, tree, idByValue)
      : null;
  let scanDirection;
  const step = (description, blockId = null, visitingId = null) => {
    const nodeStates = Object.fromEntries(
      nodes.map(n => [n.id, TREE_NODE_STATES.DEFAULT])
    );
    for (const id of completed) nodeStates[id] = TREE_NODE_STATES.VISITED;
    if (visitingId != null) nodeStates[visitingId] = TREE_NODE_STATES.VISITING;
    return {
      nodes: nodes.map(n => ({ ...n })),
      edges: [...edges, ...threads].map(e => ({ ...e })),
      nodeStates,
      visitOrder: [...completed],
      queueOrder: showQueue ? [...queue] : [],
      levelScanDirection: scanDirection,
      description,
      blockId,
    };
  };
  const order = () => completed.map(id => nodeValues[id]).join(', ');

  const steps = [
    step(
      getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
        algorithm: `${functionName}(root)`,
      })
    ),
  ];
  for (const { kind, node, other, cell, blockId } of events) {
    const id =
      idByValue[
        kind === 'open' || kind === 'visit' || kind === 'leave' ? cell : node
      ];
    if (id === undefined) continue;
    switch (kind) {
      case 'output':
        scanDirection = directionOf?.(id);
        steps.push(
          step(
            getAlgorithmDescription(ALGORITHM_STEPS.PREORDER_VISITING, {
              node: nodeValues[id],
            }),
            blockId,
            id
          )
        );
        completed.push(id);
        steps.push(
          step(
            getAlgorithmDescription(ALGORITHM_STEPS.PREORDER_VISITED, {
              node: nodeValues[id],
              order: order(),
            }),
            blockId
          )
        );
        break;
      case 'open':
        queue.push(id);
        steps.push(
          step(
            getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_TREE_PUSH, {
              node: nodeValues[id],
            }),
            blockId
          )
        );
        break;
      case 'visit':
      case 'leave': {
        // The starting `[root]` isn't traced, so a node may be missing here.
        const at = kind === 'visit' ? queue.indexOf(id) : queue.lastIndexOf(id);
        if (at !== -1) queue.splice(at, 1);
        if (kind === 'leave') showQueue = false;
        steps.push(
          step(
            getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_TREE_POP, {
              node: nodeValues[id],
            }),
            blockId
          )
        );
        break;
      }
      case 'thread': {
        const to = idByValue[other];
        if (to === undefined) continue;
        threads.push({ from: id, to });
        steps.push(
          step(
            getAlgorithmDescription(ALGORITHM_STEPS.MORRIS_THREADING, {
              from: nodeValues[id],
              to: other,
            }),
            blockId
          )
        );
        break;
      }
      case 'unthread': {
        const at = threads.findIndex(e => e.from === id);
        const to = at === -1 ? null : threads[at].to;
        if (at !== -1) threads.splice(at, 1);
        steps.push(
          step(
            getAlgorithmDescription(ALGORITHM_STEPS.MORRIS_UNTHREADING, {
              from: nodeValues[id],
              to: to == null ? '' : nodeValues[to],
            }),
            blockId
          )
        );
        break;
      }
      default:
        break;
    }
  }

  const expectedOrder = (
    pureTreeTraversalAlgorithms[algorithmKey]?.(children, rootId) ?? []
  ).map(id => nodeValues[id]);
  const got = Array.isArray(returned) ? returned : [];
  const rightOrder =
    got.length === expectedOrder.length &&
    got.every((value, i) => value === expectedOrder[i]);
  // Morris without its unthread still visits in order, but breaks the tree.
  const threadsLeft = threads.length;
  const solved = rightOrder && threadsLeft === 0;
  queue = [];
  scanDirection = undefined;
  let description;
  if (solved) {
    description = getAlgorithmDescription(
      ALGORITHM_STEPS.BLOCKS_TREE_COMPLETE,
      { order: got.join(', ') }
    );
  } else if (rightOrder) {
    description = getAlgorithmDescription(
      ALGORITHM_STEPS.BLOCKS_TREE_THREADS_LEFT,
      { count: threadsLeft }
    );
  } else {
    description = getAlgorithmDescription(
      ALGORITHM_STEPS.BLOCKS_TREE_WRONG_ORDER,
      { got: got.join(', '), expected: expectedOrder.join(', ') }
    );
  }
  steps.push(step(description));

  return {
    steps,
    solved,
    got: got.join(', '),
    expected: expectedOrder.join(', '),
    threadsLeft,
  };
}

// ── Graphs ───────────────────────────────────────────────────────────────────

const EDGE_LIST_ALGORITHMS = new Set([
  'kruskalAlgorithm',
  'primAlgorithm',
  'floydWarshallAlgorithm',
]);
const MST_ALGORITHMS = new Set(['kruskalAlgorithm', 'primAlgorithm']);
const ORDER_ALGORITHMS = new Set(['topologicalSort', 'kahnAlgorithm']);
const SCC_ALGORITHMS = new Set(['tarjanAlgorithm', 'kosarajuAlgorithm']);

/**
 * The name a graph program sees for each node id: its label (what the
 * visualizer shows), or the id when two nodes share a label.
 * @param {Array<{ id: string, label?: string }>} nodes
 * @returns {Record<string, string>}
 */
export function graphNodeNames(nodes) {
  const labels = nodes.map(node => String(node.label ?? node.id));
  const unique = new Set(labels).size === labels.length;
  return Object.fromEntries(
    nodes.map((node, i) => [node.id, unique ? labels[i] : String(node.id)])
  );
}

/**
 * The arguments a graph program takes, by algorithm family:
 * `[graph, start, goal]` for searches, `[nodes, edges]` for spanning trees
 * and Floyd-Warshall (`edges` as `[from, to, weight]`), `[graph]` otherwise.
 * `graph` maps each node to its neighbours, in id order.
 * @param {{ nodes: object[], edges: object[], adjacency: object,
 *   rootId?: string, goalId?: string }} graph
 * @param {string} algorithmKey
 */
export function graphToArgs(graph, algorithmKey) {
  const names = graphNodeNames(graph.nodes);
  const name = id => names[id] ?? String(id);
  if (isNodeLinkSearchingAlgorithm(algorithmKey)) {
    const adjacency = Object.fromEntries(
      graph.nodes.map(node => [
        name(node.id),
        (graph.adjacency[node.id] ?? []).map(name),
      ])
    );
    return [adjacency, name(graph.rootId), name(graph.goalId)];
  }
  if (EDGE_LIST_ALGORITHMS.has(algorithmKey)) {
    return [
      sortNodeIds(graph.nodes.map(node => node.id)).map(name),
      graph.edges.map(edge => [
        name(edge.from),
        name(edge.to),
        edge.weight ?? 0,
      ]),
    ];
  }
  const adjacency = normalizeAdjacency(graph.adjacency);
  return [
    Object.fromEntries(
      sortNodeIds(Object.keys(adjacency)).map(id => [
        name(id),
        adjacency[id].map(name),
      ])
    ),
  ];
}

const joinNames = (list, separator = ', ') => list.map(String).join(separator);
const formatEdge = ([from, to, weight]) => `${from}-${to}(${weight})`;
const formatComponents = components =>
  components.map(component => `{${joinNames(component)}}`).join(' ');

/** Shortest start → goal path length (in nodes) on a name adjacency, or 0. */
function shortestGraphPath(adjacency, start, goal) {
  const seen = new Set([start]);
  let frontier = [start];
  for (let length = 1; frontier.length > 0; length++) {
    const next = [];
    for (const node of frontier) {
      if (node === goal) return length;
      for (const neighbor of adjacency[node] ?? []) {
        if (seen.has(neighbor)) continue;
        seen.add(neighbor);
        next.push(neighbor);
      }
    }
    frontier = next;
  }
  return 0;
}

/**
 * Whether the returned answer is right for the algorithm, plus both answers
 * as text. Any valid answer passes: an order, a partition, a spanning tree of
 * the right weight, a start → goal path.
 */
function judgeGraphAnswer(
  graph,
  algorithmKey,
  args,
  returned,
  names,
  returnedNone = returned === null
) {
  const idByName = Object.fromEntries(
    Object.entries(names).map(([id, name]) => [name, id])
  );
  const idOf = name => idByName[name];
  const nameOf = id => names[id] ?? id;
  if (isNodeLinkSearchingAlgorithm(algorithmKey)) {
    const [adjacency, start, goal] = args;
    const path = Array.isArray(returned) ? returned : [];
    const solved =
      path.length > 0 &&
      path[0] === start &&
      path[path.length - 1] === goal &&
      path.every(
        (node, i) => i === 0 || (adjacency[path[i - 1]] ?? []).includes(node)
      );
    return {
      solved,
      got: Array.isArray(returned) ? joinNames(path, ' → ') : 'None',
      expected: `${start} → … → ${goal}`,
      length: path.length,
      // Only BFS promises a shortest path.
      shortest:
        algorithmKey === 'breadthFirstSearchGraph'
          ? shortestGraphPath(adjacency, start, goal)
          : undefined,
    };
  }

  const pure = pureGraphAlgorithms[algorithmKey]?.(
    EDGE_LIST_ALGORITHMS.has(algorithmKey) ? graph : graph.adjacency
  );

  if (ORDER_ALGORITHMS.has(algorithmKey)) {
    const order = Array.isArray(returned) ? returned : null;
    // On a cycle only an explicit `return None` is right, not e.g. `return 0`.
    const solved = pure.hasCycle
      ? returnedNone
      : order !== null &&
        isValidTopologicalOrder(order.map(idOf), graph.adjacency);
    return {
      solved,
      got: order ? joinNames(order) : returnedNone ? 'None' : '—',
      expected: pure.hasCycle ? 'None' : joinNames(pure.order.map(nameOf)),
    };
  }

  if (SCC_ALGORITHMS.has(algorithmKey)) {
    const key = components =>
      components
        .map(component => [...component].map(String).sort().join(','))
        .sort()
        .join('|');
    const got = Array.isArray(returned) ? returned.filter(Array.isArray) : [];
    const expected = pure.sccs.map(component => component.map(nameOf));
    return {
      solved:
        Array.isArray(returned) &&
        got.length === returned.length &&
        key(got) === key(expected),
      got: Array.isArray(returned) ? formatComponents(got) : 'None',
      expected: formatComponents(expected),
    };
  }

  if (MST_ALGORITHMS.has(algorithmKey)) {
    const got = Array.isArray(returned) ? returned : [];
    const exists = ([from, to, weight]) =>
      graph.edges.some(
        edge =>
          (edge.weight ?? 0) === weight &&
          ((edge.from === idOf(from) && edge.to === idOf(to)) ||
            (edge.from === idOf(to) && edge.to === idOf(from)))
      );
    const valid = got.every(edge => Array.isArray(edge) && exists(edge));
    const weightOf = edges => edges.reduce((sum, e) => sum + (e[2] ?? 0), 0);
    // A forest keeps every edge when Kruskal re-runs on it; a cycle doesn't.
    const acyclic =
      valid &&
      kruskalAlgorithmPure({
        nodes: graph.nodes,
        edges: got.map(([from, to, weight]) => ({
          from: idOf(from),
          to: idOf(to),
          weight,
        })),
      }).mstEdges.length === got.length;
    return {
      solved:
        Array.isArray(returned) &&
        acyclic &&
        got.length === pure.mstEdges.length &&
        weightOf(got) === pure.totalWeight,
      got: Array.isArray(returned)
        ? `${got.map(edge => (Array.isArray(edge) ? formatEdge(edge) : String(edge))).join(', ')} = ${valid ? weightOf(got) : '?'}`
        : 'None',
      expected: `${pure.mstEdges.length} edges = ${pure.totalWeight}`,
    };
  }

  return { solved: false, got: '', expected: '' };
}

/**
 * Graph steps from a graph program's events (nodes and edges named as the
 * program saw them). Edge loops light the edge (then visited, or rejected for
 * an unselected spanning-tree edge); pushes/pops mirror the stack or queue;
 * marks put a node on the recursion stack; appends to the answer highlight a
 * node, a selected edge or a whole component. The final step gives the verdict.
 *
 * @param {object[]} events
 * @param {{ nodes: object[], edges: object[], adjacency: object,
 *   rootId?: string, goalId?: string, directed?: boolean }} graph
 * @param {string} algorithmKey
 * @param {unknown} returned - What the program returned (lists, or null).
 * @param {string} [functionName]
 * @param {boolean} [noReturn] - The program fell off its end (no `return`):
 *   never right, even where `None` is the answer.
 * @param {boolean} [returnedNone] - The program returned `None` explicitly
 *   (the worker's `returnedNone`; a scalar also arrives as a null list).
 */
export function buildGraphProgramSteps(
  events,
  graph,
  algorithmKey,
  returned,
  functionName = 'graph_algorithm',
  noReturn = false,
  returnedNone = returned === null && !noReturn
) {
  const { nodes, edges } = graph;
  const isSearch = isNodeLinkSearchingAlgorithm(algorithmKey);
  const directed = isSearch ? false : (graph.directed ?? true);
  const names = graphNodeNames(nodes);
  const idByName = Object.fromEntries(
    Object.entries(names).map(([id, name]) => [name, id])
  );
  const idOf = name => idByName[name];
  const args = graphToArgs(graph, algorithmKey);

  const edgeIdOf = (from, to, reversed = false) => {
    const a = idOf(from);
    const b = idOf(to);
    const forward = e => e.from === a && e.to === b;
    const backward = e => e.from === b && e.to === a;
    // Undirected edges walk either way; Kosaraju's transpose walk (reversed)
    // is the original edge to -> from, even when from -> to exists too.
    const found = reversed
      ? (edges.find(backward) ?? edges.find(forward))
      : (edges.find(forward) ?? edges.find(backward));
    return found ? (found.id ?? `${found.from}->${found.to}`) : null;
  };

  const edgeStates = {};
  const done = new Set();
  const frontier = new Set();
  const answer = new Set();
  const stack = [];
  const recursion = [];
  const outputOrder = [];
  let showsReturnedOrder = false;
  const selected = [];
  const components = [];
  const stores = {};
  const markSets = new Set();
  let pending = null;

  const nodeStates = current => {
    const states = {};
    for (const node of nodes) {
      let state = GRAPH_NODE_STATES.DEFAULT;
      if (done.has(node.id)) state = GRAPH_NODE_STATES.VISITED;
      if (frontier.has(node.id)) state = GRAPH_NODE_STATES.FRONTIER;
      if (answer.has(node.id)) state = GRAPH_NODE_STATES.PATH;
      if (node.id === current) state = GRAPH_NODE_STATES.CURRENT;
      states[node.id] = state;
    }
    if (isSearch) {
      states[graph.rootId] = GRAPH_NODE_STATES.ROOT;
      states[graph.goalId] = GRAPH_NODE_STATES.GOAL;
    }
    return states;
  };
  const badgeText = (key, params) =>
    describeText(`visualization.${key}`, {
      ...params,
      defaultValue: Object.values(params).join(' '),
    });
  const valuesOf = name => stores[name] ?? {};
  const badges = () => {
    const list = [];
    if (algorithmKey === 'kosarajuAlgorithm') {
      // Pass 2 marks nodes in a second set (assigned) on the transpose.
      list.push({
        id: 'pass',
        text: badgeText('passBadge', {
          pass: String(Math.max(1, markSets.size)),
        }),
      });
    }
    const waiting = stack.length ? stack : recursion;
    if (waiting.length) {
      let key = 'recursionStackBadge';
      if (stack.length)
        key = algorithmKey === 'kahnAlgorithm' ? 'queueBadge' : 'sccStackBadge';
      list.push({
        id: 'stack',
        text: badgeText(key, {
          order: joinNames(
            waiting.map(id => names[id]),
            ' → '
          ),
        }),
      });
    }
    const inDegree = valuesOf('in_degree');
    if (algorithmKey === 'kahnAlgorithm' && Object.keys(inDegree).length) {
      list.push({
        id: 'inDegree',
        text: badgeText('inDegreeBadge', {
          pairs: Object.entries(inDegree)
            .map(([key, value]) => `${key}:${value}`)
            .join(', '),
        }),
      });
    }
    const index = valuesOf('index');
    const low = valuesOf('low');
    if (algorithmKey === 'tarjanAlgorithm' && Object.keys(index).length) {
      list.push({
        id: 'lowLink',
        text: badgeText('lowLinkBadge', {
          pairs: Object.entries(index)
            .map(([key, value]) => `${key}:${value}/${low[key] ?? value}`)
            .join(', '),
        }),
      });
    }
    if (outputOrder.length) {
      list.push({
        id: 'order',
        text: badgeText(
          algorithmKey === 'kosarajuAlgorithm'
            ? 'finishStackBadge'
            : // DFS appends in finish order; it returns the reverse.
              algorithmKey === 'topologicalSort' && !showsReturnedOrder
              ? 'finishOrderBadge'
              : 'topologicalOrderBadge',
          {
            order: joinNames(
              outputOrder.map(id => names[id]),
              ' → '
            ),
          }
        ),
      });
    }
    if (selected.length) {
      list.push({
        id: 'weight',
        text: badgeText('totalWeightBadge', {
          weight: selected.reduce((sum, e) => sum + (e[2] ?? 0), 0),
        }),
      });
    }
    if (components.length) {
      list.push({
        id: 'sccs',
        text: badgeText('sccListBadge', {
          components: formatComponents(components),
        }),
      });
    }
    return list;
  };

  const step = (description, blockId = null, current = null) => ({
    ...makeNodeLinkStep({
      nodes,
      edges,
      nodeStates: nodeStates(current),
      edgeStates,
      stackOrder: isSearch ? stack.map(id => names[id]) : [],
      outputOrder: [],
      description,
      graphArtifacts: { badges: badges() },
      directed,
      weighted: Boolean(graph.weighted),
    }),
    ...(isSearch && { goalNodeId: graph.goalId }),
    blockId,
  });
  const describe = (key, params) => getAlgorithmDescription(key, params);

  const steps = [
    step(
      describe(ALGORITHM_STEPS.STARTING, {
        algorithm: functionName,
      })
    ),
  ];

  /** A lit edge settles once the next event comes. */
  const settle = () => {
    if (pending && edgeStates[pending.id] === GRAPH_EDGE_STATES.ACTIVE) {
      edgeStates[pending.id] = pending.to;
    }
    pending = null;
  };
  const lightEdge = (from, to, settleTo, reversed = false) => {
    const id = edgeIdOf(from, to, reversed);
    if (id && edgeStates[id] !== GRAPH_EDGE_STATES.SELECTED) {
      edgeStates[id] = GRAPH_EDGE_STATES.ACTIVE;
      if (settleTo) pending = { id, to: settleTo };
    }
  };
  const rejected = MST_ALGORITHMS.has(algorithmKey)
    ? GRAPH_EDGE_STATES.CYCLE
    : GRAPH_EDGE_STATES.VISITED;
  const describeItem = item =>
    Array.isArray(item) ? formatEdge(item) : String(item);

  for (const event of events) {
    const { kind, blockId } = event;
    if (kind === 'store') {
      // Values only feed the badges; the next step shows them.
      (stores[event.name] ??= {})[event.key] = event.value;
      continue;
    }
    if (kind === 'reorder') {
      // A sorted queue: show it in the order the program will pop it.
      const ids = (event.items ?? []).map(idOf);
      if (ids.length === stack.length && ids.every(id => id !== undefined)) {
        stack.splice(0, stack.length, ...ids);
        // The sort follows the push in the same block flow: show the push's
        // step with the sorted queue, so the next pop takes its first item.
        const last = steps.at(-1);
        if (steps.length > 1) {
          last.graphArtifacts = { ...last.graphArtifacts, badges: badges() };
        }
      }
      continue;
    }
    settle();
    switch (kind) {
      case 'edge': {
        lightEdge(event.from, event.to, rejected, Boolean(event.reversed));
        steps.push(
          step(
            describe(ALGORITHM_STEPS.BLOCKS_GRAPH_EDGE, {
              from: event.from,
              to: event.to,
            }),
            blockId
          )
        );
        break;
      }
      case 'open':
      case 'visit':
      case 'leave': {
        const { cell } = event;
        if (Array.isArray(cell)) {
          // Prim's heap holds edges: pushed edges stay lit until popped.
          lightEdge(cell[0], cell[1], kind === 'open' ? null : rejected);
        } else {
          const id = idOf(cell);
          if (id === undefined) continue;
          if (kind === 'open') {
            stack.push(id);
            frontier.add(id);
          } else {
            const at =
              kind === 'visit' ? stack.indexOf(id) : stack.lastIndexOf(id);
            if (at !== -1) stack.splice(at, 1);
            frontier.delete(id);
          }
        }
        steps.push(
          step(
            describe(
              kind === 'open'
                ? ALGORITHM_STEPS.BLOCKS_GRAPH_PUSH
                : ALGORITHM_STEPS.BLOCKS_GRAPH_POP,
              { item: describeItem(cell) }
            ),
            blockId,
            Array.isArray(cell) || kind === 'open' ? null : idOf(cell)
          )
        );
        if (!Array.isArray(cell) && kind !== 'open') done.add(idOf(cell));
        break;
      }
      case 'mark': {
        const id = idOf(event.node);
        if (id === undefined) continue;
        if (event.set) markSets.add(event.set);
        recursion.push(id);
        frontier.add(id);
        answer.delete(id);
        steps.push(
          step(
            describe(ALGORITHM_STEPS.BLOCKS_GRAPH_MARK, { node: event.node }),
            blockId,
            id
          )
        );
        break;
      }
      case 'output': {
        const item = event.node;
        let description;
        if (Array.isArray(item) && MST_ALGORITHMS.has(algorithmKey)) {
          const id = edgeIdOf(item[0], item[1]);
          if (id) edgeStates[id] = GRAPH_EDGE_STATES.SELECTED;
          for (const end of [item[0], item[1]]) {
            const nodeId = idOf(end);
            if (nodeId !== undefined) answer.add(nodeId);
          }
          selected.push(item);
          description = describe(ALGORITHM_STEPS.PRIM_SELECT_EDGE, {
            from: item[0],
            to: item[1],
            weight: item[2],
            totalWeight: selected.reduce((sum, e) => sum + (e[2] ?? 0), 0),
          });
        } else if (Array.isArray(item)) {
          components.push(item);
          for (const member of item) {
            const id = idOf(member);
            if (id === undefined) continue;
            answer.add(id);
            frontier.delete(id);
            done.add(id);
            const at = recursion.indexOf(id);
            if (at !== -1) recursion.splice(at, 1);
          }
          description = describe(ALGORITHM_STEPS.BLOCKS_GRAPH_COMPONENT, {
            component: joinNames(item),
          });
        } else {
          const id = idOf(item);
          if (id === undefined) continue;
          outputOrder.push(id);
          answer.add(id);
          frontier.delete(id);
          done.add(id);
          const at = recursion.lastIndexOf(id);
          if (at !== -1) recursion.splice(at, 1);
          description = describe(ALGORITHM_STEPS.BLOCKS_GRAPH_OUTPUT, {
            node: item,
          });
        }
        steps.push(step(description, blockId));
        break;
      }
      default:
        break;
    }
  }
  settle();

  const judged = judgeGraphAnswer(
    graph,
    algorithmKey,
    args,
    returned,
    names,
    returnedNone
  );
  const verdict = noReturn ? { ...judged, solved: false, noReturn } : judged;
  stack.length = 0;
  recursion.length = 0;
  frontier.clear();
  let description;
  if (verdict.solved && isSearch) {
    answer.clear();
    for (const name of returned) {
      const id = idOf(name);
      if (id !== undefined) answer.add(id);
    }
    description =
      verdict.shortest && verdict.length > verdict.shortest
        ? describe(ALGORITHM_STEPS.BLOCKS_GRAPH_PATH_LONGER, {
            length: verdict.length,
            shortest: verdict.shortest,
          })
        : describe(ALGORITHM_STEPS.PATH_FOUND_GRAPH, {
            length: verdict.length,
          });
  } else if (verdict.solved) {
    if (ORDER_ALGORITHMS.has(algorithmKey) && Array.isArray(returned)) {
      outputOrder.splice(0, outputOrder.length, ...returned.map(idOf));
      showsReturnedOrder = true;
    }
    description =
      returned === null
        ? describe(ALGORITHM_STEPS.BLOCKS_GRAPH_NO_ORDER)
        : describe(ALGORITHM_STEPS.BLOCKS_GRAPH_COMPLETE, {
            answer: verdict.got,
          });
  } else if (noReturn) {
    description = describe(ALGORITHM_STEPS.BLOCKS_GRAPH_NO_RETURN, {
      expected: verdict.expected,
    });
  } else {
    description = describe(ALGORITHM_STEPS.BLOCKS_GRAPH_WRONG, {
      got: verdict.got,
      expected: verdict.expected,
    });
  }
  steps.push(step(description));

  return { steps, ...verdict };
}

/**
 * Floyd-Warshall table steps from a matrix program's events. Each write is
 * a step; a write right after reading `dist[i][k]` and `dist[k][j]` is shown
 * as an improvement through `k` (those cells considering, `k` current).
 * Solved when the returned matrix equals the expected distances.
 *
 * @param {object[]} events
 * @param {{ nodes: object[], edges: object[] }} graph
 * @param {Array<Array<number|null>>|null} returned - `None` is infinity.
 * @param {string} [functionName]
 */
export function buildMatrixProgramSteps(
  events,
  graph,
  returned,
  functionName = 'floyd_warshall'
) {
  const ids = sortNodeIds(graph.nodes.map(node => node.id));
  const names = graphNodeNames(graph.nodes);
  const labels = Object.fromEntries(ids.map(id => [id, names[id]]));
  const size = ids.length;
  const blank = () =>
    Array.from({ length: size }, () => Array(size).fill('default'));
  const distances = Array.from({ length: size }, () =>
    Array(size).fill(Infinity)
  );
  const step = (
    description,
    cellStates = blank(),
    extra = {},
    blockId = null
  ) => ({
    ...makeFloydMatrixStep({
      ids,
      labels,
      distances,
      cellStates,
      description,
      ...extra,
    }),
    blockId,
  });

  const steps = [
    step(
      getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
        algorithm: functionName,
      })
    ),
  ];
  let reads = [];
  for (const { kind, i, j, value, blockId } of events) {
    if (kind === 'read') {
      reads.push([i, j]);
      continue;
    }
    if (kind !== 'write' || distances[i]?.[j] === undefined) continue;
    const prior = distances[i][j];
    distances[i][j] = value ?? Infinity;
    const cellStates = blank();
    cellStates[i][j] = 'updated';
    const [ik, kj] = reads.slice(-2);
    // An improvement through k: dist[i][k] + dist[k][j], written lower.
    const via =
      ik &&
      kj &&
      ik[0] === i &&
      kj[1] === j &&
      ik[1] === kj[0] &&
      distances[ik[1]] !== undefined &&
      (value ?? Infinity) < prior
        ? ik[1]
        : null;
    let description;
    if (via !== null) {
      cellStates[via][via] = 'current';
      cellStates[i][via] = 'considering';
      cellStates[via][j] = 'considering';
      cellStates[i][j] = 'updated';
      description = getAlgorithmDescription(
        ALGORITHM_STEPS.FLOYD_WARSHALL_UPDATE,
        {
          from: labels[ids[i]],
          to: labels[ids[j]],
          via: labels[ids[via]],
          distance: value,
        }
      );
    } else {
      description = getAlgorithmDescription(
        ALGORITHM_STEPS.BLOCKS_MATRIX_WRITE,
        {
          from: labels[ids[i]],
          to: labels[ids[j]],
          value: value ?? '∞',
        }
      );
    }
    steps.push(
      step(
        description,
        cellStates,
        via !== null ? { intermediateId: ids[via] } : {},
        blockId
      )
    );
    reads = [];
  }

  const pure = pureGraphAlgorithms.floydWarshallAlgorithm(graph);
  const got = Array.isArray(returned) ? returned : [];
  const solved =
    got.length === size &&
    got.every(
      (row, r) =>
        Array.isArray(row) &&
        row.length === size &&
        row.every((cell, c) => (cell ?? Infinity) === pure.distances[r][c])
    );
  // A wrong answer may be any list (say the node names): show it as given.
  const show = matrix =>
    matrix
      .map(row =>
        Array.isArray(row)
          ? `[${row.map(x => (x == null || x === Infinity ? '∞' : x)).join(', ')}]`
          : String(row)
      )
      .join(' ');
  const rightShape =
    got.length === size &&
    got.every(row => Array.isArray(row) && row.length === size);
  // The final table is the matrix the verdict judged.
  if (rightShape) {
    got.forEach((row, r) =>
      row.forEach((cell, c) => {
        distances[r][c] = cell ?? Infinity;
      })
    );
  }
  let description;
  if (!solved) {
    description = getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_GRAPH_WRONG, {
      got: Array.isArray(returned) ? show(got) : 'None',
      expected: show(pure.distances),
    });
  } else if (pure.hasNegativeCycle) {
    description = getAlgorithmDescription(
      ALGORITHM_STEPS.FLOYD_WARSHALL_NEGATIVE_CYCLE,
      {
        nodes: ids
          .filter((_, k) => pure.distances[k][k] < 0)
          .map(id => labels[id])
          .join(', '),
      }
    );
  } else {
    description = getAlgorithmDescription(
      ALGORITHM_STEPS.FLOYD_WARSHALL_FINISH
    );
  }
  steps.push(
    step(description, blank(), {
      hasNegativeCycle: solved && pure.hasNegativeCycle,
    })
  );

  return {
    steps,
    solved,
    got: Array.isArray(returned) ? show(got) : 'None',
    expected: show(pure.distances),
  };
}

const dpCell = value => (value == null || value === Infinity ? '∞' : value);

/** Whether `sub` is a subsequence of `text` (letters in order, gaps allowed). */
function isSubsequence(sub, text) {
  let k = 0;
  for (const letter of text) if (letter === sub[k]) k += 1;
  return k === sub.length;
}

const showReturned = returned => {
  if (returned == null) return 'None';
  if (Array.isArray(returned)) return `[${returned.join(', ')}]`;
  return typeof returned === 'string' ? `"${returned}"` : String(returned);
};

/**
 * Per DP problem: the program's arguments, the table size, how a table step is
 * drawn (the algorithm's own step maker, so Blocks matches the visualizer) and
 * the verdict on the returned value.
 */
const DP_PROGRAMS = {
  fibonacci: {
    args: ({ n }) => [n],
    size: ({ n }) => [1, n + 1],
    draw: ({ n }, values, cellStates, description, result) =>
      makeFibonacciStep({
        n,
        values: values[0],
        cellStates: cellStates[0],
        description,
        result,
      }),
    judge: ({ n }, returned) => {
      const expected = fibonacciPure(n);
      const solved =
        Array.isArray(returned) &&
        returned.length === expected.length &&
        returned.every((value, i) => value === expected[i]);
      return {
        solved,
        expected: `[${expected.join(', ')}]`,
        cell: [0, n],
        table: [expected],
        result: expected[n],
        done: getAlgorithmDescription(ALGORITHM_STEPS.FIBONACCI_DONE, {
          n,
          value: expected[n],
        }),
      };
    },
  },
  coinChange: {
    args: ({ coins, amount }) => [coins, amount],
    size: ({ amount }) => [1, amount + 1],
    draw: ({ coins, amount }, values, cellStates, description, result) =>
      makeCoinChangeStep({
        coins,
        amount,
        // Unwritten cells stay blank; a traced ∞ arrives as null.
        values: values[0].map(value => (value === null ? Infinity : value)),
        cellStates: cellStates[0],
        description,
        result,
      }),
    judge: ({ coins, amount }, returned) => {
      const dp = coinChangePure(coins, amount);
      const best = dp[amount];
      const answer = Number.isFinite(best) ? best : -1;
      return {
        solved: returned === answer,
        expected: String(answer),
        cell: [0, amount],
        table: [dp],
        result: best,
        done: Number.isFinite(best)
          ? getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_DONE, {
              amount,
              value: best,
            })
          : getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_IMPOSSIBLE, {
              amount,
            }),
      };
    },
  },
  lcs: {
    args: ({ a, b }) => [a, b],
    size: ({ a, b }) => [a.length + 1, b.length + 1],
    draw: ({ a, b }, values, cellStates, description, result) =>
      makeLcsStep({
        a,
        b,
        values: values.map(row =>
          row.map(value => (value === undefined ? '' : String(dpCell(value))))
        ),
        cellStates,
        description,
        result,
      }),
    judge: ({ a, b }, returned) => {
      const { table, subsequence } = lcsPure(a, b);
      const length = table[a.length][b.length];
      // Any longest common subsequence is right, not only the one lcsPure finds.
      const solved =
        typeof returned === 'string' &&
        returned.length === length &&
        isSubsequence(returned, a) &&
        isSubsequence(returned, b);
      return {
        solved,
        expected: `"${subsequence}"`,
        cell: [a.length, b.length],
        table,
        result: solved ? `LCS = "${returned}" (length ${length})` : null,
        done: getAlgorithmDescription(ALGORITHM_STEPS.LCS_DONE, {
          value: returned,
          length,
        }),
      };
    },
  },
  editDistance: {
    args: ({ a, b }) => [a, b],
    size: ({ a, b }) => [a.length + 1, b.length + 1],
    draw: ({ a, b }, values, cellStates, description, result) =>
      makeEditDistanceStep({
        a,
        b,
        values: values.map(row =>
          row.map(value => (value === undefined ? '' : String(dpCell(value))))
        ),
        cellStates,
        description,
        result,
      }),
    judge: ({ a, b }, returned) => {
      const { table, distance } = editDistancePure(a, b);
      return {
        solved: returned === distance,
        expected: String(distance),
        cell: [a.length, b.length],
        table,
        result: `distance = ${distance}`,
        done: getAlgorithmDescription(ALGORITHM_STEPS.EDIT_DISTANCE_DONE, {
          value: distance,
        }),
      };
    },
  },
  knapsack: {
    args: ({ weights, values, capacity }) => [weights, values, capacity],
    size: ({ weights, capacity }) => [weights.length + 1, capacity + 1],
    draw: (
      { weights, values, capacity },
      cells,
      cellStates,
      description,
      result
    ) =>
      makeKnapsackStep({
        weights,
        values,
        capacity,
        cells: cells.map(row =>
          row.map(value => (value === undefined ? '' : String(dpCell(value))))
        ),
        cellStates,
        description,
        result,
      }),
    judge: ({ weights, values, capacity }, returned) => {
      const { table, best, chosen } = knapsackPure(weights, values, capacity);
      return {
        solved: returned === best,
        expected: String(best),
        cell: [weights.length, capacity],
        table,
        result: `best = ${best}`,
        done: getAlgorithmDescription(ALGORITHM_STEPS.KNAPSACK_DONE, {
          value: best,
          items: chosen.length ? chosen.join(', ') : '∅',
        }),
      };
    },
  },
  lis: {
    args: ({ nums }) => [nums],
    // The traced dp list is row 0; draw puts the array above it with the same highlights.
    size: ({ nums }) => [1, nums.length],
    draw: ({ nums }, values, cellStates, description, result) =>
      makeLisStep({
        nums,
        dpValues: values[0],
        states: cellStates[0],
        description,
        result,
      }),
    judge: ({ nums }, returned) => {
      const { dp, length } = lisPure(nums);
      return {
        solved: returned === length,
        expected: String(length),
        cell: [0, Math.max(0, dp.indexOf(length))],
        table: [dp],
        result: `length = ${length}`,
        done: getAlgorithmDescription(ALGORITHM_STEPS.LIS_DONE, { length }),
      };
    },
  },
};

const dpProgramOf = algorithmKey =>
  DP_PROGRAMS[algorithmKey] ?? DP_PROGRAMS.fibonacci;

/**
 * Arguments a DP block program is called with, from the hook's `dpContext`.
 * @param {string} algorithmKey
 * @param {object} input
 */
export function dpProgramArgs(algorithmKey, input) {
  return dpProgramOf(algorithmKey).args(input);
}

/**
 * Table steps for a DP block program from its table reads and writes: `dp[i]`
 * events (with the list) or `dp[i][j]` events (with the value). Reads since the
 * last write show as dependencies of the cell being written.
 * @param {object[]} events
 * @param {string} algorithmKey
 * @param {object} input - The hook's `dpContext` ({ n }, { coins, amount }, { a, b },
 *   { weights, values, capacity } or { nums })
 * @param {unknown} returned - The program's return value
 * @param {string} [functionName]
 */
export function buildDpProgramSteps(
  events,
  algorithmKey,
  input,
  returned,
  functionName = algorithmKey
) {
  const problem = dpProgramOf(algorithmKey);
  const [rows, cols] = problem.size(input);
  const values = Array.from({ length: rows }, () =>
    Array(cols).fill(undefined)
  );
  const blank = () =>
    Array.from({ length: rows }, () => Array(cols).fill('default'));
  const steps = [];
  const push = (cellStates, description, blockId = null, result = null) =>
    steps.push({
      ...problem.draw(input, values, cellStates, description, result),
      blockId,
    });

  push(
    blank(),
    getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
      algorithm: functionName,
    })
  );
  let reads = [];
  for (const event of events) {
    const { kind, blockId } = event;
    const flat = Array.isArray(event.array);
    const r = flat ? 0 : event.i;
    const c = flat ? event.i : event.j;
    // Only cells of the table are drawn.
    if (!Number.isInteger(r) || !Number.isInteger(c)) continue;
    if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
    const value = flat ? event.array[c] : event.value;
    const index = flat ? c : `${r}][${c}`;
    const states = blank();
    reads.forEach(([rr, cc]) => {
      states[rr][cc] = 'dependency';
    });
    if (kind === 'read') {
      reads.push([r, c]);
      states[r][c] = 'dependency';
      // A cell the program never wrote (an initial 0 or ∞) shows once it's read.
      if (values[r][c] === undefined) values[r][c] = value;
      push(
        states,
        getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_DP_READ, {
          index,
          value: dpCell(value),
        }),
        blockId
      );
    } else if (kind === 'write') {
      values[r][c] = value;
      states[r][c] = 'updated';
      push(
        states,
        getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_DP_WRITE, {
          index,
          value: dpCell(value),
        }),
        blockId
      );
      reads = [];
    }
  }

  const verdict = problem.judge(input, returned);
  const got = showReturned(returned);
  // A right answer ends on the full table it was judged against.
  if (verdict.solved) {
    verdict.table.forEach((row, r) =>
      row.forEach((value, c) => {
        values[r][c] = value;
      })
    );
  }
  const final = blank();
  if (verdict.solved) final[verdict.cell[0]][verdict.cell[1]] = 'path';
  push(
    final,
    verdict.solved
      ? verdict.done
      : getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_GRAPH_WRONG, {
          got,
          expected: verdict.expected,
        }),
    null,
    verdict.solved ? verdict.result : null
  );

  return { steps, solved: verdict.solved, got, expected: verdict.expected };
}

const fillStates = (length, state = 'default') => Array(length).fill(state);
const listText = values => `[${values.join(', ')}]`;

/**
 * Strip steps for a KMP block program from its named reads and writes: a read
 * of `pattern[i]` paired with `pattern[k]` (before the text is touched) is an
 * LPS comparison, a read of `text[i]` paired with `pattern[j]` is a search
 * comparison, and `lps[k]` reads and writes show in the LPS row. The program
 * passes when it returns every match position.
 * @param {Array<{ kind: string, name?: string, i: number, value: unknown, blockId: string }>} events
 * @param {{ text: string, pattern?: string, patterns?: string[] }} input - The hook's `stringContext`
 * @param {unknown} returned - The program's return value
 * @param {string} [functionName]
 */
export function buildStringProgramSteps(
  events,
  input,
  returned,
  functionName = 'kmp_search'
) {
  const { text, pattern } = input;
  if (functionName === 'rabin_karp_search') {
    return buildRabinKarpProgramSteps(
      events,
      { text, pattern },
      returned,
      functionName
    );
  }
  if (functionName === 'z_algorithm_search') {
    return buildZProgramSteps(
      events,
      { text, pattern },
      returned,
      functionName
    );
  }
  if (functionName === 'aho_corasick_search') {
    return buildAhoCorasickProgramSteps(events, input, returned, functionName);
  }
  if (functionName === 'boyer_moore_search') {
    return buildBoyerMooreProgramSteps(
      events,
      { text, pattern },
      returned,
      functionName
    );
  }
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  const lps = Array(m).fill(null);
  const steps = [];
  let phase = 'preprocess';
  let offset = Math.min(1, Math.max(0, m - 1));
  let pointers = [];
  let pending = [];
  const rowOf = () => (phase === 'preprocess' ? P : T);
  const clampOffset = value =>
    Math.max(0, Math.min(value, Math.max(0, rowOf().length - 1)));
  const push = ({
    textStates,
    patternStates,
    helperStates,
    description,
    blockId = null,
  }) =>
    steps.push({
      strip: {
        phase,
        ...(phase === 'preprocess' && { labels: { text: 'P', pattern: 'P' } }),
        text: rowOf(),
        textStates: textStates ?? fillStates(rowOf().length),
        pattern: P,
        patternStates: patternStates ?? fillStates(m),
        offset,
        helper: {
          label: 'LPS',
          ...(phase === 'preprocess' && { align: 'text' }),
          values: [...lps],
          states: helperStates ?? fillStates(m),
        },
        pointers,
      },
      description,
      graphArtifacts: { badges: [] },
      blockId,
    });

  push({
    description: getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
      algorithm: functionName,
    }),
  });

  const compare = (topIndex, patternIndex, topName, blockId) => {
    offset = clampOffset(topIndex - patternIndex);
    pointers = [
      { id: 'i', row: 'text', index: topIndex },
      {
        id: phase === 'preprocess' ? 'k' : 'j',
        row: 'pattern',
        index: patternIndex,
      },
    ];
    const a = rowOf()[topIndex];
    const b = P[patternIndex];
    const state = a === b ? 'match' : 'mismatch';
    const textStates = fillStates(rowOf().length);
    const patternStates = fillStates(m);
    textStates[topIndex] = state;
    patternStates[patternIndex] = state;
    push({
      textStates,
      patternStates,
      description: getAlgorithmDescription(
        a === b
          ? ALGORITHM_STEPS.BLOCKS_STRING_MATCH
          : ALGORITHM_STEPS.BLOCKS_STRING_MISMATCH,
        {
          left: `${topName}[${topIndex}]`,
          right: `pattern[${patternIndex}]`,
          a,
          b,
        }
      ),
      blockId,
    });
  };

  for (const event of events) {
    const { kind, name, i, blockId } = event;
    if (!Number.isInteger(i)) continue;
    if (name === 'lps') {
      if (i < 0 || i >= m) continue;
      const helperStates = fillStates(m);
      if (kind === 'write') {
        lps[i] = event.value;
        helperStates[i] = 'updated';
      } else {
        helperStates[i] = 'dependency';
      }
      push({
        helperStates,
        description: getAlgorithmDescription(
          kind === 'write'
            ? ALGORITHM_STEPS.BLOCKS_STRING_LPS_WRITE
            : ALGORITHM_STEPS.BLOCKS_STRING_LPS_READ,
          { index: i, value: event.value }
        ),
        blockId,
      });
      continue;
    }
    if (kind !== 'read' || (name !== 'text' && name !== 'pattern')) continue;
    if (name === 'text' && phase === 'preprocess') {
      phase = 'search';
      pending = [];
      pointers = [];
      offset = 0;
    }
    if (i < 0 || i >= (name === 'text' ? n : m)) continue;
    pending.push(event);
    if (phase === 'preprocess') {
      if (pending.length < 2) continue;
      // pattern[i] against pattern[k]: the later index is on the top row.
      const [x, y] = pending;
      pending = [];
      compare(Math.max(x.i, y.i), Math.min(x.i, y.i), 'pattern', y.blockId);
    } else {
      const t = pending.find(e => e.name === 'text');
      const p = pending.find(e => e.name === 'pattern');
      if (!t || !p) {
        // Keep only the latest read of each name while waiting for its pair.
        pending = [t, p].filter(Boolean);
        continue;
      }
      pending = [];
      compare(t.i, p.i, 'text', event.blockId);
    }
  }

  const expected = kmpPure(text, pattern);
  const solved =
    Array.isArray(returned) &&
    returned.length === expected.length &&
    returned.every((value, index) => value === expected[index]);
  const got = Array.isArray(returned)
    ? listText(returned)
    : String(returned ?? 'None');
  phase = 'search';
  pointers = [];
  const textStates = fillStates(n, solved ? 'default' : 'dim');
  if (solved) {
    for (const start of expected) {
      for (let k = start; k < start + m; k += 1) textStates[k] = 'found';
    }
  }
  offset = solved && expected.length ? expected.at(-1) : 0;
  push({
    textStates,
    patternStates: fillStates(m, solved && expected.length ? 'found' : 'dim'),
    description: solved
      ? expected.length
        ? getAlgorithmDescription(ALGORITHM_STEPS.KMP_DONE, {
            count: expected.length,
            matches: listText(expected),
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.KMP_NOT_FOUND, { pattern })
      : getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_GRAPH_WRONG, {
          got,
          expected: listText(expected),
        }),
  });

  return { steps, solved, got, expected: listText(expected) };
}

/**
 * Strip steps for a Rabin-Karp block program: each write of `hashes[s]` fills
 * the hash row under window s, and a read of `text[i]` paired with
 * `pattern[j]` is a character check. Reads made while hashing (before the
 * first `hashes` write, or when rolling) are not comparisons and are skipped.
 * @param {Array<{ kind: string, name?: string, i: number, value: unknown, blockId: string }>} events
 * @param {{ text: string, pattern: string }} input
 * @param {unknown} returned
 * @param {string} [functionName]
 */
export function buildRabinKarpProgramSteps(
  events,
  { text, pattern },
  returned,
  functionName = 'rabin_karp_search'
) {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  const windows = m > 0 && m <= n ? n - m + 1 : 0;
  const patternHash = hashPure(P);
  const hashes = Array(windows).fill(null);
  // Lasting marks on the hash row: a found match or a false hash match.
  const marks = fillStates(windows);
  const steps = [];
  let offset = 0;
  let current = null;
  let hashing = true;
  let pendingText = null;
  const clampOffset = value => Math.max(0, Math.min(value, Math.max(0, n - m)));
  const push = ({
    textStates,
    patternStates,
    helperStates,
    pointers = [],
    description,
    blockId = null,
  }) =>
    steps.push({
      strip: {
        phase: 'search',
        text: T,
        textStates: textStates ?? fillStates(n),
        pattern: P,
        patternStates: patternStates ?? fillStates(m),
        offset,
        helper: {
          label: 'hash',
          align: 'text',
          values: [...hashes],
          states: helperStates ?? [...marks],
        },
        pointers,
      },
      description,
      graphArtifacts: {
        badges: [{ id: 'patternHash', text: `hash(P) = ${patternHash}` }],
      },
      blockId,
    });

  push({
    description: getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
      algorithm: functionName,
    }),
  });

  for (const event of events) {
    const { kind, name, i, blockId } = event;
    if (!Number.isInteger(i)) continue;
    if (name === 'hashes' && kind === 'write') {
      if (i < 0 || i >= windows) continue;
      hashing = false;
      pendingText = null;
      current = i;
      hashes[i] = event.value;
      offset = clampOffset(i);
      const textStates = fillStates(n);
      for (let k = i; k < i + m; k += 1) textStates[k] = 'comparing';
      const helperStates = [...marks];
      helperStates[i] = event.value === patternHash ? 'match' : 'current';
      push({
        textStates,
        helperStates,
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.BLOCKS_STRING_HASH_WRITE,
          { index: i, value: event.value }
        ),
        blockId,
      });
      continue;
    }
    if (hashing || kind !== 'read') continue;
    if (name === 'text') {
      // Rolling reads come in text/text pairs; only the latest one can pair up.
      pendingText = i >= 0 && i < n ? event : null;
      continue;
    }
    if (name !== 'pattern' || !pendingText || i < 0 || i >= m) continue;
    const t = pendingText;
    pendingText = null;
    offset = clampOffset(t.i - i);
    const a = T[t.i];
    const b = P[i];
    const same = a === b;
    const textStates = fillStates(n);
    const patternStates = fillStates(m);
    for (let k = 0; k < i; k += 1) {
      if (t.i - i + k >= 0) textStates[t.i - i + k] = 'match';
      patternStates[k] = 'match';
    }
    textStates[t.i] = same ? 'match' : 'mismatch';
    patternStates[i] = same ? 'match' : 'mismatch';
    const window = t.i - i;
    const falseHit =
      !same && window === current && hashes[window] === patternHash;
    if (falseHit) {
      marks[window] = 'collision';
      for (let k = 0; k < m; k += 1) {
        if (patternStates[k] !== 'mismatch') patternStates[k] = 'collision';
      }
    }
    const pointers = [
      { id: 'i', row: 'text', index: t.i },
      { id: 'j', row: 'pattern', index: i },
    ];
    push({
      textStates,
      patternStates,
      pointers,
      description: getAlgorithmDescription(
        same
          ? ALGORITHM_STEPS.BLOCKS_STRING_MATCH
          : ALGORITHM_STEPS.BLOCKS_STRING_MISMATCH,
        { left: `text[${t.i}]`, right: `pattern[${i}]`, a, b }
      ),
      blockId,
    });
    if (same && i === m - 1 && window === current) {
      marks[window] = 'found';
      push({
        textStates: fillStates(n),
        patternStates: fillStates(m, 'found'),
        description: getAlgorithmDescription(ALGORITHM_STEPS.RABIN_KARP_FOUND, {
          index: window,
          end: window + m - 1,
        }),
        blockId,
      });
    }
  }

  const expected = rabinKarpPure(text, pattern);
  const solved =
    Array.isArray(returned) &&
    returned.length === expected.length &&
    returned.every((value, index) => value === expected[index]);
  const got = Array.isArray(returned)
    ? listText(returned)
    : String(returned ?? 'None');
  const textStates = fillStates(n, solved ? 'default' : 'dim');
  if (solved) {
    for (const start of expected) {
      for (let k = start; k < start + m; k += 1) textStates[k] = 'found';
    }
  }
  offset = solved && expected.length ? expected.at(-1) : 0;
  const falseHits = countFalseHashMatches(text, pattern);
  push({
    textStates,
    patternStates: fillStates(m, solved && expected.length ? 'found' : 'dim'),
    description: solved
      ? expected.length
        ? getAlgorithmDescription(ALGORITHM_STEPS.RABIN_KARP_DONE, {
            count: expected.length,
            matches: listText(expected),
            falseHits,
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.RABIN_KARP_NOT_FOUND, {
            pattern,
            falseHits,
          })
      : getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_GRAPH_WRONG, {
          got,
          expected: listText(expected),
        }),
  });

  return { steps, solved, got, expected: listText(expected) };
}

/**
 * Strip steps for a Boyer-Moore block program: a read of `pattern[j]` followed
 * by a read of `text[i]` is a comparison (window i − j), and a `text[i]` read
 * on its own is the `last` lookup that decides the jump. Pattern reads while
 * the table is built have no text read to pair with and are skipped.
 * @param {Array<{ kind: string, name?: string, i: number, value: unknown, blockId: string }>} events
 * @param {{ text: string, pattern: string }} input
 * @param {unknown} returned
 * @param {string} [functionName]
 */
export function buildBoyerMooreProgramSteps(
  events,
  { text, pattern },
  returned,
  functionName = 'boyer_moore_search'
) {
  const T = [...text];
  const P = [...pattern];
  const n = T.length;
  const m = P.length;
  const last = lastOccurrencePure(pattern);
  const lastOf = char => last[char] ?? -1;
  const table = [...new Set([...T, ...P])]
    .sort()
    .map(char => `${char}=${lastOf(char)}`)
    .join(' ');
  const reads = Array(n).fill(null);
  const steps = [];
  let offset = 0;
  let pendingPattern = null;
  // The window being compared and the lowest pattern index matched in it.
  let window = null;
  let matchedFrom = m;
  let comparisons = 0;
  const clampOffset = value => Math.max(0, Math.min(value, Math.max(0, n - m)));
  const push = ({
    textStates,
    patternStates,
    helperStates,
    pointers = [],
    description,
    blockId = null,
  }) =>
    steps.push({
      strip: {
        phase: 'search',
        text: T,
        textStates: textStates ?? fillStates(n),
        pattern: P,
        patternStates: patternStates ?? fillStates(m),
        offset,
        helper: {
          label: 'last',
          align: 'text',
          values: [...reads],
          states: helperStates ?? fillStates(n),
        },
        pointers,
      },
      description,
      graphArtifacts: { badges: [{ id: 'last', text: `last: ${table}` }] },
      blockId,
    });

  push({
    description: getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
      algorithm: functionName,
    }),
  });

  for (const event of events) {
    const { kind, name, i, blockId } = event;
    if (kind !== 'read' || !Number.isInteger(i)) continue;
    if (name === 'pattern') {
      pendingPattern = i >= 0 && i < m ? event : null;
      continue;
    }
    if (name !== 'text' || i < 0 || i >= n) continue;
    if (!pendingPattern) {
      // A lookup in `last`: the value read decides how far the pattern moves.
      reads[i] = lastOf(T[i]);
      window = null;
      const helperStates = fillStates(n);
      helperStates[i] = 'dependency';
      push({
        helperStates,
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.BLOCKS_STRING_LAST_READ,
          { index: i, char: T[i], value: reads[i] }
        ),
        blockId,
      });
      continue;
    }
    const j = pendingPattern.i;
    pendingPattern = null;
    comparisons += 1;
    const s = i - j;
    if (s !== window) {
      window = s;
      matchedFrom = m;
    }
    offset = clampOffset(s);
    const a = T[i];
    const b = P[j];
    const same = a === b;
    const textStates = fillStates(n);
    const patternStates = fillStates(m);
    // Pattern cells j + 1 … m − 1 matched just before, right to left.
    const suffixMatched = matchedFrom === j + 1;
    if (suffixMatched) {
      for (let k = j + 1; k < m; k += 1) {
        if (s + k < n) textStates[s + k] = 'match';
        patternStates[k] = 'match';
      }
    }
    textStates[i] = same ? 'match' : 'mismatch';
    patternStates[j] = same ? 'match' : 'mismatch';
    const wholeWindow = same && j === 0 && suffixMatched;
    matchedFrom = same && suffixMatched ? j : m;
    push({
      textStates,
      patternStates,
      pointers: [
        { id: 'i', row: 'text', index: i },
        { id: 'j', row: 'pattern', index: j },
      ],
      description: getAlgorithmDescription(
        same
          ? ALGORITHM_STEPS.BLOCKS_STRING_MATCH
          : ALGORITHM_STEPS.BLOCKS_STRING_MISMATCH,
        { left: `text[${i}]`, right: `pattern[${j}]`, a, b }
      ),
      blockId,
    });
    if (wholeWindow && s >= 0 && s + m <= n) {
      push({
        textStates: fillStates(n),
        patternStates: fillStates(m, 'found'),
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.BOYER_MOORE_FOUND,
          { index: s, end: s + m - 1 }
        ),
        blockId,
      });
    }
  }

  const expected = boyerMoorePure(text, pattern);
  const solved =
    Array.isArray(returned) &&
    returned.length === expected.length &&
    returned.every((value, index) => value === expected[index]);
  const got = Array.isArray(returned)
    ? listText(returned)
    : String(returned ?? 'None');
  const textStates = fillStates(n, solved ? 'default' : 'dim');
  if (solved) {
    for (const start of expected) {
      for (let k = start; k < start + m; k += 1) textStates[k] = 'found';
    }
  }
  offset = solved && expected.length ? expected.at(-1) : 0;
  push({
    textStates,
    patternStates: fillStates(m, solved && expected.length ? 'found' : 'dim'),
    description: solved
      ? expected.length
        ? getAlgorithmDescription(ALGORITHM_STEPS.BOYER_MOORE_DONE, {
            count: expected.length,
            matches: listText(expected),
            comparisons,
            n,
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.BOYER_MOORE_NOT_FOUND, {
            pattern,
            comparisons,
            n,
          })
      : getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_GRAPH_WRONG, {
          got,
          expected: listText(expected),
        }),
  });

  return { steps, solved, got, expected: listText(expected) };
}

/**
 * Strip steps for a Z algorithm block program. The top row is s = pattern + $
 * + text; two reads of `s` in a row are one comparison, s[i + k] against the
 * prefix's s[k], so the prefix row slides to i. Writes of `z[i]` fill the Z
 * row (one equal to the pattern length past the $ is a match), and a read of
 * `z` is a value copied from inside the Z-box.
 * @param {Array<{ kind: string, name?: string, i: number, value: unknown, blockId: string }>} events
 * @param {{ text: string, pattern: string }} input
 * @param {unknown} returned
 * @param {string} [functionName]
 */
export function buildZProgramSteps(
  events,
  { text, pattern },
  returned,
  functionName = 'z_algorithm_search'
) {
  const P = [...pattern];
  const m = P.length;
  const S = [...P, Z_SEPARATOR, ...text];
  const Q = [...P, Z_SEPARATOR];
  const N = S.length;
  const Z = Array(N).fill(null);
  const found = [];
  const steps = [];
  let offset = 0;
  let pointers = [];
  let pending = null;
  let comparisons = 0;
  const textBase = () => {
    const states = fillStates(N);
    states[m] = 'dim';
    for (const start of found) {
      for (let k = 0; k < m; k += 1) states[m + 1 + start + k] = 'found';
    }
    return states;
  };
  const patternBase = () => {
    const states = fillStates(m + 1);
    states[m] = 'dim';
    return states;
  };
  const push = ({
    textStates = textBase(),
    patternStates = patternBase(),
    helperStates = fillStates(N),
    description,
    blockId = null,
    soundEvent,
  }) =>
    steps.push({
      strip: {
        phase: 'search',
        labels: { text: 'S', pattern: 'P$' },
        text: S,
        textStates,
        pattern: Q,
        patternStates,
        offset,
        helper: {
          label: 'Z',
          align: 'text',
          values: [...Z],
          states: helperStates,
        },
        pointers,
      },
      description,
      graphArtifacts: { badges: [] },
      blockId,
      ...(soundEvent && { soundEvent }),
    });

  push({
    description: getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
      algorithm: functionName,
    }),
  });

  for (const event of events) {
    const { kind, name, i, blockId } = event;
    if (!Number.isInteger(i) || i < 0 || i >= N) continue;
    if (name === 'z') {
      const helperStates = fillStates(N);
      if (kind !== 'write') {
        helperStates[i] = 'dependency';
        push({
          helperStates,
          description: getAlgorithmDescription(
            ALGORITHM_STEPS.BLOCKS_STRING_Z_READ,
            { index: i, value: event.value }
          ),
          blockId,
        });
        continue;
      }
      Z[i] = event.value;
      helperStates[i] = 'updated';
      offset = i;
      pointers = [{ id: 'i', row: 'text', index: i }];
      if (event.value === m && i > m) {
        const index = i - m - 1;
        found.push(index);
        push({
          patternStates: [...fillStates(m, 'found'), 'dim'],
          helperStates,
          description: getAlgorithmDescription(ALGORITHM_STEPS.Z_FOUND, {
            i,
            m,
            index,
            end: index + m - 1,
          }),
          blockId,
          soundEvent: SOUND_EVENT_KINDS.TARGET_FOUND,
        });
        continue;
      }
      push({
        helperStates,
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.BLOCKS_STRING_Z_WRITE,
          { index: i, value: event.value }
        ),
        blockId,
      });
      continue;
    }
    if (kind !== 'read' || name !== 's') continue;
    if (!pending) {
      pending = event;
      continue;
    }
    // s[k] against s[i + k]: the later index is on the top row.
    const k = Math.min(pending.i, i);
    const p = Math.max(pending.i, i);
    pending = null;
    if (k === p || k > m) continue;
    comparisons += 1;
    offset = p - k;
    pointers = [
      { id: 'i', row: 'text', index: p - k },
      { id: 'k', row: 'pattern', index: k },
    ];
    const same = S[p] === S[k];
    const textStates = textBase();
    const patternStates = patternBase();
    for (let c = 0; c < k; c += 1) {
      if (textStates[offset + c] !== 'found') textStates[offset + c] = 'match';
      patternStates[c] = 'match';
    }
    textStates[p] = same ? 'match' : 'mismatch';
    patternStates[k] = same ? 'match' : 'mismatch';
    push({
      textStates,
      patternStates,
      description: getAlgorithmDescription(
        same
          ? ALGORITHM_STEPS.BLOCKS_STRING_MATCH
          : ALGORITHM_STEPS.BLOCKS_STRING_MISMATCH,
        { left: `s[${p}]`, right: `s[${k}]`, a: S[p], b: S[k] }
      ),
      blockId,
    });
  }

  const expected = zAlgorithmPure(text, pattern);
  const solved =
    Array.isArray(returned) &&
    returned.length === expected.length &&
    returned.every((value, index) => value === expected[index]);
  const got = Array.isArray(returned)
    ? listText(returned)
    : String(returned ?? 'None');
  found.splice(0, found.length, ...(solved ? expected : []));
  pointers = [];
  offset = solved && expected.length ? expected.at(-1) + m + 1 : 0;
  push({
    textStates: solved ? textBase() : fillStates(N, 'dim'),
    patternStates:
      solved && expected.length
        ? [...fillStates(m, 'found'), 'dim']
        : fillStates(m + 1, 'dim'),
    description: solved
      ? expected.length
        ? getAlgorithmDescription(ALGORITHM_STEPS.Z_DONE, {
            count: expected.length,
            matches: listText(expected),
            comparisons,
            total: N,
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.Z_NOT_FOUND, {
            pattern,
            comparisons,
            total: N,
          })
      : getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_GRAPH_WRONG, {
          got,
          expected: listText(expected),
        }),
  });

  return { steps, solved, got, expected: listText(expected) };
}

/**
 * Strip and trie steps for an Aho-Corasick block program. The trie is the
 * automaton of the input's patterns (a program that adds nodes in pattern
 * order numbers them the same way). A read of `goto[node]` marks the node the
 * program is at; a write of `fail[node]` draws its failure link and a read
 * follows one. Once the text is being read, `text[i]` moves the pointer and a
 * read of `out[state]` is the state after that character: its patterns are
 * matches ending at i. The program passes when it returns every
 * `[start, patternIndex]`, sorted.
 * @param {Array<{ kind: string, name?: string, i: number, value: unknown, blockId: string }>} events
 * @param {{ text: string, patterns: string[] }} input
 * @param {unknown} returned
 * @param {string} [functionName]
 */
export function buildAhoCorasickProgramSteps(
  events,
  { text, patterns },
  returned,
  functionName = 'aho_corasick_search'
) {
  const T = [...text];
  const n = T.length;
  const { auto, size, endNode, wordOf, nameOf, pathStates, trieOf } =
    createTrieView(patterns);
  const lengths = patterns.map(pattern => [...pattern].length);
  const fail = Array(size).fill(null);
  const found = [];
  const steps = [];
  let node = 0;
  let lastText = -1;
  let searching = false;
  let lastFailWrite = null;

  const foundText = () => {
    const states = fillStates(n);
    for (const [start, p] of found) {
      for (let k = 0; k < lengths[p]; k += 1) states[start + k] = 'found';
    }
    return states;
  };
  const push = ({
    nodeStates = pathStates(node),
    activeFail = null,
    patternStates,
    textStates = foundText(),
    description,
    blockId = null,
    soundEvent,
  }) => {
    // The bottom row is the current node's string, ending at the last character read.
    const word = searching ? wordOf(node) : [];
    if (searching && lastText >= 0 && textStates[lastText] === 'default') {
      textStates[lastText] = 'comparing';
    }
    steps.push({
      strip: {
        phase: searching ? 'search' : 'build',
        text: T,
        textStates,
        pattern: word,
        patternStates: patternStates ?? fillStates(word.length, 'match'),
        offset: lastText - word.length + 1,
        pointers:
          searching && lastText >= 0
            ? [{ id: 'i', row: 'text', index: lastText }]
            : [],
      },
      trie: trieOf({ fail, nodeStates, activeFail }),
      description,
      graphArtifacts: { badges: [] },
      blockId,
      ...(soundEvent && { soundEvent }),
    });
  };

  push({
    nodeStates: { 0: 'current' },
    description: getAlgorithmDescription(ALGORITHM_STEPS.STARTING, {
      algorithm: functionName,
    }),
  });

  for (const event of events) {
    const { kind, name, i, blockId } = event;
    if (name === 'text') {
      if (kind !== 'read' || !Number.isInteger(i) || i < 0 || i >= n) continue;
      if (!searching) {
        // The search starts: every failure link is known now, root children included.
        searching = true;
        for (let v = 1; v < size; v += 1) fail[v] ??= auto.fail[v];
      }
      lastText = i;
      push({
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.BLOCKS_STRING_AC_TEXT_READ,
          { index: i, value: T[i] }
        ),
        blockId,
      });
      continue;
    }
    if (!Number.isInteger(i) || i < 0 || i >= size) continue;
    if (name === 'goto' && kind === 'read') {
      // A loop condition and the lookup after it read the same node: one step.
      if (i === node && steps.length > 1) continue;
      node = i;
      push({
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.BLOCKS_STRING_AC_NODE,
          { index: i, node: nameOf(i) }
        ),
        blockId,
      });
      continue;
    }
    if (name === 'fail' && kind === 'write') {
      const target = event.value;
      if (!Number.isInteger(target) || target < 0 || target >= size) continue;
      fail[i] = target;
      lastFailWrite = i;
      push({
        nodeStates: { [i]: 'current', [target]: 'dependency' },
        activeFail: i,
        description: getAlgorithmDescription(ALGORITHM_STEPS.AC_FAIL_SET, {
          node: nameOf(i),
          fail: nameOf(target),
        }),
        blockId,
        soundEvent: SOUND_EVENT_KINDS.PATTERN_SHIFT,
      });
      continue;
    }
    if (name === 'fail' && kind === 'read') {
      // out[fail[child]] right after writing fail[child] isn't a new hop.
      if (!searching && i === lastFailWrite) continue;
      const target = auto.fail[i];
      fail[i] ??= target;
      if (searching) {
        node = target;
        push({
          nodeStates: { ...pathStates(target), [i]: 'dependency' },
          activeFail: i,
          description: getAlgorithmDescription(ALGORITHM_STEPS.AC_FOLLOW_FAIL, {
            from: nameOf(i),
            to: nameOf(target),
          }),
          blockId,
          soundEvent: SOUND_EVENT_KINDS.PATTERN_SHIFT,
        });
        continue;
      }
      push({
        nodeStates: { [i]: 'current', [target]: 'dependency' },
        activeFail: i,
        description: getAlgorithmDescription(
          ALGORITHM_STEPS.BLOCKS_STRING_AC_FAIL_READ,
          { index: i, node: nameOf(i), target: nameOf(target) }
        ),
        blockId,
      });
      continue;
    }
    if (name === 'out' && kind === 'read' && searching && lastText >= 0) {
      node = i;
      const outputs = auto.out[i];
      if (!outputs.length) {
        push({
          description: getAlgorithmDescription(
            ALGORITHM_STEPS.BLOCKS_STRING_AC_STATE,
            { index: i, node: nameOf(i) }
          ),
          blockId,
        });
        continue;
      }
      const word = wordOf(i);
      for (const p of outputs) {
        const start = lastText - lengths[p] + 1;
        if (!found.some(([s, q]) => s === start && q === p)) {
          found.push([start, p]);
        }
        push({
          nodeStates: { ...pathStates(i), [endNode[p]]: 'found' },
          patternStates: word.map((_, k) =>
            k >= word.length - lengths[p] ? 'found' : 'match'
          ),
          description: getAlgorithmDescription(
            lengths[p] < word.length
              ? ALGORITHM_STEPS.AC_OUTPUT_LINK
              : ALGORITHM_STEPS.AC_FOUND,
            {
              pattern: patterns[p],
              p: p + 1,
              state: word.join(''),
              index: start,
              end: lastText,
            }
          ),
          blockId,
          soundEvent: SOUND_EVENT_KINDS.TARGET_FOUND,
        });
      }
    }
  }

  const expected = ahoCorasickPure(text, patterns);
  const solved =
    Array.isArray(returned) &&
    returned.length === expected.length &&
    returned.every(
      (pair, index) =>
        Array.isArray(pair) &&
        pair.length === 2 &&
        pair[0] === expected[index][0] &&
        pair[1] === expected[index][1]
    );
  const pairsText = pairs =>
    listText(pairs.map(pair => (Array.isArray(pair) ? listText(pair) : pair)));
  const got = Array.isArray(returned)
    ? pairsText(returned)
    : String(returned ?? 'None');
  found.splice(0, found.length, ...(solved ? expected : []));
  for (let v = 1; v < size; v += 1) fail[v] ??= auto.fail[v];
  searching = false;
  lastText = -1;
  node = 0;
  push({
    nodeStates: {},
    textStates: solved && expected.length ? foundText() : fillStates(n, 'dim'),
    description: solved
      ? expected.length
        ? getAlgorithmDescription(ALGORITHM_STEPS.AC_DONE, {
            count: expected.length,
            matches: listText(
              expected.map(([start, p]) => `(${start}, P${p + 1})`)
            ),
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.AC_NOT_FOUND, {
            patterns: patterns
              .map((pattern, p) => `P${p + 1}=${pattern}`)
              .join(' · '),
          })
      : getAlgorithmDescription(ALGORITHM_STEPS.BLOCKS_GRAPH_WRONG, {
          got,
          expected: pairsText(expected),
        }),
  });

  return { steps, solved, got, expected: pairsText(expected) };
}
