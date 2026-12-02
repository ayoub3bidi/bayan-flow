/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import {
  renderWithI18n,
  screen,
  fireEvent,
  waitFor,
  within,
} from '../test/testUtils';
import IdeasPanel from './IdeasPanel';
import * as ideasService from '../services/ideasService';

const auth = { user: null, profile: null };
vi.mock('../hooks/useAuth', () => ({ useAuth: () => auth }));

vi.mock('../services/ideasService', async importOriginal => ({
  ...(await importOriginal()),
  listIdeas: vi.fn(),
  getVoteTotals: vi.fn(),
  listMyVotes: vi.fn(),
  listIdeaAuthors: vi.fn(),
  addVote: vi.fn(),
  removeVote: vi.fn(),
  suggestIdea: vi.fn(),
  approveIdea: vi.fn(),
  setIdeaPro: vi.fn(),
  rejectIdea: vi.fn(),
}));

const now = new Date().toISOString();
const SEED = {
  id: 'seed-1',
  author_id: null,
  title: 'Presentation mode',
  body: 'Seed body',
  status: 'considering',
  pro_key: 'presentation',
  is_pro: true,
  created_at: '2026-01-01T00:00:00Z',
};
const PENDING = {
  id: 'sub-1',
  author_id: 'other-user',
  title: 'Recursion tree view',
  body: 'Show every recursive call as a tree.',
  status: 'pending',
  pro_key: null,
  is_pro: true,
  created_at: now,
};

function renderPanel(props = {}) {
  return renderWithI18n(
    <MemoryRouter>
      <IdeasPanel isOpen onOpen={vi.fn()} onClose={vi.fn()} {...props} />
    </MemoryRouter>
  );
}

const upvote = () =>
  screen.getByRole('button', { name: 'Upvote Presentation mode' });

