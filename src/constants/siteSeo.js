/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { CATEGORY_CONFIG } from '../registry/categoryConfig';

/** Canonical production origin for SEO and social meta tags. */
export const PRODUCTION_ORIGIN = 'https://bayanflow.com';

export const OG_IMAGE = {
  path: '/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Bayan Flow — interactive algorithm visualizer for sorting, pathfinding, searching, trees, graphs, dynamic programming, and string matching',
};

export const DEFAULT_SITE_TITLE =
  'Bayan Flow - Interactive Algorithm Visualizer';

export const DEFAULT_SITE_DESCRIPTION =
  'Learn 52 algorithms with interactive step-by-step visualizations — sorting, pathfinding, searching, tree traversal, graph, dynamic programming, and string matching. Free educational app.';

export const DEFAULT_OG_DESCRIPTION =
  'Interactive step-by-step visualizations for sorting, pathfinding, searching, tree traversal, graph, dynamic programming, and string matching algorithms — with Python examples and complexity analysis.';

const CATEGORY_DISPLAY_NAMES = {
  sorting: 'sorting',
  pathfinding: 'pathfinding',
  searching: 'searching',
  treeTraversal: 'tree traversal',
  graphAlgorithm: 'graph',
  dynamicProgramming: 'dynamic programming',
  stringAlgorithms: 'string matching',
};

/**
 * Computes the meta description dynamically from the algorithm registry.
 * The count and category list stay in sync automatically when algorithms
 * are added or removed — no manual edits needed.
 *
 * @returns {string}
 */
export function buildMetaDescription() {
  const total = Object.values(CATEGORY_CONFIG).reduce(
    (sum, cat) => sum + cat.algorithmKeys.length,
    0
  );
  const categories = Object.keys(CATEGORY_CONFIG)
    .map(key => CATEGORY_DISPLAY_NAMES[key] || key)
    .join(', ');
  return `Learn ${total} algorithms with interactive step-by-step visualizations — ${categories}. Free educational app.`;
}

/**
 * @param {string} pathname - React Router pathname (e.g. `/`, `/app`)
 * @returns {string}
 */
export function getCanonicalUrl(pathname) {
  if (!pathname || pathname === '/') {
    return `${PRODUCTION_ORIGIN}/`;
  }

  return `${PRODUCTION_ORIGIN}${pathname}`;
}

/**
 * Hostnames that should be indexed by search engines.
 * @param {string} hostname
 * @returns {boolean}
 */
export function isIndexableHostname(hostname) {
  if (!hostname) return false;

  return hostname === 'bayanflow.com' || hostname === 'www.bayanflow.com';
}

/**
 * Hostnames that should never be indexed (dev, previews, local).
 * @param {string} hostname
 * @returns {boolean}
 */
export function isNoIndexHostname(hostname) {
  if (!hostname) return true;

  if (isIndexableHostname(hostname)) {
    return false;
  }

  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return true;
  }

  return hostname === 'dev.bayanflow.com' || hostname.endsWith('.workers.dev');
}
