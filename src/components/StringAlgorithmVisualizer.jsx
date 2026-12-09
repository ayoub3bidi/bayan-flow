/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { resolveStepDescription } from '../utils/resolveStepDescription.js';
import {
  getCharStripLayout,
  getCharStripWindowStart,
} from '../utils/charStripLayout.js';
import {
  getCharStripCellStyle,
  getCharStripLegendStates,
} from '../utils/charStripStyles.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import ComplexityPanel from './ComplexityPanel';
import AutoHidingLegend from './AutoHidingLegend';
import CharStripSvg from './CharStripSvg';
import TrieSvg from './TrieSvg';

// Narrow screens get a viewBox close to real pixels, so `minCell` stays readable.
const WIDE_VIEWPORT = Object.freeze({ width: 960, height: 400 });
const NARROW_VIEWPORT = Object.freeze({ width: 360, height: 300 });
// With a trie (Aho-Corasick) the strip gets a shorter box and the trie goes under it.
const WITH_TRIE = Object.freeze({
  wide: { strip: 300, trie: 340 },
  narrow: { strip: 170, trie: 210 },
});

const STRIP_COLORS = Object.freeze({
  border: 'var(--color-border-strong)',
  label: 'var(--color-text-secondary)',
  index: 'var(--color-text-secondary)',
  pointer: 'var(--color-accent)',
});

const TRIE_COLORS = Object.freeze({
  border: 'var(--color-border-strong)',
  edge: 'var(--color-text-secondary)',
  active: 'var(--color-accent)',
  label: 'var(--color-text-primary)',
});

function StringAlgorithmVisualizer({
  strip = null,
  trie = null,
  graphArtifacts = {},
  description,
  isComplete,
  algorithm,
}) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const isNarrow = useMediaQuery('(max-width: 639px)');
  const descriptionText = resolveStepDescription(description);
  const [showComplexityPanel, setShowComplexityPanel] = useState(false);

  useEffect(() => {
    if (isComplete) {
      const timer = setTimeout(() => setShowComplexityPanel(true), 1000);
      return () => clearTimeout(timer);
    }
    setShowComplexityPanel(false);
  }, [isComplete]);

  if (showComplexityPanel) {
    return (
      <div className="relative w-full h-full">
        <ComplexityPanel
          algorithm={algorithm}
          complexityDataset="stringAlgorithms"
        />
      </div>
    );
  }

  const badgeItems = Array.isArray(graphArtifacts.badges)
    ? graphArtifacts.badges
    : [];
  const viewport = isNarrow ? NARROW_VIEWPORT : WIDE_VIEWPORT;
  const trieBox = trie ? WITH_TRIE[isNarrow ? 'narrow' : 'wide'] : null;
  const stripHeight = trieBox?.strip ?? viewport.height;
  const trieHeight = trieBox?.trie ?? 0;
  const text = strip?.text ?? [];
  const layout = getCharStripLayout({
    textLength: text.length,
    viewportWidth: viewport.width,
    viewportHeight: stripHeight,
    sidePadding: isNarrow ? 8 : 24,
    labelWidth: isNarrow ? 36 : 56,
    minCell: isNarrow ? 26 : 30,
  });
  const offset = strip?.offset ?? 0;
  const textPointer = strip?.pointers?.find(pointer => pointer.row === 'text');
  const windowStart = getCharStripWindowStart(layout, {
    textLength: text.length,
    offset,
    patternLength: strip?.pattern?.length ?? 0,
    focusIndex: textPointer?.index ?? null,
  });
  const renderSlide = (x, children) => (
    <motion.g
      initial={false}
      animate={{ x }}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.35, ease: 'easeOut' }
      }
    >
      {children}
    </motion.g>
  );

  return (
    <div className="w-full h-full rounded-xl shadow-2xl overflow-hidden relative bg-surface flex flex-col px-3 pb-24 pt-4 sm:px-5 sm:pb-28 sm:pt-6">
      <AutoHidingLegend
        legendItems={getCharStripLegendStates(algorithm).map(state => ({
          state,
          label: t(`legend.stringAlgorithms.${state}`),
          color: getCharStripCellStyle(state).fill,
        }))}
        isComplete={isComplete}
      />
      <div className="mb-3 flex min-h-14 shrink-0 flex-wrap content-start justify-center gap-2 px-12 sm:mb-4 sm:min-h-16">
        {badgeItems.map(badge => (
          <span
            key={badge.id}
            dir="auto"
            className="inline-flex max-w-full items-center rounded-2xl border border-gray-300 bg-surface-elevated px-3 py-1 text-center text-xs font-mono font-semibold text-text-primary shadow-sm"
          >
            {resolveStepDescription(
              isNarrow && badge.compactText ? badge.compactText : badge.text
            )}
          </span>
        ))}
      </div>
      <div className="flex-1 min-h-0">
        <div className="mx-auto flex h-full w-full max-w-5xl flex-col items-center justify-start pt-2 sm:pt-3">
          <div
            data-testid="char-strip-frame"
            data-windowed={layout.windowed}
            dir="ltr"
            className="flex-1 min-h-0 w-full overflow-hidden rounded-xl border border-[var(--color-border-strong)] bg-surface-elevated px-1 py-3 sm:px-4 sm:py-5"
          >
            {strip ? (
              <svg
                viewBox={`0 0 ${viewport.width} ${stripHeight + trieHeight}`}
                preserveAspectRatio="xMidYMid meet"
                className="h-full w-full"
                role="img"
                aria-label={t('visualization.charStrip')}
              >
                <CharStripSvg
                  strip={strip}
                  layout={layout}
                  offset={offset}
                  windowStart={windowStart}
                  colors={STRIP_COLORS}
                  renderSlide={renderSlide}
                />
                {trie ? (
                  <TrieSvg
                    trie={trie}
                    x={isNarrow ? 8 : 48}
                    y={stripHeight}
                    width={viewport.width - (isNarrow ? 16 : 96)}
                    height={trieHeight}
                    colors={TRIE_COLORS}
                  />
                ) : null}
              </svg>
            ) : null}
          </div>
        </div>
      </div>
      {description ? (
        <motion.div
          key={descriptionText}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute bottom-4 sm:bottom-6 left-1/2 max-w-lg w-[90%] -translate-x-1/2 transform"
        >
          <div className="rounded-full border-2 border-gray-200 bg-surface-elevated px-4 py-3 shadow-xl">
            <p className="text-center text-xs font-semibold text-text-primary sm:text-sm">
              {descriptionText}
            </p>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}

export default StringAlgorithmVisualizer;
