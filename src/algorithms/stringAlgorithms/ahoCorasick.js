/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ALGORITHM_STEPS,
  getAlgorithmDescription,
} from '../../utils/algorithmTranslations.js';
import { SOUND_EVENT_KINDS } from '../../utils/soundEvents.js';
import { layoutTree } from '../../utils/graphSearchGenerators.js';

/** Label of the trie root (the empty string). */
export const AC_ROOT_LABEL = 'ε';

/**
 * Aho-Corasick automaton: a trie of the patterns (`goto`), failure links
 * (`fail`, the node of the longest proper suffix that is also in the trie)
 * and outputs (`out`, pattern indices ending at a node, failure chain
 * included). Node 0 is the root; nodes are numbered in insertion order.
 * @param {string[]} patterns
 */
export function buildAutomatonPure(patterns) {
  const goto = [new Map()];
  const parent = [-1];
  const char = [''];
  const depth = [0];
  const out = [[]];
  patterns.forEach((pattern, p) => {
    if (!pattern.length) return;
    let node = 0;
    for (const c of pattern) {
      if (!goto[node].has(c)) {
        goto.push(new Map());
        parent.push(node);
        char.push(c);
        depth.push(depth[node] + 1);
        out.push([]);
        goto[node].set(c, goto.length - 1);
      }
      node = goto[node].get(c);
    }
    out[node].push(p);
  });
  const fail = Array(goto.length).fill(0);
  const order = [...goto[0].values()];
  for (let q = 0; q < order.length; q += 1) {
    const node = order[q];
    for (const [c, child] of goto[node]) {
      let f = fail[node];
      while (f && !goto[f].has(c)) f = fail[f];
      fail[child] = goto[f].get(c) ?? 0;
      out[child] = [...out[child], ...out[fail[child]]];
      order.push(child);
    }
  }
  return { goto, fail, out, parent, char, depth, order };
}

/**
 * Every occurrence of every pattern as `[start, patternIndex]`, sorted by
 * start, then pattern index (overlaps included; empty patterns never match).
 * @param {string} text
 * @param {string[]} patterns
 * @returns {Array<[number, number]>}
 */
export function ahoCorasickPure(text, patterns) {
  const { goto, fail, out } = buildAutomatonPure(patterns);
  const lengths = patterns.map(pattern => [...pattern].length);
  const matches = [];
  let state = 0;
  [...text].forEach((c, i) => {
    while (state && !goto[state].has(c)) state = fail[state];
    state = goto[state].get(c) ?? 0;
    for (const p of out[state]) matches.push([i - lengths[p] + 1, p]);
  });
  return matches.sort(byStartThenPattern);
}

function byStartThenPattern(a, b) {
  return a[0] - b[0] || a[1] - b[1];
}

const fill = (length, state = 'default') => Array(length).fill(state);
const pairText = ([start, p]) => `(${start}, P${p + 1})`;
const listText = values => `[${values.join(', ')}]`;

/**
 * Drawing helpers for an automaton's trie, shared by the steps here and the
 * Blocks program steps. Node positions are laid out once on the full trie,
 * so nodes never move as it grows.
 * @param {string[]} patterns
 */
export function createTrieView(patterns) {
  const auto = buildAutomatonPure(patterns);
  const { goto, parent, char } = auto;
  const size = goto.length;
  const ids = Array.from({ length: size }, (_, id) => String(id));
  const children = Object.fromEntries(
    ids.map(id => [id, [...goto[Number(id)].values()].map(String)])
  );
  const positions = layoutTree(children, '0', ids);
  // Node where each pattern ends (0 for an empty pattern, which never matches).
  const endNode = patterns.map(pattern => {
    let node = 0;
    for (const c of pattern) node = goto[node].get(c);
    return node;
  });
  const wordOf = node => {
    const chars = [];
    for (let v = node; v > 0; v = parent[v]) chars.unshift(char[v]);
    return chars;
  };
  const nameOf = node => (node ? wordOf(node).join('') : AC_ROOT_LABEL);
  const pathStates = (node, last = 'current') => {
    const states = {};
    for (let v = node; v >= 0; v = parent[v]) states[v] = 'match';
    states[node] = last;
    return states;
  };
  /**
   * @param {{ built?: number, terminal?: boolean[], fail?: Array<number|null>,
   *   nodeStates?: Record<number, string>, activeFail?: number|null }} [view]
   */
  const trieOf = ({
    built = size,
    terminal = endNode.map(() => true),
    fail = auto.fail,
    nodeStates = {},
    activeFail = null,
  } = {}) => ({
    nodes: positions.slice(0, built).map((node, id) => ({
      ...node,
      label: id ? char[id] : AC_ROOT_LABEL,
      ...(terminal[id] && { terminal: true }),
    })),
    edges: [
      ...ids
        .slice(1, built)
        .map(id => ({ from: String(parent[id]), to: id, kind: 'child' })),
      ...fail.flatMap((f, id) =>
        f === null || id === 0 || id >= built
          ? []
          : [
              {
                from: String(id),
                to: String(f),
                kind: 'fail',
                ...(activeFail === id && { state: 'active' }),
              },
            ]
      ),
    ],
    nodeStates: Object.fromEntries(
      Object.entries(nodeStates).map(([id, state]) => [String(id), state])
    ),
  });
  return { auto, size, endNode, wordOf, nameOf, pathStates, trieOf };
}

