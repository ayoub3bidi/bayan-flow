/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Path } from '@phosphor-icons/react';
import Button from '../ui/Button';
import Container from '../ui/Container';
import HeroVisualizerDemo from './HeroVisualizerDemo';
import { TOTAL_ALGORITHM_COUNT } from './landingCounts';
import {
  marketingEnter,
  HOVER_SPRING,
  getChromeTransition,
} from '../../motion/chromeMotion';

function Hero() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative pt-12 pb-20 lg:min-h-[85svh] flex items-center justify-center overflow-hidden">
      <Container className="relative z-10 w-full">
        {/* Mobile stacks copy → demo → actions so the demo is above the fold;
            lg puts copy + actions in the start column and the demo beside them. */}
        <div className="grid gap-8 lg:grid-cols-[2fr_3fr] lg:grid-rows-[auto_auto] lg:gap-x-12 lg:gap-y-0 px-4 sm:px-0">
          <motion.div
            className="text-center lg:text-start lg:self-end"
            initial={{ opacity: reduceMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={getChromeTransition(reduceMotion, 0.4)}
          >
            <motion.h1
              className="landing-h1 text-text-primary mb-6"
              {...marketingEnter(reduceMotion, 0.2)}
            >
              {t('landing.hero.title')}
            </motion.h1>

            <motion.p
              className="landing-body text-text-secondary max-w-xl mx-auto lg:mx-0 lg:mb-8"
              {...marketingEnter(reduceMotion, 0.4)}
            >
              {t('landing.hero.subtitle')}
            </motion.p>
          </motion.div>

          <motion.div
            data-testid="hero-demo-column"
            className="w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
            {...marketingEnter(reduceMotion, 0.5)}
          >
            <HeroVisualizerDemo />
          </motion.div>

          <motion.div
            className="flex flex-col items-center lg:items-start gap-3 lg:self-start"
            {...marketingEnter(reduceMotion, 0.6)}
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={HOVER_SPRING}
            >
              <Button to="/app" variant="cta">
                {t('landing.hero.cta')}
              </Button>
            </motion.div>
            <p className="text-sm text-text-secondary max-w-md text-center lg:text-start">
              {t('landing.hero.freeNote', { count: TOTAL_ALGORITHM_COUNT })}
            </p>
            <Link
              to="/learn"
              className="group mt-1 inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-md text-sm text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50 lg:justify-start"
            >
              <span className="inline-flex items-center gap-1.5">
                <Path size={16} weight="bold" aria-hidden="true" />
                {t('landing.hero.learnPathPrompt')}
              </span>{' '}
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-text-primary underline decoration-theme-primary/60 underline-offset-4">
                {t('landing.hero.learnPathCta')}
                <ArrowRight
                  size={14}
                  weight="bold"
                  aria-hidden="true"
                  className="shrink-0 text-theme-primary transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                />
              </span>
            </Link>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

export default Hero;
