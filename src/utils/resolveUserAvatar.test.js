import { describe, it, expect } from 'vitest';
import {
  generateAvatarDataUri,
  getMetadataAvatarUrl,
  resolveDisplayName,
  resolveUserAvatar,
} from './resolveUserAvatar';

describe('resolveUserAvatar', () => {
  it('prefers Google metadata URL', () => {
    const result = resolveUserAvatar({
      metadataUrl: 'https://lh3.googleusercontent.com/a/example',
      profileUrl: 'https://example.com/other.jpg',
      email: 'user@example.com',
      avatarPreference: 'google',
    });

    expect(result.source).toBe('google');
    expect(result.src).toBe('https://lh3.googleusercontent.com/a/example');
  });

  it('uses generated avatar when preference is generated', () => {
    const result = resolveUserAvatar({
      metadataUrl: 'https://lh3.googleusercontent.com/a/example',
      profileUrl: 'https://example.com/other.jpg',
      email: 'user@example.com',
      avatarPreference: 'generated',
    });

    expect(result.source).toBe('generated');
    expect(result.src).toBe('');
  });

  it('falls back to profile URL when metadata is missing', () => {
    const result = resolveUserAvatar({
      profileUrl: 'https://example.com/profile.jpg',
      email: 'user@example.com',
    });

    expect(result.source).toBe('profile');
  });

  it('falls back to a generated avatar when no URL is available', () => {
    const result = resolveUserAvatar({});
    expect(result).toEqual({ src: '', source: 'generated' });
  });

  it('generateAvatarDataUri is deterministic per seed', async () => {
    const first = await generateAvatarDataUri('seed@example.com', 48);
    const second = await generateAvatarDataUri('seed@example.com', 48);
    expect(first.startsWith('data:image/svg+xml')).toBe(true);
    expect(first).toBe(second);
  });

  it('generateAvatarDataUri handles empty seed', async () => {
    const uri = await generateAvatarDataUri('', 64);
    expect(uri.startsWith('data:image/svg+xml')).toBe(true);
  });

  it('getMetadataAvatarUrl reads avatar_url or picture', () => {
    expect(
      getMetadataAvatarUrl({
        user_metadata: { picture: 'https://lh3.googleusercontent.com/pic' },
      })
    ).toBe('https://lh3.googleusercontent.com/pic');
  });

  it('getMetadataAvatarUrl returns null for missing metadata', () => {
    expect(getMetadataAvatarUrl({})).toBeNull();
  });

  it('getMetadataAvatarUrl returns null for invalid URL', () => {
    expect(
      getMetadataAvatarUrl({
        user_metadata: { picture: 'not-a-url' },
      })
    ).toBeNull();
  });

  it('resolveDisplayName prefers saved profile display_name over metadata', () => {
    expect(
      resolveDisplayName(
        {
          email: 'a@b.com',
          user_metadata: { full_name: 'OAuth Name' },
        },
        { display_name: 'Saved Name', email: 'a@b.com' }
      )
    ).toBe('Saved Name');
  });

  it('resolveDisplayName prefers metadata full_name when profile name is empty', () => {
    expect(
      resolveDisplayName(
        { email: 'a@b.com', user_metadata: { full_name: 'Ayoub Abidi' } },
        null
      )
    ).toBe('Ayoub Abidi');
  });

  it('resolveDisplayName prefers metadata name when full_name absent', () => {
    expect(
      resolveDisplayName(
        { email: 'a@b.com', user_metadata: { name: 'John' } },
        null
      )
    ).toBe('John');
  });

  it('resolveDisplayName falls back to profile display_name', () => {
    expect(
      resolveDisplayName(
        { email: 'a@b.com', user_metadata: {} },
        { display_name: 'Profile Name', email: 'a@b.com' }
      )
    ).toBe('Profile Name');
  });

  it('resolveDisplayName falls back to email local part', () => {
    expect(
      resolveDisplayName(
        { email: 'john.doe@example.com', user_metadata: {} },
        null
      )
    ).toBe('john.doe');
  });

  it('resolveDisplayName defaults to User when nothing is available', () => {
    expect(resolveDisplayName({ user_metadata: {} }, null)).toBe('User');
  });
});
