/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderWithProviders, screen } from '../../test/testUtils';
import { BrowserRouter } from 'react-router-dom';
import i18n from '../../i18n';
import Hero from './Hero';
import { TOTAL_ALGORITHM_COUNT } from './landingCounts';

const reduceMotionRef = { current: false };

vi.mock('framer-motion', async () => {
  const { createFramerMotionMock } =
    await import('../../test/framerMotionMock.jsx');
  return createFramerMotionMock({
    useReducedMotion: () => reduceMotionRef.current,
  });
});

vi.mock('../ui/Container', () => ({
  default: ({ children, className = '' }) => (
    <div className={className} data-testid="container">
      {children}
    </div>
  ),
}));

vi.mock('../ui/Button', () => ({
  default: ({ children, to, variant, ...props }) => (
    <a href={to} data-variant={variant} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('./HeroVisualizerDemo', async () => {
  const { useReducedMotion } = await import('framer-motion');
  return {
    default: function MockHeroVisualizerDemo() {
      const reduceMotion = useReducedMotion();
      return (
        <div
          data-testid="hero-visualizer-demo"
          data-reduced-motion={reduceMotion ? 'true' : 'false'}
        />
      );
    },
  };
});

const renderComponent = () => {
  return renderWithProviders(
    <BrowserRouter>
      <Hero />
    </BrowserRouter>
  );
};

describe('Hero', () => {
  beforeEach(async () => {
    reduceMotionRef.current = false;
    await i18n.changeLanguage('en');
  });

  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  describe('Rendering', () => {
    it('should render hero section', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      expect(section).toBeInTheDocument();
      expect(section).toHaveClass('lg:min-h-[85svh]');
    });

    it('should render Container component', () => {
      renderComponent();
      expect(screen.getByTestId('container')).toBeInTheDocument();
    });

    it('should render title', () => {
      renderComponent();
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent(i18n.t('landing.hero.title'));
    });

    it('should render subtitle', () => {
      renderComponent();
      expect(
        screen.getByText(i18n.t('landing.hero.subtitle'))
      ).toBeInTheDocument();
    });

    it('should render CTA button', () => {
      renderComponent();
      const link = screen.getAllByRole('link')[0];
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/app');
      expect(link).toHaveAttribute('data-variant', 'cta');
      expect(link).toHaveTextContent(i18n.t('landing.hero.cta'));
    });

    it('should link to the learning path', () => {
      renderComponent();
      expect(
        screen.getByRole('link', {
          name: `${i18n.t('landing.hero.learnPathPrompt')} ${i18n.t('landing.hero.learnPathCta')}`,
        })
      ).toHaveAttribute('href', '/learn');
    });

    it('should say the free account unlocks every algorithm', () => {
      renderComponent();
      expect(
        screen.getByText(
          i18n.t('landing.hero.freeNote', { count: TOTAL_ALGORITHM_COUNT })
        )
      ).toBeInTheDocument();
    });

    it('should render HeroVisualizerDemo', () => {
      renderComponent();
      expect(screen.getByTestId('hero-visualizer-demo')).toBeInTheDocument();
    });
  });

  describe('Locales', () => {
    it('renders French hero copy', async () => {
      await i18n.changeLanguage('fr');
      renderComponent();
      expect(
        screen.getByText(i18n.t('landing.hero.subtitle'))
      ).toBeInTheDocument();
      expect(screen.getAllByRole('link')[0]).toHaveTextContent(
        i18n.t('landing.hero.cta')
      );
      expect(
        screen.getByText(
          i18n.t('landing.hero.freeNote', { count: TOTAL_ALGORITHM_COUNT })
        )
      ).toBeInTheDocument();
    });

    it('renders Arabic hero copy', async () => {
      await i18n.changeLanguage('ar');
      renderComponent();
      expect(
        screen.getByText(i18n.t('landing.hero.subtitle'))
      ).toBeInTheDocument();
      expect(screen.getAllByRole('link')[0]).toHaveTextContent(
        i18n.t('landing.hero.cta')
      );
      expect(
        screen.getByText(
          i18n.t('landing.hero.freeNote', { count: TOTAL_ALGORITHM_COUNT })
        )
      ).toBeInTheDocument();
    });
  });

  describe('Styling', () => {
    it('should have proper section classes', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      expect(section).toHaveClass('relative');
      expect(section).toHaveClass('lg:min-h-[85svh]');
      expect(section).toHaveClass('flex');
      expect(section).toHaveClass('items-center');
      expect(section).toHaveClass('justify-center');
      expect(section).toHaveClass('overflow-hidden');
    });

    it('uses a two-column grid with a dominant visualizer column on lg', () => {
      const { container } = renderComponent();
      expect(
        container.querySelector('div[class*="lg:grid-cols-[2fr_3fr]"]')
      ).toBeInTheDocument();
      expect(screen.getByTestId('hero-demo-column')).toHaveClass(
        'lg:col-start-2'
      );
    });

    it('places the demo between the copy and the CTA in document order (mobile stack)', () => {
      renderComponent();
      const heading = screen.getByRole('heading', { level: 1 });
      const demo = screen.getByTestId('hero-demo-column');
      const cta = screen.getAllByRole('link')[0];
      expect(
        heading.compareDocumentPosition(demo) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      expect(
        demo.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading hierarchy', () => {
      renderComponent();
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeInTheDocument();
    });

    it('should have accessible link', () => {
      renderComponent();
      const link = screen.getAllByRole('link')[0];
      expect(link).toBeInTheDocument();
    });
  });

  describe('Reduced motion', () => {
    it('passes reduced motion into the demo as a static fallback', () => {
      reduceMotionRef.current = true;
      renderComponent();
      const demo = screen.getByTestId('hero-visualizer-demo');
      expect(demo.getAttribute('data-reduced-motion')).toBe('true');
    });
  });
});
