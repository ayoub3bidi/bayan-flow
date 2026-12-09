/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { renderWithI18n, screen, fireEvent } from '../test/testUtils';
import i18n from '../i18n';
import LearnPage from './LearnPage';
import { getPathOffset } from '../components/learn/learnHelpers';

global.window.scrollTo = vi.fn();

const authMock = vi.hoisted(() => ({
  user: { id: 'user-1' },
  isAuthenticated: true,
  isLoading: false,
}));
const progressMock = vi.hoisted(() => ({
  completed: new Set(),
  isLoading: false,
  markComplete: vi.fn(),
}));
const analyticsMock = vi.hoisted(() => ({
  trackLearningNodeClicked: vi.fn(),
  trackLearningPathViewed: vi.fn(),
  trackUpgradeModalViewed: vi.fn(),
}));

vi.mock('../hooks/useAuth', () => ({ useAuth: () => authMock }));
vi.mock('../hooks/useLearningProgress', () => ({
  useLearningProgress: () => progressMock,
}));
vi.mock('../services/analyticsEvents', () => analyticsMock);
vi.mock('../components/Header', () => ({ default: () => <header /> }));
vi.mock('../components/Footer', () => ({ default: () => <footer /> }));
vi.mock('../components/SignInPromptModal', () => ({
  default: ({ feature, isOpen }) =>
    isOpen ? <div data-testid="sign-in-prompt">{feature}</div> : null,
}));
vi.mock('../components/learn/BigOLesson', () => ({
  default: ({ isOpen, onComplete }) =>
    isOpen ? (
      <button type="button" onClick={onComplete}>
        finish-big-o
      </button>
    ) : null,
}));

function LocationProbe() {
  const location = useLocation();
  return (
    <div data-testid="location">{location.pathname + location.search}</div>
  );
}

function renderPage() {
  return renderWithI18n(
    <MemoryRouter initialEntries={['/learn']}>
      <Routes>
        <Route path="/learn" element={<LearnPage />} />
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>
  );
}

const nodeButton = name =>
  screen.getByRole('button', { name: new RegExp(`^${name}`) });

describe('LearnPage', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await i18n.changeLanguage('en');
    authMock.user = { id: 'user-1' };
    authMock.isAuthenticated = true;
    authMock.isLoading = false;
    progressMock.completed = new Set();
    progressMock.isLoading = false;
  });

  it('renders every unit with the first node as the current step', () => {
    renderPage();
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(10);
    expect(nodeButton('Linear Search')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('0 of 40 steps done')).toBeInTheDocument();
  });

  it('marks completed nodes and moves the current step on', () => {
    progressMock.completed = new Set([
      'searching.linearSearch',
      'searching.binarySearch',
    ]);
    renderPage();
    expect(nodeButton('Linear Search')).toHaveAccessibleName(
      'Linear Search, Completed'
    );
    expect(nodeButton('Big O notation')).toHaveAttribute(
      'aria-current',
      'step'
    );
    expect(screen.getByText('2 of 40 steps done')).toBeInTheDocument();
  });

  it('deep links an algorithm node into the visualizer', () => {
    renderPage();
    fireEvent.click(nodeButton('Dijkstra'));
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/app?category=pathfinding&algo=dijkstra'
    );
    expect(analyticsMock.trackLearningNodeClicked).toHaveBeenCalledWith(
      'pathfinding.dijkstra',
      'upcoming',
      true
    );
  });

  it('opens the Big O lesson and saves it when finished', () => {
    renderPage();
    fireEvent.click(nodeButton('Big O notation'));
    fireEvent.click(screen.getByText('finish-big-o'));
    expect(progressMock.markComplete).toHaveBeenCalledWith('lesson.bigO');
  });

  it('sends Pro nodes to the waitlist page', () => {
    renderPage();
    fireEvent.click(nodeButton('Quiz yourself'));
    expect(screen.getByTestId('location')).toHaveTextContent('/pro?source=app');
  });

  it('links each unit footer to an algorithm that is not on the path', () => {
    renderPage();
    expect(
      screen.getByRole('link', { name: '+6 more in the app' })
    ).toHaveAttribute('href', '/app?category=sorting&algo=shellSort');
  });

  describe('signed out', () => {
    beforeEach(() => {
      authMock.user = null;
      authMock.isAuthenticated = false;
    });

    it('shows the sign-in card instead of progress', () => {
      renderPage();
      expect(screen.getByText('Save your progress')).toBeInTheDocument();
      expect(screen.queryByText(/steps done/)).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Sign in to start' }));
      expect(screen.getByTestId('sign-in-prompt')).toHaveTextContent(
        'learning_path'
      );
      expect(analyticsMock.trackUpgradeModalViewed).toHaveBeenCalledWith(
        'learning_path'
      );
    });

    it('lets free-tier algorithms through and gates the rest', () => {
      renderPage();
      expect(nodeButton('Heap Sort')).toHaveAccessibleName(
        'Heap Sort, Sign in to unlock'
      );
      fireEvent.click(nodeButton('Heap Sort'));
      expect(screen.getByTestId('sign-in-prompt')).toBeInTheDocument();

      fireEvent.click(nodeButton('Binary Search'));
      expect(screen.getByTestId('location')).toHaveTextContent(
        '/app?category=searching&algo=binarySearch'
      );
    });
  });
});

describe('getPathOffset', () => {
  it('winds the path and mirrors it in RTL', () => {
    expect(getPathOffset(0, false)).toBe(0);
    expect(getPathOffset(2, false)).toBe(70);
    expect(getPathOffset(2, true)).toBe(-70);
    expect(getPathOffset(6, false)).toBe(-70);
  });
});
