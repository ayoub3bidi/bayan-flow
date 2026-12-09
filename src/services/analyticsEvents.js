/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { captureEvent } from './analytics';

// ─── Algorithm Lifecycle ──────────────────────────────────────────────────────

/** Algorithm visualization viewed */
export const ALGORITHM_VIEWED = 'algorithm_viewed';

/** Algorithm visualization playback completed */
export const ALGORITHM_COMPLETED = 'algorithm_completed';

/** A run started: first play, step-forward or seek of a newly generated input */
export const VISUALIZATION_STARTED = 'visualization_started';

/** New input generated for algorithm */
export const ALGORITHM_REGENERATED = 'algorithm_regenerated';

// ─── User Engagement ──────────────────────────────────────────────────────────

/** Playback speed changed */
export const SPEED_CHANGED = 'speed_changed';

/** Manual step forward or backward */
export const MANUAL_STEPPING = 'manual_stepping';

/** Fullscreen mode toggled */
export const FULLSCREEN_TOGGLED = 'fullscreen_toggled';

/** Sound effects toggled */
export const SOUND_TOGGLED = 'sound_toggled';

// ─── Feature Usage ────────────────────────────────────────────────────────────

/** Python code panel opened */
export const CODE_PANEL_OPENED = 'code_panel_opened';

/** Algorithm insight panel opened */
export const INSIGHT_PANEL_OPENED = 'insight_panel_opened';

/** Blocks tab (block-based code) */
export const BLOCKS_TAB_OPENED = 'blocks_tab_opened';
export const BLOCKS_PROGRAM_RUN = 'blocks_program_run';

/** Video export started */
export const VIDEO_EXPORT_STARTED = 'video_export_started';

/** Video export completed */
export const VIDEO_EXPORT_COMPLETED = 'video_export_completed';

/** Video shared from export preview */
export const VIDEO_SHARED = 'video_shared';
export const EXPORT_PRO_OPTION_CLICKED = 'export_pro_option_clicked';

// ─── Auth ─────────────────────────────────────────────────────────────────────

/** Sign-in button clicked */
export const SIGN_IN_CLICKED = 'sign_in_clicked';

/** Sign-in completed successfully */
export const SIGN_IN_COMPLETED = 'sign_in_completed';

/** A user-initiated sign-in failed; `step` says where (google/supabase). */
export const SIGN_IN_FAILED = 'sign_in_failed';

/** Algorithm added to favorites */
export const FAVORITE_ADDED = 'favorite_added';

/** Algorithm removed from favorites */
export const FAVORITE_REMOVED = 'favorite_removed';

/** Study note saved */
export const NOTE_SAVED = 'note_saved';

/** Ideas board panel opened */
export const IDEAS_PANEL_OPENED = 'ideas_panel_opened';

/** Idea suggested; `verdict` is the server's moderation result */
export const IDEA_SUGGESTED = 'idea_suggested';

/** Idea upvoted or the upvote removed */
export const IDEA_VOTED = 'idea_voted';

// ─── Learning path ────────────────────────────────────────────────────────────

/** /learn page viewed */
export const LEARNING_PATH_VIEWED = 'learning_path_viewed';

/** Node clicked on /learn; `state` is done/current/upcoming/soon/pro */
export const LEARNING_NODE_CLICKED = 'learning_node_clicked';

/** Learning path node completed for the first time */
export const LEARNING_NODE_COMPLETED = 'learning_node_completed';

// ─── Conversion ───────────────────────────────────────────────────────────────

/** Upgrade modal viewed */
export const UPGRADE_MODAL_VIEWED = 'upgrade_modal_viewed';

/** Waitlist form submitted successfully */
export const WAITLIST_JOINED = 'waitlist_joined';

/** Anonymous user hit visualization limit (sign-in prompt triggered) */
export const UPGRADE_LIMIT_HIT = 'upgrade_limit_hit';

// ─── Navigation ───────────────────────────────────────────────────────────────

/** Category tab changed */
export const CATEGORY_CHANGED = 'category_changed';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Capture an algorithm viewed event.
 * @param {string} algorithmKey
 * @param {string} category
 */
export function trackAlgorithmViewed(algorithmKey, category) {
  captureEvent(ALGORITHM_VIEWED, { algorithm_key: algorithmKey, category });
}

/**
 * Capture a visualization run started event (once per generated input).
 * @param {string} algorithmKey
 * @param {string} category
 * @param {boolean} isAuthenticated
 */
