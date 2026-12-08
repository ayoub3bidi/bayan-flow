/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import YouTubeFacade from '../YouTubeFacade';
import Container from '../ui/Container';
import Section from '../ui/Section';
import { marketingEnter } from '../../motion/chromeMotion';

const YOUTUBE_VIDEO_ID = 'EmyTsj1DzA4';

function ClaritySection() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <Section>
      <Container>
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <motion.div
            className="lg:w-2/5"
            {...marketingEnter(reduceMotion)}
            viewport={{ once: true }}
          >
            <h2 className="landing-h2 text-text-primary mb-6">
              {t('landing.clarity.heading')}
            </h2>
            <p className="landing-body text-text-secondary">
              {t('landing.clarity.description')}
            </p>
          </motion.div>

          <motion.div
            className="lg:w-3/5 w-full"
            {...marketingEnter(reduceMotion, 0.1)}
            viewport={{ once: true }}
          >
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-black shadow-2xl">
              <YouTubeFacade
                videoId={YOUTUBE_VIDEO_ID}
                title={t('landing.clarity.videoTitle')}
                embedParams="modestbranding=1"
                posterSrc="/thumbnails/EmyTsj1DzA4.webp"
                className="rounded-2xl"
              />
            </div>
          </motion.div>
        </div>
      </Container>
    </Section>
  );
}

export default ClaritySection;
