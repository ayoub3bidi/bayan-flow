/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 *
 * String algorithm starters: the inputs are named `text` and `pattern` and the
 * helper table `lps` (KMP) or `hashes` (Rabin-Karp). Their reads (and writes
 * of the table) show on the strip. Boyer-Moore's `last` is a dict; its lookups
 * show through the `text` read they make. The Z algorithm joins both into `s`
 * and fills `z`: reads of `s` and reads and writes of `z` show on the strip.
 */

import {
  and,
  append,
  at,
  cmp,
  getOr,
  ifThen,
  list,
  listLen,
  listSet,
  max,
  min,
  mod,
  newDict,
  op,
  program,
  relax,
  ret,
  set,
  text,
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

// Letter value as a digit (A = 1, B = 2, C = 3); the inputs only use A–C.
const digitOf = char => getOr('digit', char, 0);

const rabinKarp = program({
  variables: [
    'text',
    'pattern',
    'n',
    'm',
    'digit',
    'high',
    'k',
    'p',
    'h',
    'hashes',
    'matches',
    's',
    'j',
  ],
  kind: 'string',
  signature: 'rabin_karp_search(text, pattern)',
  main: [
    set('n', listLen('text')),
    set('m', listLen('pattern')),
    set('digit', newDict()),
    relax('digit', text('A'), 1),
    relax('digit', text('B'), 2),
    relax('digit', text('C'), 3),
    // high = 10^(m-1) mod 13: the weight of the window's leftmost letter.
    set('high', 1),
    set('k', 1),
    whileLoop(cmp('k', '<', 'm'), [
      set('high', mod(op('high', '*', 10), 13)),
      set('k', op('k', '+', 1)),
    ]),
    // Hash the pattern and the first window.
    set('p', 0),
    set('h', 0),
    set('k', 0),
    whileLoop(cmp('k', '<', 'm'), [
      set('p', mod(op(op('p', '*', 10), '+', digitOf(at('pattern', 'k'))), 13)),
      set('h', mod(op(op('h', '*', 10), '+', digitOf(at('text', 'k'))), 13)),
      set('k', op('k', '+', 1)),
    ]),
    set('hashes', zeros(op(op('n', '-', 'm'), '+', 1))),
    set('matches', list()),
    set('s', 0),
    whileLoop(cmp('s', '<=', op('n', '-', 'm')), [
      listSet('hashes', 's', 'h'),
      // Equal hashes may still be different text: check every character.
      ifThen(cmp('h', '==', 'p'), [
        set('j', 0),
        whileLoop(
          and(
            cmp('j', '<', 'm'),
            cmp(at('text', op('s', '+', 'j')), '==', at('pattern', 'j'))
          ),
          [set('j', op('j', '+', 1))]
        ),
        ifThen(cmp('j', '==', 'm'), [append('matches', 's')]),
      ]),
      // Roll: drop text[s], add text[s + m].
      ifThen(cmp('s', '<', op('n', '-', 'm')), [
        set(
          'h',
          mod(
            op(
              op(
                op('h', '-', op(digitOf(at('text', 's')), '*', 'high')),
                '*',
                10
              ),
              '+',
              digitOf(at('text', op('s', '+', 'm')))
            ),
            13
          )
        ),
      ]),
      set('s', op('s', '+', 1)),
    ]),
    ret('matches'),
  ],
});

// last[c] for the text character at `index`, or -1 when the pattern lacks it.
const lastOf = index => getOr('last', at('text', index), -1);

const boyerMoore = program({
  variables: ['text', 'pattern', 'n', 'm', 'last', 'k', 'matches', 's', 'j'],
  kind: 'string',
  signature: 'boyer_moore_search(text, pattern)',
  main: [
    set('n', listLen('text')),
    set('m', listLen('pattern')),
    // last[c] = the last index of c in the pattern.
    set('last', newDict()),
    set('k', 0),
    whileLoop(cmp('k', '<', 'm'), [
      relax('last', at('pattern', 'k'), 'k'),
      set('k', op('k', '+', 1)),
    ]),
    set('matches', list()),
    set('s', 0),
    whileLoop(cmp('s', '<=', op('n', '-', 'm')), [
      // Compare the window from right to left.
      set('j', op('m', '-', 1)),
      whileLoop(
        and(
          cmp('j', '>=', 0),
          cmp(at('pattern', 'j'), '==', at('text', op('s', '+', 'j')))
        ),
        [set('j', op('j', '-', 1))]
      ),
      ifThen(
        cmp('j', '<', 0),
        [
          append('matches', 's'),
          // Line the next text character up with its last copy in the pattern.
          ifThen(
            cmp(op('s', '+', 'm'), '<', 'n'),
            [set('s', op('s', '+', op('m', '-', lastOf(op('s', '+', 'm')))))],
            [set('s', op('s', '+', 1))]
          ),
        ],
        [
          // Bad character: text[s + j] moves under its last copy in the pattern.
          set(
            's',
            op('s', '+', max(1, op('j', '-', lastOf(op('s', '+', 'j')))))
          ),
        ]
      ),
    ]),
    ret('matches'),
  ],
});

const zAlgorithm = program({
  variables: [
    'text',
    'pattern',
    'n',
    'm',
    's',
    'size',
    'z',
    'k',
    'left',
    'right',
    'i',
    'length',
    'matches',
  ],
  kind: 'string',
  signature: 'z_algorithm_search(text, pattern)',
  main: [
    set('n', listLen('text')),
    set('m', listLen('pattern')),
    // s = pattern + "$" + text, one character at a time.
    set('s', list()),
    set('k', 0),
    whileLoop(cmp('k', '<', 'm'), [
      append('s', at('pattern', 'k')),
      set('k', op('k', '+', 1)),
    ]),
    append('s', text('$')),
    set('k', 0),
    whileLoop(cmp('k', '<', 'n'), [
      append('s', at('text', 'k')),
      set('k', op('k', '+', 1)),
    ]),
    set('size', listLen('s')),
    set('z', zeros('size')),
    set('matches', list()),
    // The Z-box [left, right]: the rightmost substring known to match a prefix.
    set('left', 0),
    set('right', 0),
    set('i', 1),
    whileLoop(cmp('i', '<', 'size'), [
      set('length', 0),
      // Inside the box: start from the value at i - left instead of 0.
      ifThen(cmp('i', '<=', 'right'), [
        set(
          'length',
          min(op(op('right', '-', 'i'), '+', 1), at('z', op('i', '-', 'left')))
        ),
      ]),
      whileLoop(
        and(
          cmp(op('i', '+', 'length'), '<', 'size'),
          cmp(at('s', 'length'), '==', at('s', op('i', '+', 'length')))
        ),
        [set('length', op('length', '+', 1))]
      ),
      listSet('z', 'i', 'length'),
      ifThen(cmp(op(op('i', '+', 'length'), '-', 1), '>', 'right'), [
        set('left', 'i'),
        set('right', op(op('i', '+', 'length'), '-', 1)),
      ]),
      // z[i] = m only happens past the separator: a match in the text.
      ifThen(cmp('length', '==', 'm'), [
        append('matches', op(op('i', '-', 'm'), '-', 1)),
      ]),
      set('i', op('i', '+', 1)),
    ]),
    ret('matches'),
  ],
});

export const STRING_STARTERS = { kmp, rabinKarp, boyerMoore, zAlgorithm };
