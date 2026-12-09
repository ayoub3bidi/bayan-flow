/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect } from 'vitest';
import { CATEGORY_CONFIG } from './categoryConfig';
import { CATEGORY_META } from './categoryMeta';
import { ALGORITHM_TYPES } from '../constants';

describe('CATEGORY_CONFIG', () => {
  it('has an entry for every ALGORITHM_TYPE', () => {
    Object.values(ALGORITHM_TYPES).forEach(type => {
      expect(
        CATEGORY_CONFIG[type],
        `Missing CATEGORY_CONFIG entry for type "${type}"`
      ).toBeDefined();
    });
  });

  describe('each entry', () => {
    Object.values(ALGORITHM_TYPES).forEach(type => {
      describe(`"${type}"`, () => {
        it('has a non-empty defaultAlgorithm string', () => {
          expect(typeof CATEGORY_CONFIG[type].defaultAlgorithm).toBe('string');
          expect(CATEGORY_CONFIG[type].defaultAlgorithm.length).toBeGreaterThan(
            0
          );
        });

        it('has a non-empty i18nPrefix string', () => {
          expect(typeof CATEGORY_CONFIG[type].i18nPrefix).toBe('string');
          expect(CATEGORY_CONFIG[type].i18nPrefix.length).toBeGreaterThan(0);
        });

        it('getAlgorithmFn returns a function for the defaultAlgorithm', () => {
          const { getAlgorithmFn, defaultAlgorithm } = CATEGORY_CONFIG[type];
          const fn = getAlgorithmFn(defaultAlgorithm);
          expect(typeof fn).toBe('function');
        });

        it('getAlgorithmFn returns undefined for an unknown key', () => {
          const fn = CATEGORY_CONFIG[type].getAlgorithmFn('__nonexistent__');
          expect(fn).toBeUndefined();
        });

        it('generateData returns a non-null value', () => {
          const data = CATEGORY_CONFIG[type].generateData();
          expect(data).not.toBeNull();
          expect(data).not.toBeUndefined();
        });

        it('generateData accepts a custom size', () => {
          const data = CATEGORY_CONFIG[type].generateData(5);
          expect(data).toBeDefined();
        });

        it('has a supported sizeBinding', () => {
          expect(['array', 'grid', 'tree', 'graph', 'dp', 'string']).toContain(
            CATEGORY_CONFIG[type].sizeBinding
          );
        });

        it('has complexityDataset registered in COMPLEXITY_DATASETS', () => {
          expect([
            'sorting',
            'pathfinding',
            'searching',
            'treeTraversal',
            'graphAlgorithm',
            'dynamicProgramming',
            'stringAlgorithms',
          ]).toContain(CATEGORY_CONFIG[type].complexityDataset);
        });
      });
    });
  });
});

describe('CATEGORY_META', () => {
  it('covers exactly the CATEGORY_CONFIG categories', () => {
    expect(Object.keys(CATEGORY_META)).toEqual(Object.keys(CATEGORY_CONFIG));
  });

  // Landing, SEO and counts read CATEGORY_META; it must never drift from the runtime config.
  Object.keys(CATEGORY_META).forEach(type => {
    it(`"${type}" matches CATEGORY_CONFIG field for field`, () => {
      Object.entries(CATEGORY_META[type]).forEach(([field, value]) => {
        expect(CATEGORY_CONFIG[type][field], `${type}.${field}`).toEqual(value);
      });
    });
  });
});
