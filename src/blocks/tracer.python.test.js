/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 *
 * Runs the Python half of the Blocks tracer (src/workers/blocksTracer.js) for
 * real: every starter's executed code, on fixed inputs, under python3, then
 * judged by the same step builders the code panel uses. The other Blocks
 * tests mock the worker, so this is what checks `__bf_run`, the event/loop
 * limits and the verdicts end to end. Skipped where python3 isn't installed
 * (CI's ubuntu-latest has it).
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import { registerBlocks } from './definitions.js';
import { generateProgram } from './generators.js';
import { getBlocksStarter } from './starters/index.js';
import { SORTING_STARTERS } from './starters/sorting.js';
import { SEARCHING_STARTERS } from './starters/searching.js';
import { PATHFINDING_STARTERS } from './starters/pathfinding.js';
import { TREE_STARTERS } from './starters/tree.js';
import { GRAPH_STARTERS } from './starters/graph.js';
import { DYNAMIC_PROGRAMMING_STARTERS } from './starters/dynamicProgramming.js';
import { createDynamicProgrammingInput } from '../algorithms/dynamicProgramming/index.js';
import { createStringInput } from '../algorithms/stringAlgorithms/index.js';
import { DP_SIZES, STRING_SIZES } from '../constants/index.js';
import {
  buildProgramSteps,
  buildSearchProgramSteps,
  buildPathProgramSteps,
  buildTreeProgramSteps,
  buildGraphProgramSteps,
  buildMatrixProgramSteps,
  buildDpProgramSteps,
  buildStringProgramSteps,
  dpProgramArgs,
  treeToDict,
  graphToArgs,
} from './programSteps.js';
import {
  BLOCKS_TRACER_PY,
  BLOCKS_MAX_EVENTS,
  BLOCKS_MAX_TICKS,
} from '../workers/blocksTracer.js';
import { generateTreeForTraversal } from '../utils/treeGenerators.js';
import { generateRandomSearchTree } from '../utils/graphSearchGenerators.js';
import {
  createGraphInputForAlgorithm,
  getGraphAlgorithmProfile,
  getGraphAlgorithmScenarioOptions,
} from '../registry/graphAlgorithmRegistry.js';
import { isNodeLinkSearchingAlgorithm } from '../registry/searchingSubstrate.js';

const hasPython3 = spawnSync('python3', ['--version']).status === 0;

/** Deterministic rng (mulberry32) so every run sees the same inputs. */
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Runs every case in one python3 process (stdin → stdout JSON). */
function runPython(cases) {
  const script = `${BLOCKS_TRACER_PY}
import sys
_cases = json.loads(sys.stdin.read())
print(json.dumps([
    json.loads(__bf_run(c["code"], c["fn"], json.dumps(c["args"]), c["kind"],
                        c.get("maxEvents", ${BLOCKS_MAX_EVENTS}),
                        c.get("maxTicks", ${BLOCKS_MAX_TICKS})))
    for c in _cases
]))
`;
  const out = spawnSync('python3', ['-I', '-c', script], {
    input: JSON.stringify(cases),
    encoding: 'utf8',
    maxBuffer: 1024 * 1024 * 1024,
    // A regressed tick guard would hang the synchronous wait forever.
    timeout: 120_000,
  });
  if (out.error) throw out.error;
  if (out.status !== 0) throw new Error(out.stderr);
  return JSON.parse(out.stdout);
}

function programFor(json) {
  const workspace = new Blockly.Workspace();
  Blockly.serialization.workspaces.load(json, workspace);
  const program = generateProgram(workspace);
  workspace.dispose();
  return program;
}

const GRID_SIZE = 15;
const START = { row: 2, col: 3 };
const END = { row: 11, col: 12 };

/** One case per starter (and per graph scenario), with what judges it. */
function starterCases() {
  const rng = seeded(234);
  const randomInts = (n, max = 500) =>
    Array.from({ length: n }, () => 1 + Math.floor(rng() * max));
  const cases = [];

  for (const key of Object.keys(SORTING_STARTERS)) {
    // Bogo sort gives up after 1000 shuffles: 4 values always finish in time.
    const array = randomInts(key === 'bogoSort' ? 4 : 14);
    cases.push({ key, array, judge: 'sort' });
  }

  for (const key of Object.keys(SEARCHING_STARTERS)) {
    const array = [...new Set(randomInts(20))].sort((a, b) => a - b);
    const target = array[Math.floor(rng() * array.length)];
    cases.push({ key, array, target, judge: 'search' });
  }

  const grid = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(0)
  );
  for (const key of Object.keys(PATHFINDING_STARTERS)) {
    cases.push({ key, grid, judge: 'path' });
  }

  for (const key of Object.keys(TREE_STARTERS)) {
    const tree = generateTreeForTraversal({ nodeCount: 15, rng });
    cases.push({ key, tree, judge: 'tree' });
  }

  for (const key of Object.keys(GRAPH_STARTERS)) {
    if (isNodeLinkSearchingAlgorithm(key)) {
      const graph = generateRandomSearchTree({ nodeCount: 9, rng });
      cases.push({ key, graph, judge: 'graph' });
      continue;
    }
    const profile = getGraphAlgorithmProfile(key);
    const scenarioIds = [
      null,
      ...getGraphAlgorithmScenarioOptions(key).map(({ id }) => id),
    ];
    for (const scenarioId of scenarioIds) {
      const input = createGraphInputForAlgorithm(key, {
        nodeCount: 7,
        scenarioId,
        rng,
      });
      const graph = {
        ...input,
        directed: input.directed ?? profile?.directed ?? true,
      };
      cases.push({ key, graph, scenarioId, judge: 'graph' });
    }
  }

  for (const n of [0, 1, 12]) {
    cases.push({ key: 'fibonacci', input: { n }, judge: 'dp' });
  }
  for (const preset of Object.values(DP_SIZES)) {
    for (let k = 0; k < 4; k += 1) {
      cases.push({
        key: 'coinChange',
        input: createDynamicProgrammingInput('coinChange', preset, rng),
        judge: 'dp',
      });
      cases.push({
        key: 'lcs',
        input: createDynamicProgrammingInput('lcs', preset, rng),
        judge: 'dp',
      });
      cases.push({
        key: 'editDistance',
        input: createDynamicProgrammingInput('editDistance', preset, rng),
        judge: 'dp',
      });
      cases.push({
        key: 'knapsack',
        input: createDynamicProgrammingInput('knapsack', preset, rng),
        judge: 'dp',
      });
      cases.push({
        key: 'lis',
        input: createDynamicProgrammingInput('lis', preset, rng),
        judge: 'dp',
      });
    }
  }
  // Edge cases: no way to make the amount, no shared letter, an empty string.
  cases.push(
    { key: 'coinChange', input: { coins: [2], amount: 3 }, judge: 'dp' },
    { key: 'coinChange', input: { coins: [5], amount: 0 }, judge: 'dp' },
    { key: 'lcs', input: { a: 'ABC', b: 'DEF' }, judge: 'dp' },
    { key: 'lcs', input: { a: '', b: 'ABC' }, judge: 'dp' },
    { key: 'lcs', input: { a: 'ABCBDAB', b: 'BDCABA' }, judge: 'dp' },
    { key: 'editDistance', input: { a: '', b: 'ABC' }, judge: 'dp' },
    { key: 'editDistance', input: { a: 'kitten', b: 'sitting' }, judge: 'dp' },
    {
      key: 'knapsack',
      input: { weights: [6, 7], values: [5, 6], capacity: 5 },
      judge: 'dp',
    },
    {
      key: 'knapsack',
      input: { weights: [1, 2], values: [3, 4], capacity: 0 },
      judge: 'dp',
    },
    { key: 'lis', input: { nums: [] }, judge: 'dp' },
    { key: 'lis', input: { nums: [5, 4, 3, 2, 1] }, judge: 'dp' }
  );
  for (const preset of Object.values(STRING_SIZES)) {
    for (let k = 0; k < 4; k += 1) {
      for (const key of [
        'kmp',
        'rabinKarp',
        'boyerMoore',
        'zAlgorithm',
        'ahoCorasick',
      ]) {
        cases.push({
          key,
          input: createStringInput(key, preset, rng),
          judge: 'string',
        });
      }
    }
  }
  // Overlaps, no match, the whole text, LPS fallbacks.
  cases.push(
    { key: 'kmp', input: { text: 'AAAA', pattern: 'AA' }, judge: 'string' },
    { key: 'kmp', input: { text: 'ABCABC', pattern: 'CBA' }, judge: 'string' },
    { key: 'kmp', input: { text: 'ABC', pattern: 'ABC' }, judge: 'string' },
    {
      key: 'kmp',
      input: { text: 'AABAACAADAABAABA', pattern: 'AABA' },
      judge: 'string',
    },
    // Overlaps, no match, the whole text, a false hash match ("CCC" ~ "AAB").
    {
      key: 'rabinKarp',
      input: { text: 'AAAA', pattern: 'AA' },
      judge: 'string',
    },
    {
      key: 'rabinKarp',
      input: { text: 'ABCABC', pattern: 'CBA' },
      judge: 'string',
    },
    {
      key: 'rabinKarp',
      input: { text: 'ABC', pattern: 'ABC' },
      judge: 'string',
    },
    {
      key: 'rabinKarp',
      input: { text: 'CCCBAAB', pattern: 'AAB' },
      judge: 'string',
    },
    // Overlaps, a jump past a missing character, the whole text, no match.
    {
      key: 'boyerMoore',
      input: { text: 'AAAA', pattern: 'AA' },
      judge: 'string',
    },
    {
      key: 'boyerMoore',
      input: { text: 'ACCABACAB', pattern: 'CAB' },
      judge: 'string',
    },
    {
      key: 'boyerMoore',
      input: { text: 'ABC', pattern: 'ABC' },
      judge: 'string',
    },
    {
      key: 'boyerMoore',
      input: { text: 'ABCABC', pattern: 'CBA' },
      judge: 'string',
    },
    // Overlaps, copies from the Z-box, the whole text, no match.
    {
      key: 'zAlgorithm',
      input: { text: 'AAAA', pattern: 'AA' },
      judge: 'string',
    },
    {
      key: 'zAlgorithm',
      input: { text: 'AABXAABXAAB', pattern: 'AABX' },
      judge: 'string',
    },
    {
      key: 'zAlgorithm',
      input: { text: 'ABC', pattern: 'ABC' },
      judge: 'string',
    },
    {
      key: 'zAlgorithm',
      input: { text: 'ABCABC', pattern: 'CBA' },
      judge: 'string',
    },
    // Output links, overlaps, no match, a pattern longer than the text.
    {
      key: 'ahoCorasick',
      input: { text: 'USHERS', patterns: ['HE', 'SHE', 'HIS', 'HERS'] },
      judge: 'string',
    },
    {
      key: 'ahoCorasick',
      input: { text: 'AAAA', patterns: ['AA', 'A'] },
      judge: 'string',
    },
    {
      key: 'ahoCorasick',
      input: { text: 'ABCABC', patterns: ['CBA', 'BB'] },
      judge: 'string',
    },
    {
      key: 'ahoCorasick',
      input: { text: 'AB', patterns: ['ABC'] },
      judge: 'string',
    }
  );
  return cases;
}

