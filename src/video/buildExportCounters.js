/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  SOUND_EVENT_KINDS,
  getSoundEventsForStep,
} from '../utils/soundEvents.js';
import { ELEMENT_STATES } from '../constants/index.js';

/** Sound event kind → counter key (`videoExport.counters.<key>`). Other kinds are not counted. */
const COUNTER_BY_KIND = {
  [SOUND_EVENT_KINDS.COMPARE]: 'comparisons',
  [SOUND_EVENT_KINDS.SWAP]: 'swaps',
  [SOUND_EVENT_KINDS.VISIT]: 'visited',
  [SOUND_EVENT_KINDS.EDGE_CONSIDER]: 'edgesChecked',
  [SOUND_EVENT_KINDS.MATRIX_UPDATE]: 'cellsFilled',
  [SOUND_EVENT_KINDS.PATTERN_SHIFT]: 'shifts',
};

/**
 * Running operation totals per step, counted from the same semantic events
 * the export audio plays, so every category is covered without step changes.
 * Keys keep first-seen order, so the first entries are the run's main operations.
 *
 * @param {{ algorithmType: string, algorithmKey?: string, steps: unknown[] }} opts
 * @returns {Array<Record<string, number>>} one totals object per step
 */
export function buildExportCounters({
  algorithmType,
  algorithmKey = '',
  steps,
}) {
  if (!steps?.length) return [];
  const totals = {};
  return steps.map((step, stepIndex) => {
    const events = getSoundEventsForStep({
      algorithmType,
      algorithmKey,
      step,
      previousStep: stepIndex > 0 ? steps[stepIndex - 1] : null,
      stepIndex,
      totalSteps: steps.length,
    });
    for (const { kind } of events) {
      const key = COUNTER_BY_KIND[kind];
      if (key) totals[key] = (totals[key] ?? 0) + 1;
    }
    // Sound plays one event per step, so a pivot or a found target outranks
    // the compare; an array step that highlights a comparison still is one.
    if (
      step?.states?.includes(ELEMENT_STATES.COMPARING) &&
      !events.some(({ kind }) => kind === SOUND_EVENT_KINDS.COMPARE)
    ) {
      totals.comparisons = (totals.comparisons ?? 0) + 1;
    }
    return { ...totals };
  });
}
