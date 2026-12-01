/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { memo } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { getVideoExportTheme } from './videoExportTheme.js';
import { resolveStepDescription } from '../utils/resolveStepDescription.js';
import {
  getCharStripLayout,
  getCharStripWindowStart,
} from '../utils/charStripLayout.js';
import CharStripSvg from '../components/CharStripSvg.jsx';
import TrieSvg from '../components/TrieSvg.jsx';

const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
// Room above the strip for the badges.
const TOP_SAFE_AREA = 150;
// Share of a step spent sliding the pattern from its previous offset.
const SLIDE_SHARE = 0.3;
// Badges never wrap: 88% of the frame at 21px monospace fits ~89 characters.
const ONE_LINE_BADGE_CHARS = 80;
// Aho-Corasick: strip height when the trie shares the frame under it.
const STRIP_HEIGHT_WITH_TRIE = 250;

function StringAlgorithmSceneInner({
  steps,
  framesPerStep,
  exportTheme = 'dark',
  lng,
}) {
  const frame = useCurrentFrame();
  const vTheme = getVideoExportTheme(exportTheme);
  const stepIndex = Math.min(
    Math.floor(frame / framesPerStep),
    Math.max(0, steps.length - 1)
  );
  const step = steps[stepIndex] ?? steps[0];
  const strip = step?.strip;
  if (!strip?.text?.length) return null;

  const prevStrip = stepIndex > 0 ? steps[stepIndex - 1]?.strip : null;
  // A phase change swaps the rows, so it doesn't slide.
  const prevOffset =
    prevStrip && prevStrip.phase === strip.phase
      ? prevStrip.offset
      : strip.offset;
  const progress = interpolate(
    frame - stepIndex * framesPerStep,
    [0, Math.max(1, framesPerStep * SLIDE_SHARE)],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const offset = prevOffset + (strip.offset - prevOffset) * progress;

  const trie = step.trie ?? null;
  const stripHeight = trie
    ? STRIP_HEIGHT_WITH_TRIE
    : VIEW_HEIGHT - TOP_SAFE_AREA;
  const layout = getCharStripLayout({
    textLength: strip.text.length,
    viewportWidth: VIEW_WIDTH,
    viewportHeight: stripHeight,
    sidePadding: 60,
    labelWidth: 80,
    minCell: 40,
    maxCell: 96,
  });
  const textPointer = strip.pointers?.find(pointer => pointer.row === 'text');
  const windowStart = getCharStripWindowStart(layout, {
    textLength: strip.text.length,
    offset,
    patternLength: strip.pattern?.length ?? 0,
    focusIndex: textPointer?.index ?? null,
  });
  const badges = step.graphArtifacts?.badges ?? [];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      {badges.length ? (
        <div
          style={{
            position: 'absolute',
            top: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            justifyContent: 'center',
            maxWidth: '88%',
            zIndex: 1,
          }}
        >
          {badges.map(badge => (
            <div
              key={badge.id}
              style={{
                padding: '10px 16px',
                borderRadius: 9999,
                background: vTheme.captionBg,
                border: `2px solid ${vTheme.captionBorder}`,
                color: vTheme.descText,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: 21,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                // Arabic phase text reads RTL, `matches = […]` LTR.
                unicodeBidi: 'plaintext',
              }}
            >
              {resolveStepDescription(
                badge.compactText && badge.text.length > ONE_LINE_BADGE_CHARS
                  ? badge.compactText
                  : badge.text,
                lng
              )}
            </div>
          ))}
        </div>
      ) : null}
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ width: '100%', height: '100%' }}
        role="img"
        data-testid="string-algorithm-scene"
      >
        <g transform={`translate(0 ${TOP_SAFE_AREA})`}>
          <CharStripSvg
            strip={strip}
            layout={layout}
            offset={offset}
            windowStart={windowStart}
            colors={{
              border: vTheme.complexity.chartBorder,
              label: vTheme.complexity.subheading,
              index: vTheme.complexity.axisText,
              pointer: vTheme.stepAccent,
            }}
            defaultStyle={{
              fill: vTheme.complexity.chartBg,
              textColor: vTheme.headerText,
            }}
          />
          {trie ? (
            <TrieSvg
              trie={trie}
              x={120}
              y={stripHeight}
              width={VIEW_WIDTH - 240}
              height={VIEW_HEIGHT - TOP_SAFE_AREA - stripHeight - 10}
              colors={{
                border: vTheme.complexity.chartBorder,
                edge: vTheme.complexity.axisText,
                active: vTheme.stepAccent,
                label: vTheme.headerText,
              }}
              defaultStyle={{
                fill: vTheme.complexity.chartBg,
                textColor: vTheme.headerText,
              }}
            />
          ) : null}
        </g>
      </svg>
    </div>
  );
}

export default memo(StringAlgorithmSceneInner);
