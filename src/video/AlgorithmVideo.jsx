/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
  Sequence,
} from 'remotion';
import { Audio } from '@remotion/media';
import { ALGORITHM_TYPES } from '../constants/index.js';
import ComplexityScene from './ComplexityScene.jsx';
import IntroScene from './IntroScene.jsx';
import EndCardScene, { CounterPills } from './EndCardScene.jsx';
import {
  DEFAULT_VIDEO_WATERMARK,
  COMPLEXITY_DURATION_FRAMES,
} from './constants.js';
import {
  VIDEO_SCENE_RENDERERS,
  VIDEO_TITLE_FALLBACK,
} from '../registry/videoSceneRegistry.jsx';
import { CATEGORY_CONFIG } from '../registry/categoryConfig.js';
import { DEFAULT_COMPLEXITY_DATASET } from '../registry/complexityDatasetRegistry.js';
import VideoWatermarkOverlay from './VideoWatermarkOverlay.jsx';
import { resolveStepDescription } from '../utils/resolveStepDescription.js';
import { getVideoExportTheme } from './videoExportTheme.js';
import i18n from '../i18n/index.js';
import { normalizeExportLanguage } from './exportLanguage.js';

const RTL_FONT_STACK =
  "'IBM Plex Sans Arabic', 'Inter Variable', 'Inter', 'Segoe UI', Tahoma, sans-serif";

/**
 * Root Remotion composition, in order: hook card (introFrames), the steps (title bar,
 * step counter + description + counters, full-frame visualization), complexity
 * analysis (5 seconds), closing card (endCardFrames). Each segment sits in a
 * Sequence, so its scenes and the sound track count frames from their own start.
 * Receives inputProps: steps, algorithmType, algorithmName, algorithmKey, framesPerStep, gridSize,
 * watermark (partial), exportAudioSrc (pre-mixed WAV URL or null), exportTheme ('light' | 'dark'),
 * exportLanguage ('en' | 'fr' | 'ar') for step label and description keys,
 * arrayView ('bars' | 'boxes') for sorting / array-searching scenes,
 * counters (running totals per step from buildExportCounters, or null),
 * introFrames / endCardFrames (0 leaves that card out).
 */
