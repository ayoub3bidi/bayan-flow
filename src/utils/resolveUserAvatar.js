/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

/** @type {Promise<{ Avatar: typeof import('@dicebear/core').Avatar, style: import('@dicebear/core').Style }> | null} */
let dicebearPromise = null;

// DiceBear is ~500 kB minified; load it only when a generated avatar is shown.
function loadDicebear() {
  if (!dicebearPromise) {
    dicebearPromise = Promise.all([
      import('@dicebear/core'),
      import('@dicebear/styles/notionists.json'),
    ]).then(([{ Avatar, Style }, notionists]) => ({
      Avatar,
      style: new Style(notionists.default),
    }));
    dicebearPromise.catch(() => {
      dicebearPromise = null;
    });
  }
  return dicebearPromise;
}

/**
 * @typedef {'google' | 'profile' | 'generated'} AvatarSource
 */

/**
 * @typedef {'google' | 'generated'} AvatarPreference
 */

/**
 * @typedef {Object} ResolvedAvatar
 * @property {string} src
 * @property {AvatarSource} source
 */

/**
 * @param {string | null | undefined} url
 * @returns {boolean}
 */
function isHttpUrl(url) {
  return typeof url === 'string' && /^https:\/\//.test(url.trim());
}

/**
 * Deterministic DiceBear avatar (client-side SVG data URI).
 * @param {string} seed
 * @param {number} [size]
 * @returns {Promise<string>}
 */
export async function generateAvatarDataUri(seed, size = 64) {
  const normalizedSeed = (seed ?? 'bayan-flow').trim() || 'bayan-flow';
  const { Avatar, style } = await loadDicebear();
  return new Avatar(style, {
    seed: normalizedSeed,
    size,
  }).toDataUri();
}

/**
 * Resolve avatar URL: preference → Google/session metadata → DB profile → DiceBear fallback.
 * A generated avatar comes back with an empty `src`; render it with `generateAvatarDataUri`.
 * @param {{ metadataUrl?: string | null, profileUrl?: string | null, avatarPreference?: AvatarPreference | null }} params
 * @returns {ResolvedAvatar}
 */
export function resolveUserAvatar({
  metadataUrl,
  profileUrl,
  avatarPreference = 'google',
}) {
  if (avatarPreference === 'generated') {
    return { src: '', source: 'generated' };
  }

  if (isHttpUrl(metadataUrl)) {
    return { src: metadataUrl.trim(), source: 'google' };
  }

  if (isHttpUrl(profileUrl)) {
    return { src: profileUrl.trim(), source: 'profile' };
  }

  return { src: '', source: 'generated' };
}

/**
 * @param {import('@supabase/supabase-js').User | null | undefined} user
 * @returns {string | null}
 */
export function getMetadataAvatarUrl(user) {
  const metadata = user?.user_metadata ?? {};
  const url = metadata.avatar_url ?? metadata.picture;
  return isHttpUrl(url) ? url.trim() : null;
}

/**
 * @param {import('@supabase/supabase-js').User | null | undefined} user
 * @param {{ display_name?: string | null, email?: string | null } | null | undefined} profileRow
 * @returns {string}
 */
export function resolveDisplayName(user, profileRow) {
  if (profileRow?.display_name?.trim()) {
    return profileRow.display_name.trim();
  }

  const metadata = user?.user_metadata ?? {};
  const fromMetadata = metadata.full_name ?? metadata.name;
  if (typeof fromMetadata === 'string' && fromMetadata.trim()) {
    return fromMetadata.trim();
  }

  const email = user?.email ?? profileRow?.email ?? '';
  const localPart = email.split('@')[0]?.trim();
  if (localPart) {
    return localPart;
  }
  return 'User';
}
