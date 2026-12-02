/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Check, LockSimple, Sparkle } from '@phosphor-icons/react';

/** @typedef {'done' | 'current' | 'upcoming' | 'soon' | 'pro'} PathNodeState */

const FILL_BY_STATE = {
  done: { fill: 'var(--node-fill)', edge: 'var(--node-edge)', ink: '#fff' },
  current: { fill: 'var(--node-fill)', edge: 'var(--node-edge)', ink: '#fff' },
  upcoming: {
    fill: 'var(--color-surface-elevated)',
    edge: 'var(--color-border-strong)',
    ink: 'var(--color-text-tertiary)',
  },
  soon: {
    fill: 'var(--color-surface)',
    edge: 'var(--color-border-strong)',
    ink: 'var(--color-text-tertiary)',
  },
  pro: {
    fill: 'var(--color-pro-banner-bg)',
    edge: 'var(--color-pro-banner-border)',
    ink: 'var(--color-pro-banner-text)',
  },
};

/**
 * One round, pressable step on the learning path.
 *
 * @param {Object} props
 * @param {string} props.label
 * @param {PathNodeState} props.state
 * @param {import('react').ElementType} props.icon
 * @param {number} props.offset         horizontal shift in px (already mirrored for RTL)
 * @param {boolean} [props.locked]      signed-out visitor cannot open this step
 * @param {string} [props.hint]         short explanation shown under soon/pro nodes
 * @param {boolean} props.reduceMotion
 * @param {() => void} props.onClick
 */
function PathNode({
  label,
  state,
  icon,
  offset,
  locked = false,
  hint,
  reduceMotion,
  onClick,
}) {
  const { t } = useTranslation();
  const Icon = icon;
  const colors = FILL_BY_STATE[state];
  const isCurrent = state === 'current';
  const stateLabel = locked
    ? t('learn.states.locked')
    : state === 'upcoming'
      ? ''
      : t(`learn.states.${state}`);

  return (
    <motion.li
      className="relative flex flex-col items-center w-44"
      style={{ x: offset }}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {isCurrent && (
        <motion.span
          aria-hidden="true"
          className="mb-3 rounded-xl px-3 py-1 text-sm font-bold uppercase tracking-wide text-white"
          style={{
            backgroundColor: 'var(--node-fill)',
            boxShadow: '0 3px 0 var(--node-edge)',
          }}
          animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {t('learn.start')}
        </motion.span>
      )}

      <span className="relative">
        {isCurrent && !reduceMotion && (
          <motion.span
            aria-hidden="true"
            className="absolute -inset-2 rounded-full border-4"
            style={{ borderColor: 'var(--node-fill)' }}
            animate={{ opacity: [0.6, 0], scale: [1, 1.25] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <button
          type="button"
          onClick={onClick}
          aria-label={stateLabel ? `${label}, ${stateLabel}` : label}
          aria-current={isCurrent ? 'step' : undefined}
          className={`relative flex size-[72px] cursor-pointer items-center justify-center rounded-full transition-[transform,box-shadow] duration-150 active:translate-y-[5px] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-(--color-primary) ${
            state === 'soon' ? 'border-2 border-dashed' : ''
          }`}
          style={{
            backgroundColor: colors.fill,
            borderColor: state === 'soon' ? colors.edge : undefined,
            boxShadow: `0 6px 0 ${colors.edge}`,
            color: colors.ink,
          }}
        >
          {state === 'done' ? (
            <motion.span
              initial={reduceMotion ? false : { scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 400, damping: 14 }}
              className="flex"
            >
              <Check size={34} weight="bold" aria-hidden="true" />
            </motion.span>
          ) : state === 'pro' ? (
            <Sparkle size={32} weight="fill" aria-hidden="true" />
          ) : (
            <Icon size={32} weight="bold" aria-hidden="true" />
          )}
          {locked && (
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -end-1 flex size-7 items-center justify-center rounded-full bg-surface text-text-secondary shadow ring-2 ring-bg"
            >
              <LockSimple size={15} weight="bold" />
            </span>
          )}
          {(state === 'soon' || state === 'pro') && (
            <span
              aria-hidden="true"
              className={`absolute -top-2 -end-3 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase shadow ring-2 ring-bg ${
                state === 'pro'
                  ? 'bg-(--color-pro-banner-cta-bg) text-(--color-pro-banner-cta-text)'
                  : 'bg-surface-elevated text-text-secondary'
              }`}
            >
              {t(`learn.states.${state}`)}
            </span>
          )}
        </button>
      </span>

      <span
        className={`mt-4 text-center text-sm font-semibold leading-tight ${
          state === 'upcoming' || state === 'soon'
            ? 'text-text-secondary'
            : 'text-text-primary'
        }`}
      >
        {label}
      </span>
      {hint && (
        <span className="mt-1 text-center text-xs leading-snug text-text-secondary">
          {hint}
        </span>
      )}
    </motion.li>
  );
}

export default PathNode;
