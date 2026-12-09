/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 *
 * Dynamic programming starters: the table is named `dp`. Reads and writes of
 * `dp[i]` (a list) or `dp[i][j]` (the cell blocks) show in the DP table.
 */

import {
  and,
  append,
  at,
  cellGet,
  cellSet,
  cmp,
  fill,
  forEach,
  forRange,
  ifThen,
  infinity,
  list,
  listLen,
  listSet,
  max,
  min,
  num,
  op,
  program,
  ret,
  set,
  text,
  whileLoop,
  zeros,
} from './builders.js';

const fibonacci = program({
  variables: ['n', 'dp', 'i'],
  kind: 'dp',
  signature: 'fibonacci(n)',
  main: [
    set('dp', zeros(op('n', '+', 1))),
    listSet('dp', 0, 0),
    ifThen(cmp('n', '>=', 1), [listSet('dp', 1, 1)]),
    forRange('i', 2, op('n', '+', 1), [
      listSet(
        'dp',
        'i',
        op(at('dp', op('i', '-', 1)), '+', at('dp', op('i', '-', 2)))
      ),
    ]),
    ret('dp'),
  ],
});

const coinChange = program({
  variables: ['coins', 'amount', 'dp', 'a', 'c'],
  kind: 'dp',
  signature: 'coin_change(coins, amount)',
  main: [
    set('dp', fill(infinity(), op('amount', '+', 1))),
    listSet('dp', 0, 0),
    forRange('a', 1, op('amount', '+', 1), [
      forEach('c', 'coins', [
        ifThen(
          and(
            cmp('c', '<=', 'a'),
            cmp(op(at('dp', op('a', '-', 'c')), '+', 1), '<', at('dp', 'a'))
          ),
          [listSet('dp', 'a', op(at('dp', op('a', '-', 'c')), '+', 1))]
        ),
      ]),
    ]),
    ifThen(cmp(at('dp', 'amount'), '==', infinity()), [ret(num(-1))]),
    ret(at('dp', 'amount')),
  ],
});

// a[i - 1] and b[j - 1]: the letters behind table row i and column j.
const letterA = () => at('a', op('i', '-', 1));
const letterB = () => at('b', op('j', '-', 1));

const lcs = program({
  variables: ['a', 'b', 'm', 'n', 'dp', 'i', 'j', 'result'],
  kind: 'dp',
  signature: 'longest_common_subsequence(a, b)',
  main: [
    set('m', listLen('a')),
    set('n', listLen('b')),
    set('dp', list()),
    forRange('i', 0, op('m', '+', 1), [append('dp', zeros(op('n', '+', 1)))]),
    forRange('i', 1, op('m', '+', 1), [
      forRange('j', 1, op('n', '+', 1), [
        ifThen(
          cmp(letterA(), '==', letterB()),
          [
            cellSet(
              'dp',
              'i',
              'j',
              op(cellGet('dp', op('i', '-', 1), op('j', '-', 1)), '+', 1)
            ),
          ],
          [
            cellSet(
              'dp',
              'i',
              'j',
              max(
                cellGet('dp', op('i', '-', 1), 'j'),
                cellGet('dp', 'i', op('j', '-', 1))
              )
            ),
          ]
        ),
      ]),
    ]),
    set('result', text('')),
    set('i', 'm'),
    set('j', 'n'),
    whileLoop(and(cmp('i', '>', 0), cmp('j', '>', 0)), [
      ifThen(
        cmp(letterA(), '==', letterB()),
        [
          set('result', op(letterA(), '+', 'result')),
          set('i', op('i', '-', 1)),
          set('j', op('j', '-', 1)),
        ],
        [
          ifThen(
            cmp(
              cellGet('dp', op('i', '-', 1), 'j'),
              '>=',
              cellGet('dp', 'i', op('j', '-', 1))
            ),
            [set('i', op('i', '-', 1))],
            [set('j', op('j', '-', 1))]
          ),
        ]
      ),
    ]),
    ret('result'),
  ],
});

const editDistance = program({
  variables: ['a', 'b', 'm', 'n', 'dp', 'i', 'j'],
  kind: 'dp',
  signature: 'edit_distance(a, b)',
  main: [
    set('m', listLen('a')),
    set('n', listLen('b')),
    set('dp', list()),
    forRange('i', 0, op('m', '+', 1), [append('dp', zeros(op('n', '+', 1)))]),
    forRange('i', 0, op('m', '+', 1), [cellSet('dp', 'i', 0, 'i')]),
    forRange('j', 0, op('n', '+', 1), [cellSet('dp', 0, 'j', 'j')]),
    forRange('i', 1, op('m', '+', 1), [
      forRange('j', 1, op('n', '+', 1), [
        ifThen(
          cmp(letterA(), '==', letterB()),
          [
            cellSet(
              'dp',
              'i',
              'j',
              cellGet('dp', op('i', '-', 1), op('j', '-', 1))
            ),
          ],
          [
            cellSet(
              'dp',
              'i',
              'j',
              op(
                1,
                '+',
                min(
                  cellGet('dp', op('i', '-', 1), op('j', '-', 1)),
                  min(
                    cellGet('dp', op('i', '-', 1), 'j'),
                    cellGet('dp', 'i', op('j', '-', 1))
                  )
                )
              )
            ),
          ]
        ),
      ]),
    ]),
    ret(cellGet('dp', 'm', 'n')),
  ],
});

// weights[i - 1] and values[i - 1]: the item behind table row i.
const weightOfItem = () => at('weights', op('i', '-', 1));
const valueOfItem = () => at('values', op('i', '-', 1));

const knapsack = program({
  variables: ['weights', 'values', 'capacity', 'n', 'dp', 'i', 'w'],
  kind: 'dp',
  signature: 'knapsack(weights, values, capacity)',
  main: [
    set('n', listLen('weights')),
    set('dp', list()),
    forRange('i', 0, op('n', '+', 1), [
      append('dp', zeros(op('capacity', '+', 1))),
    ]),
    forRange('i', 1, op('n', '+', 1), [
      forRange('w', 1, op('capacity', '+', 1), [
        ifThen(
          cmp(weightOfItem(), '>', 'w'),
          [cellSet('dp', 'i', 'w', cellGet('dp', op('i', '-', 1), 'w'))],
          [
            cellSet(
              'dp',
              'i',
              'w',
              max(
                cellGet('dp', op('i', '-', 1), 'w'),
                op(
                  valueOfItem(),
                  '+',
                  cellGet('dp', op('i', '-', 1), op('w', '-', weightOfItem()))
                )
              )
            ),
          ]
        ),
      ]),
    ]),
    ret(cellGet('dp', 'n', 'capacity')),
  ],
});

const lis = program({
  variables: ['nums', 'n', 'dp', 'best', 'i', 'j'],
  kind: 'dp',
  signature: 'longest_increasing_subsequence(nums)',
  main: [
    set('n', listLen('nums')),
    set('dp', fill(1, 'n')),
    set('best', 0),
    forRange('i', 0, 'n', [
      forRange('j', 0, 'i', [
        ifThen(
          and(
            cmp(at('nums', 'j'), '<', at('nums', 'i')),
            cmp(op(at('dp', 'j'), '+', 1), '>', at('dp', 'i'))
          ),
          [listSet('dp', 'i', op(at('dp', 'j'), '+', 1))]
        ),
      ]),
      set('best', max('best', at('dp', 'i'))),
    ]),
    ret('best'),
  ],
});

export const DYNAMIC_PROGRAMMING_STARTERS = {
  fibonacci,
  coinChange,
  lcs,
  editDistance,
  knapsack,
  lis,
};
