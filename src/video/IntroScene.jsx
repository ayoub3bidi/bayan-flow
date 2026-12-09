/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import i18n from '../i18n/index.js';
import { getVideoExportTheme } from './videoExportTheme.js';

/**
 * Opening hook card: the algorithm name and a question about the run,
 * so a viewer has a reason to keep watching before step 1.
 */
function IntroScene({ algorithmName, algorithmType, exportTheme, lng }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vTheme = getVideoExportTheme(exportTheme);
  const minSide = Math.min(width, height);
  const barHeight = Math.max(4, Math.round(minSide * 0.006));
  const enter = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const question = i18n.t(`videoExport.hook.${algorithmType}`, {
    lng,
    defaultValue: i18n.t('videoExport.hook.default', { lng }),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: vTheme.shellBg,
        alignItems: 'center',
        justifyContent: 'center',
        padding: Math.round(minSide * 0.08),
        gap: Math.round(minSide * 0.03),
        textAlign: 'center',
        direction: i18n.dir(lng),
        opacity: enter,
      }}
    >
      <h1
        style={{
          margin: 0,
          fontSize: Math.round(minSide * 0.075),
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: '-0.02em',
          color: vTheme.headerText,
          textShadow: vTheme.titleShadow,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        {algorithmName}
      </h1>
      <div
        style={{
          width: Math.round(minSide * 0.12),
          height: barHeight,
          // Half the height: the web renderer draws 999px as an oval.
          borderRadius: barHeight / 2,
          backgroundColor: vTheme.accentBorder,
        }}
      />
      <p
        style={{
          margin: 0,
          maxWidth: '90%',
          fontSize: Math.round(minSide * 0.042),
          fontWeight: 600,
          lineHeight: 1.35,
          color: vTheme.stepAccent,
        }}
      >
        {question}
      </p>
    </AbsoluteFill>
  );
}

export default IntroScene;
