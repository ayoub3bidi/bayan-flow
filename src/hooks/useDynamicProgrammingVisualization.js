/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ALGORITHM_TYPES,
  DEFAULT_DP_SIZE,
  VISUALIZATION_MODES,
} from '../constants/index.js';
import { useVisualization } from './useVisualization.js';
import { CATEGORY_CONFIG } from '../registry/categoryConfig.js';
import { createDynamicProgrammingInput } from '../algorithms/dynamicProgramming/index.js';

/**
 * Visualization controller for DP tables.
 *
 * @param {string} algorithmKey
 * @param {number} speed
 * @param {string} mode
 * @param {string} [dpSize] - DP_SIZES preset
 */
export function useDynamicProgrammingVisualization(
  algorithmKey,
  speed,
  mode = VISUALIZATION_MODES.MANUAL,
  dpSize = DEFAULT_DP_SIZE
) {
  const [matrix, setMatrix] = useState(null);
  const [graphArtifacts, setGraphArtifacts] = useState({ badges: [] });

  const executeStep = useCallback(step => {
    setMatrix(step.matrix ?? null);
    setGraphArtifacts(step.graphArtifacts ?? { badges: [] });
  }, []);

  const soundContext = useMemo(
    () => ({
      algorithmType: ALGORITHM_TYPES.DYNAMIC_PROGRAMMING,
      algorithmKey,
    }),
    [algorithmKey]
  );
  const engine = useVisualization({ executeStep, speed, mode, soundContext });

  // Bumped by "Generate New Input" to draw a fresh random input.
  const [inputVersion, setInputVersion] = useState(0);
  const dpContext = useMemo(
    () => createDynamicProgrammingInput(algorithmKey, dpSize),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [algorithmKey, dpSize, inputVersion]
  );

  const loadStepsForCurrentAlgorithm = useCallback(() => {
    const fn =
      CATEGORY_CONFIG[ALGORITHM_TYPES.DYNAMIC_PROGRAMMING].getAlgorithmFn(
        algorithmKey
      );
    engine.loadSteps(fn ? fn(dpContext) : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithmKey, dpContext]);

  const regenerateInput = useCallback(() => setInputVersion(v => v + 1), []);

  useEffect(() => {
    loadStepsForCurrentAlgorithm();
  }, [loadStepsForCurrentAlgorithm]);

  return {
    states: [],
    matrix,
    graphArtifacts,
    dpContext,
    reloadSteps: loadStepsForCurrentAlgorithm,
    regenerateInput,
    ...engine,
  };
}
