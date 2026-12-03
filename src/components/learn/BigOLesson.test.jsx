/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderWithI18n, screen, fireEvent } from '../../test/testUtils';
import i18n from '../../i18n';
import BigOLesson from './BigOLesson';
import { getSearchChecks } from './learnHelpers';

vi.mock('../../hooks/useBodyScrollLock', () => ({
  useBodyScrollLock: vi.fn(),
}));
// setup.js stubs COMPLEXITY_FUNCTIONS as {}; the lesson needs the real curves.
vi.mock('@/constants', () => vi.importActual('@/constants'));

function renderLesson(props = {}) {
  const handlers = { onClose: vi.fn(), onComplete: vi.fn() };
  renderWithI18n(<BigOLesson isOpen isSignedIn {...handlers} {...props} />);
  return handlers;
}

const next = () =>
  fireEvent.click(screen.getByRole('button', { name: /Continue/ }));

describe('BigOLesson', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('counts worst-case checks for linear and binary search', () => {
    expect(getSearchChecks(8)).toEqual({ linear: 8, binary: 4 });
    expect(getSearchChecks(1000)).toEqual({ linear: 1000, binary: 10 });
    expect(getSearchChecks(1000000)).toEqual({ linear: 1000000, binary: 20 });
  });

  it('walks through the cards and completes on the last one', () => {
    const { onComplete, onClose } = renderLesson();
    expect(
      screen.getByRole('heading', {
        name: 'Same problem, very different speed',
      })
    ).toBeInTheDocument();
    // 1,000,000 items: the size column and the linear-search column, binary needs 20.
    expect(screen.getAllByText('1,000,000')).toHaveLength(2);
    expect(screen.getByText('20')).toBeInTheDocument();

    next();
    next();
    expect(screen.getByText('Input size n = 16')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '32' } });
    expect(screen.getByText('Input size n = 32')).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();

    next();
    next();
    expect(
      screen.getByRole('heading', { name: 'Lesson complete!' })
    ).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Back to the path' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('can go back a card', () => {
    renderLesson();
    next();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(
      screen.getByRole('heading', {
        name: 'Same problem, very different speed',
      })
    ).toBeInTheDocument();
  });

  it('asks signed-out learners to sign in to save the lesson', () => {
    renderLesson({ isSignedIn: false });
    for (let i = 0; i < 4; i += 1) next();
    expect(
      screen.getByText('Sign in to save this lesson to your path.')
    ).toBeInTheDocument();
  });

  it('closes on Escape', () => {
    const { onClose } = renderLesson();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
