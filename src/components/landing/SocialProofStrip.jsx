/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Function as FunctionIcon,
  SquaresFour,
  Translate,
} from '@phosphor-icons/react';
import Container from '../ui/Container';
import { CATEGORY_COUNT, TOTAL_ALGORITHM_COUNT } from './landingCounts';
import { marketingEnter } from '../../motion/chromeMotion';

/** Add a stat here to add a tile. */
const STATS = [
  { key: 'algorithms', value: TOTAL_ALGORITHM_COUNT, Icon: FunctionIcon },
  { key: 'categories', value: CATEGORY_COUNT, Icon: SquaresFour },
  { key: 'languages', value: 3, Icon: Translate },
];

const DIGITS = '0123456789'.split('');
/** Full 0–9 spins each digit makes before landing. */
const SPINS = 2;
/** Row height of one digit, in em, so the roll offset is font-size independent. */
const ROW_EM = 1.1;
const ODOMETER_EASE = [0.16, 1, 0.3, 1];

/**
 * Odometer: each digit rolls through 0–9 `SPINS` times and settles, staggered from the
 * last digit. Screen readers, tests and reduced motion get the plain number.
 */
function Odometer({ value, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10%' });
  const reduceMotion = useReducedMotion();
  const digits = String(value).split('');

  if (reduceMotion) {
    return <span className="tabular-nums">{value}</span>;
  }

  return (
    <span ref={ref} className="inline-flex tabular-nums">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex">
        {digits.map((digit, i) => {
          const target = SPINS * 10 + Number(digit);
          return (
            <span
              key={i}
              className="relative inline-block overflow-hidden"
              style={{ height: `${ROW_EM}em` }}
            >
              <motion.span
                className="flex flex-col"
                initial={{ y: '0em' }}
                animate={{ y: inView ? `-${target * ROW_EM}em` : '0em' }}
                transition={{
                  duration: 1.8 + (digits.length - 1 - i) * 0.25,
                  delay,
                  ease: ODOMETER_EASE,
                }}
              >
                {Array.from({ length: SPINS + 1 }, () => DIGITS)
                  .flat()
                  .map((d, row) => (
                    <span
                      key={row}
                      className="block text-center"
                      style={{
                        height: `${ROW_EM}em`,
                        lineHeight: `${ROW_EM}em`,
                      }}
                    >
                      {d}
                    </span>
                  ))}
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

/**
 * Honest product signals only — no fake logos or inflated metrics.
 * Mounted from LandingPage only when SHOW_LANDING_SOCIAL_PROOF is true.
 */
function SocialProofStrip() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <section
      data-testid="social-proof-strip"
      className="relative py-14 md:py-20"
      aria-label={t('landing.socialProof.ariaLabel')}
    >
      <Container>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6 list-none m-0 p-0">
          {STATS.map((stat, index) => (
            <motion.li
              key={stat.key}
              data-testid={`social-proof-${stat.key}`}
              {...marketingEnter(reduceMotion, index * 0.08)}
              viewport={{ once: true, amount: 0.3 }}
              className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-(--color-glass-border) bg-(--color-glass-bg) px-5 py-8 text-center shadow-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-theme-primary/40 hover:shadow-lg hover:shadow-theme-primary/10 md:py-10"
            >
              <stat.Icon
                aria-hidden="true"
                data-testid={`social-proof-icon-${stat.key}`}
                weight="bold"
                className="pointer-events-none absolute -bottom-6 -end-6 h-36 w-36 -rotate-12 text-theme-primary opacity-[0.07] transition duration-300 group-hover:-rotate-6 group-hover:opacity-[0.14] dark:opacity-[0.09] dark:group-hover:opacity-[0.16]"
              />
              <span className="relative landing-h2 mb-2 text-5xl! leading-none! text-black md:text-6xl! dark:text-white">
                <Odometer value={stat.value} delay={0.2 + index * 0.12} />
              </span>
              <span className="relative text-sm font-semibold text-text-primary">
                {t(`landing.socialProof.items.${stat.key}.label`)}
              </span>
              <span className="relative mt-1 text-xs md:text-sm text-text-secondary">
                {t(`landing.socialProof.items.${stat.key}.caption`)}
              </span>
            </motion.li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export default SocialProofStrip;
