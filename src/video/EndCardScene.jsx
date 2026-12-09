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
import { TOTAL_ALGORITHM_COUNT } from '../components/landing/landingCounts.js';

/** Most counters a pill row shows: the run's main operations come first. */
const MAX_COUNTER_PILLS = 2;

/**
 * Operation totals as pills ("Comparisons 41").
 * @param {{ totals?: Record<string, number> | null, fontSize: number, exportTheme: string, lng: string }} props
 */
export function CounterPills({ totals, fontSize, exportTheme, lng }) {
  const entries = Object.entries(totals ?? {}).slice(0, MAX_COUNTER_PILLS);
  if (!entries.length) return null;
  const vTheme = getVideoExportTheme(exportTheme);
  const pillHeight = Math.round(fontSize * 1.8);
  return (
    <div
      style={{
        display: 'flex',
        gap: Math.round(fontSize * 0.6),
        justifyContent: 'center',
        flexWrap: 'wrap',
      }}
    >
      {entries.map(([key, value]) => (
        <span
          key={key}
          data-testid={`counter-${key}`}
          style={{
            display: 'inline-flex',
            gap: Math.round(fontSize * 0.4),
            boxSizing: 'border-box',
            height: pillHeight,
            padding: `0 ${Math.round(fontSize * 0.7)}px`,
            alignItems: 'center',
            // Exactly half the fixed height: the web renderer draws 999px as an oval.
            borderRadius: pillHeight / 2,
            border: `1px solid ${vTheme.captionBorder}`,
            fontSize,
            color: vTheme.descText,
          }}
        >
          {i18n.t(`videoExport.counters.${key}`, { lng })}
          <strong
            style={{
              color: vTheme.stepAccent,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {value}
          </strong>
        </span>
      ))}
    </div>
  );
}

/**
 * Closing card: brand, the run's final totals and where to try it.
 * shortcut: shows the URL as text, not a QR code — viewers on a phone can't scan their own screen.
 */
function EndCardScene({ totals, exportTheme, lng }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vTheme = getVideoExportTheme(exportTheme);
  const minSide = Math.min(width, height);
  const enter = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const hasTotals = Object.keys(totals ?? {}).length > 0;
  const urlPillHeight = Math.round(minSide * 0.085);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: vTheme.shellBg,
        alignItems: 'center',
        justifyContent: 'center',
        gap: Math.round(minSide * 0.035),
        padding: Math.round(minSide * 0.08),
        textAlign: 'center',
        direction: i18n.dir(lng),
        opacity: enter,
      }}
    >
      {hasTotals ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: Math.round(minSide * 0.015),
          }}
        >
          <span
            style={{
              fontSize: Math.round(minSide * 0.026),
              fontWeight: 700,
              color: vTheme.stepAccent,
            }}
          >
            {i18n.t('videoExport.counters.final', { lng })}
          </span>
          <CounterPills
            totals={totals}
            fontSize={Math.round(minSide * 0.032)}
            exportTheme={exportTheme}
            lng={lng}
          />
        </div>
      ) : null}
      <div
        style={{
          fontSize: Math.round(minSide * 0.085),
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: vTheme.headerText,
          textShadow: vTheme.titleShadow,
          // Brand name and URL stay Latin, left to right, in Arabic too.
          direction: 'ltr',
        }}
      >
        Bayan Flow
      </div>
      <div
        style={{
          boxSizing: 'border-box',
          height: urlPillHeight,
          display: 'flex',
          alignItems: 'center',
          padding: `0 ${Math.round(minSide * 0.04)}px`,
          // Exactly half the fixed height (see CounterPills).
          borderRadius: urlPillHeight / 2,
          backgroundColor: vTheme.accentBorder,
          // Dark teal on the teal accent: white would fail contrast.
          color: '#042f2e',
          fontSize: Math.round(minSide * 0.045),
          fontWeight: 700,
          direction: 'ltr',
        }}
      >
        bayanflow.com/v
      </div>
      <p
        style={{
          margin: 0,
          maxWidth: '85%',
          fontSize: Math.round(minSide * 0.03),
          lineHeight: 1.4,
          // Even lines: no single word left alone on the last line.
          textWrap: 'balance',
          color: vTheme.descText,
        }}
      >
        {i18n.t('videoExport.endCard.tagline', {
          lng,
          count: TOTAL_ALGORITHM_COUNT,
        })}
      </p>
    </AbsoluteFill>
  );
}

export default EndCardScene;
