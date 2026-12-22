import { accentThemes, type AccentTheme } from '../../tokens';

import { classes } from './classes';

/** In this order for good: changing it gives people another colour. */
const HUES: AccentTheme[] = ['tangerine', 'cyberAqua', 'hotPink', 'sunshine', 'cobalt', 'electricLime', 'ultraviolet'];
const INK = accentThemes.ultraviolet.dark.background;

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
  const hue = HUES[[...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % HUES.length]!;
  return (
    <span
      className={look}
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.42, background: accentThemes[hue].dark.accent, color: INK }}
    >
      {[...name.replace(/^@/, '')][0]?.toUpperCase()}
    </span>
  );
}
