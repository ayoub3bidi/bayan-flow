/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowClockwise, ArrowRight } from '@phosphor-icons/react';
import ArrayVisualizer from '../ArrayVisualizer';
import { useSortingVisualization } from '../../hooks/useSortingVisualization';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import {
  ALGORITHM_TYPES,
  ELEMENT_STATES,
  SORTING_ALGORITHMS,
  VISUALIZATION_MODES,
} from '../../constants';
import { CATEGORY_CONFIG } from '../../registry/categoryConfig';
import { getNodeAppLink } from '../../constants/learningPath';
import {
  HERO_DEMO_SIZE,
  HERO_DEMO_SIZE_LG,
  HERO_LOOP_PAUSE_MS,
  HERO_STEP_MS,
} from './heroVisualizerDemoConfig';

const HERO_ALGORITHM_KEY = SORTING_ALGORITHMS.BUBBLE_SORT;
const HERO_APP_LINK = getNodeAppLink({
  category: ALGORITHM_TYPES.SORTING,
  algorithmKey: HERO_ALGORITHM_KEY,
});

const generateHeroArray = size =>
  CATEGORY_CONFIG[ALGORITHM_TYPES.SORTING].generateData(size);

/**
 * Landing hero demo. Lives outside VisualizerApp, so its runs never touch the
 * anonymous run counter (consumeRunIfNeeded); it is a marketing preview only.
 */
function HeroVisualizerDemo() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const isLarge = useMediaQuery('(min-width: 1024px)');
  const size = isLarge ? HERO_DEMO_SIZE_LG : HERO_DEMO_SIZE;

  // Same generator as /app sorting. Replaced only on restart, never mid-run.
  const [initialArray, setInitialArray] = useState(() =>
    generateHeroArray(size)
  );
  const pendingStartRef = useRef(true);

  const visualization = useSortingVisualization(
    HERO_ALGORITHM_KEY,
    initialArray,
    HERO_STEP_MS,
    VISUALIZATION_MODES.AUTOPLAY,
    { enableSound: false }
  );

  const {
    array,
    states,
    elementIds,
    maxValue,
    description,
    isComplete,
    isPlaying,
    play,
    totalSteps,
    currentStep,
  } = visualization;

  const restart = useCallback(() => {
    pendingStartRef.current = true;
    setInitialArray(generateHeroArray(size));
  }, [size]);

  // Start once fresh steps are loaded: play() closes over isComplete/currentStep,
  // so wait for the render where the new run reports step 0 and not complete.
  useEffect(() => {
    if (reduceMotion || !pendingStartRef.current) return;
    if (totalSteps === 0 || isComplete || isPlaying || currentStep !== 0)
      return;
    pendingStartRef.current = false;
    play();
  }, [reduceMotion, totalSteps, isComplete, isPlaying, currentStep, play]);

  // Loop: after a short pause on the sorted state, shuffle and run again.
  useEffect(() => {
    if (reduceMotion || !isComplete) return undefined;
    const timer = setTimeout(restart, HERO_LOOP_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion, isComplete, restart]);

  const staticSortedArray = useMemo(
    () => [...initialArray].sort((a, b) => a - b),
    [initialArray]
  );
  const staticSortedStates = useMemo(
    () => Array(initialArray.length).fill(ELEMENT_STATES.SORTED),
    [initialArray]
  );

  const displayArray = reduceMotion ? staticSortedArray : array;
  const displayStates = reduceMotion ? staticSortedStates : states;
  const shownStep = totalSteps > 0 ? currentStep + 1 : 0;

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-border bg-surface/60 shadow-xl backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="shrink-0 text-sm font-semibold text-text-primary">
            {t(`algorithms.sorting.${HERO_ALGORITHM_KEY}`)}
          </span>
          {!reduceMotion && (
            <span
              data-testid="hero-demo-step"
              className="hidden shrink-0 text-xs tabular-nums text-text-secondary sm:inline"
            >
              {t('landing.hero.demo.step', {
                current: shownStep,
                total: totalSteps,
              })}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {!reduceMotion && (
            <button
              type="button"
              onClick={restart}
              className="inline-flex min-h-touch items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50"
            >
              <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">
                {t('landing.hero.demo.shuffle')}
              </span>
            </button>
          )}
          <Link
            to={HERO_APP_LINK}
            className="group inline-flex min-h-touch items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-text-primary transition-colors hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50"
          >
            {t('landing.hero.demo.openInApp')}
            <ArrowRight
              size={14}
              weight="bold"
              aria-hidden="true"
              className="text-theme-primary transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      <div
        data-testid="hero-visualizer-demo"
        data-reduced-motion={reduceMotion ? 'true' : 'false'}
        data-current-step={reduceMotion ? 0 : currentStep}
        data-complete={isComplete ? 'true' : 'false'}
        data-array-size={initialArray.length}
        className="w-full max-w-full h-64 sm:h-auto sm:min-h-96 lg:min-h-112 sm:aspect-4/3 max-h-128 pointer-events-none"
        aria-hidden="true"
      >
        <ArrayVisualizer
          array={displayArray}
          states={displayStates}
          elementIds={reduceMotion ? null : elementIds}
          maxValue={maxValue}
          description={reduceMotion ? '' : description}
          isComplete={false}
          algorithm={HERO_ALGORITHM_KEY}
          mode={VISUALIZATION_MODES.AUTOPLAY}
          showChrome={false}
          showCaption={!reduceMotion}
          interactive={false}
        />
      </div>
    </div>
  );
}

export default HeroVisualizerDemo;
