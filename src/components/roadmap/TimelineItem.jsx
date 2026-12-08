/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle,
  Lightning,
  Sparkle,
} from '@phosphor-icons/react';
import YouTubeFacade from '../YouTubeFacade';
import Button from '../ui/Button';
import { extractYoutubeVideoId } from '../../utils/youtubeVideoId';
import { marketingEnter } from '../../motion/chromeMotion';
import { CATEGORY_CONFIG } from '../../registry/categoryConfig';
import { getNodeAppLink } from '../../constants/learningPath';
import { releaseAnchorId } from '../../data/roadmapData';

const STATUS = {
  completed: {
    icon: CheckCircle,
    badgeKey: 'roadmap.status.completed',
    badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    dot: 'bg-emerald-500',
    card: 'border-border',
  },
  'in-progress': {
    icon: Lightning,
    badgeKey: 'roadmap.status.inProgress',
    badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    dot: 'bg-amber-500',
    card: 'border-amber-500/40 shadow-lg shadow-amber-500/5',
    pulse: true,
  },
  planned: {
    icon: Sparkle,
    badgeKey: 'roadmap.status.planned',
    badge: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
    dot: 'bg-sky-500',
    card: 'border-dashed border-sky-500/40',
  },
};

const CHIP_CLASS =
  'inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium text-text-primary transition-colors hover:border-theme-primary/60 hover:text-theme-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50';

// The version marker beside the card already shows the version.
const stripVersion = title => title?.replace(/\s*\(\d+\.\d+\.\d+\)\s*$/, '');

function TimelineItem({
  version,
  date,
  title,
  highlights = [],
  videoUrl,
  articleUrl,
  categoriesAdded = [],
  status,
  index = 0,
}) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const config = STATUS[status] || STATUS.planned;
  const StatusIcon = config.icon;
  const youtubeVideoId = extractYoutubeVideoId(videoUrl);
  const enter = marketingEnter(reduceMotion, Math.min(index, 2) * 0.05);

  return (
    <motion.li
      id={version ? releaseAnchorId(version) : undefined}
      data-testid="timeline-item"
      data-status={status}
      className="relative grid md:grid-cols-[8rem_1fr] gap-x-10 ps-10 md:ps-0 pb-12 md:pb-16 scroll-mt-24"
      initial={enter.initial}
      whileInView={enter.whileInView}
      viewport={{ once: true, margin: '-80px' }}
      transition={enter.transition}
    >
      {/* Node on the spine; offset matches the line drawn in Timeline */}
      <span
        aria-hidden
        className={`absolute top-2 start-4 md:start-[9.25rem] -ms-[7px] w-3.5 h-3.5 rounded-full ring-4 ring-bg ${config.dot}`}
      >
        {config.pulse && !reduceMotion && (
          <span
            className={`absolute inset-0 rounded-full animate-ping ${config.dot}`}
          />
        )}
      </span>

      {/* Version marker (desktop) */}
      <div className="hidden md:block self-start sticky top-24 text-end">
        <p className="font-mono text-2xl font-bold text-text-primary">
          v{version}
        </p>
        <p className="text-sm text-text-secondary">{date}</p>
        {config.pulse && (
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            {t('roadmap.nowBuilding')}
          </p>
        )}
      </div>

      <article
        className={`rounded-2xl border bg-(--color-glass-bg) backdrop-blur-xl p-6 md:p-8 ${config.card} ${
          youtubeVideoId
            ? 'lg:grid lg:grid-cols-[1fr_minmax(0,22rem)] lg:gap-8'
            : ''
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${config.badge}`}
            >
              <StatusIcon weight="bold" className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold">
                {t(config.badgeKey)}
              </span>
            </span>
            <span className="md:hidden font-mono text-sm font-semibold text-text-primary">
              v{version}
            </span>
            <span className="md:hidden text-sm text-text-secondary">
              {date}
            </span>
          </div>

          <h3 className="text-2xl font-bold text-text-primary mb-3">
            {stripVersion(title)}
          </h3>

          <ul className="space-y-2 mb-5">
            {highlights.map((highlight, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-text-secondary leading-relaxed"
              >
                <span
                  className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`}
                  aria-hidden
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          {categoriesAdded.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {categoriesAdded.map(category => {
                const {
                  icon: Icon,
                  i18nTabKey,
                  defaultAlgorithm,
                } = CATEGORY_CONFIG[category];
                return (
                  <Link
                    key={category}
                    to={getNodeAppLink({
                      category,
                      algorithmKey: defaultAlgorithm,
                    })}
                    className={CHIP_CLASS}
                  >
                    <Icon size={14} weight="bold" aria-hidden />
                    {t('roadmap.categoryAdded', { category: t(i18nTabKey) })}
                  </Link>
                );
              })}
            </div>
          )}

          {articleUrl && (
            <a
              href={articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3b82f6] dark:text-[#60a5fa] hover:underline"
            >
              {t('roadmap.timeline.readArticle')}
              <ArrowUpRight size={16} weight="bold" aria-hidden />
            </a>
          )}

          {status === 'planned' && (
            <Button to="/pro" variant="secondary" className="mt-2">
              {t('roadmap.joinWaitlist')}
            </Button>
          )}
        </div>

        {youtubeVideoId && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden mt-6 lg:mt-0 self-center shadow-lg">
            <YouTubeFacade
              videoId={youtubeVideoId}
              title={title}
              className="rounded-lg"
            />
          </div>
        )}
      </article>
    </motion.li>
  );
}

export default TimelineItem;
