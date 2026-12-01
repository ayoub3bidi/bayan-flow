/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, expect, it } from 'vitest';
import {
  generateRandomSearchTree,
  layoutTree,
} from './graphSearchGenerators.js';

describe('layoutTree', () => {
  it('centres parents over their children, one layer per depth', () => {
    const nodes = layoutTree({ r: ['a', 'b', 'c'], a: ['d'] }, 'r', [
      'r',
      'a',
      'b',
      'c',
      'd',
    ]);
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));

    expect(nodes.map(n => n.id)).toEqual(['r', 'a', 'b', 'c', 'd']);
    expect(byId.r.x).toBeCloseTo((byId.a.x + byId.c.x) / 2);
    expect(byId.a.x).toBeLessThan(byId.b.x);
    expect(byId.b.x).toBeLessThan(byId.c.x);
    expect(byId.d.x).toBeCloseTo(byId.a.x);
    expect(byId.a.y).toBe(byId.b.y);
    expect(byId.d.y).toBeGreaterThan(byId.a.y);
    for (const n of nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x).toBeLessThanOrEqual(1);
    }
  });

  it('handles a lone root', () => {
    expect(layoutTree({}, 'r', ['r'])).toEqual([
      { id: 'r', x: 0, y: 0.5, label: 'r' },
    ]);
  });

  it('is what generateRandomSearchTree uses for its nodes', () => {
    let seed = 7;
    const rng = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const tree = generateRandomSearchTree({ nodeCount: 9, rng });
    expect(tree.nodes).toEqual(
      layoutTree(
        tree.children,
        tree.rootId,
        tree.nodes.map(n => n.id)
      )
    );
  });
});
