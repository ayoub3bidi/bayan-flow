/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CaretRight, Path } from '@phosphor-icons/react';

/**
 * Entry to /learn at the top of the settings panel, with progress when signed in.
 *
 * @param {Object} props
 * @param {number} props.done
 * @param {number} props.total
 * @param {boolean} props.isAuthenticated
 */
function LearningPathCard({ done, total, isAuthenticated }) {
  const { t } = useTranslation();
  const subtitle = isAuthenticated
    ? t('learn.progress', { done, total })
    : t('learn.cardSubtitle');

  return (
    <Link
      to="/learn"
      className="group flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 transition-colors duration-200 hover:border-emerald-500/50 hover:bg-emerald-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-[0_3px_0_var(--color-success)] transition-transform duration-200 group-hover:-translate-y-0.5">
        <Path size={20} weight="bold" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-text-primary">
          {t('learn.navLabel')}
        </span>
        <span className="block text-xs text-text-secondary">{subtitle}</span>
        {isAuthenticated && (
          <span
            className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-emerald-500/20"
            aria-hidden="true"
          >
            <span
              className="block h-full rounded-full bg-emerald-500"
              style={{ width: `${total ? (done / total) * 100 : 0}%` }}
            />
          </span>
        )}
      </span>
      <CaretRight
        size={16}
        weight="bold"
        aria-hidden="true"
        className="shrink-0 text-emerald-700 dark:text-emerald-300 rtl:-scale-x-100"
      />
    </Link>
  );
}

export default LearningPathCard;
