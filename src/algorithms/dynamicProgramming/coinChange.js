/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  ALGORITHM_STEPS,
  getAlgorithmDescription,
} from '../../utils/algorithmTranslations.js';

/** Amount and coin count per size preset (issue #235: amount ≤ 20, 2–4 coins). */
export const COIN_CHANGE_BY_SIZE = Object.freeze({
  small: { amount: 8, coinCount: 2 },
  medium: { amount: 14, coinCount: 3 },
  large: { amount: 20, coinCount: 4 },
});

const COIN_POOL = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * @param {number[]} coins
 * @param {number} amount
 * @returns {number[]} dp, where dp[a] is the fewest coins summing to a (Infinity when none do)
 */
export function coinChangePure(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a += 1) {
    for (const c of coins) {
      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
    }
  }
  return dp;
}

/**
 * Random coins for a preset; the amount is always reachable.
 * @param {keyof typeof COIN_CHANGE_BY_SIZE} preset
 * @param {() => number} [rng]
 */
export function createCoinChangeInput(preset, rng = Math.random) {
  const { amount, coinCount } = COIN_CHANGE_BY_SIZE[preset];
  const pool = [...COIN_POOL];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const coins = pool.slice(0, coinCount).sort((a, b) => a - b);
  if (!Number.isFinite(coinChangePure(coins, amount)[amount])) coins[0] = 1;
  return { coins, amount };
}

const show = value => (Number.isFinite(value) ? String(value) : '∞');

/** One Coin Change table step (also drawn by Blocks programs). */
export function makeCoinChangeStep({
  coins,
  amount,
  values,
  cellStates,
  description,
  result = null,
}) {
  const badges = [
    { id: 'coins', text: `coins = {${coins.join(', ')}}` },
    { id: 'amount', text: `amount = ${amount}` },
  ];
  if (result != null) {
    badges.push({ id: 'result', text: `dp[${amount}] = ${show(result)}` });
  }
  return {
    matrix: {
      rowLabels: ['dp[a]'],
      columnLabels: Array.from({ length: amount + 1 }, (_, a) => String(a)),
      cells: [values.map(value => (value === undefined ? '' : show(value)))],
      cellStates: [[...cellStates]],
    },
    description,
    graphArtifacts: { badges },
  };
}

/**
 * Bottom-up coin change: dp[a] reads dp[a − c] for every coin c that fits, then takes the minimum + 1.
 * @param {{ coins: number[], amount: number }} input
 * @returns {Array} steps
 */
export function coinChange({ coins, amount }) {
  const dp = coinChangePure(coins, amount);
  const values = Array(amount + 1).fill(undefined);
  const blank = () => Array(amount + 1).fill('default');
  const steps = [];
  const push = (cellStates, description, result) =>
    steps.push(
      makeCoinChangeStep({
        coins,
        amount,
        values,
        cellStates,
        description,
        result,
      })
    );

  push(
    blank(),
    getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_START, {
      amount,
      coins: coins.join(', '),
    })
  );

  values[0] = 0;
  const base = blank();
  base[0] = 'updated';
  push(base, getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_BASE));

  for (let a = 1; a <= amount; a += 1) {
    const fitting = coins.filter(c => c <= a);
    const states = blank();
    fitting.forEach(c => {
      states[a - c] = 'dependency';
    });
    states[a] = 'current';
    if (fitting.length > 0) {
      push(
        states,
        getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_READ, {
          a,
          options: fitting
            .map(c => `dp[${a - c}] = ${show(dp[a - c])}`)
            .join(', '),
        })
      );
    }

    values[a] = dp[a];
    const written = [...states];
    written[a] = 'updated';
    const best = fitting.find(c => dp[a - c] + 1 === dp[a]);
    push(
      written,
      best === undefined
        ? getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_UNREACHABLE, {
            a,
          })
        : getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_WRITE, {
            a,
            coin: best,
            from: a - best,
            value: dp[a],
          })
    );
  }

  const final = blank();
  final[amount] = 'path';
  push(
    final,
    Number.isFinite(dp[amount])
      ? getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_DONE, {
          amount,
          value: dp[amount],
        })
      : getAlgorithmDescription(ALGORITHM_STEPS.COIN_CHANGE_IMPOSSIBLE, {
          amount,
        }),
    dp[amount]
  );

  return steps;
}
