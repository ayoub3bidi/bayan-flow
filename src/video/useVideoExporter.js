/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useState, useCallback, useRef } from 'react';
import AlgorithmVideo from './AlgorithmVideo.jsx';
import {
  VIDEO_FPS,
  VIDEO_WIDTH,
  VIDEO_HEIGHT,
  VIDEO_WIDTH_VERTICAL,
  VIDEO_HEIGHT_VERTICAL,
  getExportTiming,
  COMPLEXITY_DURATION_FRAMES,
  INTRO_DURATION_FRAMES,
  END_CARD_DURATION_FRAMES,
  DEFAULT_VIDEO_WATERMARK,
  DEFAULT_EXPORT_AUDIO_VOLUME,
} from './constants.js';
import { ALGORITHM_TYPES, ARRAY_VIEWS } from '../constants/index.js';
import { normalizeExportLanguage } from './exportLanguage.js';
import { buildExportAudioUrl } from './audio/mixExportAudio.js';
import { buildExportCounters } from './buildExportCounters.js';
import i18n from '../i18n/index.js';
import { PRODUCTION_ORIGIN } from '../constants/siteSeo.js';

const COMPOSITION_ID = 'AlgorithmVideo';

/** Remotion flags WebGL for 3D CSS; Bayan export scenes are 2D-only. */
const NON_BLOCKING_PREFLIGHT_ISSUES = new Set(['webgl-unsupported']);

/** @param {Array<{ severity?: string, type?: string }>} [issues] */
export function getBlockingRenderIssues(issues = []) {
  return issues.filter(
    issue =>
      issue.severity === 'error' &&
      !NON_BLOCKING_PREFLIGHT_ISSUES.has(issue.type)
  );
}

/** @param {{ canRender?: boolean, issues?: Array<{ severity?: string, type?: string }> }} check */
export function canProceedWithExport(check) {
  if (check.canRender) return true;
  return getBlockingRenderIssues(check.issues).length === 0;
}

/** @param {unknown[]} steps */
export function cloneExportSteps(steps) {
  try {
    return JSON.parse(JSON.stringify(steps));
  } catch (err) {
    console.warn('[Export Video] Could not clone steps; using original.', err);
    return steps;
  }
}

/** @param {unknown} err */
export function isExportCancelledError(err) {
  if (!err) return false;
  if (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    err.name === 'AbortError'
  ) {
    return true;
  }
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : typeof err === 'object' && err !== null && 'message' in err
          ? String(err.message)
          : '';
  return /\bcancel(?:led|ed)\b/i.test(message);
}

/** @param {Array<{ type?: string }>} [issues] */
export function hasAudioRenderBlocker(issues = []) {
  return issues.some(issue =>
    ['audio-codec-unsupported', 'container-codec-mismatch'].includes(issue.type)
  );
}

/**
 * Hook for exporting algorithm visualization as MP4 via @remotion/web-renderer.
 * State: idle | orientation | checking | rendering | preview | error
 *
 * @returns {{ beginExportFlow: Function, exportVideo: Function, exportState: string, exportProgress: number, exportBlobUrl: string | null, exportFileName: string, exportErrorMessage: string | null, exportAlgorithmMeta: { algorithmName: string, algorithmKey: string, algorithmType: string } | null, cancelExport: Function, closePreview: Function, downloadVideo: Function, getExportBlob: Function, canRenderOnWeb: boolean | null }}
 */
