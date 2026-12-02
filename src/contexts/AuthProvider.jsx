/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isAuthConfigured } from '@/services/authService';
import * as authService from '@/services/authService';
import { getProfile } from '@/services/profileService';
import { checkPlatformAccess } from '@/services/accessService';
import { resetAllSessionCounters } from '@/services/entitlementService';
import {
  getMetadataAvatarUrl,
  resolveDisplayName,
  resolveUserAvatar,
} from '@/utils/resolveUserAvatar';
import { AuthContext } from './AuthContextDefinition';
import { identifyUser, resetUser } from '../services/analytics';
import {
  trackSignInCompleted,
  trackSignInFailed,
} from '../services/analyticsEvents';

/** @typedef {'account_banned' | null} AccessBlockReason */

/**
 * @param {import('@supabase/supabase-js').User | null} user
 * @param {Awaited<ReturnType<typeof getProfile>>} profileRow
 */
function buildProfileView(user, profileRow) {
  if (!user) {
    return null;
  }

  const email = user.email ?? profileRow?.email ?? '';
  const avatarPreference =
    profileRow?.avatar_preference === 'generated' ? 'generated' : 'google';
  const { src, source } = resolveUserAvatar({
    metadataUrl: getMetadataAvatarUrl(user),
    profileUrl: profileRow?.avatar_url,
    avatarPreference,
  });

  return {
    displayName: resolveDisplayName(user, profileRow),
    email,
    avatarSrc: src,
    avatarSource: source,
    plan: profileRow?.plan === 'pro' ? 'pro' : 'free',
    // Cosmetic only (shows the admin toggle); RLS via public.is_admin() is the gate.
    isAdmin: profileRow?.is_admin === true,
  };
}

/**
 * True when this sign-in created the account (first sign-in).
 * @param {import('@supabase/supabase-js').User | null | undefined} user
 */
function isNewlyCreatedUser(user) {
  if (!user?.created_at) return false;
  const lastSignIn = Date.parse(user.last_sign_in_at ?? user.created_at);
  return Math.abs(lastSignIn - Date.parse(user.created_at)) < 60_000;
}

export function AuthProvider({ children }) {
  const isConfigured = isAuthConfigured();
  const [session, setSession] = useState(null);
  const [profileRow, setProfileRow] = useState(null);
  const [isLoading, setIsLoading] = useState(isConfigured);
  const [accessBlock, setAccessBlock] = useState(
    /** @type {AccessBlockReason} */ (null)
  );

  const user = session?.user ?? null;
  const requestRef = useRef(0);
  const accessCheckRef = useRef(0);
  const userRef = useRef(null);
  userRef.current = user;

  const refreshProfile = useCallback(async activeUser => {
    const requestId = ++requestRef.current;
    if (!activeUser) {
      setProfileRow(null);
      return null;
    }
    try {
      const row = await getProfile(activeUser.id);
      if (requestRef.current !== requestId) {
        return null;
      }
      setProfileRow(row);
      return row;
    } catch (error) {
      if (requestRef.current !== requestId) {
        return null;
      }
      console.error('Failed to load user profile:', error);
      setProfileRow(null);
      return null;
    }
  }, []);

  const evaluateAccess = useCallback(
    async activeUser => {
      const checkId = ++accessCheckRef.current;

      if (!activeUser) {
        setProfileRow(null);
        setAccessBlock(null);
        return;
      }

      try {
        const row = await refreshProfile(activeUser);
        if (accessCheckRef.current !== checkId) {
          return;
        }

        if (row?.is_banned) {
          setAccessBlock('account_banned');
          return;
        }

        try {
          await authService.getUser();
        } catch (error) {
          if (accessCheckRef.current !== checkId) {
            return;
          }
          if (error instanceof Error && error.name === 'AccountBannedError') {
            setAccessBlock('account_banned');
            return;
          }
        }

        const access = await checkPlatformAccess();
        if (accessCheckRef.current !== checkId) {
          return;
        }

        if (!access.allowed && access.reason === 'account_banned') {
          setAccessBlock('account_banned');
          return;
        }

        setAccessBlock(null);

        identifyUser(activeUser, {
          email: activeUser.email,
          displayName: row?.display_name ?? resolveDisplayName(activeUser),
          plan: row?.plan ?? null,
        });
      } catch (error) {
        if (accessCheckRef.current !== checkId) {
          return;
        }
        console.error('Failed to evaluate platform access:', error);
        setAccessBlock(null);
      }
    },
    [refreshProfile]
  );

  useEffect(() => {
    if (!isConfigured) {
      setIsLoading(false);
      return undefined;
    }

    let isMounted = true;

    const hydrate = async () => {
      try {
        const nextSession = await authService.getSession();
        if (!isMounted) {
          return;
        }
        setSession(nextSession);
        await evaluateAccess(nextSession?.user ?? null);
      } catch (error) {
        console.error('Failed to hydrate auth session:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    hydrate();

    const unsubscribe = authService.onAuthStateChange(
      async (event, nextSession) => {
        if (!isMounted) {
          return;
        }

        if (event === 'SIGNED_IN' && nextSession?.user != null) {
          resetAllSessionCounters();
          // Supabase re-emits SIGNED_IN on session recovery; only reset when the
          // account changes, so the anonymous history merges into the person.
          const previousUserId = userRef.current?.id;
          if (previousUserId && previousUserId !== nextSession.user.id) {
            resetUser();
          }

          const fallbackDisplayName =
            nextSession.user.user_metadata?.full_name ||
            nextSession.user.user_metadata?.name;

          identifyUser(nextSession.user, {
            email: nextSession.user.email,
            displayName: fallbackDisplayName,
            plan: null,
          });
          setTimeout(() => {
            authService
              .syncContactToResend({
                displayName: fallbackDisplayName,
              })
              .catch(() => {});
          }, 0);
        }

        if (event === 'SIGNED_OUT') {
          resetUser();
        }

        setSession(nextSession);
        setIsLoading(true);
        try {
          await evaluateAccess(nextSession?.user ?? null);
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
      }
    );

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && userRef.current) {
        evaluateAccess(userRef.current);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isMounted = false;
      unsubscribe?.();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isConfigured, evaluateAccess]);

  const signInWithGoogle = useCallback(async () => {
    const startedAt = Date.now();
    let signedInUser;
    try {
      signedInUser = await authService.signInWithGoogle();
    } catch (error) {
      trackSignInFailed(error, Date.now() - startedAt);
      throw error;
    }
    trackSignInCompleted({
      isNewUser: isNewlyCreatedUser(signedInUser),
      durationMs: Date.now() - startedAt,
    });
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setProfileRow(null);
    setAccessBlock(null);
  }, []);

  const profile = useMemo(
    () => buildProfileView(user, profileRow),
    [user, profileRow]
  );

  const refreshProfileForUser = useCallback(async () => {
    await evaluateAccess(user);
  }, [evaluateAccess, user]);

  const value = useMemo(
    () => ({
      user,
      session,
      profile,
      isLoading,
      isAuthenticated: Boolean(user),
      isConfigured,
      accessBlock,
      signInWithGoogle,
      signOut,
      refreshProfile: refreshProfileForUser,
    }),
    [
      user,
      session,
      profile,
      isLoading,
      isConfigured,
      accessBlock,
      signInWithGoogle,
      signOut,
      refreshProfileForUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
