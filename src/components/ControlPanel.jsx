/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { motion, useReducedMotion } from 'framer-motion';
import {
  Play,
  Pause,
  ArrowCounterClockwise,
  SkipBack,
  SkipForward,
  ArrowsClockwise,
  ArrowsOut,
  ArrowsIn,
  VideoCamera,
  Square,
  SortDescending,
  SortAscending,
  SpeakerHigh,
  SpeakerX,
  Gear,
  Code,
  Lightbulb,
  Sparkle,
  Hand,
  ChartBar,
  SquaresFour,
} from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { CATEGORY_CONFIG } from '../registry/categoryConfig';
import {
  ALGORITHM_TYPES,
  ARRAY_VIEWS,
  SORT_ORDERS,
  VISUALIZATION_MODES,
} from '../constants';
import { useSettingsConfig } from '../config/settingsConfig';
import { getChromeTransition, ENTER_Y } from '../motion/chromeMotion';
import { useIsBelowLg } from '../hooks/useIsBelowLg';

/**
 * ControlPanel Component
 * Provides controls for the visualization playback
 */
function ControlPanel({
  isPlaying,
  isComplete,
  mode,
  onModeChange,
  speed,
  onSpeedChange,
  onPlay,
  onPause,
  onReset,
  onStepForward,
  onStepBackward,
  onSeek,
  currentStep,
  totalSteps,
  onGenerateInput,
  algorithmType,
  algorithmKey,
  sortOrder = SORT_ORDERS.ASCENDING,
  onSortOrderChange,
  arrayView = ARRAY_VIEWS.BARS,
  onArrayViewChange,
  showArrayViewToggle = false,
  isFullScreen,
  isFullScreenDisabled = false,
  isExportDisabled = false,
  onToggleFullScreen,
  onExportVideo,
  onCancelExport,
  exportState = 'idle',
  exportProgress: _exportProgress = 0,
  canRenderOnWeb = null,
  isSoundEnabled = false,
  isSoundTogglePending = false,
  onToggleSound,
  isGated = false,
  onOpenSettings,
  onOpenCode,
  onOpenInsight,
  onOpenIdeas,
  isPanelGated = false,
  isPanelDisabled = false,
  insightTriggerRef,
  visualizationsRemaining = null,
}) {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const isRTL = i18n.dir() === 'rtl';
  const isBelowLg = useIsBelowLg();
  const { speedOptions } = useSettingsConfig();

  const buttonBaseClasses =
    'p-3 h-touch rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 touch-manipulation leading-tight-consistent';

  const BackwardIcon = isRTL ? SkipForward : SkipBack;
  const ForwardIcon = isRTL ? SkipBack : SkipForward;

  const dataRefresh = CATEGORY_CONFIG[algorithmType]?.features?.hasDataRefresh;
  const hasDataRefresh =
    typeof dataRefresh === 'function'
      ? dataRefresh(algorithmKey)
      : dataRefresh === true;
  const isSorting = algorithmType === ALGORITHM_TYPES.SORTING;
  const isExporting = exportState === 'checking' || exportState === 'rendering';
  const progressPct =
    totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  const handleSortOrderClick = () => {
    onSortOrderChange?.(
      sortOrder === SORT_ORDERS.ASCENDING
        ? SORT_ORDERS.DESCENDING
        : SORT_ORDERS.ASCENDING
    );
  };

  const isBarView = arrayView !== ARRAY_VIEWS.BOXES;
  const handleArrayViewClick = () => {
    onArrayViewChange?.(isBarView ? ARRAY_VIEWS.BOXES : ARRAY_VIEWS.BARS);
  };

  const setupButtons = (
    <>
      {hasDataRefresh && (
        <button
          type="button"
          onClick={onGenerateInput}
          disabled={isPlaying}
          className={`${buttonBaseClasses} bg-blue-500 hover:bg-blue-600 text-white`}
          title={t('controls.generateInput')}
          aria-label={t('controls.generateInput')}
        >
          <ArrowsClockwise size={20} weight="bold" aria-hidden="true" />
        </button>
      )}

      {isSorting && (
        <button
          type="button"
          onClick={handleSortOrderClick}
          disabled={isPlaying}
          className={`${buttonBaseClasses} bg-indigo-500 hover:bg-indigo-600 text-white`}
          title={
            sortOrder === SORT_ORDERS.DESCENDING
              ? t('controls.descending')
              : t('controls.ascending')
          }
          aria-label={t('controls.sortOrder')}
        >
          {sortOrder === SORT_ORDERS.DESCENDING ? (
            <SortDescending size={20} weight="bold" aria-hidden="true" />
          ) : (
            <SortAscending size={20} weight="bold" aria-hidden="true" />
          )}
        </button>
      )}

      {showArrayViewToggle && onArrayViewChange && (
        <button
          type="button"
          onClick={handleArrayViewClick}
          className={`${buttonBaseClasses} bg-sky-600 hover:bg-sky-700 text-white`}
          title={
            isBarView
              ? t('controls.arrayViewBars')
              : t('controls.arrayViewBoxes')
          }
          aria-label={t('controls.arrayView')}
          aria-pressed={isBarView}
        >
          {isBarView ? (
            <ChartBar size={20} weight="bold" aria-hidden="true" />
          ) : (
            <SquaresFour size={20} weight="bold" aria-hidden="true" />
          )}
        </button>
      )}

      <button
        type="button"
        onClick={onToggleSound}
        disabled={isSoundTogglePending}
        className={`${buttonBaseClasses} ${
          isSoundEnabled
            ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-md'
            : 'bg-surface-elevated hover:bg-border text-text-primary'
        } ${isGated ? 'opacity-60 hover:opacity-80' : ''}`}
        title={isSoundEnabled ? t('settings.soundOn') : t('settings.soundOff')}
        aria-label={
          isSoundEnabled ? t('settings.soundOn') : t('settings.soundOff')
        }
        aria-pressed={isSoundEnabled}
      >
        {isSoundEnabled ? (
          <SpeakerHigh size={20} weight="bold" aria-hidden="true" />
        ) : (
          <SpeakerX size={20} weight="bold" aria-hidden="true" />
        )}
      </button>
    </>
  );

  const outputButtons = (
    <>
      {isExporting ? (
        <button
          type="button"
          onClick={onCancelExport}
          className={`${buttonBaseClasses} bg-red-500 hover:bg-red-600 text-white`}
          title={t('controls.stopExport')}
          aria-label={t('controls.stopExport')}
        >
          <Square size={20} weight="bold" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onExportVideo}
          disabled={totalSteps === 0 || isExportDisabled}
          className={`${buttonBaseClasses} bg-teal-500 hover:bg-teal-600 text-white disabled:bg-gray-300 disabled:cursor-not-allowed ${isGated ? 'opacity-60 hover:opacity-80' : ''}`}
          title={
            isExportDisabled
              ? t('controls.exportUnavailableBlocks')
              : canRenderOnWeb === false
                ? t('controls.browserNotSupported')
                : exportState === 'done'
                  ? t('controls.exportDone')
                  : exportState === 'error'
                    ? t('controls.exportError')
                    : t('controls.exportVideo')
          }
          aria-label={t('controls.exportVideo')}
        >
          <VideoCamera size={20} weight="bold" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={onToggleFullScreen}
        disabled={isFullScreenDisabled}
        className={`${buttonBaseClasses} bg-purple-500 hover:bg-purple-600 text-white disabled:bg-gray-300 disabled:cursor-not-allowed ${isGated ? 'opacity-60 hover:opacity-80' : ''}`}
        title={
          isFullScreenDisabled
            ? t('controls.fullScreenUnavailableBlocks')
            : isFullScreen
              ? t('controls.exitFullScreen')
              : t('controls.goFullScreen')
        }
        aria-label={
          isFullScreen
            ? t('controls.exitFullScreen')
            : t('controls.goFullScreen')
        }
      >
        {isFullScreen ? (
          <ArrowsIn size={20} weight="bold" aria-hidden="true" />
        ) : (
          <ArrowsOut size={20} weight="bold" aria-hidden="true" />
        )}
      </button>
    </>
  );

  // Phones only: desktop keeps the floating side tabs.
  const panelButtons = (
    <>
      {onOpenCode && (
        <button
          type="button"
          onClick={onOpenCode}
          disabled={isPanelDisabled}
          className={`${buttonBaseClasses} bg-blue-600 hover:bg-blue-700 text-white ${isPanelGated ? 'opacity-60' : ''}`}
          title={t('visualization.viewPythonCode')}
          aria-label={t('visualization.viewPythonCode')}
        >
          <Code size={20} weight="bold" aria-hidden="true" />
        </button>
      )}

      {onOpenInsight && (
        <button
          ref={insightTriggerRef}
          type="button"
          onClick={onOpenInsight}
          disabled={isPanelDisabled}
          className={`${buttonBaseClasses} bg-amber-500 hover:bg-amber-600 text-white ${isPanelGated ? 'opacity-60' : ''}`}
          title={t('insight_panel.viewInsight')}
          aria-label={t('insight_panel.viewInsight')}
        >
          <Lightbulb size={20} weight="bold" aria-hidden="true" />
        </button>
      )}

      {onOpenIdeas && (
        <button
          type="button"
          onClick={onOpenIdeas}
          className={`${buttonBaseClasses} bg-violet-600 hover:bg-violet-700 text-white`}
          title={t('ideasBoard.tabLabel')}
          aria-label={t('ideasBoard.tabLabel')}
        >
          <Sparkle size={20} weight="bold" aria-hidden="true" />
        </button>
      )}
    </>
  );

  // Mobile always; on desktop only while the docked Blocks panel hides the sidebar.
  const settingsButton = onOpenSettings ? (
    <button
      type="button"
      onClick={onOpenSettings}
      className={`${buttonBaseClasses} bg-surface-elevated hover:bg-border text-text-primary`}
      title={t('controls.openSettings')}
      aria-label={t('controls.openSettings')}
    >
      <Gear size={20} weight="bold" aria-hidden="true" />
    </button>
  ) : null;

  // With the mode group (desktop) the full row needs ~760px; in a narrower
  // column (docked code panel, small laptop) wrap it by the panel's own width
  // instead of letting the side groups shrink over the nav buttons.
  const hasModeGroup = !isBelowLg && onModeChange;

  return (
    <motion.div
      className="@container bg-surface rounded-lg shadow-lg p-3 sm:p-4 leading-consistent shrink-0"
      initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: ENTER_Y }}
      animate={{ opacity: 1, y: 0 }}
      transition={getChromeTransition(reduceMotion)}
    >
      <div
        className={
          hasModeGroup
            ? 'flex flex-wrap items-center justify-center gap-x-4 gap-y-2 @min-[49rem]:flex-nowrap @min-[49rem]:justify-between'
            : 'flex flex-col sm:flex-row sm:items-center sm:justify-between items-center gap-2 sm:gap-4'
        }
      >
        {hasModeGroup ? (
          <div className="flex items-center @min-[49rem]:flex-1 @min-[49rem]:min-w-0">
            <div
              role="group"
              aria-label={t('settings.controlMode')}
              className="flex h-touch shrink-0 rounded-lg border-2 border-[var(--color-border-strong)] overflow-hidden bg-surface-elevated"
            >
              {[
                {
                  key: VISUALIZATION_MODES.MANUAL,
                  isActive: mode === VISUALIZATION_MODES.MANUAL,
                  onClick: () => onModeChange(VISUALIZATION_MODES.MANUAL),
                  ariaLabel: t('modes.manual'),
                  content: (
                    <>
                      <Hand size={16} weight="bold" aria-hidden="true" />
                      <span>{t('modes.manual')}</span>
                    </>
                  ),
                },
                ...speedOptions.map(option => ({
                  key: option.value,
                  isActive:
                    mode === VISUALIZATION_MODES.AUTOPLAY &&
                    speed === option.value,
                  onClick: () => {
                    if (speed !== option.value) onSpeedChange?.(option.value);
                    onModeChange(VISUALIZATION_MODES.AUTOPLAY);
                  },
                  ariaLabel: `${t('modes.autoplay')} ${option.label}`,
                  content: <bdi dir="ltr">{option.label}</bdi>,
                })),
              ].map(segment => (
                <button
                  key={segment.key}
                  type="button"
                  onClick={segment.onClick}
                  disabled={isPlaying}
                  aria-pressed={segment.isActive}
                  aria-label={segment.ariaLabel}
                  title={segment.ariaLabel}
                  className={`px-2 h-full flex items-center justify-center gap-1 text-sm font-semibold tabular-nums whitespace-nowrap transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 touch-manipulation ${
                    segment.isActive
                      ? 'bg-theme-primary-consistent text-white'
                      : 'text-text-primary hover:bg-border'
                  }`}
                >
                  {segment.content}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="hidden sm:block flex-1 min-w-0" />
        )}

        <div className="flex items-center justify-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStepBackward}
            disabled={isPlaying || currentStep === 0}
            className={`${buttonBaseClasses} bg-surface-elevated hover:bg-border text-text-primary`}
            title={t('controls.stepBackward')}
            aria-label={t('controls.stepBackward')}
          >
            <BackwardIcon size={20} weight="bold" aria-hidden="true" />
          </button>

          {mode === 'autoplay' &&
            (isPlaying ? (
              <button
                type="button"
                onClick={onPause}
                className={`${buttonBaseClasses} bg-amber-500 hover:bg-amber-600 text-white`}
                title={t('controls.pause')}
                aria-label={t('controls.pause')}
              >
                <Pause size={20} weight="bold" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onPlay}
                disabled={isComplete}
                className={`${buttonBaseClasses} bg-green-500 hover:bg-green-600 text-white disabled:bg-gray-300`}
                title={t('controls.play')}
                aria-label={t('controls.play')}
              >
                <Play size={20} weight="bold" aria-hidden="true" />
              </button>
            ))}

          <button
            type="button"
            onClick={onReset}
            disabled={isPlaying}
            className={`${buttonBaseClasses} bg-surface-elevated hover:bg-border text-text-primary`}
            title={t('controls.reset')}
            aria-label={t('controls.reset')}
          >
            <ArrowCounterClockwise size={20} weight="bold" aria-hidden="true" />
          </button>

          {mode === 'manual' && (
            <button
              type="button"
              onClick={onStepForward}
              disabled={isPlaying || isComplete}
              className={`${buttonBaseClasses} bg-surface-elevated hover:bg-border text-text-primary`}
              title={t('controls.stepForward')}
              aria-label={t('controls.stepForward')}
            >
              <ForwardIcon size={20} weight="bold" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          className={
            hasModeGroup
              ? 'flex justify-center items-center gap-2 @min-[49rem]:flex-1 @min-[49rem]:justify-end @min-[49rem]:min-w-0'
              : 'flex flex-1 justify-center sm:justify-end items-center gap-2 min-w-0 w-full sm:w-auto'
          }
        >
          {isBelowLg ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {settingsButton}
                {setupButtons}
              </div>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {panelButtons}
                {outputButtons}
              </div>
            </div>
          ) : (
            <>
              {settingsButton}
              {setupButtons}
              {outputButtons}
            </>
          )}
        </div>
      </div>

      <div className="mt-4">
        {visualizationsRemaining != null &&
        Number.isFinite(visualizationsRemaining) ? (
          <p
            className="mb-2 text-xs text-text-secondary text-center sm:text-start"
            role="status"
          >
            {t('info.visualizationsRemaining', {
              count: visualizationsRemaining,
            })}
          </p>
        ) : null}
        <div className="flex justify-between text-xs text-text-secondary mb-1">
          <span>
            {t('info.step', { current: currentStep + 1, total: totalSteps })}
          </span>
          <span>
            {totalSteps} {t('info.steps')}
          </span>
        </div>
        <div className="relative w-full">
          <div className="relative h-2.5 w-full">
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <motion.div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full shadow-inner"
                initial={{ width: '0%' }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>
            {totalSteps > 0 && (
              <motion.div
                data-testid="seek-thumb"
                aria-hidden="true"
                initial={false}
                animate={
                  isRTL
                    ? { right: `${progressPct}%` }
                    : { left: `${progressPct}%` }
                }
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-blue-500 bg-white shadow-md ${
                  isRTL ? 'translate-x-1/2' : '-translate-x-1/2'
                }`}
              />
            )}
          </div>
          {onSeek && (
            <input
              type="range"
              className="absolute inset-x-0 top-0 h-2.5 w-full cursor-pointer appearance-none bg-transparent opacity-0"
              min={0}
              max={totalSteps > 0 ? totalSteps - 1 : 0}
              value={currentStep}
              onChange={event => onSeek(Number(event.target.value))}
              disabled={totalSteps === 0}
              aria-label={t('controls.seekTimeline')}
              title={t('controls.seekTimeline')}
            />
          )}
        </div>
        {onSeek && totalSteps > 0 && (
          <p className="mt-1 text-xs text-text-secondary text-center sm:text-start">
            {t('controls.dragToSeek')}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default ControlPanel;