export function trackVisualizationStarted(
  algorithmKey,
  category,
  isAuthenticated,
  source = 'algorithm'
) {
  captureEvent(VISUALIZATION_STARTED, {
    algorithm_key: algorithmKey,
    category,
    is_authenticated: isAuthenticated,
    source,
  });
}

/**
 * Capture an algorithm completed event.
 * @param {string} algorithmKey
 * @param {string} category
 * @param {number} [durationMs]
 */
export function trackAlgorithmCompleted(algorithmKey, category, durationMs) {
  captureEvent(ALGORITHM_COMPLETED, {
    algorithm_key: algorithmKey,
    category,
    duration_ms: durationMs,
  });
}

/**
 * Capture an algorithm regenerated event.
 * @param {string} algorithmKey
 * @param {string} category
 */
export function trackAlgorithmRegenerated(algorithmKey, category) {
  captureEvent(ALGORITHM_REGENERATED, {
    algorithm_key: algorithmKey,
    category,
  });
}

/**
 * Capture a speed changed event.
 * @param {string} fromSpeed
 * @param {string} toSpeed
 */
export function trackSpeedChanged(fromSpeed, toSpeed) {
  captureEvent(SPEED_CHANGED, { from_speed: fromSpeed, to_speed: toSpeed });
}

/**
 * Capture a manual stepping event.
 * @param {string} algorithmKey
 * @param {'forward'|'backward'} direction
 */
export function trackManualStepping(algorithmKey, direction) {
  captureEvent(MANUAL_STEPPING, {
    algorithm_key: algorithmKey,
    direction,
  });
}

/**
 * Capture a fullscreen toggled event.
 * @param {boolean} isFullscreen
 */
export function trackFullscreenToggled(isFullscreen) {
  captureEvent(FULLSCREEN_TOGGLED, { is_fullscreen: isFullscreen });
}

/**
 * Capture a sound toggled event.
 * @param {boolean} isEnabled
 */
export function trackSoundToggled(isEnabled) {
  captureEvent(SOUND_TOGGLED, { is_enabled: isEnabled });
}

/**
 * Capture a code panel opened event.
 * @param {string} algorithmKey
 */
export function trackCodePanelOpened(algorithmKey) {
  captureEvent(CODE_PANEL_OPENED, { algorithm_key: algorithmKey });
}

/**
 * Capture the code panel's Blocks tab being opened.
 * @param {string} algorithmKey
 * @param {boolean} supported - false when the tab shows "coming soon".
 */
export function trackBlocksTabOpened(algorithmKey, supported) {
  captureEvent(BLOCKS_TAB_OPENED, { algorithm_key: algorithmKey, supported });
}

/**
 * Capture a block program run.
 * @param {string} algorithmKey
 * @param {boolean} success - The program sorted the array / found the target.
 */
export function trackBlocksProgramRun(algorithmKey, success) {
  captureEvent(BLOCKS_PROGRAM_RUN, { algorithm_key: algorithmKey, success });
}

/**
 * Capture an insight panel opened event.
 * @param {string} algorithmKey
 */
export function trackInsightPanelOpened(algorithmKey) {
  captureEvent(INSIGHT_PANEL_OPENED, { algorithm_key: algorithmKey });
}

/**
 * Capture a video export started event.
 * @param {'horizontal'|'vertical'} orientation
 * @param {string} algorithmKey
 */
export function trackVideoExportStarted(orientation, algorithmKey) {
  captureEvent(VIDEO_EXPORT_STARTED, {
    orientation,
    algorithm_key: algorithmKey,
  });
}

/**
 * Capture a video export completed event (video downloaded).
 * @param {string} algorithmKey
 */
export function trackVideoExportCompleted(algorithmKey) {
  captureEvent(VIDEO_EXPORT_COMPLETED, { algorithm_key: algorithmKey });
}

/**
 * Capture a video shared event.
 * @param {'native'|'twitter'|'clipboard'} platform
 * @param {string} algorithmKey
 */
export function trackVideoShared(platform, algorithmKey) {
  captureEvent(VIDEO_SHARED, { platform, algorithm_key: algorithmKey });
}

/**
 * Capture a click on a locked Pro option in the export modal (fake door).
 * @param {'race'|'codeTrack'|'branding'|'studio'} option
 * @param {string} algorithmKey
 */
export function trackExportProOptionClicked(option, algorithmKey) {
  captureEvent(EXPORT_PRO_OPTION_CLICKED, {
    option,
    algorithm_key: algorithmKey,
  });
}

/**
 * Capture a sign-in clicked event.
 * @param {'modal'|'navbar'|'menu'} source
 */