function argsFor(testCase) {
  switch (testCase.judge) {
    case 'search':
      return [testCase.array, testCase.target];
    case 'path':
      return [testCase.grid, [START.row, START.col], [END.row, END.col]];
    case 'tree':
      return [treeToDict(testCase.tree)];
    case 'graph':
      return graphToArgs(testCase.graph, testCase.key);
    case 'dp':
      return dpProgramArgs(testCase.key, testCase.input);
    case 'string':
      return [
        testCase.input.text,
        testCase.input.patterns ?? testCase.input.pattern,
      ];
    default:
      return [[...testCase.array]];
  }
}

/** The verdict the code panel would show for this run. */
function judge(testCase, program, result) {
  const { key } = testCase;
  const fn = program.functionName;
  switch (testCase.judge) {
    case 'sort':
      return buildProgramSteps(
        result.events,
        testCase.array,
        result.finalArray,
        fn
      ).sorted;
    case 'search':
      return buildSearchProgramSteps(
        result.events,
        testCase.array,
        testCase.target,
        result.result,
        key
      ).solved;
    case 'path':
      return buildPathProgramSteps(
        result.events,
        testCase.grid,
        START,
        END,
        result.finalArray,
        fn
      ).solved;
    case 'tree':
      return buildTreeProgramSteps(
        result.events,
        testCase.tree,
        key,
        result.finalArray,
        fn
      ).solved;
    case 'dp':
      return buildDpProgramSteps(
        result.events,
        key,
        testCase.input,
        result.finalArray ?? result.result ?? result.text ?? null,
        fn
      ).solved;
    case 'string':
      return buildStringProgramSteps(
        result.events,
        testCase.input,
        result.finalArray,
        fn
      ).solved;
    default:
      return key === 'floydWarshallAlgorithm'
        ? buildMatrixProgramSteps(
            result.events,
            testCase.graph,
            result.finalArray,
            fn
          ).solved
        : buildGraphProgramSteps(
            result.events,
            testCase.graph,
            key,
            result.finalArray,
            fn,
            Boolean(result.noReturn)
          ).solved;
  }
}

