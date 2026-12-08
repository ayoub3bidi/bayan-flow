/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from '@phosphor-icons/react';
import Container from '../ui/Container';
import Section from '../ui/Section';
import Button from '../ui/Button';
import { marketingEnter } from '../../motion/chromeMotion';

const DEVLOG_PLAYLIST_URL =
  'https://www.youtube.com/playlist?list=PLxwZj5_tQTaWbGevDtdrm8ajz9MBnLWTm';

const SECONDARY_LINK_CLASS =
  'inline-flex items-center gap-1 rounded-md text-sm text-text-secondary underline-offset-4 transition-colors hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50';

/** Closing actions so the journey ends in a next step, not a dead end. */
function JourneyNextSteps() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <Section className="relative">
      <Container>
        <motion.div
          {...marketingEnter(reduceMotion)}
          viewport={{ once: true, amount: 0.3 }}
          className="text-center"
        >
          <h2 className="landing-h2 text-text-primary mb-4">
            {t('roadmap.nextSteps.heading')}
          </h2>
          <p className="landing-body text-text-secondary max-w-2xl mx-auto mb-8">
            {t('roadmap.nextSteps.description')}
          </p>

          <Button to="/app" variant="cta">
            {t('roadmap.nextSteps.openApp')}
          </Button>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link to="/pro" className={SECONDARY_LINK_CLASS}>
              {t('roadmap.nextSteps.joinWaitlist')}
            </Link>
            <a
              href={DEVLOG_PLAYLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={SECONDARY_LINK_CLASS}
            >
              {t('roadmap.nextSteps.watchDevlogs')}
              <ArrowUpRight size={14} weight="bold" aria-hidden />
            </a>
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}

export default JourneyNextSteps;
