/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Container from '../ui/Container';
import Section from '../ui/Section';
import Button from '../ui/Button';
import { marketingEnter } from '../../motion/chromeMotion';

const SECONDARY_LINK_CLASS =
  'rounded-md text-sm text-text-secondary underline-offset-4 transition-colors hover:text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50';

/** Closing call to action: repeats the hero's primary action, not a detour. */
function FinalCTA() {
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
            {t('landing.finalCTA.heading')}
          </h2>
          <p className="landing-body text-text-secondary max-w-2xl mx-auto mb-8">
            {t('landing.finalCTA.description')}
          </p>

          <Button to="/app" variant="cta">
            {t('landing.finalCTA.button')}
          </Button>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link to="/learn" className={SECONDARY_LINK_CLASS}>
              {t('landing.finalCTA.learnPath')}
            </Link>
            <Link to="/journey" className={SECONDARY_LINK_CLASS}>
              {t('landing.finalCTA.journey')}
            </Link>
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}

export default FinalCTA;
