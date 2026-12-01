/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TrieSvg from './TrieSvg.jsx';

const colors = { border: '#999', edge: '#888', active: '#f60', label: '#333' };

// Trie of "AB" and "B": root → A → B, root → B; fail(AB) = B.
const trie = {
  nodes: [
    { id: '0', x: 0.5, y: 0.25, label: 'ε' },
    { id: '1', x: 0, y: 0.5, label: 'A' },
    { id: '2', x: 0, y: 0.75, label: 'B', terminal: true },
    { id: '3', x: 1, y: 0.5, label: 'B', terminal: true },
  ],
  edges: [
    { from: '0', to: '1', kind: 'child' },
    { from: '1', to: '2', kind: 'child' },
    { from: '0', to: '3', kind: 'child' },
    { from: '1', to: '0', kind: 'fail' },
    { from: '2', to: '3', kind: 'fail', state: 'active' },
  ],
  nodeStates: { 2: 'current', 3: 'found' },
};

function renderTrie(value = trie) {
  return render(
    <svg>
      <TrieSvg trie={value} width={600} height={300} colors={colors} />
    </svg>
  );
}

describe('TrieSvg', () => {
  it('draws every node with its label and state', () => {
    renderTrie();
    const nodes = screen.getAllByTestId('trie-node');
    expect(nodes).toHaveLength(4);
    expect(nodes[2]).toHaveAttribute('data-state', 'current');
    expect(nodes[3]).toHaveAttribute('data-state', 'found');
    expect(nodes[0]).toHaveAttribute('data-state', 'default');
    expect(screen.getByText('ε')).toBeInTheDocument();
    expect(screen.getAllByTestId('trie-terminal')).toHaveLength(2);
  });

  it('draws child edges solid and failure links as dashed curves', () => {
    renderTrie();
    const child = screen.getAllByTestId('trie-child-edge');
    const fail = screen.getAllByTestId('trie-fail-edge');
    expect(child).toHaveLength(3);
    expect(fail).toHaveLength(2);
    expect(child[0]).not.toHaveAttribute('stroke-dasharray');
    for (const edge of fail) {
      expect(edge).toHaveAttribute('stroke-dasharray', '6 5');
      expect(edge.getAttribute('d')).toMatch(/ Q /);
    }
  });

  it('fades links to the root and highlights the active one', () => {
    renderTrie();
    const [toRoot, active] = screen.getAllByTestId('trie-fail-edge');
    expect(toRoot).toHaveAttribute('opacity', '0.4');
    expect(active).toHaveAttribute('opacity', '1');
    expect(active).toHaveAttribute('stroke', colors.active);
  });

  it('draws nothing without nodes', () => {
    const { container } = renderTrie({ nodes: [], edges: [] });
    expect(container.querySelector('[data-testid="trie-svg"]')).toBeNull();
  });
});
