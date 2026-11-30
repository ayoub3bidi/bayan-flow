/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { countFalseHashMatches } from './rabinKarp.js';

/** Text and pattern lengths per size preset; readable at 390px with the strip's window. */
export const STRING_LENGTHS_BY_SIZE = Object.freeze({
  small: { textLength: 12, patternLength: 3 },
  medium: { textLength: 18, patternLength: 4 },
  large: { textLength: 24, patternLength: 5 },
});

// A small alphabet makes partial matches, the interesting case, frequent.
const ALPHABET = 'ABC';

const randomInt = (rng, max) => Math.floor(rng() * max);
const randomString = (rng, length) =>
  Array.from({ length }, () => ALPHABET[randomInt(rng, ALPHABET.length)]).join(
    ''
  );

/**
 * A pattern that ends with a copy of its own start (a border), so its LPS
 * table isn't all zeros, using at least two letters.
 */
function borderedPattern(rng, length) {
  if (length < 2) return randomString(rng, length);
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const border = 1 + randomInt(rng, Math.floor(length / 2));
    const head = randomString(rng, length - border);
    const pattern = head + head.slice(0, border);
    if (new Set(pattern).size > 1) return pattern;
  }
  return 'AB'.repeat(length).slice(0, length - 1) + 'A';
}

/**
 * Random text with the pattern planted once or twice (plants may overlap;
 * the last one is always intact, so there is at least one match).
 *
 * @param {{ textLength: number, patternLength: number }} lengths
 * @param {() => number} [rng]
 * @returns {{ text: string, pattern: string }}
 */
export function generateStringInput(
  { textLength, patternLength },
  rng = Math.random
) {
  const pattern = borderedPattern(rng, patternLength);
  const text = [...randomString(rng, textLength)];
  const plants = 1 + randomInt(rng, 2);
  for (let k = 0; k < plants; k += 1) {
    const start = randomInt(rng, textLength - patternLength + 1);
    for (let c = 0; c < patternLength; c += 1) text[start + c] = pattern[c];
  }
  return { text: text.join(''), pattern };
}

/**
 * Like `generateStringInput`, but retried until the text has one or two false
 * hash matches (windows sharing the pattern's hash), the case Rabin-Karp is
 * about. Falls back to the first try with any, then to the last try.
 *
 * @param {{ textLength: number, patternLength: number }} lengths
 * @param {() => number} [rng]
 */
export function generateRabinKarpInput(lengths, rng = Math.random) {
  let fallback = null;
  let input = null;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    input = generateStringInput(lengths, rng);
    const falseHits = countFalseHashMatches(input.text, input.pattern);
    if (falseHits >= 1 && falseHits <= 2) return input;
    if (falseHits > 0) fallback ??= input;
  }
  return fallback ?? input;
}
