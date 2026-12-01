/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/** @type {import('posthog-js').PostHog | null} Set once the lazy import has loaded and initialized. */
let posthog = null;

/** @type {Promise<void> | null} */
let loadPromise = null;

/** @type {boolean} When true, all tracking calls become no-ops. */
let isBypassed = false;

/** @type {boolean | null} Visitor's cookie choice; null until they pick one. */
let consentGranted = null;

/** @type {Array<(client: import('posthog-js').PostHog) => void>} Calls made before PostHog loaded. */
let pendingCalls = [];

/** Run now if PostHog is loaded, queue until it is, drop when analytics is off. */
function withPostHog(fn) {
  if (isBypassed) return;
  if (posthog) fn(posthog);
  else pendingCalls.push(fn);
}

function bypass() {
  isBypassed = true;
  pendingCalls = [];
}

function applyConsent(client, granted) {
  const wanted = granted ? 'granted' : 'denied';
  if (client.get_explicit_consent_status() === wanted) return;
  if (granted) {
    client.opt_in_capturing();
  } else {
    client.opt_out_capturing();
  }
}

/**
 * Initialize PostHog analytics.
 * Safe to call multiple times — subsequent calls are no-ops.
 * @returns {Promise<void> | null} Resolves once PostHog is loaded; null when analytics is off.
 */
export function initPostHog() {
  if (loadPromise || isBypassed) return loadPromise;

  const token = import.meta.env.VITE_POSTHOG_API_KEY;
  const host = import.meta.env.VITE_POSTHOG_API_HOST;

  if (!token || !host) {
    if (import.meta.env.DEV) {
      console.warn('[Analytics] PostHog env vars missing — analytics disabled');
    }
    bypass();
    return null;
  }

  // DNT / Global Privacy Control: no analytics at all, not even cookieless.
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) {
    bypass();
    return null;
  }

  // Skip analytics in local development
  if (
    import.meta.env.DEV &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1')
  ) {
    bypass();
    return null;
  }

  // Imported lazily so DNT/GPC visitors never download it and it stays out of the entry bundle.
  loadPromise = import('posthog-js')
    .then(({ default: client }) => {
      initClient(client, token, host);
      posthog = client;
      if (consentGranted !== null) applyConsent(client, consentGranted);
      const calls = pendingCalls;
      pendingCalls = [];
      calls.forEach(fn => fn(client));
    })
    .catch(() => bypass());
  return loadPromise;
}

function initClient(client, token, host) {
  client.init(token, {
    api_host: host,
    ui_host: 'https://us.posthog.com',
    defaults: '2026-05-30',
    capture_pageview: 'history_change',
    autocapture: false,
    disable_surveys: true,
    capture_performance: true,
    capture_dead_clicks: true,
    rageclick: true,
    person_profiles: 'identified_only',
    // Until the visitor accepts, count them without cookies or storage
    // (server-side hash, no replay). Requires cookieless enabled in the project.
    cookieless_mode: 'on_reject',
    opt_out_capturing_by_default: true,
    session_recording: {
      // Sample to stretch the free-tier 5k recordings/month.
      sampleRate: 0.2,
      maskTextSelector: '.ph-no-capture, [data-sensitive]',
      maskAllInputs: true,
      maskAllMedia: true,
    },
  });
}

/**
 * Apply the visitor's cookie choice. No-op when PostHog already has it,
 * so a stored choice does not emit `$opt_in` on every page load.
 * @param {boolean} granted
 */
export function setAnalyticsConsent(granted) {
  consentGranted = granted;
  // Before load, initPostHog applies the latest choice itself.
  if (posthog) applyConsent(posthog, granted);
}

/**
 * Identify a user with PostHog.
 * @param {object} user - Supabase user object
 * @param {object} profile - Derived profile view
 */
export function identifyUser(user, profile) {
  if (!user || !profile) return;

  const properties = {
    email: profile.email,
    plan: profile.plan,
    display_name: profile.displayName,
    language: document.documentElement.lang,
  };
  withPostHog(client => client.identify(user.id, properties));
}

/**
 * Reset PostHog identity (on logout).
 */
export function resetUser() {
  withPostHog(client => {
    client.reset();
    // reset() also wipes PostHog's stored consent; restore it so a consenting
    // visitor is not dropped to cookieless mode (which breaks identify merges).
    if (consentGranted === true) {
      client.opt_in_capturing({ captureEventName: false });
    } else if (consentGranted === false) {
      client.opt_out_capturing();
    }
  });
}

/**
 * Capture a custom event.
 * @param {string} eventName
 * @param {object} [properties]
 */
export function captureEvent(eventName, properties = {}) {
  withPostHog(client => client.capture(eventName, properties));
}
