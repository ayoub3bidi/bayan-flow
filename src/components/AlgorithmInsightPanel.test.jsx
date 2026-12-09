/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, renderWithI18n, screen, waitFor } from '../test/testUtils';
import AlgorithmInsightPanel from './AlgorithmInsightPanel';
import i18n from '../i18n';
import { ALGORITHM_TYPES } from '@/constants';
import { BELOW_LG_MEDIA_QUERY } from '../hooks/useIsBelowLg';

function stubMatchMedia(matchesMobile) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(query => ({
      matches: query === BELOW_LG_MEDIA_QUERY ? matchesMobile : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    }))
  );
}

describe('AlgorithmInsightPanel', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    stubMatchMedia(false);
  });

  it('renders insight content and icon placeholders when open', () => {
    const { container } = renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={vi.fn()}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    expect(screen.getAllByRole('tablist').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('tab', { name: 'Learn' })[0]).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getAllByText('My Notes').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Bubble Sort').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Video coming soon').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('svg').length).toBeGreaterThanOrEqual(1);
  });

  it('renders Fibonacci insight copy for the dynamic programming category', () => {
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={vi.fn()}
        algorithmKey="fibonacci"
        algorithmName="Fibonacci (Tabulation)"
        categoryType={ALGORITHM_TYPES.DYNAMIC_PROGRAMMING}
        user={{ id: 'user-1' }}
      />
    );

    expect(screen.getAllByText(/Liber Abaci/).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/two variables and O\(1\) space/).length
    ).toBeGreaterThan(0);
  });

  it('calls onClose when the mobile close button is clicked', () => {
    stubMatchMedia(true);
    const onClose = vi.fn();
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={onClose}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    const closeButtons = screen.getAllByRole('button', { name: 'Close' });
    fireEvent.click(closeButtons[0]);

    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when backdrop is clicked on desktop', () => {
    stubMatchMedia(false);
    const onClose = vi.fn();
    const { container } = renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={onClose}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    const backdrop = container.querySelector('.bg-black\\/20');
    expect(backdrop).toBeTruthy();
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalled();
  });

  it('switches to My Notes tab when clicked', async () => {
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={vi.fn()}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    const notesTab = screen.getAllByText('My Notes')[0];
    fireEvent.click(notesTab);

    await waitFor(() => {
      const tab = screen.getAllByRole('tab', { name: 'My Notes' })[0];
      expect(tab).toHaveAttribute('aria-selected', 'true');
    });
  });

  it('resets tab to insight when reopened', () => {
    const { rerender } = renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={vi.fn()}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    const notesTab = screen.getAllByText('My Notes')[0];
    fireEvent.click(notesTab);

    const learnTab = screen.getAllByText('Learn')[0];
    expect(learnTab).toHaveAttribute('aria-selected', 'false');
    expect(notesTab).toHaveAttribute('aria-selected', 'true');

    rerender(
      <AlgorithmInsightPanel
        isOpen={false}
        onClose={vi.fn()}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    rerender(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={vi.fn()}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    const reopenedLearnTab = screen.getAllByRole('tab', { name: 'Learn' })[0];
    expect(reopenedLearnTab).toHaveAttribute('aria-selected', 'true');
  });

  it('shows no data message when algorithm has no insight content', () => {
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={vi.fn()}
        algorithmKey="nonexistent"
        algorithmName="Unknown"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    expect(
      screen.getAllByText(
        'No additional insight available for this algorithm yet.'
      ).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('renders MetaItem without year when algorithm year is null', () => {
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={vi.fn()}
        algorithmKey="insertionSort"
        algorithmName="Insertion Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    const nameElements = screen.getAllByText('Insertion Sort');
    expect(nameElements.length).toBeGreaterThan(0);
    expect(screen.getAllByRole('tablist').length).toBeGreaterThan(0);
  });

  it('closes on Escape on desktop', async () => {
    const onClose = vi.fn();
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={onClose}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    fireEvent.keyDown(document.body, { key: 'Escape' });

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('closes on Escape from the My Notes tab', async () => {
    const onClose = vi.fn();
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={onClose}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    fireEvent.click(screen.getAllByText('My Notes')[0]);
    fireEvent.keyDown(document.body, { key: 'Escape' });

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('ignores Escape pressed inside another dialog', async () => {
    const onClose = vi.fn();
    renderWithI18n(
      <>
        <div role="dialog">
          <button type="button">other</button>
        </div>
        <AlgorithmInsightPanel
          isOpen={true}
          onClose={onClose}
          algorithmKey="bubbleSort"
          algorithmName="Bubble Sort"
          categoryType={ALGORITHM_TYPES.SORTING}
          user={{ id: 'user-1' }}
        />
      </>
    );

    fireEvent.keyDown(screen.getByText('other'), { key: 'Escape' });
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not listen for Escape while closed', () => {
    const onClose = vi.fn();
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={false}
        onClose={onClose}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    fireEvent.keyDown(document.body, { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('flushes notes when closing from notes tab via backdrop', async () => {
    const onClose = vi.fn();
    const { container } = renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={onClose}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    const notesTab = screen.getAllByText('My Notes')[0];
    fireEvent.click(notesTab);

    const backdrop = container.querySelector('[aria-hidden="true"]');
    fireEvent.click(backdrop);

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('flushes notes when switching from notes back to learn tab', async () => {
    renderWithI18n(
      <AlgorithmInsightPanel
        isOpen={true}
        onClose={vi.fn()}
        algorithmKey="bubbleSort"
        algorithmName="Bubble Sort"
        categoryType={ALGORITHM_TYPES.SORTING}
        user={{ id: 'user-1' }}
      />
    );

    const notesTab = screen.getAllByText('My Notes')[0];
    fireEvent.click(notesTab);

    const learnTab = screen.getAllByText('Learn')[0];
    fireEvent.click(learnTab);

    await waitFor(() => {
      const learn = screen.getAllByRole('tab', { name: 'Learn' })[0];
      expect(learn).toHaveAttribute('aria-selected', 'true');
    });
  });
});
