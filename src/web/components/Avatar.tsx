'use client';

import { useState } from 'react';

import { avatarLook } from '../../tokens';

import { classes } from './classes';

export type AvatarProps = {
  /** Its first letter shows when there is no picture, or it does not load. */
  name: string;
  url?: string | null;
  /** Picks the colour behind the letter. An id that never changes; the name when left out. */
  seed?: string;
  size?: number;
  className?: string;
};

/** A person's picture, or their first letter on a colour of their own, or a person when there is no name. Decoration: write the name beside it. */
export function Avatar({ name, url, seed = name, size = 36, className }: AvatarProps) {
  // The one that failed, so that a new link is tried again.
  const [broken, setBroken] = useState<string | null>(null);
  const look = classes('oev-avatar', className);
  if (url && url !== broken) {
    return (
      <img
        // On a page from a server, it can fail before React listens.
        ref={(image) => {
          if (image?.complete && image.naturalWidth === 0) setBroken(url);
        }}
        className={look}
        src={url}
        alt=""
        width={size}
        height={size}
        onError={() => setBroken(url)}
      />
    );
  }
  const { letter, background, ink } = avatarLook(name, seed);
  return (
    <span className={look} aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.42, background, color: ink }}>
      {letter || (
        <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="7.5" r="4.5" />
          <path d="M3 21a9 7.5 0 0 1 18 0z" />
        </svg>
      )}
    </span>
  );
}
