/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useId } from 'react';
import { getCharStripCellStyle } from '../utils/charStripStyles.js';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

const plainSlide = (x, children) => (
  <g transform={`translate(${x} 0)`}>{children}</g>
);

function Cell({ x, y, size, layout, value, style, colors, fontSize }) {
  return (
    <g opacity={style.opacity ?? 1}>
      <rect
        x={x + layout.cellInset / 2}
        y={y + layout.cellInset / 2}
        width={layout.drawCellSize}
        height={size - layout.cellInset}
        rx={layout.cellRadius}
        fill={style.fill}
        stroke={style.stroke ?? colors.border}
        strokeWidth="2"
      />
      <text
        x={x + layout.cellSize / 2}
        y={y + size / 2}
        dominantBaseline="central"
        textAnchor="middle"
        fill={style.textColor}
        fontSize={fontSize}
        fontFamily={MONO}
        fontWeight="700"
      >
        {value}
      </text>
    </g>
  );
}

function Pointer({ x, y, height, label, color, fontSize, pointsDown }) {
  const tip = pointsDown ? y + height - 2 : y + 2;
  const base = pointsDown ? tip - 8 : tip + 8;
  const labelY = pointsDown ? y + fontSize * 0.5 : y + height - fontSize * 0.5;
  return (
    <g data-testid={`char-strip-pointer-${label}`}>
      <path
        d={`M ${x - 6} ${base} L ${x + 6} ${base} L ${x} ${tip} Z`}
        fill={color}
      />
      <text
        x={x}
        y={labelY}
        dominantBaseline="central"
        textAnchor="middle"
        fill={color}
        fontSize={fontSize}
        fontFamily={MONO}
        fontWeight="800"
      >
        {label}
      </text>
    </g>
  );
}

/**
 * The character strip drawn into an existing <svg>: text row, the pattern row
 * slid to `offset`, and the helper row under the pattern. Shared by the
 * interactive view and the video export; `renderSlide(x, children)` decides
 * how a horizontal move is drawn (animated or per frame).
 *
 * @param {{ strip: object, layout: object, offset: number, windowStart: number,
 *   colors: object, renderSlide?: Function, defaultStyle?: object }} props
 */
function CharStripSvg({
  strip,
  layout,
  offset,
  windowStart,
  colors,
  renderSlide = plainSlide,
  defaultStyle,
}) {
  const clipId = useId().replace(/:/g, '');
  const { cellSize, rows } = layout;
  const text = strip.text ?? [];
  const pattern = strip.pattern ?? [];
  const helper = strip.helper ?? null;
  const pointers = strip.pointers ?? [];
  const labels = strip.labels ?? {};
  const styleFor = state => getCharStripCellStyle(state, defaultStyle);
  const centreOf = index => index * cellSize + cellSize / 2;
  // LPS while it is being built belongs to the top row; afterwards it slides with the pattern.
  const helperAlignedToText = helper?.align === 'text';
  const helperCells = helper
    ? helper.values.map((value, index) => (
        <Cell
          key={`h-${index}`}
          x={index * cellSize}
          y={rows.helper}
          size={layout.helperHeight}
          layout={layout}
          value={value ?? ''}
          style={styleFor(helper.states?.[index] ?? 'default')}
          colors={colors}
          fontSize={layout.smallFontSize}
        />
      ))
    : null;

  const rowLabel = (label, y, height) =>
    label ? (
      <text
        x={layout.labelX}
        y={y + height / 2}
        dominantBaseline="central"
        textAnchor="end"
        fill={colors.label}
        fontSize={layout.smallFontSize}
        fontFamily={MONO}
        fontWeight="700"
      >
        {label}
      </text>
    ) : null;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect
            x={layout.gridX - 2}
            y={0}
            width={layout.stripWidth + 4}
            height={layout.viewportHeight}
          />
        </clipPath>
      </defs>
      {rowLabel(labels.text ?? 'T', rows.text, cellSize)}
      {rowLabel(labels.pattern ?? 'P', rows.pattern, cellSize)}
      {helper ? rowLabel(helper.label, rows.helper, layout.helperHeight) : null}
      <g clipPath={`url(#${clipId})`}>
        {renderSlide(
          layout.gridX - windowStart * cellSize,
          <>
            {text.map((char, index) => (
              <g key={`t-${index}`} data-testid="char-strip-text-cell">
                <text
                  x={centreOf(index)}
                  y={rows.index + layout.indexHeight / 2}
                  dominantBaseline="central"
                  textAnchor="middle"
                  fill={colors.index}
                  fontSize={layout.smallFontSize}
                  fontFamily={MONO}
                >
                  {index}
                </text>
                <Cell
                  x={index * cellSize}
                  y={rows.text}
                  size={cellSize}
                  layout={layout}
                  value={char}
                  style={styleFor(strip.textStates?.[index] ?? 'default')}
                  colors={colors}
                  fontSize={layout.charFontSize}
                />
              </g>
            ))}
            {helperAlignedToText ? helperCells : null}
            {pointers
              .filter(pointer => pointer.row === 'text')
              .map(pointer => (
                <Pointer
                  key={pointer.id}
                  x={centreOf(pointer.index)}
                  y={rows.textPointer}
                  height={layout.pointerHeight}
                  label={pointer.id}
                  color={colors.pointer}
                  fontSize={layout.smallFontSize}
                  pointsDown
                />
              ))}
            {renderSlide(
              offset * cellSize,
              <g data-testid="char-strip-pattern">
                {pattern.map((char, index) => (
                  <Cell
                    key={`p-${index}`}
                    x={index * cellSize}
                    y={rows.pattern}
                    size={cellSize}
                    layout={layout}
                    value={char}
                    style={styleFor(strip.patternStates?.[index] ?? 'default')}
                    colors={colors}
                    fontSize={layout.charFontSize}
                  />
                ))}
                {helperAlignedToText ? null : helperCells}
                {pointers
                  .filter(pointer => pointer.row === 'pattern')
                  .map(pointer => (
                    <Pointer
                      key={pointer.id}
                      x={centreOf(pointer.index)}
                      y={rows.patternPointer}
                      height={layout.pointerHeight}
                      label={pointer.id}
                      color={colors.pointer}
                      fontSize={layout.smallFontSize}
                    />
                  ))}
              </g>
            )}
          </>
        )}
      </g>
    </g>
  );
}

export default CharStripSvg;
