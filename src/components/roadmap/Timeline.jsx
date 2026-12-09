/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion, useScroll } from 'framer-motion';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Container from '../ui/Container';
import TimelineItem from './TimelineItem';
import { roadmapData } from '../../data/roadmapData';

// Spine x offset; TimelineItem places its nodes at the same offset.
const SPINE_CLASS =
  'absolute top-2 bottom-0 start-4 md:start-[9.25rem] -ms-px w-0.5 pointer-events-none';

function Timeline() {
  const reduceMotion = useReducedMotion();
  const listRef = useRef(null);
  const { t, i18n } = useTranslation();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start 60%', 'end 60%'],
  });

  // English lives in roadmapData; fr/ar override date/title/highlights by id.
  const localizedCheckpoint = id => {
    const key = `roadmap.checkpoints.${id}`;
    return i18n.exists(key) ? t(key, { returnObjects: true }) : {};
  };

  return (
    <section
      data-testid="timeline"
      className="relative py-16 md:py-20 bg-surface"
    >
      <Container>
        <div ref={listRef} className="relative max-w-6xl mx-auto">
          <div aria-hidden className={`${SPINE_CLASS} bg-border`} />
          <motion.div
            aria-hidden
            data-testid="timeline-spine-fill"
            className={`${SPINE_CLASS} origin-top bg-linear-to-b from-emerald-500 to-theme-primary`}
            style={{ scaleY: reduceMotion ? 1 : scrollYProgress }}
          />
          <ol>
            {roadmapData.map((item, index) => (
              <TimelineItem
                key={item.id}
                {...item}
                {...localizedCheckpoint(item.id)}
                index={index}
              />
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

export default Timeline;
