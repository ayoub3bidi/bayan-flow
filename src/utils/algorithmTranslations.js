/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/**
 * A step message: an i18n key plus its params, translated only when shown
 * (resolveStepDescription), so the text follows the current language.
 * @typedef {{ key: string, params: Object }} StepText
 */

/**
 * @param {string} key - Full i18n key
 * @param {Object} [params] - Interpolation params (may hold other StepTexts)
 * @returns {StepText}
 */
export function describeText(key, params = {}) {
  return { key, params };
}

/**
 * Step description for an `algorithmSteps.*` key.
 * @param {string} key - Key under algorithmSteps
 * @param {Object} [options] - Interpolation params
 * @returns {StepText}
 */
export function getAlgorithmDescription(key, options = {}) {
  return describeText(`algorithmSteps.${key}`, options);
}

/**
 * Common algorithm step descriptions with interpolation support
 */
export const ALGORITHM_STEPS = {
  // Common
  STARTING: 'starting',
  COMPLETED: 'completed',
  COMPARING: 'comparing',
  SWAPPING: 'swapping',

  // Bubble Sort
  BUBBLE_PASS_COMPLETE: 'bubblePassComplete',
  BUBBLE_EARLY_TERMINATION: 'bubbleEarlyTermination',

  // Block programs (Blocks tab)
  BLOCKS_READ: 'blocksRead',
  BLOCKS_WRITE: 'blocksWrite',
  BLOCKS_SHUFFLE: 'blocksShuffle',
  BLOCKS_CHECK: 'blocksCheck',
  BLOCKS_NOT_SORTED: 'blocksNotSorted',
  BLOCKS_VALUES_CHANGED: 'blocksValuesChanged',
  BLOCKS_NOT_FOUND: 'blocksNotFound',
  BLOCKS_WRONG_INDEX: 'blocksWrongIndex',
  BLOCKS_OPEN: 'blocksOpen',
  BLOCKS_NO_PATH: 'blocksNoPath',
  BLOCKS_INVALID_PATH: 'blocksInvalidPath',
  BLOCKS_PATH_LONGER: 'blocksPathLonger',
  BLOCKS_TREE_PUSH: 'blocksTreePush',
  BLOCKS_TREE_POP: 'blocksTreePop',
  BLOCKS_TREE_COMPLETE: 'blocksTreeComplete',
  BLOCKS_TREE_WRONG_ORDER: 'blocksTreeWrongOrder',
  BLOCKS_TREE_THREADS_LEFT: 'blocksTreeThreadsLeft',
  BLOCKS_GRAPH_EDGE: 'blocksGraphEdge',
  BLOCKS_GRAPH_PUSH: 'blocksGraphPush',
  BLOCKS_GRAPH_POP: 'blocksGraphPop',
  BLOCKS_GRAPH_MARK: 'blocksGraphMark',
  BLOCKS_GRAPH_OUTPUT: 'blocksGraphOutput',
  BLOCKS_GRAPH_COMPONENT: 'blocksGraphComponent',
  BLOCKS_GRAPH_COMPLETE: 'blocksGraphComplete',
  BLOCKS_GRAPH_NO_ORDER: 'blocksGraphNoOrder',
  BLOCKS_GRAPH_WRONG: 'blocksGraphWrong',
  BLOCKS_DP_READ: 'blocksDpRead',
  BLOCKS_DP_WRITE: 'blocksDpWrite',
  BLOCKS_STRING_MATCH: 'blocksStringMatch',
  BLOCKS_STRING_MISMATCH: 'blocksStringMismatch',
  BLOCKS_STRING_LPS_READ: 'blocksStringLpsRead',
  BLOCKS_STRING_LPS_WRITE: 'blocksStringLpsWrite',
  BLOCKS_STRING_HASH_WRITE: 'blocksStringHashWrite',
  BLOCKS_STRING_LAST_READ: 'blocksStringLastRead',
  BLOCKS_STRING_Z_READ: 'blocksStringZRead',
  BLOCKS_STRING_Z_WRITE: 'blocksStringZWrite',
  BLOCKS_STRING_AC_NODE: 'blocksStringAcNode',
  BLOCKS_STRING_AC_FAIL_READ: 'blocksStringAcFailRead',
  BLOCKS_STRING_AC_TEXT_READ: 'blocksStringAcTextRead',
  BLOCKS_STRING_AC_STATE: 'blocksStringAcState',
  BLOCKS_GRAPH_NO_RETURN: 'blocksGraphNoReturn',
  BLOCKS_GRAPH_PATH_LONGER: 'blocksGraphPathLonger',
  BLOCKS_MATRIX_WRITE: 'blocksMatrixWrite',

  // Quick Sort
  PIVOT_SELECTED: 'pivotSelected',
  PIVOT_PLACED: 'pivotPlaced',

  // Merge Sort
  DIVIDING: 'dividing',
  MERGING: 'merging',
  PLACED: 'placed',
  PLACED_REMAINING: 'placedRemaining',
  MERGED_SECTION: 'mergedSection',

  // Selection Sort
  SELECTION_FINDING_MIN: 'selectionFindingMin',
  SELECTION_NEW_MIN: 'selectionNewMin',
  SELECTION_PLACED: 'selectionPlaced',

  // Insertion Sort
  INSERTION_KEY: 'insertionKey',
  INSERTION_SHIFT: 'insertionShift',
  INSERTION_PLACED: 'insertionPlaced',
  INSERTION_PASS_COMPLETE: 'insertionPassComplete',

  // Heap Sort
  HEAP_HEAPIFY: 'heapHeapify',
  HEAP_EXTRACT_MAX: 'heapExtractMax',
  HEAP_PLACED: 'heapPlaced',

  // Shell Sort
  SHELL_GAP: 'shellGap',
  SHELL_SELECTING: 'shellSelecting',
  SHELL_COMPARING: 'shellComparing',
  SHELL_SHIFTING: 'shellShifting',
  SHELL_PLACED: 'shellPlaced',
  SHELL_GAP_COMPLETE: 'shellGapComplete',

  // Comb Sort
  COMB_GAP: 'combGap',
  COMB_GAP_COMPLETE: 'combGapComplete',

  // Tim Sort
  TIM_RUN_DETECTED: 'timRunDetected',
  TIM_RUN_SORTED: 'timRunSorted',
  TIM_MERGING_RUNS: 'timMergingRuns',

  // Searching
  SEARCH_LINEAR_START: 'searchLinearStart',
  SEARCH_LINEAR_CHECK: 'searchLinearCheck',
  SEARCH_LINEAR_FOUND: 'searchLinearFound',
  SEARCH_LINEAR_NOT_FOUND: 'searchLinearNotFound',

  SEARCH_BINARY_START: 'searchBinaryStart',
  SEARCH_BINARY_CHECK: 'searchBinaryCheck',
  SEARCH_BINARY_FOUND: 'searchBinaryFound',
  SEARCH_BINARY_NOT_FOUND: 'searchBinaryNotFound',

  SEARCH_TERNARY_START: 'searchTernaryStart',
  SEARCH_TERNARY_CHECK: 'searchTernaryCheck',
  SEARCH_TERNARY_FOUND: 'searchTernaryFound',
  SEARCH_TERNARY_NOT_FOUND: 'searchTernaryNotFound',

  SEARCH_JUMP_START: 'searchJumpStart',
  SEARCH_JUMP_BLOCK_CHECK: 'searchJumpBlockCheck',
  SEARCH_JUMP_LINEAR_CHECK: 'searchJumpLinearCheck',
  SEARCH_JUMP_FOUND: 'searchJumpFound',
  SEARCH_JUMP_NOT_FOUND: 'searchJumpNotFound',

  SEARCH_INTERPOLATION_START: 'searchInterpolationStart',
  SEARCH_INTERPOLATION_PROBE: 'searchInterpolationProbe',
  SEARCH_INTERPOLATION_FOUND: 'searchInterpolationFound',
  SEARCH_INTERPOLATION_NOT_FOUND: 'searchInterpolationNotFound',

  SEARCH_EXPONENTIAL_START: 'searchExponentialStart',
  SEARCH_EXPONENTIAL_CHECK_FIRST: 'searchExponentialCheckFirst',
  SEARCH_EXPONENTIAL_DOUBLED_PROBE: 'searchExponentialDoubledProbe',
  SEARCH_EXPONENTIAL_RANGE_LOCKED: 'searchExponentialRangeLocked',
  SEARCH_EXPONENTIAL_BINARY_CHECK: 'searchExponentialBinaryCheck',
  SEARCH_EXPONENTIAL_FOUND: 'searchExponentialFound',
  SEARCH_EXPONENTIAL_NOT_FOUND: 'searchExponentialNotFound',

  SEARCH_FIBONACCI_START: 'searchFibonacciStart',
  SEARCH_FIBONACCI_PROBE: 'searchFibonacciProbe',
  SEARCH_FIBONACCI_FOUND: 'searchFibonacciFound',
  SEARCH_FIBONACCI_NOT_FOUND: 'searchFibonacciNotFound',

  // Graph-based searching (DFS stack / BFS queue)
  DFS_STACK_PUSH: 'dfsStackPush',
  DFS_GRAPH_VISITING: 'dfsGraphVisiting',
  BFS_GRAPH_DEQUEUE: 'bfsGraphDequeue',
  BFS_GRAPH_ENQUEUE: 'bfsGraphEnqueue',

  // Tree traversals (inorder)
  INORDER_START: 'inorderStart',
  INORDER_VISITING: 'inorderVisiting',
  INORDER_VISITED: 'inorderVisited',
  INORDER_COMPLETE: 'inorderComplete',
  INORDER_EMPTY: 'inorderEmpty',

  LEVEL_ORDER_START: 'levelOrderStart',
  LEVEL_ORDER_VISITING: 'levelOrderVisiting',
  LEVEL_ORDER_VISITED: 'levelOrderVisited',
  LEVEL_ORDER_COMPLETE: 'levelOrderComplete',
  LEVEL_ORDER_EMPTY: 'levelOrderEmpty',

  ZIGZAG_LEVEL_START: 'zigzagLevelStart',
  ZIGZAG_LEVEL_VISITING: 'zigzagLevelVisiting',
  ZIGZAG_LEVEL_VISITED: 'zigzagLevelVisited',
  ZIGZAG_LEVEL_COMPLETE: 'zigzagLevelComplete',
  ZIGZAG_LEVEL_EMPTY: 'zigzagLevelEmpty',

  PREORDER_START: 'preorderStart',
  PREORDER_VISITING: 'preorderVisiting',
  PREORDER_VISITED: 'preorderVisited',
  PREORDER_COMPLETE: 'preorderComplete',
  PREORDER_EMPTY: 'preorderEmpty',

  POSTORDER_START: 'postorderStart',
  POSTORDER_VISITING: 'postorderVisiting',
  POSTORDER_VISITED: 'postorderVisited',
  POSTORDER_COMPLETE: 'postorderComplete',
  POSTORDER_EMPTY: 'postorderEmpty',

  MORRIS_START: 'morrisStart',
  MORRIS_THREADING: 'morrisThreading',
  MORRIS_UNTHREADING: 'morrisUnthreading',
  MORRIS_VISITING: 'morrisVisiting',
  MORRIS_VISITED: 'morrisVisited',
  MORRIS_COMPLETE: 'morrisComplete',
  MORRIS_EMPTY: 'morrisEmpty',

  // Graph algorithms
  TOPOLOGICAL_START: 'topologicalStart',
  TOPOLOGICAL_ENTER: 'topologicalEnter',
  TOPOLOGICAL_EXPLORE_EDGE: 'topologicalExploreEdge',
  TOPOLOGICAL_COMPLETE_NODE: 'topologicalCompleteNode',
  TOPOLOGICAL_CYCLE: 'topologicalCycle',
  TOPOLOGICAL_FINISH: 'topologicalFinish',
  KAHN_START: 'kahnStart',
  KAHN_DEQUEUE: 'kahnDequeue',
  KAHN_RELAX_EDGE: 'kahnRelaxEdge',
  KAHN_ENQUEUE: 'kahnEnqueue',
  KAHN_CYCLE: 'kahnCycle',
  KAHN_FINISH: 'kahnFinish',
  KRUSKAL_START: 'kruskalStart',
  KRUSKAL_SELECT_EDGE: 'kruskalSelectEdge',
  KRUSKAL_REJECT_EDGE: 'kruskalRejectEdge',
  KRUSKAL_FINISH: 'kruskalFinish',
  PRIM_START: 'primStart',
  PRIM_FRONTIER: 'primFrontier',
  PRIM_SELECT_EDGE: 'primSelectEdge',
  PRIM_FINISH: 'primFinish',
  TARJAN_START: 'tarjanStart',
  TARJAN_VISIT: 'tarjanVisit',
  TARJAN_EXPLORE_EDGE: 'tarjanExploreEdge',
  TARJAN_LOW_LINK_UPDATE: 'tarjanLowLinkUpdate',
  TARJAN_BACK_EDGE: 'tarjanBackEdge',
  TARJAN_SCC_FOUND: 'tarjanSccFound',
  TARJAN_FINISH: 'tarjanFinish',
  KOSARAJU_START: 'kosarajuStart',
  KOSARAJU_VISIT: 'kosarajuVisit',
  KOSARAJU_FINISH_ORDER: 'kosarajuFinishOrder',
  KOSARAJU_TRANSPOSE: 'kosarajuTranspose',
  KOSARAJU_COLLECT_SCC: 'kosarajuCollectScc',
  KOSARAJU_FINISH: 'kosarajuFinish',
  FLOYD_WARSHALL_START: 'floydWarshallStart',
  FLOYD_WARSHALL_INTERMEDIATE: 'floydWarshallIntermediate',
  FLOYD_WARSHALL_UPDATE: 'floydWarshallUpdate',
  FLOYD_WARSHALL_NEGATIVE_CYCLE: 'floydWarshallNegativeCycle',
  FLOYD_WARSHALL_FINISH: 'floydWarshallFinish',

  // Dynamic programming
  FIBONACCI_START: 'fibonacciStart',
  FIBONACCI_BASE: 'fibonacciBase',
  FIBONACCI_READ: 'fibonacciRead',
  FIBONACCI_WRITE: 'fibonacciWrite',
  FIBONACCI_DONE: 'fibonacciDone',
  COIN_CHANGE_START: 'coinChangeStart',
  COIN_CHANGE_BASE: 'coinChangeBase',
  COIN_CHANGE_READ: 'coinChangeRead',
  COIN_CHANGE_WRITE: 'coinChangeWrite',
  COIN_CHANGE_UNREACHABLE: 'coinChangeUnreachable',
  COIN_CHANGE_DONE: 'coinChangeDone',
  COIN_CHANGE_IMPOSSIBLE: 'coinChangeImpossible',
  LCS_START: 'lcsStart',
  LCS_BASE: 'lcsBase',
  LCS_READ_MATCH: 'lcsReadMatch',
  LCS_READ_SKIP: 'lcsReadSkip',
  LCS_WRITE: 'lcsWrite',
  LCS_BACKTRACK_MATCH: 'lcsBacktrackMatch',
  LCS_BACKTRACK_MOVE: 'lcsBacktrackMove',
  LCS_DONE: 'lcsDone',
  EDIT_DISTANCE_START: 'editDistanceStart',
  EDIT_DISTANCE_BASE: 'editDistanceBase',
  EDIT_DISTANCE_READ_MATCH: 'editDistanceReadMatch',
  EDIT_DISTANCE_READ_EDIT: 'editDistanceReadEdit',
  EDIT_DISTANCE_WRITE: 'editDistanceWrite',
  EDIT_DISTANCE_BACKTRACK_KEEP: 'editDistanceBacktrackKeep',
  EDIT_DISTANCE_BACKTRACK_SUB: 'editDistanceBacktrackSub',
  EDIT_DISTANCE_BACKTRACK_DELETE: 'editDistanceBacktrackDelete',
  EDIT_DISTANCE_BACKTRACK_INSERT: 'editDistanceBacktrackInsert',
  EDIT_DISTANCE_DONE: 'editDistanceDone',
  KNAPSACK_START: 'knapsackStart',
  KNAPSACK_BASE: 'knapsackBase',
  KNAPSACK_READ_SKIP_ONLY: 'knapsackReadSkipOnly',
  KNAPSACK_READ_CHOICE: 'knapsackReadChoice',
  KNAPSACK_WRITE: 'knapsackWrite',
  KNAPSACK_BACKTRACK_TAKE: 'knapsackBacktrackTake',
  KNAPSACK_BACKTRACK_SKIP: 'knapsackBacktrackSkip',
  KNAPSACK_DONE: 'knapsackDone',
  LIS_START: 'lisStart',
  LIS_BASE: 'lisBase',
  LIS_COMPARE_SKIP: 'lisCompareSkip',
  LIS_COMPARE_NO_GAIN: 'lisCompareNoGain',
  LIS_COMPARE_EXTEND: 'lisCompareExtend',
  LIS_WRITE: 'lisWrite',
  LIS_BACKTRACK_END: 'lisBacktrackEnd',
  LIS_BACKTRACK_STEP: 'lisBacktrackStep',
  LIS_DONE: 'lisDone',

  // String algorithms
  KMP_PHASE_LPS: 'kmpPhaseLps',
  KMP_PHASE_SEARCH: 'kmpPhaseSearch',
  KMP_LPS_START: 'kmpLpsStart',
  KMP_LPS_MATCH: 'kmpLpsMatch',
  KMP_LPS_MISMATCH: 'kmpLpsMismatch',
  KMP_LPS_FALLBACK: 'kmpLpsFallback',
  KMP_LPS_ZERO: 'kmpLpsZero',
  KMP_SEARCH_START: 'kmpSearchStart',
  KMP_MATCH: 'kmpMatch',
  KMP_MISMATCH: 'kmpMismatch',
  KMP_SHIFT: 'kmpShift',
  KMP_SHIFT_RESTART: 'kmpShiftRestart',
  KMP_FOUND: 'kmpFound',
  KMP_SHIFT_AFTER_FOUND: 'kmpShiftAfterFound',
  KMP_DONE: 'kmpDone',
  KMP_NOT_FOUND: 'kmpNotFound',
  RABIN_KARP_START: 'rabinKarpStart',
  RABIN_KARP_FIRST_SKIP: 'rabinKarpFirstSkip',
  RABIN_KARP_FIRST_HIT: 'rabinKarpFirstHit',
  RABIN_KARP_ROLL_SKIP: 'rabinKarpRollSkip',
  RABIN_KARP_ROLL_HIT: 'rabinKarpRollHit',
  RABIN_KARP_VERIFY_MATCH: 'rabinKarpVerifyMatch',
  RABIN_KARP_FALSE_MATCH: 'rabinKarpFalseMatch',
  RABIN_KARP_FOUND: 'rabinKarpFound',
  RABIN_KARP_DONE: 'rabinKarpDone',
  RABIN_KARP_NOT_FOUND: 'rabinKarpNotFound',
  BOYER_MOORE_START: 'boyerMooreStart',
  BOYER_MOORE_MATCH: 'boyerMooreMatch',
  BOYER_MOORE_MISMATCH: 'boyerMooreMismatch',
  BOYER_MOORE_SHIFT: 'boyerMooreShift',
  BOYER_MOORE_SHIFT_ABSENT: 'boyerMooreShiftAbsent',
  BOYER_MOORE_SHIFT_ONE: 'boyerMooreShiftOne',
  BOYER_MOORE_SHIFT_PAST_END: 'boyerMooreShiftPastEnd',
  BOYER_MOORE_FOUND: 'boyerMooreFound',
  BOYER_MOORE_SHIFT_AFTER_FOUND: 'boyerMooreShiftAfterFound',
  BOYER_MOORE_DONE: 'boyerMooreDone',
  BOYER_MOORE_NOT_FOUND: 'boyerMooreNotFound',
  Z_START: 'zStart',
  Z_COPY: 'zCopy',
  Z_EXTEND: 'zExtend',
  Z_MATCH: 'zMatch',
  Z_MISMATCH: 'zMismatch',
  Z_SET: 'zSet',
  Z_SET_BOX: 'zSetBox',
  Z_FOUND: 'zFound',
  Z_DONE: 'zDone',
  Z_NOT_FOUND: 'zNotFound',
  AC_PHASE_BUILD: 'acPhaseBuild',
  AC_PHASE_FAIL: 'acPhaseFail',
  AC_PHASE_SEARCH: 'acPhaseSearch',
  AC_START: 'acStart',
  AC_INSERT_FOLLOW: 'acInsertFollow',
  AC_INSERT_NEW: 'acInsertNew',
  AC_INSERT_END: 'acInsertEnd',
  AC_FAIL_ROOT: 'acFailRoot',
  AC_FAIL_HOP: 'acFailHop',
  AC_FAIL_SET: 'acFailSet',
  AC_FAIL_SET_OUTPUT: 'acFailSetOutput',
  AC_SEARCH_START: 'acSearchStart',
  AC_GOTO: 'acGoto',
  AC_NO_EDGE: 'acNoEdge',
  AC_FOLLOW_FAIL: 'acFollowFail',
  AC_ROOT_SKIP: 'acRootSkip',
  AC_FOUND: 'acFound',
  AC_OUTPUT_LINK: 'acOutputLink',
  AC_DONE: 'acDone',
  AC_NOT_FOUND: 'acNotFound',

  // Pathfinding
  EXPLORING: 'exploring',
  EXPLORING_FORWARD: 'exploringForward',
  EXPLORING_BACKWARD: 'exploringBackward',
  ADDED_TO_QUEUE: 'addedToQueue',
  BIDIRECTIONAL_PROGRESS: 'bidirectionalProgress',
  BIDIRECTIONAL_MEETING: 'bidirectionalMeeting',
  PATH_FOUND: 'pathFound',
  PATH_FOUND_WITH_COST: 'pathFoundWithCost',
  PATH_FOUND_GRAPH: 'pathFoundGraph',
  NO_PATH: 'noPath',
  GREEDY_EXPLORING: 'greedyExploring',
  DIJKSTRA_EXPLORING: 'dijkstraExploring',
  A_STAR_EXPLORING: 'aStarExploring',
  JPS_JUMP_POINT_FOUND: 'jpsJumpPointFound',
  JPS_JUMP_POINT_AT: 'jpsJumpPointAt',
  JPS_JUMPING: 'jpsJumping',
  JPS_JUMP_POINTS_DISCOVERED: 'jpsJumpPointsDiscovered',

  // Radix Sort
  RADIX_BUCKET_PUSH: 'radixBucketPush',
  RADIX_COLLECT: 'radixCollect',
  RADIX_PASS_COMPLETE: 'radixPassComplete',

  // Counting Sort
  COUNTING_FIND_MAX: 'countingFindMax',
  COUNTING_COUNT: 'countingCount',
  COUNTING_COUNT_COMPLETE: 'countingCountComplete',
  COUNTING_CUMULATIVE_COMPLETE: 'countingCumulativeComplete',
  COUNTING_PLACE: 'countingPlace',

  // Bucket Sort
  BUCKET_DISTRIBUTING: 'bucketDistributing',
  BUCKET_PLACED: 'bucketPlaced',
  BUCKET_DISTRIBUTION_COMPLETE: 'bucketDistributionComplete',
  BUCKET_SORTED: 'bucketSorted',
  BUCKET_MERGING: 'bucketMerging',

  // Cycle Sort
  CYCLE_START: 'cycleStart',
  CYCLE_SKIP: 'cycleSkip',
  CYCLE_PLACE: 'cyclePlace',

  // Bellman-Ford
  BELLMAN_ITERATION: 'bellmanIteration',
  BELLMAN_RELAXATION: 'bellmanRelaxation',
  BELLMAN_NO_UPDATES: 'bellmanNoUpdates',

  // IDA*
  IDA_NEW_THRESHOLD: 'idaNewThreshold',
  IDA_VISITING: 'idaVisiting',
  IDA_BACKTRACKING: 'idaBacktracking',

  // D* Lite
  D_STAR_LITE_EXPANSION: 'dStarLiteExpansion',
  D_STAR_LITE_INCONSISTENT: 'dStarLiteInconsistent',

  // Bogo Sort
  BOGO_CHECKING: 'bogoChecking',
  BOGO_SHUFFLING: 'bogoShuffling',
  BOGO_SUCCESS: 'bogoSuccess',
  BOGO_FAILED: 'bogoFailed',
};
