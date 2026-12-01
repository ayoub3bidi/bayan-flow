/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  AC_ROOT_LABEL,
  ahoCorasick,
  ahoCorasickPure,
  buildAutomatonPure,
} from './ahoCorasick.js';
import {
  AHO_CORASICK_SIZES,
  generateAhoCorasickInput,
} from './generateStringInput.js';
import {
  SOUND_EVENT_KINDS,
  getSoundEventsForStep,
} from '../../utils/soundEvents.js';
import { ALGORITHM_TYPES } from '../../constants/index.js';

function naive(text, patterns) {
  const out = [];
  patterns.forEach((pattern, p) => {
    if (!pattern.length) return;
    for (let i = 0; i + pattern.length <= text.length; i += 1) {
      if (text.slice(i, i + pattern.length) === pattern) out.push([i, p]);
    }
  });
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function makeRng(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const keyOf = step => step.description.key.replace('algorithmSteps.', '');
const soundOf = (steps, index) =>
  getSoundEventsForStep({
    algorithmType: ALGORITHM_TYPES.STRING_ALGORITHMS,
    algorithmKey: 'ahoCorasick',
    step: steps[index],
    stepIndex: index,
    totalSteps: steps.length,
  }).map(event => event.kind);

describe('buildAutomatonPure', () => {
  it('builds the classic he/she/his/hers automaton', () => {
    const { goto, fail, out, char, depth } = buildAutomatonPure([
      'he',
      'she',
      'his',
      'hers',
    ]);
    const nodeOf = word => [...word].reduce((node, c) => goto[node].get(c), 0);
    expect(goto).toHaveLength(10);
    expect(fail[nodeOf('sh')]).toBe(nodeOf('h'));
    expect(fail[nodeOf('she')]).toBe(nodeOf('he'));
    expect(fail[nodeOf('his')]).toBe(nodeOf('s'));
    expect(fail[nodeOf('hers')]).toBe(nodeOf('s'));
    expect(out[nodeOf('she')]).toEqual([1, 0]);
    expect(char[nodeOf('he')]).toBe('e');
    expect(depth[nodeOf('hers')]).toBe(4);
  });
});

describe('ahoCorasickPure', () => {
  it('reports every pattern, overlaps and nested ones included', () => {
    expect(ahoCorasickPure('ushers', ['he', 'she', 'his', 'hers'])).toEqual([
      [1, 1],
      [2, 0],
      [2, 3],
    ]);
    expect(ahoCorasickPure('AAAA', ['AA', 'A'])).toEqual([
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 0],
      [2, 1],
      [3, 1],
    ]);
  });

  it('handles no match, empty and too-long patterns', () => {
    expect(ahoCorasickPure('ABCABC', ['CBA', 'BB'])).toEqual([]);
    expect(ahoCorasickPure('AB', ['', 'ABC'])).toEqual([]);
    expect(ahoCorasickPure('', ['A'])).toEqual([]);
    expect(ahoCorasickPure('ABAB', ['AB', 'AB'])).toEqual([
      [0, 0],
      [0, 1],
      [2, 0],
      [2, 1],
    ]);
  });

  it('agrees with a naive scan on 300 random inputs', () => {
    const rng = makeRng(11);
    const pick = length =>
      Array.from({ length }, () => 'ABC'[Math.floor(rng() * 3)]).join('');
    for (let run = 0; run < 300; run += 1) {
      const text = pick(Math.floor(rng() * 24));
      const patterns = Array.from({ length: 1 + Math.floor(rng() * 4) }, () =>
        pick(1 + Math.floor(rng() * 4))
      );
      expect(ahoCorasickPure(text, patterns)).toEqual(naive(text, patterns));
    }
  });
});

describe('generateAhoCorasickInput', () => {
  it.each(Object.entries(AHO_CORASICK_SIZES))(
    '%s: distinct patterns, each planted, deterministic for an rng',
    (_, sizes) => {
      for (let seed = 1; seed <= 40; seed += 1) {
        const input = generateAhoCorasickInput(sizes, makeRng(seed));
        expect(input.text).toHaveLength(sizes.textLength);
        expect(input.text).toMatch(/^[ABC]+$/);
        expect(new Set(input.patterns).size).toBe(sizes.patternCount);
        for (const pattern of input.patterns) {
          expect(pattern.length).toBeGreaterThanOrEqual(sizes.minLength);
          expect(pattern.length).toBeLessThanOrEqual(sizes.maxLength);
          expect(input.text).toContain(pattern);
        }
        expect(generateAhoCorasickInput(sizes, makeRng(seed))).toEqual(input);
      }
    }
  );

  it('usually yields a failure link that is not the root', () => {
    let nonRoot = 0;
    for (let seed = 1; seed <= 40; seed += 1) {
      const { patterns } = generateAhoCorasickInput(
        AHO_CORASICK_SIZES.medium,
        makeRng(seed)
      );
      if (buildAutomatonPure(patterns).fail.some(f => f > 0)) nonRoot += 1;
    }
    expect(nonRoot).toBeGreaterThan(30);
  });
});

describe('ahoCorasick steps', () => {
  const input = { text: 'USHERS', patterns: ['HE', 'SHE', 'HIS', 'HERS'] };
  const steps = ahoCorasick(input);
  const phases = steps.map(step => step.strip.phase);

  it('runs build, failure links, then search, in order', () => {
    const firstFail = phases.indexOf('fail');
    const firstSearch = phases.indexOf('search');
    expect(phases[0]).toBe('build');
    expect(firstFail).toBeGreaterThan(0);
    expect(firstSearch).toBeGreaterThan(firstFail);
    expect(phases.slice(firstSearch).every(p => p === 'search')).toBe(true);
    expect(phases.slice(firstFail, firstSearch).every(p => p === 'fail')).toBe(
      true
    );
  });

  it('carries a trie on every step and grows it during the build', () => {
    for (const step of steps) expect(step.trie.nodes.length).toBeGreaterThan(0);
    expect(steps[0].trie.nodes).toHaveLength(1);
    expect(steps[0].trie.nodes[0].label).toBe(AC_ROOT_LABEL);
    const last = steps[steps.length - 1].trie;
    expect(last.nodes).toHaveLength(10);
    expect(last.nodes.filter(node => node.terminal)).toHaveLength(4);
    expect(last.edges.filter(edge => edge.kind === 'child')).toHaveLength(9);
    expect(last.edges.filter(edge => edge.kind === 'fail')).toHaveLength(9);
    // Positions never move between steps.
    const x = steps[0].trie.nodes[0].x;
    expect(steps.every(step => step.trie.nodes[0].x === x)).toBe(true);
  });

  it('reports the matches, including one reached through an output link', () => {
    const final = steps[steps.length - 1];
    expect(keyOf(final)).toBe('acDone');
    expect(final.description.params.matches).toBe(
      '[(1, P2), (2, P1), (2, P4)]'
    );
    const keys = steps.map(keyOf);
    expect(keys).toContain('acOutputLink');
    expect(
      keys.filter(k => k === 'acFound' || k === 'acOutputLink')
    ).toHaveLength(3);
    expect(final.strip.textStates).toEqual([
      'default',
      'found',
      'found',
      'found',
      'found',
      'found',
    ]);
  });

  it('slides the pattern row right when it follows a failure link', () => {
    const index = steps.findIndex(step => keyOf(step) === 'acFollowFail');
    expect(index).toBeGreaterThan(0);
    const before = steps[index - 1].strip;
    const after = steps[index].strip;
    expect(after.pattern.length).toBeLessThan(before.pattern.length);
    expect(after.offset).toBeGreaterThan(before.offset);
    expect(
      steps[index].trie.edges.some(
        edge => edge.kind === 'fail' && edge.state === 'active'
      )
    ).toBe(true);
    expect(soundOf(steps, index)).toEqual([SOUND_EVENT_KINDS.PATTERN_SHIFT]);
  });

  it('maps found steps and the ending to sounds', () => {
    const found = steps.findIndex(step => keyOf(step) === 'acFound');
    expect(soundOf(steps, found)).toEqual([SOUND_EVENT_KINDS.TARGET_FOUND]);
    expect(soundOf(steps, steps.length - 1)).toEqual([
      SOUND_EVENT_KINDS.COMPLETE,
    ]);
    const none = ahoCorasick({ text: 'AAAA', patterns: ['B', 'CB'] });
    expect(keyOf(none[none.length - 1])).toBe('acNotFound');
    expect(soundOf(none, none.length - 1)).toEqual([
      SOUND_EVENT_KINDS.NO_RESULT,
    ]);
  });

  it('keeps the matches badge sorted on every step, so it never reorders', () => {
    // "BA" is found before "BAA", but both start at 0: P1 must stay first.
    const run = ahoCorasick({ text: 'BAA', patterns: ['BAA', 'BA'] });
    const badges = run
      .map(step => step.graphArtifacts.badges.find(b => b.id === 'matches'))
      .filter(Boolean);
    for (const badge of badges) {
      const pairs = [...badge.text.matchAll(/\((\d+), P(\d+)\)/g)].map(m => [
        Number(m[1]),
        Number(m[2]),
      ]);
      const sorted = [...pairs].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      expect(pairs).toEqual(sorted);
      expect(badge.compactText).toBe(`len(matches) = ${pairs.length}`);
    }
    expect(badges.at(-2).text).toBe('matches = [(0, P1), (0, P2)]');
    expect(badges.at(-1).text).toBe(badges.at(-2).text);
  });

  it('final matches equal the pure result on generated inputs', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const generated = generateAhoCorasickInput(
        AHO_CORASICK_SIZES.large,
        makeRng(seed)
      );
      const run = ahoCorasick(generated);
      const expected = ahoCorasickPure(generated.text, generated.patterns);
      const text = `[${expected.map(([s, p]) => `(${s}, P${p + 1})`).join(', ')}]`;
      expect(run[run.length - 1].description.params.matches).toBe(text);
    }
  });
});
