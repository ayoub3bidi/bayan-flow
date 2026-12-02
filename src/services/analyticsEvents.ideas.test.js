/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  trackIdeasPanelOpened,
  trackIdeaSuggested,
  trackIdeaVoted,
  IDEAS_PANEL_OPENED,
  IDEA_SUGGESTED,
  IDEA_VOTED,
} from './analyticsEvents.js';
import { captureEvent } from './analytics.js';

vi.mock('./analytics.js', () => ({
  captureEvent: vi.fn(),
}));

describe('analyticsEvents ideas board', () => {
  beforeEach(() => {
    vi.mocked(captureEvent).mockClear();
  });

  it('tracks ideas_panel_opened', () => {
    trackIdeasPanelOpened(false);
    expect(captureEvent).toHaveBeenCalledWith(IDEAS_PANEL_OPENED, {
      signed_in: false,
    });
  });

  it('tracks idea_suggested with the verdict', () => {
    trackIdeaSuggested('auto_rejected', 'link');
    expect(captureEvent).toHaveBeenCalledWith(IDEA_SUGGESTED, {
      verdict: 'auto_rejected',
      rule: 'link',
    });
  });

  it('tracks idea_voted', () => {
    trackIdeaVoted('add');
    expect(captureEvent).toHaveBeenCalledWith(IDEA_VOTED, { action: 'add' });
  });
});