export function trackSignInClicked(source) {
  captureEvent(SIGN_IN_CLICKED, { source });
}

/**
 * Capture a sign-in completed event (once per user-initiated sign-in).
 * @param {{ isNewUser: boolean, durationMs?: number }} details - isNewUser: this sign-in created the account; durationMs: click to signed in
 */
export function trackSignInCompleted({ isNewUser, durationMs }) {
  captureEvent(SIGN_IN_COMPLETED, {
    is_new_user: isNewUser,
    duration_ms: durationMs,
  });
}

/**
 * Capture a failed user-initiated sign-in.
 * @param {unknown} error - may carry `signInStep` set by authService
 * @param {number} [durationMs] - click to failure
 */
export function trackSignInFailed(error, durationMs) {
  const err = /** @type {any} */ (error);
  captureEvent(SIGN_IN_FAILED, {
    step: err?.signInStep ?? 'unknown',
    duration_ms: durationMs,
    reason: String(err?.message ?? err ?? 'unknown').slice(0, 200),
  });
}

/**
 * Capture a favorite added event.
 * @param {string} algorithmKey
 */
export function trackFavoriteAdded(algorithmKey) {
  captureEvent(FAVORITE_ADDED, { algorithm_key: algorithmKey });
}

/**
 * Capture a favorite removed event.
 * @param {string} algorithmKey
 */
export function trackFavoriteRemoved(algorithmKey) {
  captureEvent(FAVORITE_REMOVED, { algorithm_key: algorithmKey });
}

/**
 * Capture a note saved event.
 * @param {string} algorithmKey
 * @param {number} noteLength
 */
export function trackNoteSaved(algorithmKey, noteLength) {
  captureEvent(NOTE_SAVED, {
    algorithm_key: algorithmKey,
    note_length: noteLength,
  });
}

/**
 * Capture an upgrade modal viewed event.
 * @param {string} trigger
 */
export function trackUpgradeModalViewed(trigger) {
  captureEvent(UPGRADE_MODAL_VIEWED, { trigger });
}

/**
 * Capture a category changed event.
 * @param {string} fromCategory
 * @param {string} toCategory
 */
export function trackCategoryChanged(fromCategory, toCategory) {
  captureEvent(CATEGORY_CHANGED, {
    from_category: fromCategory,
    to_category: toCategory,
  });
}

/**
 * Capture a waitlist joined event.
 * @param {string} source
 * @param {number} [position]
 */
export function trackWaitlistJoined(source, position) {
  captureEvent(WAITLIST_JOINED, { source, position });
}

/**
 * Capture an upgrade limit hit event (anonymous viz limit reached).
 * @param {number} limit
 */
export function trackUpgradeLimitHit(limit) {
  captureEvent(UPGRADE_LIMIT_HIT, { limit });
}

/**
 * Capture the ideas board being opened.
 * @param {boolean} isSignedIn
 */
export function trackIdeasPanelOpened(isSignedIn) {
  captureEvent(IDEAS_PANEL_OPENED, { signed_in: isSignedIn });
}

/**
 * Capture a suggestion with the server's moderation verdict.
 * @param {'pending'|'auto_rejected'} verdict
 * @param {'language'|'link'|null} rule
 */
export function trackIdeaSuggested(verdict, rule) {
  captureEvent(IDEA_SUGGESTED, { verdict, rule });
}

/**
 * Capture an upvote or its removal.
 * @param {'add'|'remove'} action
 */
export function trackIdeaVoted(action) {
  captureEvent(IDEA_VOTED, { action });
}

/**
 * Capture the learning path page being viewed.
 * @param {boolean} isSignedIn
 * @param {number} completedCount
 */
export function trackLearningPathViewed(isSignedIn, completedCount) {
  captureEvent(LEARNING_PATH_VIEWED, {
    signed_in: isSignedIn,
    completed_count: completedCount,
  });
}

/**
 * Capture a click on a learning path node.
 * @param {string} nodeId
 * @param {'done'|'current'|'upcoming'|'soon'|'pro'} state
 * @param {boolean} isSignedIn
 */
export function trackLearningNodeClicked(nodeId, state, isSignedIn) {
  captureEvent(LEARNING_NODE_CLICKED, {
    node_id: nodeId,
    state,
    signed_in: isSignedIn,
  });
}

/**
 * Capture a learning path node completed for the first time.
 * @param {string} nodeId
 */
export function trackLearningNodeCompleted(nodeId) {
  captureEvent(LEARNING_NODE_COMPLETED, { node_id: nodeId });
}