/**
 * Aho-Corasick on the character strip plus a trie. Three phases:
 * 1. build the trie, one character at a time (the strip shows the pattern);
 * 2. failure links in BFS order (the strip lines the node's string up with
 *    its failure target, so the shared suffix is visible);
 * 3. search: the pattern row is the current node's string, ending at the
 *    text position just read, so following a failure link shrinks it and
 *    slides it right. The helper row counts matches ending at each index.
 *
 * @param {{ text: string, patterns: string[] }} input
 * @returns {Array} steps
 */
export function ahoCorasick({ text, patterns }) {
  const T = [...text];
  const n = T.length;
  const view = createTrieView(patterns);
  const { auto, size, endNode, wordOf, nameOf, pathStates } = view;
  const { goto, parent, char, depth } = auto;
  const lengths = patterns.map(pattern => [...pattern].length);

  const patternList = patterns
    .map((pattern, p) => `P${p + 1}=${pattern}`)
    .join(' · ');

  // Trie state shared across steps: what is built so far.
  let built = 1;
  const terminalShown = Array(size).fill(false);
  const fail = Array(size).fill(null);
  const trieOf = ({ nodeStates = {}, activeFail = null } = {}) =>
    view.trieOf({
      built,
      terminal: terminalShown,
      fail,
      nodeStates,
      activeFail,
    });

  const steps = [];
  const push = ({ strip, trie, description, badges, soundEvent }) =>
    steps.push({
      strip,
      trie,
      description,
      graphArtifacts: { badges },
      ...(soundEvent && { soundEvent }),
    });
  const phaseBadge = key => ({
    id: 'phase',
    text: getAlgorithmDescription(key),
  });
  const patternsBadge = { id: 'patterns', text: patternList };

  // ── Phase 1: build the trie ─────────────────────────────────────────────
  const buildBadges = () => [
    phaseBadge(ALGORITHM_STEPS.AC_PHASE_BUILD),
    patternsBadge,
  ];
  const buildStrip = (p, k, state) => {
    const P = [...patterns[p]];
    const textStates = P.map((_, c) =>
      c < k ? 'match' : c === k ? state : 'default'
    );
    return {
      phase: 'build',
      labels: { text: `P${p + 1}`, pattern: '' },
      text: P,
      textStates,
      pattern: [],
      patternStates: [],
      offset: 0,
      pointers:
        k < P.length ? [{ id: 'c', row: 'text', index: Math.max(0, k) }] : [],
    };
  };

  push({
    strip: { ...buildStrip(0, -1, 'default'), pointers: [] },
    trie: trieOf({ nodeStates: { 0: 'current' } }),
    description: getAlgorithmDescription(ALGORITHM_STEPS.AC_START, {
      count: patterns.length,
      patterns: patternList,
    }),
    badges: buildBadges(),
  });

  // Replays the insertion order buildAutomatonPure used, so node ids line up.
  patterns.forEach((pattern, p) => {
    if (!lengths[p]) return;
    let node = 0;
    [...pattern].forEach((c, k) => {
      const next = goto[node].get(c);
      const isNew = next >= built;
      if (isNew) built = next + 1;
      push({
        strip: buildStrip(p, k, isNew ? 'current' : 'match'),
        trie: trieOf({ nodeStates: pathStates(next) }),
        description: getAlgorithmDescription(
          isNew
            ? ALGORITHM_STEPS.AC_INSERT_NEW
            : ALGORITHM_STEPS.AC_INSERT_FOLLOW,
          { c, prefix: nameOf(node), word: nameOf(next), p: p + 1 }
        ),
        badges: buildBadges(),
        soundEvent: SOUND_EVENT_KINDS.COMPARE,
      });
      node = next;
    });
    terminalShown[node] = true;
    push({
      strip: buildStrip(p, lengths[p], 'match'),
      trie: trieOf({ nodeStates: pathStates(node, 'found') }),
      description: getAlgorithmDescription(ALGORITHM_STEPS.AC_INSERT_END, {
        pattern,
        p: p + 1,
      }),
      badges: buildBadges(),
    });
  });

  // ── Phase 2: failure links, breadth first ───────────────────────────────
  const queue = [...auto.order];
  const failBadges = () => [
    phaseBadge(ALGORITHM_STEPS.AC_PHASE_FAIL),
    { id: 'queue', text: `queue = ${listText(queue.map(nameOf))}` },
  ];
  // Node string on top, candidate suffix under its end: the shared suffix lines up.
  const failStrip = (node, candidate, state) => {
    const word = wordOf(node);
    const suffix = wordOf(candidate);
    const offset = word.length - suffix.length;
    return {
      phase: 'fail',
      labels: { text: nameOf(node), pattern: 'fail' },
      text: word,
      textStates: word.map((_, c) => (c >= offset ? state : 'default')),
      pattern: suffix,
      patternStates: fill(suffix.length, state),
      offset,
      pointers: [],
    };
  };

  for (const node of auto.order) {
    queue.shift();
    if (depth[node] === 1) {
      fail[node] = 0;
      push({
        strip: failStrip(node, 0, 'match'),
        trie: trieOf({
          nodeStates: { [node]: 'current', 0: 'dependency' },
          activeFail: node,
        }),
        description: getAlgorithmDescription(ALGORITHM_STEPS.AC_FAIL_ROOT, {
          node: nameOf(node),
        }),
        badges: failBadges(),
        soundEvent: SOUND_EVENT_KINDS.PATTERN_SHIFT,
      });
      continue;
    }
    const c = char[node];
    let f = fail[parent[node]];
    // Walk the parent's failure chain until some node has a `c` child.
    while (f && !goto[f].has(c)) {
      push({
        strip: failStrip(parent[node], f, 'dependency'),
        trie: trieOf({ nodeStates: { [node]: 'current', [f]: 'dependency' } }),
        description: getAlgorithmDescription(ALGORITHM_STEPS.AC_FAIL_HOP, {
          node: nameOf(node),
          from: nameOf(f),
          to: nameOf(fail[f]),
          c,
        }),
        badges: failBadges(),
      });
      f = fail[f];
    }
    fail[node] = goto[f].get(c) ?? 0;
    const target = fail[node];
    const inherited = auto.out[target];
    push({
      strip: failStrip(node, target, 'match'),
      trie: trieOf({
        nodeStates: { [node]: 'current', [target]: 'dependency' },
        activeFail: node,
      }),
      description: inherited.length
        ? getAlgorithmDescription(ALGORITHM_STEPS.AC_FAIL_SET_OUTPUT, {
            node: nameOf(node),
            fail: nameOf(target),
            outputs: inherited.map(p => `P${p + 1}`).join(', '),
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.AC_FAIL_SET, {
            node: nameOf(node),
            fail: nameOf(target),
          }),
      badges: failBadges(),
      soundEvent: SOUND_EVENT_KINDS.PATTERN_SHIFT,
    });
  }

  // ── Phase 3: search ─────────────────────────────────────────────────────
  const matches = [];
  const endsAt = fill(n, null);
  const searchBadges = () => [
    phaseBadge(ALGORITHM_STEPS.AC_PHASE_SEARCH),
    patternsBadge,
    {
      id: 'matches',
      text: `matches = ${listText(matches.map(pairText))}`,
      // The full list outgrows a phone-width badge row and a one-line export badge.
      compactText: `len(matches) = ${matches.length}`,
    },
  ];
  const foundText = () => {
    const states = fill(n);
    for (const [start, p] of matches) {
      for (let k = 0; k < lengths[p]; k += 1) states[start + k] = 'found';
    }
    return states;
  };
  /**
   * @param {number} node - automaton state shown in the pattern row
   * @param {number} end - text index the state's string ends at
   */
  const searchStrip = ({
    node,
    end,
    i,
    textState,
    patternStates,
    helperStates = fill(n),
  }) => {
    const word = wordOf(node);
    const textStates = foundText();
    for (let k = end - word.length + 1; k <= end; k += 1) {
      if (k >= 0 && textStates[k] !== 'found') textStates[k] = 'match';
    }
    if (textState && i < n) textStates[i] = textState;
    return {
      phase: 'search',
      text: T,
      textStates,
      pattern: word,
      patternStates: patternStates ?? fill(word.length, 'match'),
      offset: end - word.length + 1,
      helper: {
        label: 'out',
        align: 'text',
        values: [...endsAt],
        states: helperStates,
      },
      pointers: i < n ? [{ id: 'i', row: 'text', index: i }] : [],
    };
  };

  push({
    strip: searchStrip({ node: 0, end: -1, i: 0 }),
    trie: trieOf({ nodeStates: { 0: 'current' } }),
    description: getAlgorithmDescription(ALGORITHM_STEPS.AC_SEARCH_START, {
      text,
    }),
    badges: searchBadges(),
  });

  let state = 0;
  for (let i = 0; i < n; i += 1) {
    const c = T[i];
    while (state && !goto[state].has(c)) {
      push({
        strip: searchStrip({
          node: state,
          end: i - 1,
          i,
          textState: 'mismatch',
        }),
        trie: trieOf({ nodeStates: pathStates(state) }),
        description: getAlgorithmDescription(ALGORITHM_STEPS.AC_NO_EDGE, {
          i,
          c,
          state: nameOf(state),
        }),
        badges: searchBadges(),
        soundEvent: SOUND_EVENT_KINDS.COMPARE,
      });
      const from = state;
      state = fail[state];
      push({
        strip: searchStrip({ node: state, end: i - 1, i }),
        trie: trieOf({
          nodeStates: { ...pathStates(state), [from]: 'dependency' },
          activeFail: from,
        }),
        description: getAlgorithmDescription(ALGORITHM_STEPS.AC_FOLLOW_FAIL, {
          from: nameOf(from),
          to: nameOf(state),
        }),
        badges: searchBadges(),
        soundEvent: SOUND_EVENT_KINDS.PATTERN_SHIFT,
      });
    }
    const next = goto[state].get(c);
    if (next === undefined) {
      push({
        strip: searchStrip({ node: 0, end: i - 1, i, textState: 'mismatch' }),
        trie: trieOf({ nodeStates: { 0: 'current' } }),
        description: getAlgorithmDescription(ALGORITHM_STEPS.AC_ROOT_SKIP, {
          i,
          c,
        }),
        badges: searchBadges(),
        soundEvent: SOUND_EVENT_KINDS.COMPARE,
      });
      continue;
    }
    const prev = state;
    state = next;
    const word = wordOf(state);
    push({
      strip: searchStrip({ node: state, end: i, i }),
      trie: trieOf({ nodeStates: pathStates(state) }),
      description: getAlgorithmDescription(ALGORITHM_STEPS.AC_GOTO, {
        i,
        c,
        from: nameOf(prev),
        state: word.join(''),
      }),
      badges: searchBadges(),
      soundEvent: SOUND_EVENT_KINDS.COMPARE,
    });
    for (const p of auto.out[state]) {
      const start = i - lengths[p] + 1;
      matches.push([start, p]);
      // Kept sorted as it grows, so the badge never reorders on the last step.
      matches.sort(byStartThenPattern);
      endsAt[i] = (endsAt[i] ?? 0) + 1;
      const helperStates = fill(n);
      helperStates[i] = 'updated';
      const viaLink = lengths[p] < word.length;
      const patternStates = word.map((_, k) =>
        k >= word.length - lengths[p] ? 'found' : 'match'
      );
      push({
        strip: searchStrip({
          node: state,
          end: i,
          i,
          patternStates,
          helperStates,
        }),
        trie: trieOf({
          nodeStates: { ...pathStates(state), [endNode[p]]: 'found' },
        }),
        description: getAlgorithmDescription(
          viaLink ? ALGORITHM_STEPS.AC_OUTPUT_LINK : ALGORITHM_STEPS.AC_FOUND,
          {
            pattern: patterns[p],
            p: p + 1,
            state: word.join(''),
            index: start,
            end: i,
          }
        ),
        badges: searchBadges(),
        soundEvent: SOUND_EVENT_KINDS.TARGET_FOUND,
      });
    }
  }

  steps.push({
    strip: {
      ...searchStrip({ node: 0, end: n - 1, i: n }),
      textStates: matches.length ? foundText() : fill(n, 'dim'),
    },
    trie: trieOf(),
    description: matches.length
      ? getAlgorithmDescription(ALGORITHM_STEPS.AC_DONE, {
          count: matches.length,
          matches: listText(matches.map(pairText)),
        })
      : getAlgorithmDescription(ALGORITHM_STEPS.AC_NOT_FOUND, {
          patterns: patternList,
        }),
    graphArtifacts: { badges: searchBadges() },
  });

  return steps;
}