describe('IdeasPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.user = null;
    auth.profile = null;
    ideasService.listIdeas.mockResolvedValue([SEED]);
    ideasService.getVoteTotals.mockResolvedValue([
      { idea_id: 'seed-1', votes: 4, pro_votes: 1 },
    ]);
    ideasService.listMyVotes.mockResolvedValue([]);
    ideasService.listIdeaAuthors.mockResolvedValue([]);
  });

  describe('anonymous visitor', () => {
    it('can read the board but votes open the sign-in bar', async () => {
      const onRequestSignIn = vi.fn();
      renderPanel({ onRequestSignIn });

      expect(await screen.findByText('Presentation mode')).toBeInTheDocument();
      expect(screen.getByText('1 Pro vote')).toBeInTheDocument();
      fireEvent.click(upvote());

      expect(ideasService.addVote).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
      expect(onRequestSignIn).toHaveBeenCalledTimes(1);
    });

    it('marks only Pro ideas with the Pro plan chip', async () => {
      ideasService.listIdeas.mockResolvedValue([
        SEED,
        {
          ...PENDING,
          id: 'free-1',
          title: 'Free community idea',
          status: 'considering',
          is_pro: false,
        },
      ]);
      renderPanel();
      await screen.findByText('Free community idea');
      expect(screen.getAllByText('Pro plan')).toHaveLength(1);
      expect(
        screen.getByText('Presentation mode').parentElement
      ).toHaveTextContent('Pro plan');
    });

    it('cannot open the suggestion form', async () => {
      renderPanel({ onRequestSignIn: vi.fn() });
      fireEvent.click(
        await screen.findByRole('button', { name: /Suggest an idea/ })
      );
      expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
      expect(screen.getByText(/Sign in to vote and share ideas/)).toBeVisible();
    });
  });

  describe('signed-in user', () => {
    beforeEach(() => {
      auth.user = { id: 'me' };
      auth.profile = { plan: 'free', isAdmin: false };
    });

    it('votes optimistically and rolls back when the server refuses', async () => {
      let reject;
      ideasService.addVote.mockReturnValue(
        new Promise((_, r) => {
          reject = r;
        })
      );
      renderPanel();
      await waitFor(() => expect(upvote()).toHaveTextContent('4'));

      fireEvent.click(upvote());
      expect(upvote()).toHaveTextContent('5');
      expect(upvote()).toHaveAttribute('aria-pressed', 'true');

      reject(new Error('network'));
      await waitFor(() => expect(upvote()).toHaveTextContent('4'));
      expect(upvote()).toHaveAttribute('aria-pressed', 'false');
      expect(
        await screen.findByText('Something went wrong. Please try again.')
      ).toBeInTheDocument();
    });

    it('suggests an idea and shows it as awaiting review', async () => {
      ideasService.suggestIdea.mockResolvedValue({
        ...PENDING,
        author_id: 'me',
        title: 'My recursion idea',
      });
      renderPanel();

      fireEvent.click(
        await screen.findByRole('button', { name: /1\/1 left this month/ })
      );
      fireEvent.change(screen.getByLabelText('Title'), {
        target: { value: 'My recursion idea' },
      });
      fireEvent.change(screen.getByLabelText('Why would this help you?'), {
        target: { value: 'I want to see every recursive call.' },
      });
      fireEvent.click(screen.getByRole('radio', { name: 'Pro' }));
      fireEvent.click(screen.getByRole('button', { name: 'Submit idea' }));

      expect(
        await screen.findByText(
          'Thanks! We review every idea before it appears here.'
        )
      ).toBeInTheDocument();
      expect(ideasService.suggestIdea).toHaveBeenCalledWith({
        title: 'My recursion idea',
        body: 'I want to see every recursive call.',
        isPro: true,
      });
      expect(
        screen.getByText('Awaiting review · only you can see this')
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /0\/1 left this month/ })
      ).toBeDisabled();
    });

    it('shows the author why an idea was auto-rejected', async () => {
      ideasService.listIdeas.mockResolvedValue([
        SEED,
        {
          ...PENDING,
          author_id: 'me',
          status: 'auto_rejected',
          moderation_rule: 'link',
        },
      ]);
      renderPanel();
      expect(
        await screen.findByText(
          'Not planned · Links aren’t allowed in suggestions.'
        )
      ).toBeInTheDocument();
    });

    it('hides the admin toggle', async () => {
      renderPanel();
      await screen.findByText('Presentation mode');
      expect(
        screen.queryByRole('button', { name: /Admin view/ })
      ).not.toBeInTheDocument();
    });
  });

  describe('admin', () => {
    beforeEach(() => {
      auth.user = { id: 'admin' };
      auth.profile = { plan: 'free', isAdmin: true };
      ideasService.listIdeas.mockResolvedValue([SEED, PENDING]);
      ideasService.listIdeaAuthors.mockResolvedValue([
        { idea_id: 'sub-1', display_name: 'Sara K.', plan: 'pro' },
      ]);
      ideasService.approveIdea.mockResolvedValue();
      ideasService.rejectIdea.mockResolvedValue();
    });

    it('reports the pending count while closed', async () => {
      const onPendingCountChange = vi.fn();
      renderPanel({ isOpen: false, onPendingCountChange });
      await waitFor(() => expect(onPendingCountChange).toHaveBeenCalledWith(1));
    });

    it('approves a suggestion with an edited title', async () => {
      renderPanel();
      fireEvent.click(
        await screen.findByRole('button', { name: /Admin view/ })
      );

      expect(screen.getByText('Sara K.')).toBeInTheDocument();
      fireEvent.change(screen.getByDisplayValue('Recursion tree view'), {
        target: { value: 'Recursion tree visualizer' },
      });
      // The suggester picked Pro; the admin overrides it to Free.
      const plan = screen.getByRole('radiogroup', {
        name: 'Plan for Recursion tree visualizer',
      });
      expect(within(plan).getByRole('radio', { name: 'Pro' })).toBeChecked();
      fireEvent.click(within(plan).getByRole('radio', { name: 'Free' }));
      fireEvent.click(screen.getByRole('button', { name: 'Approve' }));

      await waitFor(() =>
        expect(ideasService.approveIdea).toHaveBeenCalledWith(
          'sub-1',
          'Recursion tree visualizer',
          false
        )
      );
      expect(
        await screen.findByText('Approved and published.')
      ).toBeInTheDocument();
      // Refetched after the action.
      expect(ideasService.listIdeas.mock.calls.length).toBeGreaterThan(1);
    });

    it('reloads author names when the admin view opens', async () => {
      // First load predates the suggestion's author lookup.
      ideasService.listIdeaAuthors.mockResolvedValueOnce([]);
      renderPanel();
      fireEvent.click(
        await screen.findByRole('button', { name: /Admin view/ })
      );
      expect(await screen.findByText('Sara K.')).toBeInTheDocument();
    });

    it('rejects with a reason', async () => {
      renderPanel();
      fireEvent.click(
        await screen.findByRole('button', { name: /Admin view/ })
      );
      fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
      fireEvent.change(
        screen.getByLabelText('Reason the author will see (optional)'),
        { target: { value: 'Out of scope' } }
      );
      fireEvent.click(screen.getByRole('button', { name: 'Confirm reject' }));
      await waitFor(() =>
        expect(ideasService.rejectIdea).toHaveBeenCalledWith(
          'sub-1',
          'Out of scope'
        )
      );
    });

    it('ranks the Board tab by the private weighted score', async () => {
      renderPanel();
      fireEvent.click(
        await screen.findByRole('button', { name: /Admin view/ })
      );
      fireEvent.click(screen.getByRole('tab', { name: 'Board' }));
      // 4 votes, 1 of them Pro: 4 + 1 × (3 − 1) = 6
      expect(screen.getByText('score 6')).toBeInTheDocument();
    });

    it('changes an idea’s plan from the Board tab', async () => {
      ideasService.setIdeaPro.mockResolvedValue();
      renderPanel();
      fireEvent.click(
        await screen.findByRole('button', { name: /Admin view/ })
      );
      fireEvent.click(screen.getByRole('tab', { name: 'Board' }));
      const plan = screen.getByRole('radiogroup', {
        name: 'Plan for Presentation mode',
      });
      fireEvent.click(within(plan).getByRole('radio', { name: 'Free' }));
      await waitFor(() =>
        expect(ideasService.setIdeaPro).toHaveBeenCalledWith('seed-1', false)
      );
    });
  });
});
