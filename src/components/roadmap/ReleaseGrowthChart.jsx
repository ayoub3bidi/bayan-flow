/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { roadmapData, releaseAnchorId } from '../../data/roadmapData';
import { getChromeTransition } from '../../motion/chromeMotion';

const BAR_CLASS = {
  completed: 'bg-linear-to-t from-theme-primary to-sky-400',
  'in-progress': 'bg-linear-to-t from-amber-500 to-amber-300',
  planned: 'border-2 border-dashed border-sky-500/60 bg-sky-500/5',
};

const counts = roadmapData.map(r => r.algorithmCount).filter(Boolean);
const MAX_COUNT = Math.max(...counts);
// A planned release has no count yet: draw it at the latest known height.
const LATEST_COUNT = counts[counts.length - 1];

/** The library's growth, one bar per release; each bar jumps to its card. */
function ReleaseGrowthChart() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  const jumpTo = version => {
    document.getElementById(releaseAnchorId(version))?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div data-testid="release-growth-chart" className="mx-auto max-w-2xl">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary mb-4">
        {t('roadmap.chart.heading')}
      </h2>
      <ol className="flex h-48 sm:h-56 items-stretch justify-center gap-2 sm:gap-4">
        {roadmapData.map((release, i) => {
          const count = release.algorithmCount;
          const height = ((count ?? LATEST_COUNT) / MAX_COUNT) * 100;
          const label = count
            ? t('roadmap.chart.bar', { version: release.version, count })
            : t('roadmap.chart.barPlanned', { version: release.version });

          return (
            <li key={release.id} className="flex-1 min-w-0 max-w-20">
              <button
                type="button"
                onClick={() => jumpTo(release.version)}
                aria-label={label}
                title={label}
                className="group flex h-full w-full cursor-pointer flex-col items-center gap-1.5 rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50"
              >
                <span className="flex w-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-sm font-bold tabular-nums text-text-primary">
                    {count ?? '?'}
                  </span>
                  <motion.span
                    className={`block w-full origin-bottom rounded-t-md transition-[filter] group-hover:brightness-125 ${BAR_CLASS[release.status] ?? BAR_CLASS.planned}`}
                    // 85% leaves room for the count label above the tallest bar
                    style={{ height: `${height * 0.85}%` }}
                    initial={{ scaleY: reduceMotion ? 1 : 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      ...getChromeTransition(reduceMotion, 0.6),
                      delay: reduceMotion ? 0 : 0.5 + i * 0.12,
                    }}
                  />
                </span>
                {/* Short form (v0.5) keeps 7 bars inside a phone screen */}
                <span className="font-mono text-xs text-text-secondary group-hover:text-text-primary">
                  {`v${release.version.replace(/\.0$/, '')}`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs text-text-tertiary">
        {t('roadmap.chart.hint')}
      </p>
    </div>
  );
}

export default ReleaseGrowthChart;
