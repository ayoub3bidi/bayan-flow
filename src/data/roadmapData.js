/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/**
 * Roadmap Data
 *
 * Each checkpoint represents a release/phase in the project journey.
 *
 * Fields:
 * - id: Unique identifier
 * - version: Semver of the release (drives the growth chart and anchors)
 * - algorithmCount: Algorithms in the library once shipped (null if unknown yet)
 * - categoriesAdded: ALGORITHM_TYPES keys introduced by the release
 * - date: Release date or expected date
 * - title: Checkpoint title
 * - highlights: Bullet points summarizing what was/will be accomplished
 * - videoUrl: (Optional) YouTube embed URL for release video
 * - articleUrl: (Optional) Link to the release DevLog article
 * - status: 'completed' | 'in-progress' | 'planned'
 */

export const roadmapData = [
  {
    id: 1,
    version: '0.1.0',
    algorithmCount: 6,
    categoriesAdded: ['sorting', 'pathfinding'],
    date: 'November 2025',
    title: 'Initial Release (0.1.0)',
    highlights: [
      'Core sorting algorithms: Bubble, Quick, Merge',
      'Pathfinding algorithms: BFS, Dijkstra, A*',
      'Manual stepping and autoplay modes',
    ],
    videoUrl: 'https://www.youtube.com/embed/WcE3O2x77lU',
    articleUrl:
      'https://dev.to/ayoub3bidi/i-built-an-app-that-makes-learning-algorithms-way-easier-nce',
    status: 'completed',
  },
  {
    id: 2,
    version: '0.2.0',
    algorithmCount: 6,
    categoriesAdded: [],
    date: 'December 2025',
    title: 'UX, Accessibility & Localization (0.2.0)',
    highlights: [
      'Fullscreen mode',
      'Localization: English / Français / العربية (RTL)',
      'Experimental audio cues',
      'New landing page with product and feature storytelling',
      'Responsive layout and accessibility improvements',
    ],
    videoUrl: 'https://www.youtube.com/embed/8t4vh3ovldo',
    articleUrl:
      'https://dev.to/ayoub3bidi/bayan-flow-020-finishing-the-foundations-i18n-rtl-tests-and-small-ux-wins-4lb7',
    status: 'completed',
  },
  {
    id: 3,
    version: '0.3.0',
    algorithmCount: 23,
    categoriesAdded: [],
    date: 'March 2026',
    title: 'Algorithm Library Expansion (0.3.0)',
    highlights: [
      'Expanded the library from 6 to 23 algorithms: 14 sorting and 9 pathfinding',
      'Categorized algorithm dropdown for easy discovery',
    ],
    videoUrl: 'https://www.youtube.com/embed/hqxLovhkhrU',
    articleUrl:
      'https://dev.to/ayoub3bidi/bayan-flow-030-from-6-to-20-algorithms-df0',
    status: 'completed',
  },
  {
    id: 4,
    version: '0.4.0',
    algorithmCount: 32,
    categoriesAdded: ['searching'],
    date: 'April 2026',
    title: 'Searching & Educational Tooling (0.4.0)',
    highlights: [
      'New Searching category with 9 algorithms across sorted-array and graph substrates',
      'Insight panel with algorithm history and complexity facts',
      'Interactive Python code panel with LeetCode-style test cases',
      'In-browser video export (horizontal and vertical) powered by Remotion',
    ],
    videoUrl: 'https://www.youtube.com/embed/uL3G3nvjGh4',
    articleUrl:
      'https://dev.to/ayoub3bidi/bayan-flow-040-from-algorithm-visualization-to-real-understanding-3oj3',
    status: 'completed',
  },
  {
    id: 5,
    version: '0.5.0',
    algorithmCount: 45,
    categoriesAdded: ['treeTraversal', 'graphAlgorithm'],
    date: 'September 2026',
    title: 'Tree Traversals & Graph Algorithms (0.5.0)',
    highlights: [
      'Two new categories: Tree Traversals (6) and Graph Algorithms (7), bringing the library to 45 algorithms, with preset graph scenarios and node-link/matrix visualizers',
      'Google sign-in with a tiered access model (explore 18 algorithms anonymously or sign in to unlock all 45)',
      'Profile settings with favorites and auto-saved per-algorithm study notes',
      'Pseudocode tab with syntax highlighting plus ascending/descending sort-order toggle',
      'Pro Plan waitlist, Privacy Policy & Terms of Use, and GDPR cookie consent',
    ],
    videoUrl: 'https://www.youtube.com/embed/CkRRPMIE9_g',
    articleUrl:
      'https://dev.to/ayoub3bidi/bayan-flow-050-tree-traversals-graph-algorithms-and-turning-a-visualizer-into-a-platform-22c3',
    status: 'completed',
  },
  {
    id: 6,
    version: '0.6.0',
    algorithmCount: 56,
    categoriesAdded: ['dynamicProgramming', 'stringAlgorithms'],
    date: 'December 2026',
    title: 'Blocks, Learning Path, DP & Strings (0.6.0)',
    highlights: [
      'Two new categories: Dynamic Programming (6) and String Algorithms (5), bringing the library to 56 algorithms, with DP tables plus character-strip and trie renderers',
      'Blocks tab: build every one of the 56 algorithms from drag-and-drop blocks and watch your own program run step by step',
      'Guided learning path at /learn: 39 core algorithms and a Big O lesson, with progress saved to your account',
      'Ideas board: suggest and vote on what Bayan Flow builds next',
      'Try before signing in: 12 fully interactive runs across 21 algorithms, no account needed',
      'Bar view with smooth swaps for sorting and searching, plus playback controls moved into the control bar',
      'Sharper video export: an opening hook card, live operation counters and a closing card with a short link back to Bayan Flow, with sound always included, plus faster page loads',
    ],
    videoUrl: 'https://www.youtube.com/embed/_IlTDI7T268',
    articleUrl:
      'https://dev.to/ayoub3bidi/bayan-flow-060-stop-watching-algorithms-start-building-them-3lfm',
    status: 'completed',
  },
  {
    id: 7,
    version: '0.7.0',
    algorithmCount: null,
    categoriesAdded: [],
    date: 'No date yet',
    title: 'Pro Plan (0.7.0)',
    highlights: [
      'Work on Pro starts once more than 50 people join the waitlist. Join it to bring these features closer',
      'Custom algorithm inputs: bring your own arrays, graphs, trees, and grids into guided visualizations',
      'Side-by-side comparison mode: run two algorithms against the same scenario and inspect each decision',
      'Unlimited video export with watermark control (or customize it to your own branding)',
      'Presentation mode with a focused teaching view and larger visual states',
      'Custom quiz & exam generator, exportable as PDF',
      'Supercharged study notes with runnable code snippets and cross-algorithm search',
      'Embeddable widget to drop a live visualizer into your own course site, slides, or blog',
    ],
    videoUrl: '',
    articleUrl: '',
    status: 'planned',
  },
];

/** DOM id of a release card, so the growth chart can scroll to it. */
export const releaseAnchorId = version =>
  `release-v${version.replaceAll('.', '-')}`;
