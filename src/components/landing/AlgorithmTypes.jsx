/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Lock } from '@phosphor-icons/react';
import Container from '../ui/Container';
import Section from '../ui/Section';
import { ALGORITHM_TYPE_LIST } from '../../constants';
import { CATEGORY_CONFIG } from '../../registry/categoryConfig';
import { getNodeAppLink } from '../../constants/learningPath';
import { isAlgorithmFreeForAnonymous } from '../../constants/algorithmEntitlements';
import { useAuth } from '../../hooks/useAuth';
import { marketingEnter } from '../../motion/chromeMotion';

/** A lone last tile (e.g. the 7th of 7 on a 3-column grid) spans its whole row. */
const getTileSpanClass = (index, count) =>
  index === count - 1 && count % 3 === 1 ? 'lg:col-span-3' : '';

const CHIP_CLASS =
  'inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-medium text-text-primary transition-colors hover:border-theme-primary/60 hover:text-theme-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-primary/50';

function AlgorithmTypes() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { isAuthenticated, isLoading } = useAuth();
  // Locks are a hint for signed-out visitors; the app's algorithm_lock gate stays the authority.
  const showLocks = !isLoading && !isAuthenticated;

  const categories = ALGORITHM_TYPE_LIST.filter(
    type => CATEGORY_CONFIG[type]
  ).map(type => {
    const cfg = CATEGORY_CONFIG[type];
    return {
      type,
      Icon: cfg.icon,
      title: t(`landing.algorithmTypes.${type}.title`, {
        defaultValue: t(`modes.${type}`),
      }),
      description: t(`landing.algorithmTypes.${type}.description`),
      algorithms: cfg.algorithmKeys.map(key => ({
        key,
        name: t(`${cfg.i18nPrefix}.${key}`),
        href: getNodeAppLink({ category: type, algorithmKey: key }),
        locked: showLocks && !isAlgorithmFreeForAnonymous(key, type),
      })),
    };
  });

  return (
    <Section className="relative" id="algorithms">
      <Container>
        <motion.div
          {...marketingEnter(reduceMotion)}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="landing-h2 text-text-primary mb-4">
            {t('landing.algorithmTypes.heading')}
          </h2>
          <p className="landing-body text-text-secondary max-w-2xl mx-auto">
            {t('landing.algorithmTypes.subheading')}
          </p>
          {showLocks && (
            <p
              data-testid="algorithm-lock-legend"
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-text-secondary"
            >
              <Lock size={14} weight="bold" aria-hidden="true" />
              {t('landing.algorithmTypes.lockLegend')}
            </p>
          )}
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <motion.div
              key={category.type}
              data-testid={`algorithm-type-${category.type}`}
              {...marketingEnter(reduceMotion, index * 0.05)}
              viewport={{ once: true, amount: 0.2 }}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-(--color-glass-bg) p-6 shadow-sm ${getTileSpanClass(index, categories.length)}`}
            >
              <span
                aria-hidden="true"
                data-testid={`algorithm-type-count-${category.type}`}
                className="landing-h2 pointer-events-none select-none absolute -top-6 end-3 text-[8rem]! leading-none! tabular-nums text-theme-primary opacity-[0.07] transition duration-300 group-hover:translate-y-1 group-hover:opacity-[0.14] dark:opacity-[0.09] dark:group-hover:opacity-[0.16]"
              >
                {category.algorithms.length}
              </span>
              <div className="relative mb-3 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-theme-primary/10 text-theme-primary">
                  <category.Icon size={20} weight="bold" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-text-primary">
                  {category.title}
                  <span className="sr-only">
                    {' '}
                    (
                    {t('landing.algorithmTypes.count', {
                      count: category.algorithms.length,
                    })}
                    )
                  </span>
                </h3>
              </div>
              <p className="relative mb-4 text-sm leading-relaxed text-text-secondary">
                {category.description}
              </p>
              <ul className="relative mt-auto flex flex-wrap gap-2 list-none p-0">
                {category.algorithms.map(algo => (
                  <li key={algo.key}>
                    <Link to={algo.href} className={CHIP_CLASS}>
                      {algo.locked && (
                        <>
                          <Lock
                            size={12}
                            weight="bold"
                            aria-hidden="true"
                            className="text-text-secondary"
                          />
                          <span className="sr-only">
                            {t('landing.algorithmTypes.locked')}
                          </span>
                        </>
                      )}
                      {algo.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </Container>
    </Section>
  );
}

export default AlgorithmTypes;
