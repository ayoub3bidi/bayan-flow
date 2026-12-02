/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect } from 'vitest';
import {
  BIG_O_LESSON_ID,
  COMPLETABLE_NODES,
  LEARNING_UNITS,
  getNodeAppLink,
  isCompletableNodeId,
} from './learningPath';
import { CATEGORY_CONFIG } from '@/registry/categoryConfig';
import { isAlgorithmInRegistry } from '@/services/favoritesService';

const algorithmNodes = COMPLETABLE_NODES.filter(n => n.kind === 'algorithm');
const totalAlgorithms = Object.values(CATEGORY_CONFIG).reduce(
  (sum, cfg) => sum + cfg.algorithmKeys.length,
  0
);
const onPath = new Set(algorithmNodes.map(n => n.id));
const offPath = category =>
  CATEGORY_CONFIG[category].algorithmKeys.filter(
    key => !onPath.has(`${category}.${key}`)
  );

describe('learning path', () => {
  it('only references registered algorithms', () => {
    algorithmNodes.forEach(n => {
      expect(isAlgorithmInRegistry(n.category, n.algorithmKey)).toBe(true);
      expect(n.id).toBe(`${n.category}.${n.algorithmKey}`);
    });
  });

  it('has unique node ids that fit the learning_progress.node_id check', () => {
    const ids = LEARNING_UNITS.flatMap(u => u.nodes.map(n => n.id));
    expect(new Set(ids).size).toBe(ids.length);
    COMPLETABLE_NODES.forEach(n => {
      expect(n.id).toMatch(/^[a-z][A-Za-z]*\.[A-Za-z]+$/);
      expect(n.id.length).toBeLessThanOrEqual(64);
    });
  });

  it('covers 39 core algorithms plus the Big O lesson', () => {
    expect(algorithmNodes).toHaveLength(39);
    expect(COMPLETABLE_NODES).toHaveLength(40);
    expect(isCompletableNodeId(BIG_O_LESSON_ID)).toBe(true);
    expect(isCompletableNodeId('soon.dataStructures')).toBe(false);
  });

  it('accounts for every off-path algorithm in a unit "+N more" footer', () => {
    const moreCategories = LEARNING_UNITS.filter(u => u.moreCategory).map(
      u => u.moreCategory
    );
    expect(new Set(moreCategories).size).toBe(moreCategories.length);
    Object.keys(CATEGORY_CONFIG).forEach(category => {
      if (!moreCategories.includes(category)) {
        expect(offPath(category)).toEqual([]);
      }
    });
    const offPathTotal = moreCategories.reduce(
      (sum, c) => sum + offPath(c).length,
      0
    );
    expect(algorithmNodes.length + offPathTotal).toBe(totalAlgorithms);
  });

  it('builds a /app deep link', () => {
    expect(getNodeAppLink(algorithmNodes[0])).toBe(
      '/app?category=searching&algo=linearSearch'
    );
  });
});
