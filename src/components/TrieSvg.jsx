/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useId } from 'react';
import { getCharStripCellStyle } from '../utils/charStripStyles.js';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Trie with failure links, drawn into an existing <svg> inside the box
 * (x, y, width, height). Node x/y are normalized [0,1] positions; child edges
 * are solid, failure links dashed curves (bent so a link to a node's own
 * parent never sits on the tree edge). Shared by the interactive view and the
 * video export, like CharStripSvg.
 *
 * @param {{ trie: { nodes: Array<{id: string, x: number, y: number, label: string, terminal?: boolean}>,
 *   edges: Array<{from: string, to: string, kind: 'child'|'fail', state?: string}>,
 *   nodeStates?: Record<string, string> },
 *   x?: number, y?: number, width: number, height: number,
 *   colors: { border: string, edge: string, active: string, label: string },
 *   defaultStyle?: object }} props
 */
function TrieSvg({ trie, x = 0, y = 0, width, height, colors, defaultStyle }) {
  const markerId = useId().replace(/:/g, '');
  const nodes = trie?.nodes ?? [];
  if (!nodes.length) return null;
  // Positions come from the full trie (layoutTree puts depth d at
  // (d + 1) / (maxDepth + 2)), so the root's y gives the depth of the whole
  // trie: layers fill the box and nothing moves while the trie is built.
  const layer = nodes[0].y || 0.5;
  const maxDepth = Math.max(1, Math.round(1 / layer) - 2);
  const r = clamp(height / ((maxDepth + 1) * 2.6), 10, 30);
  const gap = (height - 2 * r) / maxDepth;
  // Wide but shallow tries spread too far to follow a failure link; cap the width.
  const span = Math.max(0, Math.min(width - 2 * r, height * 2));
  const left = x + (width - span) / 2;
  const byId = new Map(
    nodes.map(node => [
      node.id,
      {
        ...node,
        cx: left + node.x * span,
        cy: y + r + (Math.round(node.y / layer) - 1) * gap,
      },
    ])
  );
  const rootId = nodes[0].id;
  const edgeColor = edge =>
    edge.state === 'active' ? colors.active : colors.edge;

  return (
    <g data-testid="trie-svg">
      <defs>
        {[
          ['', colors.edge],
          ['-active', colors.active],
        ].map(([suffix, fill]) => (
          <marker
            key={suffix}
            id={`${markerId}${suffix}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill={fill} />
          </marker>
        ))}
      </defs>
      {(trie.edges ?? []).map(edge => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) return null;
        const dx = to.cx - from.cx;
        const dy = to.cy - from.cy;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const x1 = from.cx + ux * r;
        const y1 = from.cy + uy * r;
        const x2 = to.cx - ux * (r + 2);
        const y2 = to.cy - uy * (r + 2);
        const active = edge.state === 'active';
        const marker = `url(#${markerId}${active ? '-active' : ''})`;
        if (edge.kind !== 'fail') {
          return (
            <line
              key={`c-${edge.from}-${edge.to}`}
              data-testid="trie-child-edge"
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={edgeColor(edge)}
              strokeWidth={active ? 3 : 2}
              strokeLinecap="round"
            />
          );
        }
        // Bend sideways by a share of the length; links to the root stay faint.
        const bend = clamp(dist * 0.3, r, r * 3);
        const cx = (x1 + x2) / 2 - uy * bend;
        const cy = (y1 + y2) / 2 + ux * bend;
        return (
          <path
            key={`f-${edge.from}-${edge.to}`}
            data-testid="trie-fail-edge"
            d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
            fill="none"
            stroke={edgeColor(edge)}
            strokeWidth={active ? 2.5 : 1.75}
            strokeDasharray="6 5"
            opacity={active || edge.to !== rootId ? 1 : 0.4}
            markerEnd={marker}
          />
        );
      })}
      {nodes.map(node => {
        const { cx, cy } = byId.get(node.id);
        const style = getCharStripCellStyle(
          trie.nodeStates?.[node.id] ?? 'default',
          defaultStyle
        );
        return (
          <g
            key={node.id}
            data-testid="trie-node"
            data-state={trie.nodeStates?.[node.id] ?? 'default'}
            opacity={style.opacity ?? 1}
          >
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill={style.fill}
              stroke={style.stroke ?? colors.border}
              strokeWidth="2"
            />
            {node.terminal ? (
              <circle
                data-testid="trie-terminal"
                cx={cx}
                cy={cy}
                r={r - 4}
                fill="none"
                stroke={style.stroke ?? colors.border}
                strokeWidth="1.5"
              />
            ) : null}
            <text
              x={cx}
              y={cy}
              dominantBaseline="central"
              textAnchor="middle"
              fill={style.textColor ?? colors.label}
              fontSize={clamp(Math.round(r * 0.9), 10, 26)}
              fontFamily={MONO}
              fontWeight="700"
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export default TrieSvg;
