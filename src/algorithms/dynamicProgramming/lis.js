/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ALGORITHM_STEPS,
  getAlgorithmDescription,
} from '../../utils/algorithmTranslations.js';

/** Array length per size preset (issue #242: n ≤ 12). */
export const LIS_N_BY_SIZE = Object.freeze({
  small: 6,
  medium: 9,
  large: 12,
});

/**
 * Walks back from the end of one longest subsequence: each step moves to the
 * nearest j < i with dp[j] = dp[i] − 1 and nums[j] < nums[i].
 * @returns {number[]} indices, last element first
 */
function backtrack(nums, dp) {
  if (nums.length === 0) return [];
  let i = dp.indexOf(Math.max(...dp));
  const walk = [i];
  while (dp[i] > 1) {
    let j = i - 1;
    while (!(dp[j] === dp[i] - 1 && nums[j] < nums[i])) j -= 1;
    walk.push(j);
    i = j;
  }
  return walk;
}

/**
 * @param {number[]} nums
 * @returns {{ dp: number[], length: number, subsequence: number[] }}
 *   dp[i] is the length of the longest strictly increasing subsequence ending at i
 */
export function lisPure(nums) {
  const dp = nums.map(() => 1);
  for (let i = 1; i < nums.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) dp[i] = dp[j] + 1;
    }
  }
  const subsequence = backtrack(nums, dp)
    .reverse()
    .map(i => nums[i]);
  return { dp, length: subsequence.length, subsequence };
}

/**
 * Random values 1..20 for a preset (duplicates allowed: the subsequence is strictly increasing).
 * @param {keyof typeof LIS_N_BY_SIZE} preset
 * @param {() => number} [rng]
 */
export function createLisInput(preset, rng = Math.random) {
  return {
    nums: Array.from(
      { length: LIS_N_BY_SIZE[preset] },
      () => 1 + Math.floor(rng() * 20)
    ),
  };
}

/**
 * One LIS step: the array on row 0 and dp on row 1, with `states` (one per
 * column) applied to both rows. Also drawn by Blocks programs.
 * @param {{ nums: number[], dpValues: Array<number|undefined>, states: string[],
 *   description: object, result?: string|null, subsequence?: number[]|null }} args
 */
export function makeLisStep({
  nums,
  dpValues,
  states,
  description,
  result = null,
  subsequence = null,
}) {
  const badges = [{ id: 'nums', text: `a = [${nums.join(', ')}]` }];
  if (result != null) badges.push({ id: 'result', text: result });
  if (subsequence != null) {
    badges.push({ id: 'lis', text: `LIS = [${subsequence.join(', ')}]` });
  }
  return {
    matrix: {
      rowLabels: ['a[i]', 'dp[i]'],
      columnLabels: nums.map((_, i) => String(i)),
      cells: [
        nums.map(String),
        dpValues.map(value => (value === undefined ? '' : String(value))),
      ],
      cellStates: [[...states], [...states]],
    },
    description,
    graphArtifacts: { badges },
  };
}

/**
 * O(n²) LIS: dp[i] starts at 1 and, for every earlier j with a[j] < a[i],
 * becomes dp[j] + 1 when that is longer; a backtrack from the largest dp
 * recovers one longest subsequence.
 * @param {{ nums: number[] }} input
 * @returns {Array} steps
 */
export function lis({ nums }) {
  const n = nums.length;
  const { dp: finalDp, length } = lisPure(nums);
  const dp = Array(n).fill(undefined);
  const blank = () => Array(n).fill('default');
  const steps = [];
  const push = (states, description, extra = {}) =>
    steps.push(
      makeLisStep({ nums, dpValues: dp, states, description, ...extra })
    );

  push(blank(), getAlgorithmDescription(ALGORITHM_STEPS.LIS_START, { n }));
  if (n === 0) {
    push(
      blank(),
      getAlgorithmDescription(ALGORITHM_STEPS.LIS_DONE, { length: 0 }),
      {
        result: 'length = 0',
      }
    );
    return steps;
  }

  dp.fill(1);
  push(
    Array(n).fill('updated'),
    getAlgorithmDescription(ALGORITHM_STEPS.LIS_BASE)
  );

  for (let i = 1; i < n; i += 1) {
    for (let j = 0; j < i; j += 1) {
      const states = blank();
      states[i] = 'current';
      states[j] = 'dependency';
      const params = { i, j, x: nums[j], y: nums[i], dpj: dp[j], dpi: dp[i] };
      if (nums[j] >= nums[i]) {
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.LIS_COMPARE_SKIP, params)
        );
      } else if (dp[j] + 1 <= dp[i]) {
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.LIS_COMPARE_NO_GAIN, params)
        );
      } else {
        push(
          states,
          getAlgorithmDescription(ALGORITHM_STEPS.LIS_COMPARE_EXTEND, params)
        );
        dp[i] = dp[j] + 1;
        const written = [...states];
        written[i] = 'updated';
        push(
          written,
          getAlgorithmDescription(ALGORITHM_STEPS.LIS_WRITE, {
            i,
            value: dp[i],
          })
        );
      }
    }
  }

  // Backtrack: path columns so far, the visited column as current, no `updated` (it plays a consider sound).
  const walk = backtrack(nums, finalDp);
  const found = [];
  walk.forEach((i, k) => {
    const states = blank();
    walk.slice(0, k).forEach(p => {
      states[p] = 'path';
    });
    states[i] = 'current';
    found.unshift(nums[i]);
    push(
      states,
      k === 0
        ? getAlgorithmDescription(ALGORITHM_STEPS.LIS_BACKTRACK_END, {
            i,
            value: dp[i],
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.LIS_BACKTRACK_STEP, {
            i,
            x: nums[i],
            value: dp[i],
            from: walk[k - 1],
          }),
      { subsequence: found }
    );
  });

  const final = blank();
  walk.forEach(i => {
    final[i] = 'path';
  });
  push(final, getAlgorithmDescription(ALGORITHM_STEPS.LIS_DONE, { length }), {
    result: `length = ${length}`,
    subsequence: found,
  });

  return steps;
}
