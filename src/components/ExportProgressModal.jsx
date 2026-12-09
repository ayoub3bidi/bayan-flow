/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useTranslation } from 'react-i18next';
import {
  SpinnerGap,
  Square,
  DownloadSimple,
  X,
  LockSimple,
} from '@phosphor-icons/react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  fadeOverlayTransition,
  modalPanelInitial,
  modalPanelAnimate,
  modalPanelExit,
  modalPanelTransition,
} from '../motion/chromeMotion';
import { getExportTiming } from '../video/constants';

/** Locked Pro export options: each links to the waitlist to measure demand. */
const PRO_EXPORT_OPTIONS = [
  { key: 'race', label: 'controls.exportProRace' },
  { key: 'codeTrack', label: 'controls.exportProCodeTrack' },
  { key: 'branding', label: 'controls.exportProBranding' },
  { key: 'studio', label: 'controls.exportProStudio' },
];

function formatDuration(totalSeconds) {
  const seconds = Math.ceil(totalSeconds);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * Modal shown during video export.
 * Phase 'orientation': two big options (Horizontal / Vertical) to choose format.
 * Phase 'checking' | 'rendering': progress bar and Stop button.
 * Phase 'preview': video player with Download and Close.
 *
 * @param {boolean} open - Whether the modal is visible
 * @param {number} progress - 0–1 progress
 * @param {string} phase - 'orientation' | 'checking' | 'rendering' | 'preview' | 'error'
 * @param {string | null} [errorMessage] - Detail shown when phase === 'error'
 * @param {string | null} blobUrl - Object URL for video preview (when phase === 'preview')
 * @param {Function} onStop - Called when user clicks Stop
 * @param {Function} onClose - Called when user closes preview or orientation
 * @param {Function} onDownload - Called when user clicks Download
 * @param {Function} onOrientationSelect - Called when user selects orientation (horizontal | vertical)
 * @param {number} [stepCount] - Steps to export; shows the video length and blocks over-limit runs
 * @param {Function} [onProOptionClick] - Called with the option key when a locked Pro option is clicked
 */
function ExportProgressModal({
  open,
  progress,
  phase,
  blobUrl,
  onStop,
  onClose,
  onDownload,
  onOrientationSelect,
  errorMessage = null,
  stepCount,
  onProOptionClick,
}) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const percent = Math.round(progress * 100);
  const isPreview = phase === 'preview';
  const isOrientation = phase === 'orientation';
  const isError = phase === 'error';
  const timing = stepCount ? getExportTiming(stepCount) : null;
  const tooLong = Boolean(timing?.exceedsLimit);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fadeOverlayTransition(reduceMotion)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-progress-title"
          aria-describedby="export-progress-desc"
        >
          <motion.div
            className={`relative bg-surface rounded-xl shadow-2xl w-full p-6 ${
              isPreview ? 'max-w-2xl' : isOrientation ? 'max-w-xl' : 'max-w-md'
            }`}
            initial={modalPanelInitial(reduceMotion)}
            animate={modalPanelAnimate()}
            exit={modalPanelExit(reduceMotion)}
            transition={modalPanelTransition(reduceMotion)}
          >
            {(isPreview || isOrientation || isError) && (
              <button
                type="button"
                onClick={onClose}
                className="absolute top-4 right-4 rtl:right-auto rtl:left-4 p-1.5 rounded-full text-text-secondary"
                aria-label={t('controls.closePreview')}
              >
                <X size={20} weight="bold" aria-hidden="true" />
              </button>
            )}
            <h2
              id="export-progress-title"
              className="text-lg font-bold text-text-primary mb-1"
            >
              {isPreview
                ? t('controls.exportPreview')
                : isOrientation
                  ? t('controls.exportOrientationTitle')
                  : isError
                    ? t('controls.exportError')
                    : t('controls.exportingTitle')}
            </h2>
            <p
              id="export-progress-desc"
              className="text-sm text-text-secondary mb-4"
            >
              {isPreview
                ? t('controls.exportPreviewDesc')
                : isOrientation
                  ? t('controls.exportOrientationDesc')
                  : isError
                    ? errorMessage || t('controls.browserNotSupported')
                    : phase === 'checking'
                      ? t('controls.exportingChecking')
                      : t('controls.exportingRendering')}
            </p>

            {isOrientation ? (
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => onOrientationSelect?.('horizontal')}
                  disabled={tooLong}
                  className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-teal-500 hover:bg-teal-500/5 dark:hover:bg-teal-500/10 transition-all group disabled:opacity-50 disabled:pointer-events-none"
                  aria-label={t('controls.exportOrientationHorizontal')}
                >
                  <div className="w-20 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 group-hover:bg-teal-500/20 flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-7 h-7 text-teal-600 dark:text-teal-400 group-hover:text-teal-600 dark:group-hover:text-teal-300 shrink-0"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                    </svg>
                  </div>
                  <span className="font-semibold text-text-primary">
                    {t('controls.exportOrientationHorizontal')}
                  </span>
                  <span className="text-xs text-text-secondary text-center">
                    {t('controls.exportOrientationHorizontalDesc')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOrientationSelect?.('vertical')}
                  disabled={tooLong}
                  className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-teal-500 hover:bg-teal-500/5 dark:hover:bg-teal-500/10 transition-all group disabled:opacity-50 disabled:pointer-events-none"
                  aria-label={t('controls.exportOrientationVertical')}
                >
                  <div className="w-12 h-20 rounded-lg bg-gray-100 dark:bg-gray-700 group-hover:bg-teal-500/20 flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-7 h-7 text-teal-600 dark:text-teal-400 group-hover:text-teal-600 dark:group-hover:text-teal-300 shrink-0"
                    >
                      <rect x="4" y="2" width="16" height="20" rx="2" />
                    </svg>
                  </div>
                  <span className="font-semibold text-text-primary">
                    {t('controls.exportOrientationVertical')}
                  </span>
                  <span className="text-xs text-text-secondary text-center">
                    {t('controls.exportOrientationVerticalDesc')}
                  </span>
                </button>
                {timing && (
                  <p
                    className={`col-span-2 text-sm text-center ${
                      tooLong
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-text-secondary'
                    }`}
                    role={tooLong ? 'alert' : undefined}
                  >
                    {tooLong
                      ? t('controls.exportTooLong')
                      : t('controls.exportEstimatedLength', {
                          duration: formatDuration(timing.durationSec),
                        })}
                  </p>
                )}
                <div className="col-span-2 border-t border-gray-200 dark:border-gray-700 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-2 text-center">
                    {t('controls.exportProTitle')}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {PRO_EXPORT_OPTIONS.map(({ key, label }) => (
                      <a
                        key={key}
                        href="/pro?source=app"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onProOptionClick?.(key)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full border border-gray-200 dark:border-gray-700 text-sm text-text-secondary hover:border-teal-500 hover:text-text-primary transition-colors"
                      >
                        <LockSimple size={14} weight="bold" aria-hidden />
                        {t(label)}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : isPreview ? (
              <div className="space-y-4">
                <div className="relative w-full rounded-lg overflow-hidden bg-black aspect-video">
                  <video
                    src={blobUrl ?? undefined}
                    controls
                    playsInline
                    className="w-full h-full"
                    aria-label={t('controls.exportPreview')}
                  />
                </div>
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onDownload}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-medium transition-colors"
                    aria-label={t('controls.downloadVideo')}
                  >
                    <DownloadSimple
                      size={18}
                      weight="bold"
                      aria-hidden="true"
                    />
                    {t('controls.downloadVideo')}
                  </button>
                </div>
              </div>
            ) : isError ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg bg-surface-elevated hover:bg-border text-text-primary font-medium transition-colors"
                >
                  {t('controls.closePreview')}
                </button>
              </div>
            ) : phase === 'checking' || phase === 'rendering' ? (
              <>
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-text-secondary mb-2">
                    <span>
                      {phase === 'rendering'
                        ? t('controls.exportingProgress')
                        : null}
                    </span>
                    {phase === 'rendering' && (
                      <span className="font-semibold text-text-primary">
                        {percent}%
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-600"
                      initial={{ width: 0 }}
                      animate={{
                        width: phase === 'checking' ? '30%' : `${percent}%`,
                      }}
                      transition={{ type: 'tween', duration: 0.3 }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3">
                  {phase === 'checking' && (
                    <SpinnerGap
                      size={24}
                      weight="bold"
                      className="animate-spin text-teal-500"
                      aria-hidden="true"
                    />
                  )}
                  <button
                    type="button"
                    onClick={onStop}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition-colors"
                    aria-label={t('controls.stopExport')}
                  >
                    <Square size={18} weight="bold" aria-hidden="true" />
                    {t('controls.stopExport')}
                  </button>
                </div>
              </>
            ) : null}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ExportProgressModal;
