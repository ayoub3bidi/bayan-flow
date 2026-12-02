/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import {
  drawerPanelVariants,
  fadeOverlayTransition,
  getChromeTransition,
  OVERLAY_CLASS,
  sheetPanelVariants,
} from '../motion/chromeMotion';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useHeaderBottom } from '../hooks/useHeaderBottom';
import { getFocusableElements } from '../utils/focusableElements';
import SettingsPanel from './SettingsPanel';

/**
 * Settings sheet: full viewport for the canvas-first mobile shell (&lt; lg), or
 * a start-edge drawer (`placement="side"`) while the Blocks panel is docked at
 * the end edge, so the learner's program stays in view.
 * @param {{ placement?: 'full' | 'side' }} props
 */
function SettingsSheet({
  isOpen,
  onClose,
  settingsPanelProps,
  placement = 'full',
}) {
  const { t, i18n } = useTranslation();
  const isSide = placement === 'side';
  const headerBottom = useHeaderBottom(isOpen && isSide);
  const reduceMotion = useReducedMotion();
  const panelRef = useRef(null);

  useBodyScrollLock(isOpen);
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'Tab' && panelRef.current) {
        const focusableElements = getFocusableElements(panelRef.current);
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    // Back to the control that opened the sheet (the settings gear) on close.
    const opener = document.activeElement;
    if (panelRef.current) {
      const closeButton = panelRef.current.querySelector(
        '[data-settings-sheet-close]'
      );
      closeButton?.focus();
    }
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div
            key="settings-sheet-backdrop"
            className={`fixed inset-0 ${OVERLAY_CLASS} z-50`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fadeOverlayTransition(reduceMotion)}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            key="settings-sheet-panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('controls.settingsSheetTitle')}
            style={isSide ? { top: headerBottom } : undefined}
            className={`fixed z-50 flex flex-col bg-surface shadow-2xl overflow-hidden overscroll-contain ${
              isSide ? 'bottom-0 start-0 w-96 max-w-[90vw]' : 'inset-0'
            }`}
            variants={
              isSide
                ? drawerPanelVariants(i18n.dir() !== 'rtl')
                : sheetPanelVariants()
            }
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={getChromeTransition(reduceMotion)}
          >
            <div className="flex items-center justify-between gap-3 shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 border-b border-[var(--color-border-strong)]">
              <h2 className="text-base font-semibold text-text-primary">
                {t('controls.settingsSheetTitle')}
              </h2>
              <button
                type="button"
                data-settings-sheet-close
                onClick={onClose}
                className="inline-flex items-center justify-center h-touch w-touch min-h-touch min-w-touch rounded-lg bg-surface-elevated text-text-primary hover:bg-border touch-manipulation"
                aria-label={t('controls.closeSettings')}
              >
                <X size={20} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
              <SettingsPanel {...settingsPanelProps} />
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export default SettingsSheet;
