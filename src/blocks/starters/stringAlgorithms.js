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
 * Aho-Corasick takes a list `patterns`; its trie is `goto` (a list of dicts,
 * node → {character: child}), with `fail` and `out` lists. Reads of `goto`
 * and `out` and reads and writes of `fail` show on the trie.
 */

import {
  and,
  append,
  at,
  cmp,
  forEach,
  getOr,
  ifThen,
  list,
  listLen,
  listSet,
  max,
  min,
  mod,
  newDict,
  notIn,
  op,
  pop,
  program,
  push,
  relax,
  ret,
  set,
  sortList,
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

// The child of `node` on character `c`, or `fallback` when there is none.
const childOf = (node, c, fallback) => getOr(at('goto', node), c, fallback);

const ahoCorasick = program({
  variables: [
    'text',
    'patterns',
    'goto',
    'out',
    'p',
    'word',
    'node',
    'k',
    'c',
    'fail',
    'queue',
    'child',
    'f',
    'matches',
    'state',
    'i',
  ],
  kind: 'string',
  signature: 'aho_corasick_search(text, patterns)',
  main: [
    // The trie: goto[node] maps a character to a child, out[node] lists the patterns ending there.
    set('goto', list(newDict())),
    set('out', list(list())),
    set('p', 0),
    whileLoop(cmp('p', '<', listLen('patterns')), [
      set('word', at('patterns', 'p')),
      set('node', 0),
      set('k', 0),
      whileLoop(cmp('k', '<', listLen('word')), [
        set('c', at('word', 'k')),
        ifThen(notIn('c', at('goto', 'node')), [
          append('goto', newDict()),
          append('out', list()),
          relax(at('goto', 'node'), 'c', op(listLen('goto'), '-', 1)),
        ]),
        set('node', childOf('node', 'c', 0)),
        set('k', op('k', '+', 1)),
      ]),
      // An empty pattern would end at the root and match everywhere.
      ifThen(cmp(listLen('word'), '>', 0), [append(at('out', 'node'), 'p')]),
      set('p', op('p', '+', 1)),
    ]),
    // Failure links, breadth first: the root's children fail to the root.
    set('fail', zeros(listLen('goto'))),
    set('queue', list()),
    forEach('c', at('goto', 0), [push('queue', childOf(0, 'c', 0))]),
    whileLoop(cmp(listLen('queue'), '>', 0), [
      set('node', pop('queue')),
      forEach('c', at('goto', 'node'), [
        set('child', childOf('node', 'c', 0)),
        // Walk the parent's failure chain until some node has a `c` child.
        set('f', at('fail', 'node')),
        whileLoop(and(cmp('f', '>', 0), notIn('c', at('goto', 'f'))), [
          set('f', at('fail', 'f')),
        ]),
        listSet('fail', 'child', childOf('f', 'c', 0)),
        // Patterns ending at the failure target end here too.
        listSet(
          'out',
          'child',
          op(at('out', 'child'), '+', at('out', at('fail', 'child')))
        ),
        push('queue', 'child'),
      ]),
    ]),
    // Search: one pass over the text.
    set('matches', list()),
    set('state', 0),
    set('i', 0),
    whileLoop(cmp('i', '<', listLen('text')), [
      set('c', at('text', 'i')),
      whileLoop(and(cmp('state', '>', 0), notIn('c', at('goto', 'state'))), [
        set('state', at('fail', 'state')),
      ]),
      set('state', childOf('state', 'c', 0)),
      forEach('p', at('out', 'state'), [
        append(
          'matches',
          list(op(op('i', '-', listLen(at('patterns', 'p'))), '+', 1), 'p')
        ),
      ]),
      set('i', op('i', '+', 1)),
    ]),
    sortList('matches'),
    ret('matches'),
  ],
});

export const STRING_STARTERS = {
  kmp,
  rabinKarp,
  boyerMoore,
  zAlgorithm,
  ahoCorasick,
};
