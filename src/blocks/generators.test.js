/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import * as En from 'blockly/msg/en';
import { registerBlocks } from './definitions.js';
import { generateProgram, stripBlockMarkers } from './generators.js';
import { getBlocksStarter } from './starters/index.js';

// `blockly/msg/en` can resolve to the CommonJS en.js, whose own keys are only `default`
// (setLocale copies own keys), so spread both shapes.
const EN_MESSAGES = { ...En.default, ...En };

const SOLUTION_CODE = `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr
`;

function load(json) {
  const workspace = new Blockly.Workspace();
  Blockly.serialization.workspaces.load(json, workspace);
  return workspace;
}

describe('generateProgram', () => {
  beforeAll(() => {
    Blockly.setLocale(EN_MESSAGES);
    expect(Blockly.Msg.VARIABLES_SET).toBeTruthy();
    registerBlocks();
  });

  it('generates clean, reference-like Python for the starter', () => {
    const program = generateProgram(
      load(getBlocksStarter('bubbleSort').workspace)
    );
    expect(program.displayCode).toBe(SOLUTION_CODE);
    expect(program.displayCode).not.toMatch(/global|= None|@@bf|__bf/);
  });

  it('routes compares, swaps and loop ticks through the tracer in execCode', () => {
    const program = generateProgram(
      load(getBlocksStarter('bubbleSort').workspace)
    );
    expect(program.execCode).toMatch(/if __bf\.gt\(arr, j, j \+ 1, '[^']+'\):/);
    expect(program.execCode).toMatch(/__bf\.swap\(arr, j, j \+ 1, '[^']+'\)/);
    expect(program.execCode.match(/__bf\.tick\(\)/g)).toHaveLength(2);
    expect(program.execCode).not.toMatch(/@@bf|= None/);
  });

  it('traces text, pattern and hashes in a Rabin-Karp program', () => {
    const program = generateProgram(
      load(getBlocksStarter('rabinKarp').workspace)
    );
    expect(program.kind).toBe('string');
    expect(program.functionName).toBe('rabin_karp_search');
    expect(program.execCode).toMatch(
      /__bf\.sset\(hashes, s, h, 'hashes', '[^']+'\)/
    );
    expect(program.execCode).toMatch(
      /__bf\.sget\(pattern, j, 'pattern', '[^']+'\)/
    );
    expect(program.displayCode).toContain('hashes[s] = h');
    expect(program.displayCode).not.toMatch(/__bf/);
  });

  it('traces text and pattern in a Boyer-Moore program', () => {
    const program = generateProgram(
      load(getBlocksStarter('boyerMoore').workspace)
    );
    expect(program.kind).toBe('string');
    expect(program.functionName).toBe('boyer_moore_search');
    expect(program.execCode).toMatch(
      /__bf\.sget\(pattern, j, 'pattern', '[^']+'\)/
    );
    expect(program.displayCode).toContain('last.get(text[s + j], -1)');
    expect(program.displayCode).not.toMatch(/__bf/);
  });

  it('traces s and z in a Z algorithm program', () => {
    const program = generateProgram(
      load(getBlocksStarter('zAlgorithm').workspace)
    );
    expect(program.kind).toBe('string');
    expect(program.functionName).toBe('z_algorithm_search');
    expect(program.execCode).toMatch(/__bf\.sget\(s, length, 's', '[^']+'\)/);
    expect(program.execCode).toMatch(
      /__bf\.sset\(z, i, length, 'z', '[^']+'\)/
    );
    expect(program.displayCode).toContain("s.append('$')");
    expect(program.displayCode).not.toMatch(/__bf/);
  });

  it('traces goto, fail and out in an Aho-Corasick program', () => {
    const program = generateProgram(
      load(getBlocksStarter('ahoCorasick').workspace)
    );
    expect(program.kind).toBe('string');
    expect(program.functionName).toBe('aho_corasick_search');
    expect(program.execCode).toMatch(
      /__bf\.sget\(goto, state, 'goto', '[^']+'\)/
    );
    expect(program.execCode).toMatch(
      /__bf\.sset\(fail, child, .+, 'fail', '[^']+'\)/
    );
    expect(program.execCode).toMatch(
      /__bf\.sget\(out, state, 'out', '[^']+'\)/
    );
    expect(program.execCode).toMatch(/__bf\.sget\(text, i, 'text', '[^']+'\)/);
    expect(program.displayCode).toContain(
      'def aho_corasick_search(text, patterns):'
    );
    expect(program.displayCode).not.toMatch(/__bf/);
  });

  it('traces text, pattern and lps in a string program, and keeps display code plain', () => {
    const program = generateProgram(load(getBlocksStarter('kmp').workspace));
    expect(program.kind).toBe('string');
    expect(program.functionName).toBe('kmp_search');
    expect(program.execCode).toMatch(/__bf\.sget\(text, i, 'text', '[^']+'\)/);
    expect(program.execCode).toMatch(
      /__bf\.sget\(pattern, j, 'pattern', '[^']+'\)/
    );
    expect(program.execCode).toMatch(/__bf\.sset\(lps, i, k, 'lps', '[^']+'\)/);
    expect(program.displayCode).toContain('lps[i] = k');
    expect(program.displayCode).not.toMatch(/__bf/);
  });

  it('maps each display line to the statement block that produced it', () => {
    const workspace = load(getBlocksStarter('bubbleSort').workspace);
    const program = generateProgram(workspace);
    const lines = program.displayCode.split('\n');
    const swapLine = lines.findIndex(l => l.includes('arr[j], arr[j + 1] ='));
    const swapBlock = workspace.getBlocksByType('bf_swap', false)[0];
    expect(program.lineBlockIds[swapLine]).toBe(swapBlock.id);
    expect(program.lineBlockIds[0]).toBe('bf_hat');

    const compareBlock = workspace.getBlocksByType('bf_compare', false)[0];
    const ifBlock = compareBlock.getParent();
    expect(program.statementIds[compareBlock.id]).toBe(ifBlock.id);
    const ifLine = lines.findIndex(l => l.includes('if arr[j] > arr[j + 1]'));
    expect(program.lineBlockIds[ifLine]).toBe(ifBlock.id);
  });

  it('generates an emptied loop body as pass', () => {
    const workspace = load(getBlocksStarter('bubbleSort').workspace);
    workspace.getBlocksByType('controls_if', false)[0].dispose(false);
    expect(generateProgram(workspace).displayCode).toContain(
      'for j in range(n - i - 1):\n            pass\n'
    );
  });

  it('keeps phase-1 saved workspaces (no NAME field) as bubble_sort', () => {
    const saved = structuredClone(getBlocksStarter('bubbleSort').workspace);
    delete saved.blocks.blocks[0].fields;
    const program = generateProgram(load(saved));
    expect(program).toMatchObject({
      kind: 'sort',
      functionName: 'bubble_sort',
    });
    expect(program.displayCode).toBe(SOLUTION_CODE);
  });

  it('reads the function name from a signature label, with or without params', () => {
    const json = structuredClone(getBlocksStarter('selectionSort').workspace);
    expect(generateProgram(load(json)).functionName).toBe('selection_sort');
    json.blocks.blocks[0].fields.NAME = 'selection_sort';
    expect(generateProgram(load(json)).displayCode).toMatch(
      /^def selection_sort\(arr\):/
    );
  });

  it('renames a learner variable that would shadow arr or target', () => {
    const json = structuredClone(getBlocksStarter('linearSearch').workspace);
    json.variables[0].name = 'target'; // the loop variable `i`
    const { displayCode } = generateProgram(load(json));
    expect(displayCode).toMatch(/for target2 in range\(len\(arr\)\):/);
    expect(displayCode).toContain('if arr[target2] == target:');
  });

  it('names a helper parameter after its (renamed) variable', () => {
    const json = structuredClone(getBlocksStarter('quickSort').workspace);
    json.variables.find(variable => variable.name === 'low').name = 'lo';
    const { displayCode, execCode } = generateProgram(load(json));
    expect(displayCode).toContain('def partition(arr, lo, high):');
    expect(execCode).toContain('def partition(arr, lo, high):');
    expect(displayCode).not.toMatch(/\blow\b/);
  });

  it('renames a learner variable called __bf away from the tracer', () => {
    const json = structuredClone(getBlocksStarter('bubbleSort').workspace);
    json.variables.find(variable => variable.name === 'n').name = '__bf';
    const { execCode } = generateProgram(load(json));
    expect(execCode).not.toMatch(/^\s*__bf = /m);
    expect(execCode).toMatch(/__bf\.tick\(\)/);
  });

  it('maps a synthesized return to the hat, not the last block', () => {
    const workspace = load(getBlocksStarter('bubbleSort').workspace);
    const program = generateProgram(workspace);
    const lines = program.displayCode.trimEnd().split('\n');
    expect(lines.at(-1).trim()).toBe('return arr');
    expect(program.lineBlockIds[lines.length - 1]).toBe('bf_hat');
  });

  it('captures both swap indices before writing when one reads the array', () => {
    const workspace = load(getBlocksStarter('bubbleSort').workspace);
    const swapBlock = workspace.getBlocksByType('bf_swap', false)[0];
    const get = workspace.newBlock('bf_get');
    get
      .getInput('INDEX')
      .connection.connect(swapBlock.getInputTargetBlock('A').outputConnection);
    swapBlock.getInput('B').connection.connect(get.outputConnection);
    const { displayCode } = generateProgram(workspace);
    expect(displayCode).toMatch(
      /(\w+), (\w+) = 0, arr\[j\]\n\s+arr\[\1\], arr\[\2\] = arr\[\2\], arr\[\1\]/
    );
  });

  it('captures a swap index that calls a helper, so it runs once', () => {
    const workspace = load(getBlocksStarter('quickSort').workspace);
    const swapBlock = workspace.getBlocksByType('bf_swap', false)[0];
    const call = workspace.getBlocksByType('bf_call_value', false)[0];
    swapBlock.getInput('A').connection.connect(call.outputConnection);
    const { displayCode } = generateProgram(workspace);
    expect(displayCode).toMatch(
      /(\w+), (\w+) = partition\([^)]*\), [^\n]+\n\s+arr\[\1\], arr\[\2\] = arr\[\2\], arr\[\1\]/
    );
  });

  it('hands the walked adjacency to the tracer, evaluated once', () => {
    const workspace = load(getBlocksStarter('kosarajuAlgorithm').workspace);
    const { execCode } = generateProgram(workspace);
    expect(execCode).toMatch(
      /__bf\.each_edge\(transpose\[node\], node, '[^']+', transpose\)/
    );
    expect(execCode).toMatch(
      /__bf\.each_edge\(graph\[node\], node, '[^']+', graph\)/
    );
  });

  it('gives an empty while or for-each loop a pass body', () => {
    for (const type of ['controls_whileUntil', 'controls_forEach']) {
      const workspace = load(getBlocksStarter('bubbleSort').workspace);
      const stack = workspace.getTopBlocks(false)[0].getInput('STACK');
      const first = stack.connection.targetBlock();
      const loop = workspace.newBlock(type);
      stack.connection.connect(loop.previousConnection);
      loop.nextConnection.connect(first.previousConnection);
      const { displayCode } = generateProgram(workspace);
      expect(displayCode).toMatch(/\n(\s+)(while|for) [^\n]+:\n\1\s+pass\n/);
    }
  });

  it('evaluates a neighbor loop source once in the executed form', () => {
    const workspace = load(getBlocksStarter('depthFirstSearch').workspace);
    const loop = workspace.getBlocksByType('bf_for_neighbor', false)[0];
    const pop = workspace.newBlock('bf_pop_top');
    loop.getInput('NODE').connection.connect(pop.outputConnection);
    const { execCode } = generateProgram(workspace);
    expect(execCode).toMatch(/__bf_src = __bf\.pop_last\(/);
    expect(execCode).toMatch(
      /__bf\.each_edge\((reversed\()?graph\[__bf_src\]\)?, __bf_src,/
    );
  });

  it('returns null without the define block', () => {
    expect(generateProgram(new Blockly.Workspace())).toBeNull();
  });
});

// Expected Python for the first array starters, mirroring the reference .py
// files (insertion sort is the swap-based variant).
const ARRAY_PROGRAMS = {
  selectionSort: `def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        min_index = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_index]:
                min_index = j
        if min_index != i:
            arr[i], arr[min_index] = arr[min_index], arr[i]
    return arr
`,
  insertionSort: `def insertion_sort(arr):
    n = len(arr)
    for i in range(1, n):
        j = i
        while j > 0 and arr[j - 1] > arr[j]:
            arr[j - 1], arr[j] = arr[j], arr[j - 1]
            j = j - 1
    return arr
`,
  linearSearch: `def linear_search(arr, target):
    for i in range(len(arr)):
        if arr[i] == target:
            return i
    return -1
`,
  binarySearch: `def binary_search(arr, target):
    left = 0
    right = len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
`,
};

describe('array starters', () => {
  beforeAll(() => {
    Blockly.setLocale(EN_MESSAGES);
    expect(Blockly.Msg.VARIABLES_SET).toBeTruthy();
    registerBlocks();
  });

  it.each(Object.entries(ARRAY_PROGRAMS))(
    'generates the %s program',
    (key, expected) => {
      const program = generateProgram(load(getBlocksStarter(key).workspace));
      expect(program.displayCode).toBe(expected);
      expect(program.kind).toBe(key.endsWith('Search') ? 'search' : 'sort');
    }
  );

  it('traces target compares and keeps `and` short-circuiting', () => {
    const binary = generateProgram(
      load(getBlocksStarter('binarySearch').workspace)
    );
    expect(binary.execCode).toMatch(
      /if __bf\.cmp_target\(arr, mid, target, 'EQ', '[^']+'\):\n\s+return mid/
    );
    expect(binary.execCode).toMatch(/while left <= right:\n\s+__bf\.tick\(\)/);

    const insertion = generateProgram(
      load(getBlocksStarter('insertionSort').workspace)
    );
    expect(insertion.execCode).toMatch(
      /while j > 0 and __bf\.gt\(arr, j - 1, j, '[^']+'\):/
    );
  });
});

describe('stripBlockMarkers', () => {
  it('drops marker lines and keeps the innermost id per line', () => {
    const result = stripBlockMarkers(
      "# @@bf:'a'\nx = 1\n  # @@bf:'a'\n  # @@bf:'b'\n  y = 2\n\n"
    );
    expect(result.code).toBe('x = 1\n  y = 2\n');
    expect(result.lineBlockIds).toEqual(['a', 'b']);
  });
});

describe('helpers and new array blocks', () => {
  beforeAll(() => {
    Blockly.setLocale(EN_MESSAGES);
    expect(Blockly.Msg.VARIABLES_SET).toBeTruthy();
    registerBlocks();
  });

  it('emits helper functions before the main one and maps their lines', () => {
    const workspace = load(getBlocksStarter('quickSort').workspace);
    const program = generateProgram(workspace);
    const defs = [...program.displayCode.matchAll(/^def (\w+)/gm)].map(
      m => m[1]
    );
    expect(defs).toEqual(['quick_sort_range', 'partition', 'quick_sort']);
    expect(program.displayCode).toContain('p = partition(arr, low, high)');
    expect(program.displayCode).toContain('if arr[j] <= arr[high]:');
    expect(program.displayCode).toContain('    return i + 1\n');
    const lines = program.displayCode.split('\n');
    expect(
      program.lineBlockIds[lines.indexOf('def partition(arr, low, high):')]
    ).toBe('bf_helper_partition');
    expect(program.execCode).toMatch(/__bf\.le\(arr, j, high, '[^']+'\)/);
  });

  it('traces reads and writes on arr but not helper lists', () => {
    const merge = generateProgram(
      load(getBlocksStarter('mergeSort').workspace)
    );
    expect(merge.displayCode).toContain('left_part = arr[left:mid + 1]');
    expect(merge.displayCode).toContain('arr[k] = left_part[i]');
    expect(merge.execCode).toMatch(
      /__bf\.set\(arr, k, left_part\[i\], '[^']+'\)/
    );
    expect(merge.execCode).toContain('if left_part[i] <= right_part[j]:');

    const counting = generateProgram(
      load(getBlocksStarter('countingSort').workspace)
    );
    expect(counting.displayCode).toContain(
      'count = [0] * (max(arr) - min_value + 1)'
    );
    expect(counting.execCode).toMatch(
      /value = __bf\.get\(arr, i, '[^']+'\) - min_value/
    );
  });

  it('generates shuffle and the sorted check with their imports', () => {
    const bogo = generateProgram(load(getBlocksStarter('bogoSort').workspace));
    expect(bogo.displayCode).toMatch(/^import random\n/);
    expect(bogo.displayCode).toContain(
      'def is_sorted(arr):\n    return all(arr[i] <= arr[i + 1]'
    );
    expect(bogo.displayCode).toContain(
      'while not is_sorted(arr) and attempts < 1000:'
    );
    expect(bogo.execCode).toMatch(/__bf\.is_sorted\(arr, '[^']+'\)/);
    expect(bogo.execCode).toMatch(/__bf\.shuffle\(arr, '[^']+'\)/);
    expect(bogo.execCode).not.toMatch(/import random|def is_sorted/);
  });

  it('generates search formulas with target, sqrt and min', () => {
    const jump = generateProgram(
      load(getBlocksStarter('jumpSearch').workspace)
    );
    expect(jump.displayCode).toContain('step = int(n ** 0.5)');
    expect(jump.displayCode).toContain(
      'while prev < n and arr[min(prev + step, n) - 1] < target:'
    );
    const interpolation = generateProgram(
      load(getBlocksStarter('interpolationSearch').workspace)
    );
    expect(interpolation.displayCode).toContain(
      'pos = low + (target - arr[low]) * (high - low) // (arr[high] - arr[low])'
    );
    expect(interpolation.execCode).toMatch(
      /__bf\.cmp_target\(arr, low, target, 'LTE', '[^']+'\)/
    );
  });

  it('renames a learner variable that would shadow a helper', () => {
    const json = structuredClone(getBlocksStarter('heapSort').workspace);
    json.variables.find(variable => variable.name === 'end').name = 'heapify';
    const { displayCode } = generateProgram(load(json));
    expect(displayCode).toMatch(/heapify2 = n - 1/);
    expect(displayCode).toContain('heapify(arr, heapify2, 0)');
  });

  describe('path programs', () => {
    const generate = key =>
      generateProgram(load(getBlocksStarter(key).workspace));

    it('generates a (grid, start, end) function with helpers and no implicit arr', () => {
      const bfs = generate('bfs');
      expect(bfs.kind).toBe('path');
      expect(bfs.functionName).toBe('bfs');
      expect(bfs.displayCode).toContain('def bfs(grid, start, end):');
      expect(bfs.displayCode).toContain('def neighbors(grid, cell):');
      expect(bfs.displayCode).toContain('def build_path(parent, cell):');
      expect(bfs.displayCode).toContain('return build_path(parent, cell)');
      expect(bfs.displayCode).toContain('cell = queue.pop(0)');
      expect(bfs.displayCode).toContain('queue.append(nb)');
      expect(bfs.displayCode).toMatch(/ {4}return \[\]\n$/);
      expect(bfs.displayCode).not.toMatch(/\barr\b|__bf/);
    });

    it('traces frontier pushes and pops, and leaves helper lists alone', () => {
      const bfs = generate('bfs');
      expect(bfs.execCode).toMatch(/cell = __bf\.pop\(queue, '[^']+'\)/);
      expect(bfs.execCode).toMatch(/__bf\.push\(queue, nb, '[^']+'\)/);
      expect(bfs.execCode).toContain('path.append(cell)');
      expect(bfs.execCode).toContain('parent[nb] = cell');
    });

    it('uses heapq for priority queues, traced in execCode', () => {
      const aStar = generate('aStar');
      expect(aStar.displayCode).toMatch(/^import heapq\n/);
      expect(aStar.displayCode).toContain(
        'heapq.heappush(open_set, (dist[nb] + manhattan(nb, end), nb))'
      );
      expect(aStar.displayCode).toContain('cell = heapq.heappop(open_set)[1]');
      expect(aStar.execCode).toMatch(
        /__bf\.push_priority\(open_set, dist\[nb\] \+ manhattan\(nb, end\), nb, '[^']+'\)/
      );
      expect(aStar.execCode).toMatch(/__bf\.pop_min\(open_set, '[^']+'\)/);
      expect(aStar.execCode).not.toContain('import heapq');
    });

    it('traces backtracking and cost updates', () => {
      expect(generate('idaStar').displayCode).toContain('path.pop()');
      expect(generate('idaStar').execCode).toMatch(
        /__bf\.pop_last\(path, '[^']+'\)/
      );
      const bellman = generate('bellmanFord');
      expect(bellman.displayCode).toContain('dist[nb] = dist[cell] + 1');
      expect(bellman.execCode).toMatch(
        /__bf\.relax\(dist, nb, dist\[cell\] \+ 1, '[^']+'\)/
      );
    });
  });

  describe('tree programs', () => {
    const generate = key =>
      generateProgram(load(getBlocksStarter(key).workspace));

    it('generates a recursive root function like the Python reference', () => {
      const inorder = generate('inorderTraversal');
      expect(inorder.kind).toBe('tree');
      expect(inorder.functionName).toBe('inorder_traversal');
      expect(inorder.displayCode).toBe(`def walk(node, result):
    if node is not None:
        walk(node["left"], result)
        result.append(node["value"])
        walk(node["right"], result)

def inorder_traversal(root):
    result = []
    walk(root, result)
    return result
`);
      expect(inorder.execCode).toMatch(/__bf\.visit\(result, node, '[^']+'\)/);
      expect(inorder.execCode).not.toMatch(/\barr\b/);
    });

    it('traces queue pushes and pops on nodes', () => {
      const level = generate('levelOrderTraversal');
      expect(level.displayCode).toContain('queue.append(node["left"])');
      expect(level.execCode).toMatch(/node = __bf\.pop\(queue, '[^']+'\)/);
      expect(level.execCode).toMatch(
        /__bf\.push\(queue, node\["right"\], '[^']+'\)/
      );
    });

    it('compares Morris nodes by identity and traces thread changes', () => {
      const morris = generate('morrisTraversal');
      expect(morris.displayCode).toContain(
        'while pred["right"] is not None and pred["right"] is not current:'
      );
      expect(morris.displayCode).toContain('pred["right"] = current');
      expect(morris.displayCode).not.toMatch(/[!=]= /);
      expect(morris.execCode).toMatch(
        /__bf\.set_child\(pred, "right", current, '[^']+'\)/
      );
      expect(morris.execCode).toMatch(
        /__bf\.set_child\(pred, "right", None, '[^']+'\)/
      );
    });

    it('renames a learner variable that would shadow root', () => {
      const json = structuredClone(
        getBlocksStarter('morrisTraversal').workspace
      );
      json.variables.find(variable => variable.name === 'current').name =
        'root';
      expect(generateProgram(load(json)).displayCode).toContain('root2 = root');
    });
  });

  describe('graph programs', () => {
    const generate = key =>
      generateProgram(load(getBlocksStarter(key).workspace));

    it('ends only the executed graph function with a no-return sentinel', () => {
      const kahn = generate('kahnAlgorithm');
      expect(kahn.execCode).toMatch(/\n {4}return __bf\.NO_RETURN\n$/);
      expect(kahn.displayCode).not.toContain('NO_RETURN');
      // Sorts keep their own `return arr` and get no sentinel.
      expect(generate('bubbleSort').execCode).not.toContain('NO_RETURN');
    });

    it('generates a recursive DFS topological sort like the reference', () => {
      const topo = generate('topologicalSort');
      expect(topo.kind).toBe('graph');
      expect(topo.functionName).toBe('topological_sort');
      expect(topo.displayCode).toContain(`def topological_sort(graph):
    visiting = set()
    order = []
    for node in graph:`);
      expect(topo.displayCode).toContain('    for neighbor in graph[node]:\n');
      expect(topo.execCode).toMatch(
        /for neighbor in __bf\.each_edge\(graph\[node\], node, '[^']+', graph\):/
      );
      expect(topo.execCode).toMatch(
        /__bf\.mark\(visiting, node, '[^']+', 'visiting'\)/
      );
      expect(topo.execCode).toMatch(/__bf\.emit\(order, node, '[^']+'\)/);
      expect(topo.execCode).toContain('visiting.remove(node)');
    });

    it('walks DFS neighbours in reverse and pops the stack top', () => {
      const dfs = generate('depthFirstSearch');
      expect(dfs.displayCode).toContain('def dfs(graph, start, goal):');
      expect(dfs.displayCode).toContain(
        'for neighbor in reversed(graph[current]):'
      );
      expect(dfs.displayCode).toContain('current = stack.pop()');
      expect(dfs.execCode).toMatch(
        /__bf\.each_edge\(reversed\(graph\[current\]\), current, '[^']+', graph\)/
      );
      expect(dfs.execCode).toMatch(
        /current = __bf\.pop_last\(stack, '[^']+'\)/
      );
    });

    it('traces the sorted edge loop of Kruskal and the heap of Prim', () => {
      const kruskal = generate('kruskalAlgorithm');
      expect(kruskal.displayCode).toContain(
        'for edge in sorted(edges, key=lambda e: e[2]):'
      );
      expect(kruskal.execCode).toMatch(
        /__bf\.each_edge\(sorted\(edges, key=lambda e: e\[2\]\), None, '[^']+'\)/
      );
      const prim = generate('primAlgorithm');
      expect(prim.displayCode).toContain(
        'heapq.heappush(frontier, (edge[2], edge))'
      );
      expect(prim.execCode).toMatch(/__bf\.pop_min\(frontier, '[^']+'\)/);
    });

    it('reads and writes the Floyd-Warshall matrix through the tracer', () => {
      const floyd = generate('floydWarshallAlgorithm');
      expect(floyd.displayCode).toContain(
        "dist = [[float('inf')] * n for _ in range(n)]"
      );
      expect(floyd.displayCode).toContain(
        'dist[i][j] = dist[i][k] + dist[k][j]'
      );
      expect(floyd.execCode).toMatch(
        /__bf\.cell_set\(dist, i, j, __bf\.cell_get\(dist, i, k, '[^']+'\) \+ __bf\.cell_get\(dist, k, j, '[^']+'\), '[^']+'\)/
      );
    });

    it('records dict writes and marked sets by name, in graph programs only', () => {
      const kahn = generate('kahnAlgorithm');
      expect(kahn.displayCode).toContain('in_degree[node] = 0');
      expect(kahn.execCode).toMatch(
        /__bf\.store\(in_degree, node, 0, 'in_degree', '[^']+'\)/
      );
      expect(generate('kosarajuAlgorithm').execCode).toMatch(
        /__bf\.mark\(assigned, node, '[^']+', 'assigned'\)/
      );
      // Other kinds keep plain writes: their step builders don't read stores.
      expect(generate('countingSort').execCode).not.toContain('__bf.store');
      expect(generate('bfs').execCode).not.toContain('__bf.store');
    });

    it('renames a learner variable that would shadow a graph parameter', () => {
      const json = structuredClone(getBlocksStarter('kahnAlgorithm').workspace);
      json.variables.find(variable => variable.name === 'order').name = 'edges';
      expect(generateProgram(load(json)).displayCode).toContain('edges2 = []');
    });
  });
});

describe('dp programs', () => {
  const generate = key =>
    generateProgram(load(getBlocksStarter(key).workspace));

  it('fills Coin Change with [∞] * n and traces dp[i]', () => {
    const program = generate('coinChange');
    expect(program.kind).toBe('dp');
    expect(program.functionName).toBe('coin_change');
    expect(program.displayCode).toContain("dp = [float('inf')] * (amount + 1)");
    expect(program.displayCode).toContain('return -1');
    expect(program.execCode).toMatch(/__bf\.set\(dp, 0, 0, '[^']+'\)/);
    expect(program.execCode).toMatch(/__bf\.get\(dp, a - c, '[^']+'\)/);
  });

  it('builds the LCS table with max and traces dp[i][j]', () => {
    const program = generate('lcs');
    expect(program.functionName).toBe('longest_common_subsequence');
    expect(program.displayCode).toContain('dp.append([0] * (n + 1))');
    expect(program.displayCode).toContain(
      'dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])'
    );
    expect(program.displayCode).toContain("result = ''");
    expect(program.displayCode).toContain('result = a[i - 1] + result');
    expect(program.execCode).toMatch(/__bf\.cell_set\(dp, i, j, /);
    expect(program.execCode).toMatch(/__bf\.cell_get\(dp, i - 1, j, '[^']+'\)/);
    // The strings themselves are not traced.
    expect(program.execCode).not.toMatch(/__bf\.get\(a,/);
  });

  it('seeds the edit distance base row and column and takes a nested min', () => {
    const program = generate('editDistance');
    expect(program.functionName).toBe('edit_distance');
    expect(program.displayCode).toContain('dp[i][0] = i');
    expect(program.displayCode).toContain('dp[0][j] = j');
    expect(program.displayCode).toContain(
      'dp[i][j] = 1 + min(dp[i - 1][j - 1], min(dp[i - 1][j], dp[i][j - 1]))'
    );
    expect(program.displayCode).toContain('return dp[m][n]');
  });

  it('skips or takes each knapsack item from the row above', () => {
    const program = generate('knapsack');
    expect(program.functionName).toBe('knapsack');
    expect(program.displayCode).toContain('dp[i][w] = dp[i - 1][w]');
    expect(program.displayCode).toContain(
      'dp[i][w] = max(dp[i - 1][w], values[i - 1] + dp[i - 1][w - weights[i - 1]])'
    );
    expect(program.displayCode).toContain('return dp[n][capacity]');
  });

  it('extends dp[i] from every smaller earlier value and keeps the best', () => {
    const program = generate('lis');
    expect(program.functionName).toBe('longest_increasing_subsequence');
    expect(program.displayCode).toContain('dp[i] = dp[j] + 1');
    expect(program.displayCode).toContain('best = max(best, dp[i])');
    expect(program.displayCode).toContain('return best');
  });
});