function AlgorithmVideo({
  steps = [],
  algorithmType = ALGORITHM_TYPES.SORTING,
  algorithmName = '',
  algorithmKey = '',
  framesPerStep = 6,
  gridSize = 15,
  watermark: watermarkInput,
  exportAudioSrc = null,
  exportTheme = 'dark',
  exportLanguage: exportLanguageInput = 'en',
  arrayView,
  counters = null,
  introFrames = 0,
  endCardFrames = 0,
}) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vTheme = getVideoExportTheme(exportTheme);
  const lng = normalizeExportLanguage(exportLanguageInput);
  const textDir = i18n.dir(lng);
  const mainDurationInFrames = steps.length * framesPerStep;
  const mainEnd = introFrames + mainDurationInFrames;
  const complexityEnd = mainEnd + COMPLEXITY_DURATION_FRAMES;
  const titleFallback = VIDEO_TITLE_FALLBACK[algorithmType] ?? 'Algorithm';
  const isIntro = steps.length > 0 && frame < introFrames;
  const isEndCard =
    steps.length > 0 && endCardFrames > 0 && frame >= complexityEnd;
  const isComplexitySegment =
    steps.length > 0 && !isEndCard && frame >= mainEnd;

  const complexityDataset =
    CATEGORY_CONFIG[algorithmType]?.complexityDataset ??
    DEFAULT_COMPLEXITY_DATASET;

  const watermark = {
    ...DEFAULT_VIDEO_WATERMARK,
    ...watermarkInput,
  };
  if (watermarkInput?.opacity != null && watermarkInput.cornerOpacity == null) {
    watermark.cornerOpacity = watermarkInput.opacity;
  }

  let body;

  if (isIntro) {
    body = (
      <IntroScene
        algorithmName={algorithmName || titleFallback}
        algorithmType={algorithmType}
        exportTheme={exportTheme}
        lng={lng}
      />
    );
  } else if (isEndCard) {
    body = (
      <Sequence from={complexityEnd}>
        <EndCardScene
          totals={counters?.[steps.length - 1]}
          exportTheme={exportTheme}
          lng={lng}
        />
      </Sequence>
    );
  } else if (isComplexitySegment) {
    body = (
      <Sequence from={mainEnd}>
        <ComplexityScene
          algorithmKey={algorithmKey}
          complexityDataset={complexityDataset}
          algorithmName={algorithmName}
          exportTheme={exportTheme}
          lng={lng}
        />
      </Sequence>
    );
  } else if (!steps.length) {
    body = (
      <AbsoluteFill
        style={{
          backgroundColor: vTheme.emptyBg,
          alignItems: 'center',
          justifyContent: 'center',
          color: vTheme.emptyText,
          fontSize: 18,
          direction: textDir,
        }}
      >
        {i18n.t('videoExport.noSteps', { lng })}
      </AbsoluteFill>
    );
  } else {
    const stepIndex = Math.min(
      Math.floor(Math.max(0, frame - introFrames) / framesPerStep),
      Math.max(0, steps.length - 1)
    );
    const step = steps[stepIndex] ?? steps[0];
    const description = resolveStepDescription(step?.description ?? '', lng);
    const stepLabel = i18n.t('info.step', {
      lng,
      current: stepIndex + 1,
      total: steps.length,
    });
    const renderMainScene = VIDEO_SCENE_RENDERERS[algorithmType];

    const minSide = Math.min(width, height);
    const titleFontSize = Math.max(26, Math.round(minSide * 0.034));
    const stepFontSize = Math.max(20, Math.round(minSide * 0.026));
    const descFontSize = Math.max(18, Math.round(minSide * 0.023));
    const headerPadV = Math.round(height * 0.02);
    const headerPadH = Math.round(width * 0.045);
    const footerPadV = Math.round(height * 0.024);
    const footerPadH = Math.round(width * 0.045);

    body = (
      <AbsoluteFill
        style={{
          backgroundColor: vTheme.shellBg,
          flexDirection: 'column',
        }}
      >
        <header
          style={{
            flexShrink: 0,
            padding: `${headerPadV}px ${headerPadH}px`,
            backgroundColor: vTheme.headerBg,
            borderBottom: `3px solid ${vTheme.accentBorder}`,
            color: vTheme.headerText,
            textAlign: 'center',
            direction: textDir,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: titleFontSize,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              textShadow: vTheme.titleShadow,
            }}
          >
            {algorithmName || titleFallback}
          </h1>
        </header>

        {/* Step + description under title; visualization uses all remaining space (no overlap). */}
        <div
          style={{
            flexShrink: 0,
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            padding: `${Math.round(minSide * 0.012)}px ${footerPadH}px ${Math.round(
              minSide * 0.014
            )}px`,
            boxSizing: 'border-box',
            direction: textDir,
          }}
        >
          <div
            style={{
              width: 'min(92%, 1120px)',
              maxWidth: '100%',
              padding: `${footerPadV}px ${footerPadH}px`,
              backgroundColor: vTheme.captionBg,
              border: `1px solid ${vTheme.captionBorder}`,
              borderRadius: Math.max(10, Math.round(minSide * 0.016)),
              boxShadow: vTheme.captionShadow,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: Math.round(minSide * 0.012),
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                fontSize: stepFontSize,
                fontWeight: 700,
                color: vTheme.stepAccent,
                letterSpacing: textDir === 'rtl' ? 0 : '0.04em',
              }}
            >
              {stepLabel}
            </div>
            {description ? (
              <p
                style={{
                  margin: 0,
                  width: '100%',
                  maxWidth: '100%',
                  fontSize: descFontSize,
                  fontWeight: 500,
                  lineHeight: 1.45,
                  color: vTheme.descText,
                  textAlign: 'center',
                  whiteSpace: 'normal',
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 3,
                  textShadow: vTheme.descShadow,
                }}
              >
                {description}
              </p>
            ) : null}
            <CounterPills
              totals={counters?.[stepIndex]}
              fontSize={Math.round(descFontSize * 0.85)}
              exportTheme={exportTheme}
              lng={lng}
            />
          </div>
        </div>

        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            width: '100%',
            direction: 'ltr',
          }}
        >
          {renderMainScene ? (
            <Sequence from={introFrames} layout="none">
              {renderMainScene({
                steps,
                framesPerStep,
                gridSize,
                exportTheme,
                algorithmKey,
                lng,
                arrayView,
              })}
            </Sequence>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        position: 'relative',
        // Same Arabic UI font as the app (loaded by main.jsx) so RTL exports match.
        ...(textDir === 'rtl' && { fontFamily: RTL_FONT_STACK }),
      }}
    >
      {body}
      <VideoWatermarkOverlay
        enabled={watermark.enabled && !isEndCard}
        text={watermark.text}
        imageUrl={watermark.imageUrl}
        cornerOpacity={watermark.cornerOpacity}
        diagonalOpacity={watermark.diagonalOpacity}
        showDiagonal={watermark.showDiagonal}
        showCornerBadge={watermark.showCornerBadge}
        position={watermark.position}
        exportTheme={exportTheme}
      />
      {exportAudioSrc ? (
        // The mixed track covers the steps only: start it with step 1.
        <Sequence from={introFrames} layout="none">
          <Audio src={exportAudioSrc} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
}

export default AlgorithmVideo;
