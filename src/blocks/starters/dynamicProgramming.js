/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 *
 * Dynamic programming starters: the table is a list named `dp`, whose reads
 * and writes show in the DP table.
 */

import {
  at,
  forRange,
  ifThen,
  listSet,
  op,
  program,
  ret,
  set,
  zeros,
  cmp,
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

export const DYNAMIC_PROGRAMMING_STARTERS = {
  fibonacci,
};
