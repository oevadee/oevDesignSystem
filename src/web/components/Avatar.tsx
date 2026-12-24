import { avatarLook } from '../../tokens';

import { classes } from './classes';

export type AvatarProps = {
  /** Its first letter shows when there is no picture. */
  name: string;
  url?: string | null;
  /** Picks the colour behind the letter. An id that never changes; the name when left out. */
  seed?: string;
  size?: number;
  className?: string;
};

/** A person's picture, or their first letter on a colour of their own. Decoration: write the name beside it. */
export function Avatar({ name, url, seed = name, size = 36, className }: AvatarProps) {
  const look = classes('oev-avatar', className);
  if (url) return <img className={look} src={url} alt="" width={size} height={size} />;
  const { letter, background, ink } = avatarLook(name, seed);
  return (
    <span className={look} aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.42, background, color: ink }}>
      {letter}
    </span>
  );
}
