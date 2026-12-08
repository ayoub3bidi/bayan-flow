/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  SpeakerHigh,
  ArrowsOut,
  Lightbulb,
  VideoCamera,
  TextAlignLeft,
  NotePencil,
} from '@phosphor-icons/react';
import Container from '../ui/Container';
import Section from '../ui/Section';
import { marketingEnter } from '../../motion/chromeMotion';
import { TOTAL_ALGORITHM_COUNT } from './landingCounts';

/** Real app screenshots (dark theme) in public/landing/, sized for a ~600px column. */
const SPOTLIGHTS = [
  {
    key: 'control',
    src: '/landing/steps.webp',
    width: 1200,
    height: 989,
    crop: 'object-top',
  },
  // Anchored to the bottom so the run output stays in frame.
  {
    key: 'python',
    src: '/landing/python.webp',
    width: 1200,
    height: 1509,
    crop: 'object-bottom',
  },
  {
    key: 'blocks',
    src: '/landing/blocks.webp',
    width: 1200,
    height: 1298,
    crop: 'object-top',
  },
];

const MORE_FEATURES = [
  { key: 'pseudocode', Icon: TextAlignLeft },
  { key: 'insight', Icon: Lightbulb },
  { key: 'notes', Icon: NotePencil },
  { key: 'sound', Icon: SpeakerHigh },
  { key: 'fullscreen', Icon: ArrowsOut },
  { key: 'videoExport', Icon: VideoCamera },
];

function Features() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <Section className="relative" id="features">
      <Container>
        <motion.div
          {...marketingEnter(reduceMotion)}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="landing-h2 text-text-primary mb-4">
            {t('landing.features.heading')}
          </h2>
          <p className="landing-body text-text-secondary max-w-2xl mx-auto">
            {t('landing.features.subheading')}
          </p>
        </motion.div>

        <div className="flex flex-col gap-16 lg:gap-20">
          {SPOTLIGHTS.map((spot, index) => {
            const base = `landing.features.spotlights.${spot.key}`;
            const badge = t(`${base}.badge`, { defaultValue: '' });
            return (
              <motion.article
                key={spot.key}
                data-testid={`feature-spotlight-${spot.key}`}
                {...marketingEnter(reduceMotion)}
                viewport={{ once: true, amount: 0.2 }}
                className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
              >
                <div className={index % 2 === 1 ? 'lg:order-last' : ''}>
                  <div className="mb-4 flex items-center gap-3">
                    <h3 className="text-2xl md:text-3xl font-bold text-text-primary">
                      {t(`${base}.title`)}
                    </h3>
                    {badge && (
                      <span className="rounded-full border border-theme-primary/30 bg-theme-primary/10 px-2.5 py-0.5 text-xs font-semibold text-theme-primary">
                        {badge}
                      </span>
                    )}
                  </div>
                  <p className="landing-body text-text-secondary">
                    {t(`${base}.description`, { count: TOTAL_ALGORITHM_COUNT })}
                  </p>
                </div>
                <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
                  <img
                    src={spot.src}
                    alt={t(`${base}.alt`)}
                    width={spot.width}
                    height={spot.height}
                    loading="lazy"
                    decoding="async"
                    className={`block aspect-4/3 w-full object-cover ${spot.crop}`}
                  />
                </div>
              </motion.article>
            );
          })}
        </div>

        <ul className="mt-20 grid list-none gap-x-8 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {MORE_FEATURES.map(feature => (
            <li key={feature.key} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-theme-primary/10 text-theme-primary">
                <feature.Icon size={20} weight="bold" aria-hidden="true" />
              </span>
              <div>
                <h3 className="mb-1 text-base font-semibold text-text-primary">
                  {t(`landing.features.${feature.key}.title`)}
                </h3>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {t(`landing.features.${feature.key}.description`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export default Features;