export function useVideoExporter() {
  const [exportState, setExportState] = useState('idle');
  const [exportProgress, setExportProgress] = useState(0);
  const [exportBlobUrl, setExportBlobUrl] = useState(null);
  const [exportFileName, setExportFileName] = useState('visualization.mp4');
  const [exportErrorMessage, setExportErrorMessage] = useState(null);
  const [canRenderOnWeb, setCanRenderOnWeb] = useState(null);
  const [exportAlgorithmMeta, setExportAlgorithmMeta] = useState(null);
  const blobRef = useRef(null);
  const abortRef = useRef(null);
  const userCancelledRef = useRef(false);

  const dismissExportSession = useCallback(() => {
    setExportState('idle');
    setExportProgress(0);
    setExportErrorMessage(null);
    setExportAlgorithmMeta(null);
  }, []);

  const resetExportSession = useCallback(() => {
    if (exportBlobUrl) {
      URL.revokeObjectURL(exportBlobUrl);
    }
    blobRef.current = null;
    setExportBlobUrl(null);
    setExportState('idle');
    setExportProgress(0);
    setExportErrorMessage(null);
    setExportAlgorithmMeta(null);
  }, [exportBlobUrl]);

  const cancelExport = useCallback(() => {
    userCancelledRef.current = true;
    abortRef.current?.abort();
    dismissExportSession();
  }, [dismissExportSession]);

  const beginExportFlow = useCallback(() => {
    setExportErrorMessage(null);
    setExportState('orientation');
  }, []);

  const reportExportError = useCallback(message => {
    setExportErrorMessage(message);
    setExportState('error');
    setExportProgress(0);
  }, []);

  const closePreview = useCallback(() => {
    resetExportSession();
  }, [resetExportSession]);

  const downloadVideo = useCallback(() => {
    if (!blobRef.current || !exportFileName) return;
    const url = URL.createObjectURL(blobRef.current);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFileName;
    a.click();
    URL.revokeObjectURL(url);
  }, [exportFileName]);

  const getExportBlob = useCallback(() => blobRef.current, []);

  const exportVideo = useCallback(
    async ({
      steps,
      algorithmType,
      algorithmName,
      algorithmKey,
      speed: _speed,
      gridSize = 15,
      orientation = 'horizontal',
      watermark: watermarkPartial,
      includeExportAudio = true,
      exportAudioVolume = DEFAULT_EXPORT_AUDIO_VOLUME,
      exportTheme = 'dark',
      exportLanguage,
      arrayView,
    }) => {
      if (!steps?.length) {
        setExportErrorMessage(i18n.t('controls.exportNoSteps'));
        setExportState('error');
        return;
      }

      const { framesPerStep, exceedsLimit } = getExportTiming(steps.length);
      if (exceedsLimit) {
        setExportErrorMessage(i18n.t('controls.exportTooLong'));
        setExportState('error');
        return;
      }

      const exportSteps = cloneExportSteps(steps);
      const isVertical = orientation === 'vertical';
      const width = isVertical ? VIDEO_WIDTH_VERTICAL : VIDEO_WIDTH;
      const height = isVertical ? VIDEO_HEIGHT_VERTICAL : VIDEO_HEIGHT;

      const mainDurationInFrames = exportSteps.length * framesPerStep;
      const durationInFrames =
        INTRO_DURATION_FRAMES +
        mainDurationInFrames +
        COMPLEXITY_DURATION_FRAMES +
        END_CARD_DURATION_FRAMES;

      const watermark = {
        ...DEFAULT_VIDEO_WATERMARK,
        ...watermarkPartial,
      };

      let renderMuted = !includeExportAudio;
      let exportAudioUrl = null;

      const inputProps = {
        steps: exportSteps,
        algorithmType: algorithmType ?? ALGORITHM_TYPES.SORTING,
        algorithmName: algorithmName ?? '',
        algorithmKey: algorithmKey ?? '',
        framesPerStep,
        gridSize,
        watermark,
        exportAudioSrc: null,
        exportTheme:
          exportTheme === 'light' || exportTheme === 'dark'
            ? exportTheme
            : 'dark',
        exportLanguage: normalizeExportLanguage(exportLanguage),
        arrayView:
          arrayView === ARRAY_VIEWS.BOXES
            ? ARRAY_VIEWS.BOXES
            : ARRAY_VIEWS.BARS,
        counters: buildExportCounters({
          algorithmType: algorithmType ?? ALGORITHM_TYPES.SORTING,
          algorithmKey: algorithmKey ?? '',
          steps: exportSteps,
        }),
        introFrames: INTRO_DURATION_FRAMES,
        endCardFrames: END_CARD_DURATION_FRAMES,
      };

      setExportErrorMessage(null);
      setExportState('checking');
      setExportProgress(0);
      setExportBlobUrl(null);
      userCancelledRef.current = false;
      abortRef.current = new AbortController();

      try {
        const { canRenderMediaOnWeb, renderMediaOnWeb } =
          await import('@remotion/web-renderer');

        if (userCancelledRef.current) return;

        let check = await canRenderMediaOnWeb({
          width,
          height,
          container: 'mp4',
          videoCodec: 'h264',
          muted: renderMuted,
        });

        if (
          !canProceedWithExport(check) &&
          includeExportAudio &&
          !renderMuted &&
          hasAudioRenderBlocker(check.issues)
        ) {
          check = await canRenderMediaOnWeb({
            width,
            height,
            container: 'mp4',
            videoCodec: 'h264',
            muted: true,
          });
          if (canProceedWithExport(check)) {
            renderMuted = true;
          }
        }

        if (userCancelledRef.current) return;

        const canExport = canProceedWithExport(check);
        setCanRenderOnWeb(canExport);

        if (!canExport) {
          console.warn(
            '[Export Video] Browser cannot render MP4:',
            check.issues
          );
          setExportErrorMessage(i18n.t('controls.browserNotSupported'));
          setExportState('error');
          return;
        }

        if (!check.canRender) {
          console.info(
            '[Export Video] Continuing without WebGL (export compositions use 2D rendering only).'
          );
        }

        setExportState('rendering');

        if (!renderMuted) {
          try {
            exportAudioUrl = await buildExportAudioUrl({
              algorithmType: inputProps.algorithmType,
              algorithmKey: inputProps.algorithmKey,
              steps: exportSteps,
              framesPerStep,
              volume: exportAudioVolume,
            });
          } catch (err) {
            console.warn(
              '[Export Video] Could not prepare export audio; exporting without sound.',
              err
            );
          }
          if (userCancelledRef.current) return;
          inputProps.exportAudioSrc = exportAudioUrl;
          renderMuted = !exportAudioUrl;
        }

        const { getBlob } = await renderMediaOnWeb({
          signal: abortRef.current.signal,
          composition: {
            id: COMPOSITION_ID,
            component: AlgorithmVideo,
            durationInFrames,
            fps: VIDEO_FPS,
            width,
            height,
          },
          inputProps,
          muted: renderMuted,
          videoBitrate: 'very-high',
          hardwareAcceleration: 'prefer-software',
          licenseKey: 'free-license',
          onProgress: ({ progress }) => {
            setExportProgress(progress);
          },
        });

        const blob = await getBlob();
        blobRef.current = blob;
        const url = URL.createObjectURL(blob);
        setExportBlobUrl(url);
        setExportFileName(
          `${algorithmName || 'visualization'}-visualization.mp4`
        );
        setExportAlgorithmMeta({ algorithmName, algorithmKey, algorithmType });
        setExportState('preview');
        setExportProgress(1);
      } catch (err) {
        if (userCancelledRef.current || isExportCancelledError(err)) {
          dismissExportSession();
          return;
        }
        console.error('[Export Video]', err);
        setExportErrorMessage(i18n.t('controls.exportFailedRetry'));
        setExportState('error');
        setExportProgress(0);
      } finally {
        abortRef.current = null;
        if (exportAudioUrl) URL.revokeObjectURL(exportAudioUrl);
      }
    },
    [dismissExportSession]
  );

  return {
    beginExportFlow,
    reportExportError,
    exportVideo,
    exportState,
    exportProgress,
    exportBlobUrl,
    exportFileName,
    exportErrorMessage,
    exportAlgorithmMeta,
    cancelExport,
    closePreview,
    downloadVideo,
    getExportBlob,
    canRenderOnWeb,
  };
}
