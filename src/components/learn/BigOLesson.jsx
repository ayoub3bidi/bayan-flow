/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Confetti, X } from '@phosphor-icons/react';
import { COMPLEXITY_FUNCTIONS } from '@/constants';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { getSearchChecks } from './learnHelpers';
import {
  fadeOverlayTransition,
  modalPanelAnimate,
  modalPanelExit,
  modalPanelInitial,
  modalPanelTransition,
} from '@/motion/chromeMotion';

const CARD_COUNT = 5;
const LIST_SIZES = [8, 1000, 1000000];
const GROWTH_CLASSES = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'];
const SLIDER_MIN = 2;
const SLIDER_MAX = 64;
// Bars are scaled so O(n log n) at the largest n fills the track; O(n²) overflows on purpose.
const BAR_SCALE = COMPLEXITY_FUNCTIONS['O(n log n)'](SLIDER_MAX);

/**
 * A five-card Big O lesson shown from the learning path.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {() => void} props.onComplete  called once the last card is reached
 * @param {boolean} props.isSignedIn
 */
function BigOLesson({ isOpen, onClose, onComplete, isSignedIn }) {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [card, setCard] = useState(0);
  const [n, setN] = useState(16);
  const titleId = useId();
  const dialogRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const isRtl = i18n.dir() === 'rtl';
  const format = value =>
    new Intl.NumberFormat(i18n.language).format(Math.round(value));

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      setCard(0);
      return undefined;
    }
    const prevFocus = document.activeElement;
    dialogRef.current?.focus();
    return () => prevFocus?.focus?.();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && card === CARD_COUNT - 1) onCompleteRef.current();
  }, [isOpen, card]);

  const isLast = card === CARD_COUNT - 1;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const NextIcon = isRtl ? ArrowLeft : ArrowRight;

  const renderCard = () => {
    switch (card) {
      case 0:
        return (
          <>
            <p className="text-text-secondary leading-relaxed mb-5">
              {t('learn.bigO.card1.body')}
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-text-secondary">
                  <th className="py-2 text-start font-semibold">
                    {t('learn.bigO.card1.size')}
                  </th>
                  <th className="py-2 text-end font-semibold">
                    {t('learn.bigO.card1.linear')}
                  </th>
                  <th className="py-2 text-end font-semibold">
                    {t('learn.bigO.card1.binary')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {LIST_SIZES.map(size => {
                  const checks = getSearchChecks(size);
                  return (
                    <tr
                      key={size}
                      className="border-t border-(--color-border-strong) tabular-nums"
                    >
                      <td className="py-2.5 font-semibold text-text-primary">
                        {format(size)}
                      </td>
                      <td className="py-2.5 text-end text-text-primary">
                        {format(checks.linear)}
                      </td>
                      <td className="py-2.5 text-end font-bold text-(--color-success)">
                        {format(checks.binary)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        );
      case 1:
        return (
          <>
            <p className="text-text-secondary leading-relaxed mb-4">
              {t('learn.bigO.card2.body')}
            </p>
            <p className="rounded-xl bg-surface-elevated p-4 text-sm text-text-primary leading-relaxed">
              {t('learn.bigO.card2.tip')}
            </p>
          </>
        );
      case 2:
        return (
          <>
            <p className="text-text-secondary mb-4">
              {t('learn.bigO.card3.body')}
            </p>
            <ul className="space-y-2.5 mb-5">
              {GROWTH_CLASSES.map(cls => {
                const value = COMPLEXITY_FUNCTIONS[cls](n);
                const width = Math.min(
                  100,
                  Math.max(2, (value / BAR_SCALE) * 100)
                );
                return (
                  <li key={cls} className="flex items-center gap-3 text-sm">
                    <span
                      dir="ltr"
                      className="w-24 shrink-0 whitespace-nowrap font-mono font-semibold text-text-primary"
                    >
                      {cls}
                    </span>
                    <span className="relative h-4 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                      <motion.span
                        className="absolute inset-y-0 start-0 rounded-full"
                        style={{
                          backgroundColor:
                            width >= 100
                              ? 'var(--color-error)'
                              : 'var(--color-primary)',
                        }}
                        animate={{ width: `${width}%` }}
                        transition={{ duration: reduceMotion ? 0 : 0.25 }}
                      />
                    </span>
                    <span className="w-14 shrink-0 text-end tabular-nums text-text-secondary">
                      {format(value)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <label className="block text-sm font-semibold text-text-primary">
              {t('learn.bigO.card3.slider', { n })}
              <input
                type="range"
                min={SLIDER_MIN}
                max={SLIDER_MAX}
                value={n}
                onChange={e => setN(Number(e.target.value))}
                className="mt-2 w-full accent-(--color-primary) cursor-pointer"
              />
            </label>
            <p className="mt-3 text-sm text-text-secondary">
              {t('learn.bigO.card3.note')}
            </p>
          </>
        );
      case 3:
        return (
          <p className="text-text-secondary leading-relaxed">
            {t('learn.bigO.card4.body')}
          </p>
        );
      default:
        return (
          <div className="text-center">
            <motion.span
              className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-(--color-warning) text-white"
              initial={reduceMotion ? false : { scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 12 }}
            >
              <Confetti size={34} weight="fill" aria-hidden="true" />
            </motion.span>
            <p className="text-text-secondary leading-relaxed">
              {t('learn.bigO.card5.body')}
            </p>
            {!isSignedIn && (
              <p className="mt-3 text-sm font-semibold text-text-primary">
                {t('learn.bigO.card5.signedOut')}
              </p>
            )}
          </div>
        );
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fadeOverlayTransition(reduceMotion)}
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            onKeyDown={e => e.key === 'Escape' && onClose()}
            onClick={e => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl bg-surface p-6 shadow-2xl outline-none sm:p-8"
            initial={modalPanelInitial(reduceMotion)}
            animate={modalPanelAnimate()}
            exit={modalPanelExit(reduceMotion)}
            transition={modalPanelTransition(reduceMotion)}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t('learn.bigO.close')}
              className="absolute top-4 end-4 flex size-10 items-center justify-center rounded-full text-text-secondary hover:bg-surface-elevated hover:text-text-primary transition-colors cursor-pointer"
            >
              <X size={20} weight="bold" aria-hidden="true" />
            </button>

            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-(--color-warning)">
              {t('learn.bigO.title')}
            </p>
            <div
              className="mb-5 flex gap-1.5"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={CARD_COUNT}
              aria-valuenow={card + 1}
              aria-label={t('learn.bigO.cardProgress', {
                current: card + 1,
                total: CARD_COUNT,
              })}
            >
              {Array.from({ length: CARD_COUNT }, (_, i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                    i <= card ? 'bg-(--color-warning)' : 'bg-surface-elevated'
                  }`}
                />
              ))}
            </div>

            <h2
              id={titleId}
              className="mb-4 pe-8 text-2xl font-bold text-text-primary"
            >
              {t(`learn.bigO.card${card + 1}.title`)}
            </h2>
            <div className="min-h-48">{renderCard()}</div>

            <div className="mt-6 flex items-center justify-between gap-3">
              {card > 0 && !isLast ? (
                <button
                  type="button"
                  onClick={() => setCard(c => c - 1)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl px-4 font-medium text-text-secondary hover:bg-surface-elevated hover:text-text-primary transition-colors cursor-pointer"
                >
                  <BackIcon size={18} weight="bold" aria-hidden="true" />
                  {t('learn.bigO.back')}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => (isLast ? onClose() : setCard(c => c + 1))}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-theme-primary-consistent px-6 font-semibold text-white shadow-[0_4px_0_var(--color-primary-hover)] transition-transform active:translate-y-[3px] active:shadow-none cursor-pointer"
              >
                {isLast ? t('learn.bigO.finish') : t('learn.bigO.next')}
                {!isLast && (
                  <NextIcon size={18} weight="bold" aria-hidden="true" />
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default BigOLesson;
