/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ALGORITHM_TYPES,
  DEFAULT_STRING_SIZE,
  VISUALIZATION_MODES,
} from '../constants/index.js';
import { useVisualization } from './useVisualization.js';
import { CATEGORY_CONFIG } from '../registry/categoryConfig.js';
import { createStringInput } from '../algorithms/stringAlgorithms/index.js';

/**
 * Visualization controller for string matching on the character strip.
 *
 * @param {string} algorithmKey
 * @param {number} speed
 * @param {string} mode
 * @param {string} [stringSize] - STRING_SIZES preset
 */
export function useStringAlgorithmVisualization(
  algorithmKey,
  speed,
  mode = VISUALIZATION_MODES.MANUAL,
  stringSize = DEFAULT_STRING_SIZE
) {
  const [strip, setStrip] = useState(null);
  const [graphArtifacts, setGraphArtifacts] = useState({ badges: [] });
  // Aho-Corasick only: the trie drawn under the strip.
  const [trie, setTrie] = useState(null);

  const executeStep = useCallback(step => {
    setStrip(step.strip ?? null);
    setTrie(step.trie ?? null);
    setGraphArtifacts(step.graphArtifacts ?? { badges: [] });
  }, []);

  const soundContext = useMemo(
    () => ({
      algorithmType: ALGORITHM_TYPES.STRING_ALGORITHMS,
      algorithmKey,
    }),
    [algorithmKey]
  );
  const engine = useVisualization({ executeStep, speed, mode, soundContext });

  // Bumped by "Generate New Input" to draw a fresh random text and pattern.
  const [inputVersion, setInputVersion] = useState(0);
  const stringContext = useMemo(
    () => createStringInput(algorithmKey, stringSize),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [algorithmKey, stringSize, inputVersion]
  );

  const loadStepsForCurrentAlgorithm = useCallback(() => {
    const fn =
      CATEGORY_CONFIG[ALGORITHM_TYPES.STRING_ALGORITHMS].getAlgorithmFn(
        algorithmKey
      );
    engine.loadSteps(fn ? fn(stringContext) : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithmKey, stringContext]);

  const regenerateInput = useCallback(() => setInputVersion(v => v + 1), []);

  useEffect(() => {
    loadStepsForCurrentAlgorithm();
  }, [loadStepsForCurrentAlgorithm]);

  return {
    states: [],
    strip,
    trie,
    graphArtifacts,
    stringContext,
    reloadSteps: loadStepsForCurrentAlgorithm,
    regenerateInput,
    ...engine,
  };
}
