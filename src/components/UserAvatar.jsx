/**
 * Copyright (c) 2025 Bayan Flow
 * Licensed under Elastic License 2.0 OR Commercial
 * See LICENSE for details.
 */

import { useEffect, useState } from 'react';
import { generateAvatarDataUri } from '@/utils/resolveUserAvatar';

const SIZE_CLASSES = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
};

const SIZE_PX = {
  sm: 36,
  md: 40,
};

/**
 * @param {Object} props
 * @param {{ displayName: string, email: string, avatarSrc: string }} props.profile
 * @param {'sm' | 'md'} [props.size]
 * @param {string} [props.className]
 */
function UserAvatar({ profile, size = 'sm', className = '' }) {
  const [usedFallback, setUsedFallback] = useState(!profile.avatarSrc);
  const [fallbackSrc, setFallbackSrc] = useState('');

  useEffect(() => {
    setUsedFallback(!profile.avatarSrc);
  }, [profile.avatarSrc]);

  useEffect(() => {
    if (!usedFallback) return undefined;
    let cancelled = false;
    generateAvatarDataUri(profile.email, SIZE_PX[size])
      .then(uri => {
        if (!cancelled) setFallbackSrc(uri);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [usedFallback, profile.email, size]);

  const handleError = () => {
    if (!usedFallback) {
      setUsedFallback(true);
    }
  };

  // Without a src the img renders as the empty bordered circle while DiceBear loads.
  const imageSrc = usedFallback ? fallbackSrc : profile.avatarSrc;

  return (
    <img
      src={imageSrc || undefined}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      onError={handleError}
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-full border border-(--color-glass-border) object-cover bg-surface-elevated ${className}`}
    />
  );
}

export default UserAvatar;
