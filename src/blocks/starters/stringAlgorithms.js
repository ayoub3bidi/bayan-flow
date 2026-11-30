/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 *
 * String algorithm starters: the inputs are named `text` and `pattern` and the
 * helper table `lps`. Their reads (and writes of `lps`) show on the strip.
 */

import {
  append,
  at,
  cmp,
  ifThen,
  list,
  listLen,
  listSet,
  op,
  program,
  ret,
  set,
  whileLoop,
  zeros,
} from './builders.js';

const kmp = program({
  variables: ['text', 'pattern', 'n', 'm', 'lps', 'k', 'i', 'j', 'matches'],
  kind: 'string',
  signature: 'kmp_search(text, pattern)',
  main: [
    set('n', listLen('text')),
    set('m', listLen('pattern')),
    // Phase 1: lps[i] = length of the longest border of pattern[0..i].
    set('lps', zeros('m')),
    listSet('lps', 0, 0),
    set('k', 0),
    set('i', 1),
    whileLoop(cmp('i', '<', 'm'), [
      ifThen(
        cmp(at('pattern', 'i'), '==', at('pattern', 'k')),
        [
          set('k', op('k', '+', 1)),
          listSet('lps', 'i', 'k'),
          set('i', op('i', '+', 1)),
        ],
        [
          ifThen(
            cmp('k', '>', 0),
            [set('k', at('lps', op('k', '-', 1)))],
            [listSet('lps', 'i', 0), set('i', op('i', '+', 1))]
          ),
        ]
      ),
    ]),
    // Phase 2: scan the text once; on a mismatch j falls back through lps.
    set('matches', list()),
    set('i', 0),
    set('j', 0),
    whileLoop(cmp('i', '<', 'n'), [
      ifThen(
        cmp(at('text', 'i'), '==', at('pattern', 'j')),
        [
          set('i', op('i', '+', 1)),
          set('j', op('j', '+', 1)),
          ifThen(cmp('j', '==', 'm'), [
            append('matches', op('i', '-', 'j')),
            set('j', at('lps', op('j', '-', 1))),
          ]),
        ],
        [
          ifThen(
            cmp('j', '>', 0),
            [set('j', at('lps', op('j', '-', 1)))],
            [set('i', op('i', '+', 1))]
          ),
        ]
      ),
    ]),
    ret('matches'),
  ],
});

export const STRING_STARTERS = { kmp };