describe.skipIf(!hasPython3)('Blocks tracer under python3', () => {
  beforeAll(async () => {
    // Loaded here, not as a static import: with this file's larger import
    // graph the static namespace was sometimes still empty at this point.
    const En = await import('blockly/msg/en');
    Blockly.setLocale(En.VARIABLES_SET ? En : En.default);
    expect(Blockly.Msg.VARIABLES_SET).toBeTruthy();
    registerBlocks();
  });

  it('solves every starter on its input (every graph scenario too)', () => {
    const cases = starterCases();
    const programs = cases.map(c =>
      programFor(getBlocksStarter(c.key).workspace)
    );
    const results = runPython(
      cases.map((c, i) => ({
        code: programs[i].execCode,
        fn: programs[i].functionName,
        args: argsFor(c),
        kind: programs[i].kind,
      }))
    );

    const failures = cases
      .map((c, i) => {
        const result = results[i];
        const label = `${c.key}${c.scenarioId ? ` (${c.scenarioId})` : ''}`;
        if (result.errorKind)
          return `${label}: ${result.errorKind} ${result.error ?? ''}`;
        if (result.events.length >= BLOCKS_MAX_EVENTS)
          return `${label}: hit the event cap`;
        if (result.noReturn) return `${label}: fell off its end`;
        return judge(c, programs[i], result) ? null : `${label}: wrong verdict`;
      })
      .filter(Boolean);

    expect(failures).toEqual([]);
    // All 56 algorithms (more cases: one per graph scenario).
    expect(new Set(cases.map(c => c.key)).size).toBe(56);
  });

  it('reports runaway loops, recursion and the event cap', () => {
    const [loop, recursion, swaps] = runPython([
      {
        code: 'def f(arr):\n    while True:\n        __bf.tick()\n',
        fn: 'f',
        args: [[3, 1, 2]],
        kind: 'sort',
      },
      {
        code: 'def f(arr):\n    return f(arr)\n',
        fn: 'f',
        args: [[1]],
        kind: 'sort',
      },
      {
        code: "def f(arr):\n    while True:\n        __bf.swap(arr, 0, 1, 'x')\n",
        fn: 'f',
        args: [Array.from({ length: 100 }, (_, i) => i)],
        kind: 'sort',
      },
    ]);
    expect(loop).toEqual({ errorKind: 'loop-limit' });
    expect(recursion.errorKind).toBe('runtime');
    expect(recursion.error).toMatch(/^RecursionError/);
    // The event cap stops a loop that records without ticking.
    expect(swaps).toEqual({ errorKind: 'loop-limit' });
  });

  it('sends infinity as None and flags a graph program with no return', () => {
    const [matrix, noReturn, explicitNone] = runPython([
      {
        code: "def f(nodes, edges):\n    m = [[0, 0]]\n    __bf.cell_set(m, 0, 1, float('inf'), 'x')\n    return m\n",
        fn: 'f',
        args: [['A'], []],
        kind: 'graph',
      },
      {
        code: 'def f(graph):\n    pass\n    return __bf.NO_RETURN\n',
        fn: 'f',
        args: [{}],
        kind: 'graph',
      },
      {
        code: 'def f(graph):\n    return None\n    return __bf.NO_RETURN\n',
        fn: 'f',
        args: [{}],
        kind: 'graph',
      },
    ]);
    expect(matrix.events[0]).toMatchObject({ kind: 'write', value: null });
    expect(matrix.finalArray).toEqual([[0, null]]);
    expect(noReturn).toMatchObject({ noReturn: true, finalArray: null });
    expect(explicitNone).toMatchObject({
      noReturn: false,
      finalArray: null,
      returnedNone: true,
    });
  });

  it('records resolved indices and refuses values JSON cannot carry', () => {
    const [array, matrix, minusInf, scalar] = runPython([
      {
        code: "def f(arr):\n    __bf.get(arr, -1, 'x')\n    __bf.swap(arr, 0, -1, 'y')\n    return arr\n",
        fn: 'f',
        args: [[3, 1]],
        kind: 'sort',
      },
      {
        code: "def f(nodes, edges):\n    m = [[0, 1, 2], [3, 4, 5], [6, 7, 8]]\n    __bf.cell_get(m, 0, -1, 'x')\n    __bf.cell_set(m, -1, -2, 9, 'y')\n    return m\n",
        fn: 'f',
        args: [['A'], []],
        kind: 'graph',
      },
      {
        code: "def f(nodes, edges):\n    m = [[0]]\n    __bf.cell_set(m, 0, 0, 0 - float('inf'), 'x')\n    return m\n",
        fn: 'f',
        args: [['A'], []],
        kind: 'graph',
      },
      {
        code: 'def f(graph):\n    return 0\n',
        fn: 'f',
        args: [{}],
        kind: 'graph',
      },
    ]);
    expect(array.events[0]).toMatchObject({ kind: 'read', i: 1 });
    expect(array.events[1]).toMatchObject({ kind: 'swap', i: 0, j: 1 });
    // A read carries the value it returned (m[0][-1] is 2).
    expect(matrix.events[0]).toMatchObject({
      kind: 'read',
      i: 0,
      j: 2,
      value: 2,
    });
    expect(matrix.events[1]).toMatchObject({ kind: 'write', i: 2, j: 1 });
    expect(minusInf.errorKind).toBe('runtime');
    expect(scalar).toMatchObject({ returnedNone: false, noReturn: false });
  });

  it('marks a walk reversed only over an adjacency other than the input', () => {
    const [run] = runPython([
      {
        code: "def f(graph):\n    g = graph\n    t = {'A': [], 'B': ['A']}\n    list(__bf.each_edge(g['A'], 'A', 'x', g))\n    list(__bf.each_edge(t['B'], 'B', 'y', t))\n    return []\n",
        fn: 'f',
        args: [{ A: ['B'], B: [] }],
        kind: 'graph',
      },
    ]);
    expect(run.events.map(e => e.reversed)).toEqual([false, true]);
  });

  it('fails an emptied Kahn program on a cycle instead of calling it correct', () => {
    const json = structuredClone(getBlocksStarter('kahnAlgorithm').workspace);
    const hat = json.blocks.blocks.find(b => b.type === 'bf_define_graph');
    delete hat.inputs;
    const program = programFor(json);
    const input = createGraphInputForAlgorithm('kahnAlgorithm', {
      nodeCount: 6,
      scenarioId: 'directedCycle',
      rng: seeded(7),
    });
    const graph = { ...input, directed: true };
    const [result] = runPython([
      {
        code: program.execCode,
        fn: program.functionName,
        args: graphToArgs(graph, 'kahnAlgorithm'),
        kind: 'graph',
      },
    ]);

    expect(result.noReturn).toBe(true);
    expect(
      buildGraphProgramSteps(
        result.events,
        graph,
        'kahnAlgorithm',
        result.finalArray,
        program.functionName,
        result.noReturn
      ).solved
    ).toBe(false);
  });
});
